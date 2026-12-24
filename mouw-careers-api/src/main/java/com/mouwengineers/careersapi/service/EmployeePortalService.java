package com.mouwengineering.careersapi.service;

import com.mouwengineering.careersapi.dto.portal.ActivityResponse;
import com.mouwengineering.careersapi.dto.portal.EmployeeDashboardResponse;
import com.mouwengineering.careersapi.dto.portal.EmployeeResponse;
import com.mouwengineering.careersapi.dto.portal.HoursSummaryResponse;
import com.mouwengineering.careersapi.dto.portal.ProfileUpdateRequest;
import com.mouwengineering.careersapi.dto.portal.ProjectResponse;
import com.mouwengineering.careersapi.dto.portal.TimesheetResponse;
import com.mouwengineering.careersapi.dto.portal.TimesheetSubmitRequest;
import com.mouwengineering.careersapi.model.AppUser;
import com.mouwengineering.careersapi.model.Project;
import com.mouwengineering.careersapi.model.TimesheetEntry;
import com.mouwengineering.careersapi.model.TimesheetStatus;
import com.mouwengineering.careersapi.repository.AppUserRepository;
import com.mouwengineering.careersapi.repository.ProjectRepository;
import com.mouwengineering.careersapi.repository.TimesheetEntryRepository;
import com.mouwengineering.careersapi.service.TimesheetHourSplitService.HourSplit;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmployeePortalService {

    private final AppUserRepository appUserRepository;
    private final ProjectRepository projectRepository;
    private final TimesheetEntryRepository timesheetEntryRepository;
    private final TimesheetHourSplitService timesheetHourSplitService;

    public EmployeePortalService(
            AppUserRepository appUserRepository,
            ProjectRepository projectRepository,
            TimesheetEntryRepository timesheetEntryRepository,
            TimesheetHourSplitService timesheetHourSplitService
    ) {
        this.appUserRepository = appUserRepository;
        this.projectRepository = projectRepository;
        this.timesheetEntryRepository = timesheetEntryRepository;
        this.timesheetHourSplitService = timesheetHourSplitService;
    }

    @Transactional(readOnly = true)
    public EmployeeDashboardResponse dashboard(Authentication authentication) {
        AppUser employee = requireEmployee(authentication);
        List<TimesheetEntry> entries = timesheetEntryRepository.findForEmployee(employee.getId());
        Map<Long, HourSplit> splits = timesheetHourSplitService.split(entries);
        List<ProjectResponse> projects = activeProjects();
        return new EmployeeDashboardResponse(
                toEmployee(employee, projects),
                projects,
                summarize(entries, splits),
                recentActivity(entries),
                entries.stream().map(entry -> toTimesheet(entry, splits)).toList()
        );
    }

    @Transactional
    public List<TimesheetResponse> submit(Authentication authentication, List<TimesheetSubmitRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add at least one project.");
        }

        AppUser employee = requireEmployee(authentication);
        Map<LocalDate, BigDecimal> dayTotals = new HashMap<>();
        List<TimesheetEntry> saved = new ArrayList<>();

        for (TimesheetSubmitRequest request : requests) {
            if (request.workDate().isAfter(LocalDate.now())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Work date cannot be in the future.");
            }

            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Select an active entity."
                    ));
            if (!project.isActive()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That entity is no longer active.");
            }

            BigDecimal requestedHours = request.hours().setScale(2, RoundingMode.HALF_UP);
            if (requestedHours.compareTo(TimesheetHourSplitService.MIN_HOURS) < 0
                    || requestedHours.compareTo(TimesheetHourSplitService.DAILY_MAX_HOURS) > 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter working hours between 0.25 and 24.");
            }

            BigDecimal alreadyBooked = dayTotals.computeIfAbsent(request.workDate(), workDate ->
                    timesheetEntryRepository.findActiveForEmployeeOnDate(
                                    employee.getId(),
                                    workDate,
                                    TimesheetStatus.REJECTED
                            ).stream()
                            .map(TimesheetEntry::getHours)
                            .reduce(BigDecimal.ZERO, BigDecimal::add)
            );
            BigDecimal nextTotal = alreadyBooked.add(requestedHours);
            if (nextTotal.compareTo(TimesheetHourSplitService.DAILY_MAX_HOURS) > 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A day cannot exceed 24 working hours.");
            }
            dayTotals.put(request.workDate(), nextTotal);

            TimesheetEntry entry = new TimesheetEntry();
            entry.setEmployee(employee);
            entry.setProject(project);
            entry.setWorkDate(request.workDate());
            entry.setHours(requestedHours);
            entry.setWorkDescription(request.workDescription().trim());
            entry.setStatus(TimesheetStatus.SUBMITTED);
            saved.add(timesheetEntryRepository.save(entry));
        }

        List<TimesheetEntry> employeeEntries = timesheetEntryRepository.findForEmployee(employee.getId());
        timesheetHourSplitService.apply(employeeEntries);
        timesheetEntryRepository.saveAll(employeeEntries);
        Map<Long, HourSplit> splits = timesheetHourSplitService.split(employeeEntries);
        return saved.stream().map(entry -> toTimesheet(entry, splits)).toList();
    }

    @Transactional
    public EmployeeResponse updateProfile(Authentication authentication, ProfileUpdateRequest request) {
        AppUser employee = requireEmployee(authentication);
        String phone = request.phone() == null ? "" : request.phone().trim();
        if (!phone.isEmpty() && !phone.matches("^[0-9+()\\-\\s]{7,40}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid phone number.");
        }
        employee.setPhone(phone.isEmpty() ? null : phone);
        return toEmployee(employee, activeProjects());
    }

    private AppUser requireEmployee(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session expired. Please login again.");
        }
        return appUserRepository.findByUsernameIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session expired. Please login again."));
    }

    private List<ProjectResponse> activeProjects() {
        return projectRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(this::toProject)
                .toList();
    }

    private HoursSummaryResponse summarize(List<TimesheetEntry> entries, Map<Long, HourSplit> splits) {
        BigDecimal pending = sum(entries, TimesheetStatus.SUBMITTED);
        BigDecimal approved = sum(entries, TimesheetStatus.APPROVED);
        BigDecimal rejected = sum(entries, TimesheetStatus.REJECTED);
        LocalDate currentWeek = timesheetHourSplitService.weekStart(LocalDate.now());
        BigDecimal weekRegular = BigDecimal.ZERO;
        BigDecimal weekExtra = BigDecimal.ZERO;
        BigDecimal bonus = BigDecimal.ZERO;
        for (TimesheetEntry entry : entries) {
            HourSplit split = timesheetHourSplitService.splitFor(entry, splits);
            if (timesheetHourSplitService.weekStart(entry.getWorkDate()).equals(currentWeek)) {
                weekRegular = weekRegular.add(split.regularHours());
                weekExtra = weekExtra.add(split.extraHours());
            }
            if (entry.getStatus() == TimesheetStatus.APPROVED) {
                bonus = bonus.add(split.extraHours());
            }
        }
        return new HoursSummaryResponse(
                pending.add(approved).add(rejected),
                pending,
                approved,
                rejected,
                weekRegular,
                weekExtra,
                bonus,
                entries.size()
        );
    }

    private BigDecimal sum(List<TimesheetEntry> entries, TimesheetStatus status) {
        return entries.stream()
                .filter(entry -> entry.getStatus() == status)
                .map(TimesheetEntry::getHours)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<ActivityResponse> recentActivity(List<TimesheetEntry> entries) {
        return entries.stream()
                .limit(8)
                .map(entry -> new ActivityResponse(
                        entry.getId(),
                        activityMessage(entry),
                        entry.getReviewedAt() != null ? entry.getReviewedAt() : entry.getSubmittedAt()
                ))
                .toList();
    }

    private String activityMessage(TimesheetEntry entry) {
        String project = entry.getProject().getName();
        return switch (entry.getStatus()) {
            case APPROVED -> "Approved " + shiftLabel(entry) + " on " + project + ".";
            case REJECTED -> "Rejected " + shiftLabel(entry) + " on " + project + ".";
            case SUBMITTED -> "Submitted " + shiftLabel(entry) + " on " + project + ".";
        };
    }

    private String shiftLabel(TimesheetEntry entry) {
        if (entry.getStartMinute() == null || entry.getEndMinute() == null) {
            return entry.getHours() + " hours";
        }
        return clockLabel(entry.getStartMinute()) + " – " + clockLabel(entry.getEndMinute());
    }

    private String clockLabel(int minute) {
        int normalized = minute == 1440 ? 0 : minute;
        int hour = normalized / 60;
        int mins = normalized % 60;
        String suffix = hour >= 12 ? "PM" : "AM";
        int hour12 = hour % 12 == 0 ? 12 : hour % 12;
        return hour12 + ":" + String.format("%02d", mins) + " " + suffix;
    }

    private EmployeeResponse toEmployee(AppUser employee, List<ProjectResponse> projects) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getEmployeeCode(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getFullName(),
                employee.getEmail(),
                employee.getUsername(),
                employee.getDesignation(),
                employee.getDepartment(),
                employee.getPhone(),
                projects
        );
    }

    private ProjectResponse toProject(Project project) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getCode(),
                project.getDescription(),
                project.isActive()
        );
    }

    private TimesheetResponse toTimesheet(TimesheetEntry entry, Map<Long, HourSplit> splits) {
        HourSplit split = timesheetHourSplitService.splitFor(entry, splits);
        return new TimesheetResponse(
                entry.getId(),
                entry.getEmployee().getId(),
                entry.getEmployee().getEmployeeCode(),
                entry.getEmployee().getFullName(),
                entry.getProject().getId(),
                entry.getProject().getName(),
                entry.getProject().getCode(),
                entry.getWorkDate(),
                entry.getStartMinute(),
                entry.getEndMinute(),
                entry.getHours(),
                split.regularHours(),
                split.extraHours(),
                entry.getWorkDescription(),
                entry.getStatus().name(),
                entry.getSubmittedAt(),
                entry.getReviewedAt(),
                entry.getReviewNote()
        );
    }
}

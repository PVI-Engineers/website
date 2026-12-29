package com.mouwengineering.careersapi.service;

import com.mouwengineering.careersapi.dto.portal.AdminTimesheetWriteRequest;
import com.mouwengineering.careersapi.dto.portal.EmployeeResponse;
import com.mouwengineering.careersapi.dto.portal.EmployeeWriteRequest;
import com.mouwengineering.careersapi.dto.portal.ProjectRequest;
import com.mouwengineering.careersapi.dto.portal.ProjectResponse;
import com.mouwengineering.careersapi.dto.portal.TimesheetResponse;
import com.mouwengineering.careersapi.dto.portal.TimesheetReviewRequest;
import com.mouwengineering.careersapi.model.AppUser;
import com.mouwengineering.careersapi.model.Project;
import com.mouwengineering.careersapi.model.TimesheetEntry;
import com.mouwengineering.careersapi.model.TimesheetStatus;
import com.mouwengineering.careersapi.model.UserRole;
import com.mouwengineering.careersapi.repository.AppUserRepository;
import com.mouwengineering.careersapi.repository.ProjectRepository;
import com.mouwengineering.careersapi.repository.TimesheetEntryRepository;
import com.mouwengineering.careersapi.service.TimesheetHourSplitService.HourSplit;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WorkforceAdminService {

    private final AppUserRepository appUserRepository;
    private final ProjectRepository projectRepository;
    private final TimesheetEntryRepository timesheetEntryRepository;
    private final PasswordEncoder passwordEncoder;
    private final TimesheetHourSplitService timesheetHourSplitService;

    public WorkforceAdminService(
            AppUserRepository appUserRepository,
            ProjectRepository projectRepository,
            TimesheetEntryRepository timesheetEntryRepository,
            PasswordEncoder passwordEncoder,
            TimesheetHourSplitService timesheetHourSplitService
    ) {
        this.appUserRepository = appUserRepository;
        this.projectRepository = projectRepository;
        this.timesheetEntryRepository = timesheetEntryRepository;
        this.passwordEncoder = passwordEncoder;
        this.timesheetHourSplitService = timesheetHourSplitService;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> listProjects() {
        return projectRepository.findAllByOrderByNameAsc().stream().map(this::toProject).toList();
    }

    @Transactional
    public ProjectResponse createProject(ProjectRequest request) {
        String code = uniqueProjectCode(request.name(), request.code(), null);
        Project project = new Project();
        applyProject(project, request, code, request.active() == null || request.active());
        return toProject(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse updateProject(Long id, ProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
        String requestedCode = request.code() == null || request.code().isBlank() ? project.getCode() : request.code();
        String code = uniqueProjectCode(request.name(), requestedCode, project.getId());
        boolean active = request.active() == null ? project.isActive() : request.active();
        applyProject(project, request, code, active);
        return toProject(project);
    }

    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
        if (timesheetEntryRepository.existsByProject_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delete the time cards for this project before deleting the project."
            );
        }
        appUserRepository.deleteAssignmentsByProjectId(id);
        projectRepository.delete(project);
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> listEmployees() {
        return appUserRepository.findAll().stream()
                .filter(this::isManagedEmployee)
                .sorted(Comparator.comparing(AppUser::getFullName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toEmployee)
                .toList();
    }

    @Transactional
    public EmployeeResponse createEmployee(EmployeeWriteRequest request) {
        String password = request.password() == null ? "" : request.password().trim();
        if (password.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters.");
        }
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (appUserRepository.existsByEmailIgnoreCase(email) || appUserRepository.findByUsernameIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with that email already exists.");
        }

        AppUser employee = new AppUser();
        employee.setUsername(email);
        employee.setPasswordHash(passwordEncoder.encode(password));
        employee.setRoles(Set.of(UserRole.EMPLOYEE));
        applyEmployee(employee, request, email);
        AppUser saved = appUserRepository.save(employee);
        saved.setEmployeeCode(nextEmployeeCode(saved.getId()));
        return toEmployee(saved);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeWriteRequest request) {
        AppUser employee = appUserRepository.findById(id)
                .filter(this::isManagedEmployee)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!email.equalsIgnoreCase(employee.getEmail())) {
            boolean emailTaken = appUserRepository.findByEmailIgnoreCase(email)
                    .filter(existing -> !existing.getId().equals(employee.getId()))
                    .isPresent();
            boolean usernameTaken = appUserRepository.findByUsernameIgnoreCase(email)
                    .filter(existing -> !existing.getId().equals(employee.getId()))
                    .isPresent();
            if (emailTaken || usernameTaken) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with that email already exists.");
            }
        }
        String password = request.password() == null ? "" : request.password().trim();
        if (!password.isEmpty()) {
            if (password.length() < 8) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters.");
            }
            employee.setPasswordHash(passwordEncoder.encode(password));
        }
        if (employee.getUsername() != null && employee.getUsername().equalsIgnoreCase(employee.getEmail())) {
            employee.setUsername(email);
        }
        applyEmployee(employee, request, email);
        if (employee.getEmployeeCode() == null || employee.getEmployeeCode().isBlank()) {
            employee.setEmployeeCode(nextEmployeeCode(employee.getId()));
        }
        return toEmployee(employee);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        AppUser employee = appUserRepository.findById(id)
                .filter(this::isManagedEmployee)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
        timesheetEntryRepository.deleteByEmployeeId(id);
        timesheetEntryRepository.clearReviewedByUserId(id);
        employee.getAssignedProjects().clear();
        appUserRepository.deleteAssignmentsByUserId(id);
        appUserRepository.delete(employee);
    }

    @Transactional(readOnly = true)
    public List<TimesheetResponse> listTimesheets() {
        List<TimesheetEntry> entries = timesheetEntryRepository.findAllDetailed();
        Map<Long, HourSplit> splits = timesheetHourSplitService.split(entries);
        return entries.stream().map(entry -> toTimesheet(entry, splits)).toList();
    }

    @Transactional
    public TimesheetResponse reviewTimesheet(Long id, TimesheetReviewRequest request, Authentication authentication) {
        TimesheetStatus decision = parseDecision(request.decision());
        String note = request.note() == null ? "" : request.note().trim();
        if (decision == TimesheetStatus.REJECTED && note.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a note when rejecting a timesheet.");
        }
        TimesheetEntry entry = timesheetEntryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Timesheet not found."));
        if (entry.getStatus() != TimesheetStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only submitted timesheets can be reviewed.");
        }
        AppUser reviewer = appUserRepository.findByUsernameIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session expired. Please login again."));
        entry.setStatus(decision);
        entry.setReviewNote(note.isEmpty() ? null : note);
        entry.setReviewedAt(LocalDateTime.now());
        entry.setReviewedBy(reviewer);
        List<TimesheetEntry> employeeEntries = timesheetEntryRepository.findForEmployee(entry.getEmployee().getId());
        timesheetHourSplitService.apply(employeeEntries);
        timesheetEntryRepository.saveAll(employeeEntries);
        Map<Long, HourSplit> splits = timesheetHourSplitService.split(employeeEntries);
        return toTimesheet(entry, splits);
    }

    @Transactional
    public TimesheetResponse createTimesheet(AdminTimesheetWriteRequest request, Authentication authentication) {
        AppUser admin = requireAdmin(authentication);
        TimesheetEntry entry = new TimesheetEntry();
        applyTimesheet(entry, request, TimesheetStatus.APPROVED, admin, null);
        TimesheetEntry saved = timesheetEntryRepository.save(entry);
        timesheetEntryRepository.flush();
        recalculateEmployee(saved.getEmployee().getId());
        return toTimesheet(requireTimesheet(saved.getId()), timesheetHourSplitService.split(
                timesheetEntryRepository.findForEmployee(saved.getEmployee().getId())
        ));
    }

    @Transactional
    public TimesheetResponse updateTimesheet(Long id, AdminTimesheetWriteRequest request, Authentication authentication) {
        AppUser admin = requireAdmin(authentication);
        TimesheetEntry entry = requireTimesheet(id);
        Long previousEmployeeId = entry.getEmployee().getId();
        applyTimesheet(entry, request, entry.getStatus(), admin, entry.getId());
        timesheetEntryRepository.save(entry);
        timesheetEntryRepository.flush();
        Set<Long> employeeIds = new HashSet<>();
        employeeIds.add(previousEmployeeId);
        employeeIds.add(entry.getEmployee().getId());
        for (Long employeeId : employeeIds) {
            recalculateEmployee(employeeId);
        }
        TimesheetEntry updated = requireTimesheet(id);
        return toTimesheet(updated, timesheetHourSplitService.split(
                timesheetEntryRepository.findForEmployee(updated.getEmployee().getId())
        ));
    }

    @Transactional
    public void deleteTimesheet(Long id) {
        TimesheetEntry entry = requireTimesheet(id);
        Long employeeId = entry.getEmployee().getId();
        timesheetEntryRepository.delete(entry);
        timesheetEntryRepository.flush();
        recalculateEmployee(employeeId);
    }

    private void applyTimesheet(
            TimesheetEntry entry,
            AdminTimesheetWriteRequest request,
            TimesheetStatus defaultStatus,
            AppUser admin,
            Long currentId
    ) {
        if (request.workDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Work date cannot be in the future.");
        }
        AppUser employee = appUserRepository.findById(request.employeeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select an employee."));
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a project."));
        TimesheetStatus status = parseTimesheetStatus(request.status(), defaultStatus);
        BigDecimal hours = request.hours().setScale(2, RoundingMode.HALF_UP);
        if (hours.compareTo(TimesheetHourSplitService.MIN_HOURS) < 0
                || hours.compareTo(TimesheetHourSplitService.DAILY_MAX_HOURS) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter working hours between 0.25 and 24.");
        }
        assertDailyCap(employee.getId(), request.workDate(), hours, currentId, status);

        entry.setEmployee(employee);
        entry.setProject(project);
        entry.setWorkDate(request.workDate());
        entry.setHours(hours);
        entry.setWorkDescription(request.workDescription().trim());
        entry.setStartMinute(null);
        entry.setEndMinute(null);
        entry.setStatus(status);
        String note = request.reviewNote() == null ? "" : request.reviewNote().trim();
        if (status == TimesheetStatus.SUBMITTED) {
            entry.setReviewedAt(null);
            entry.setReviewedBy(null);
            entry.setReviewNote(note.isEmpty() ? null : note);
        } else {
            entry.setReviewedAt(LocalDateTime.now());
            entry.setReviewedBy(admin);
            entry.setReviewNote(note.isEmpty() ? null : note);
        }
    }

    private void assertDailyCap(
            Long employeeId,
            LocalDate workDate,
            BigDecimal hours,
            Long currentId,
            TimesheetStatus status
    ) {
        if (status == TimesheetStatus.REJECTED) {
            return;
        }
        BigDecimal alreadyBooked = timesheetEntryRepository.findActiveForEmployeeOnDate(
                        employeeId,
                        workDate,
                        TimesheetStatus.REJECTED
                ).stream()
                .filter(existing -> currentId == null || !existing.getId().equals(currentId))
                .map(TimesheetEntry::getHours)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (alreadyBooked.add(hours).compareTo(TimesheetHourSplitService.DAILY_MAX_HOURS) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A day cannot exceed 24 working hours.");
        }
    }

    private void recalculateEmployee(Long employeeId) {
        List<TimesheetEntry> employeeEntries = timesheetEntryRepository.findForEmployee(employeeId);
        timesheetHourSplitService.apply(employeeEntries);
        timesheetEntryRepository.saveAll(employeeEntries);
    }

    private TimesheetEntry requireTimesheet(Long id) {
        return timesheetEntryRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Timesheet not found."));
    }

    private AppUser requireAdmin(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session expired. Please login again.");
        }
        return appUserRepository.findByUsernameIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session expired. Please login again."));
    }

    private TimesheetStatus parseTimesheetStatus(String status, TimesheetStatus defaultStatus) {
        if (status == null || status.isBlank()) {
            return defaultStatus;
        }
        try {
            return TimesheetStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be SUBMITTED, APPROVED, or REJECTED.");
        }
    }

    private void applyProject(Project project, ProjectRequest request, String code, boolean active) {
        project.setName(request.name().trim());
        project.setCode(code);
        if (request.description() != null) {
            String description = request.description().trim();
            project.setDescription(description.isEmpty() ? null : description);
        }
        project.setActive(active);
    }

    private void applyEmployee(AppUser employee, EmployeeWriteRequest request, String email) {
        String firstName = request.firstName().trim();
        String lastName = request.lastName().trim();
        employee.setFirstName(firstName);
        employee.setLastName(lastName);
        employee.setFullName((firstName + " " + lastName).trim());
        employee.setEmail(email);
        employee.setDesignation(request.designation().trim());
    }

    private String uniqueProjectCode(String name, String requestedCode, Long currentId) {
        String base = requestedCode == null || requestedCode.isBlank()
                ? slugCode(name)
                : normalizeCode(requestedCode);
        String candidate = base;
        int suffix = 2;
        while (true) {
            Optional<Project> existing = projectRepository.findByCodeIgnoreCase(candidate);
            if (existing.isEmpty() || (currentId != null && existing.get().getId().equals(currentId))) {
                return candidate;
            }
            String suffixText = "-" + suffix;
            int maxBase = Math.max(1, 40 - suffixText.length());
            candidate = base.substring(0, Math.min(base.length(), maxBase)) + suffixText;
            suffix++;
        }
    }

    private String slugCode(String name) {
        String slug = name.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isBlank()) {
            slug = "ENTITY";
        }
        return slug.length() > 40 ? slug.substring(0, 40) : slug;
    }

    private String nextEmployeeCode(Long id) {
        String code = "EMP-" + id;
        if (appUserRepository.existsByEmployeeCodeIgnoreCase(code)) {
            return "EMP-" + id + "-" + System.currentTimeMillis();
        }
        return code;
    }

    private boolean isManagedEmployee(AppUser user) {
        return user.getRoles().contains(UserRole.EMPLOYEE)
                && !user.getRoles().contains(UserRole.ADMIN)
                && !user.getRoles().contains(UserRole.HR);
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private TimesheetStatus parseDecision(String decision) {
        try {
            TimesheetStatus status = TimesheetStatus.valueOf(decision.trim().toUpperCase(Locale.ROOT));
            if (status == TimesheetStatus.SUBMITTED) {
                throw new IllegalArgumentException();
            }
            return status;
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Decision must be APPROVED or REJECTED.");
        }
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

    private EmployeeResponse toEmployee(AppUser employee) {
        List<ProjectResponse> projects = employee.getAssignedProjects().stream()
                .sorted(Comparator.comparing(Project::getName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toProject)
                .toList();
        return new EmployeeResponse(
                employee.getId(),
                employee.getEmployeeCode(),
                firstNameOf(employee),
                lastNameOf(employee),
                employee.getFullName(),
                employee.getEmail(),
                employee.getUsername(),
                employee.getDesignation(),
                employee.getDepartment(),
                employee.getPhone(),
                projects
        );
    }

    private String firstNameOf(AppUser employee) {
        if (employee.getFirstName() != null && !employee.getFirstName().isBlank()) {
            return employee.getFirstName();
        }
        String fullName = employee.getFullName() == null ? "" : employee.getFullName().trim();
        int space = fullName.indexOf(' ');
        return space < 0 ? fullName : fullName.substring(0, space);
    }

    private String lastNameOf(AppUser employee) {
        if (employee.getLastName() != null && !employee.getLastName().isBlank()) {
            return employee.getLastName();
        }
        String fullName = employee.getFullName() == null ? "" : employee.getFullName().trim();
        int space = fullName.indexOf(' ');
        return space < 0 ? "" : fullName.substring(space + 1).trim();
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

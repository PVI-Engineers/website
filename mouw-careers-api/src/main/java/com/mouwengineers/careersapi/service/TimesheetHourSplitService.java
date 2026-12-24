package com.mouwengineering.careersapi.service;

import com.mouwengineering.careersapi.model.TimesheetEntry;
import com.mouwengineering.careersapi.model.TimesheetStatus;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class TimesheetHourSplitService {

    public static final BigDecimal DAILY_MAX_HOURS = new BigDecimal("24.00");
    public static final BigDecimal WEEKLY_REGULAR_HOURS = new BigDecimal("40.00");
    public static final BigDecimal MIN_HOURS = new BigDecimal("0.25");

    public LocalDate weekStart(LocalDate date) {
        return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    public Map<Long, HourSplit> split(List<TimesheetEntry> entries) {
        Map<String, List<TimesheetEntry>> weeks = new HashMap<>();
        for (TimesheetEntry entry : entries) {
            if (entry.getId() == null || entry.getEmployee() == null || entry.getWorkDate() == null) {
                continue;
            }
            String key = entry.getEmployee().getId() + ":" + weekStart(entry.getWorkDate());
            weeks.computeIfAbsent(key, ignored -> new ArrayList<>()).add(entry);
        }

        Map<Long, HourSplit> splits = new HashMap<>();
        for (List<TimesheetEntry> weekEntries : weeks.values()) {
            weekEntries.sort(Comparator
                    .comparing(TimesheetEntry::getWorkDate)
                    .thenComparing(TimesheetEntry::getSubmittedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                    .thenComparing(TimesheetEntry::getId, Comparator.nullsLast(Comparator.naturalOrder())));

            BigDecimal used = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            for (TimesheetEntry entry : weekEntries) {
                if (entry.getStatus() == TimesheetStatus.REJECTED) {
                    splits.put(entry.getId(), HourSplit.zero());
                    continue;
                }
                BigDecimal hours = scale(entry.getHours());
                BigDecimal remainingRegular = WEEKLY_REGULAR_HOURS.subtract(used).max(BigDecimal.ZERO);
                BigDecimal regular = hours.min(remainingRegular);
                BigDecimal extra = hours.subtract(regular);
                splits.put(entry.getId(), new HourSplit(regular, extra));
                used = used.add(hours);
            }
        }
        return splits;
    }

    public void apply(List<TimesheetEntry> entries) {
        Map<Long, HourSplit> splits = split(entries);
        for (TimesheetEntry entry : entries) {
            HourSplit split = splits.getOrDefault(entry.getId(), HourSplit.zero());
            entry.setRegularHours(split.regularHours());
            entry.setExtraHours(split.extraHours());
        }
    }

    public HourSplit splitFor(TimesheetEntry entry, Map<Long, HourSplit> splits) {
        if (entry.getId() != null && splits.containsKey(entry.getId())) {
            return splits.get(entry.getId());
        }
        if (entry.getStatus() == TimesheetStatus.REJECTED) {
            return HourSplit.zero();
        }
        return new HourSplit(scale(entry.getHours()), BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
    }

    private BigDecimal scale(BigDecimal value) {
        return (value == null ? BigDecimal.ZERO : value).setScale(2, RoundingMode.HALF_UP);
    }

    public record HourSplit(BigDecimal regularHours, BigDecimal extraHours) {
        static HourSplit zero() {
            BigDecimal zero = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            return new HourSplit(zero, zero);
        }
    }
}

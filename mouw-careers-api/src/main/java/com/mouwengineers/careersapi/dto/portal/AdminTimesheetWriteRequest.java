package com.mouwengineering.careersapi.dto.portal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record AdminTimesheetWriteRequest(
        @NotNull Long employeeId,
        @NotNull Long projectId,
        @NotNull LocalDate workDate,
        @NotNull @DecimalMin("0.25") @DecimalMax("24.00") BigDecimal hours,
        @NotBlank @Size(max = 2000) String workDescription,
        String status,
        @Size(max = 500) String reviewNote
) {
}

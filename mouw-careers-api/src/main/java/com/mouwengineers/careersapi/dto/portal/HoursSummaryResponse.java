package com.mouwengineering.careersapi.dto.portal;

import java.math.BigDecimal;

public record HoursSummaryResponse(
        BigDecimal totalHours,
        BigDecimal pendingHours,
        BigDecimal approvedHours,
        BigDecimal rejectedHours,
        BigDecimal weekRegularHours,
        BigDecimal weekExtraHours,
        BigDecimal bonusHours,
        int entryCount
) {
}

package com.medicare.healthcare.dashboard.dto;

import java.time.LocalDate;

public record RecentVisitResponse(
    Long appointmentId,
    String doctorName,
    LocalDate date,
    String status
) {}
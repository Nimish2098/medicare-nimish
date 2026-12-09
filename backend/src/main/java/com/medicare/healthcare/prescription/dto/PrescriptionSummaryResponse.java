package com.medicare.healthcare.prescription.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PrescriptionSummaryResponse(
    Long id,
    Long appointmentId,
    String doctorName,
    LocalDate appointmentDate,
    LocalDateTime createdAt
) {}
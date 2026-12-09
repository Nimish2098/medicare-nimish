package com.medicare.healthcare.prescription.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PrescriptionResponse(
    Long id,
    Long appointmentId,
    Long doctorId,
    Long patientId,
    String notes,
    List<PrescriptionItemResponse> items,
    LocalDateTime createdAt
) {}


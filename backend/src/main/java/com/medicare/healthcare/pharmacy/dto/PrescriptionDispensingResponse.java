package com.medicare.healthcare.pharmacy.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PrescriptionDispensingResponse(
    Long prescriptionId,
    Long patientId,
    String patientName,
    Long doctorId,
    String doctorName,
    LocalDateTime createdAt,
    List<PrescriptionDispensingItemResponse> items
) {
}
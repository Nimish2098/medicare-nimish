package com.medicare.healthcare.prescription.dto;

public record PrescriptionItemResponse(
    Long id,
    Long medicineId,
    String medicineName,
    String dose,
    String frequency,
    String duration,
    Integer quantity
) {}

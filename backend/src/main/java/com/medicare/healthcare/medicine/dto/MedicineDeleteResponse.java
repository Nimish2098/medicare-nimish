package com.medicare.healthcare.medicine.dto;

public record MedicineDeleteResponse(
    Long id,
    Boolean isActive,
    String message
) {}
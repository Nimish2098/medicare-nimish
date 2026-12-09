package com.medicare.healthcare.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PrescriptionDispensingItemResponse(
    Long prescriptionItemId,
    Long medicineId,
    String medicineName,
    Integer prescribedQuantity,
    Long dispensedQuantity,
    Integer remainingQuantity,
    Integer availableStock,
    BigDecimal unitPrice,
    LocalDate expiryDate
) {
}
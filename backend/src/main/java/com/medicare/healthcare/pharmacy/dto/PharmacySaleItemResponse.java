package com.medicare.healthcare.pharmacy.dto;

import java.math.BigDecimal;

public record PharmacySaleItemResponse(
    Long id,
    Long medicineId,
    String medicineName,
    Integer quantity,
    BigDecimal unitPrice,
    BigDecimal lineTotal
) {
}
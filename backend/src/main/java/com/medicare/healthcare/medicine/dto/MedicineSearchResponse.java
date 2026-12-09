package com.medicare.healthcare.medicine.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MedicineSearchResponse(
    Long id,
    String name,
    String category,
    String description,
    BigDecimal price,
    Integer stock,
    LocalDate expiryDate,
    boolean lowStock,
    boolean outOfStock,
    boolean expired
) {
}

package com.medicare.healthcare.lab.dto;

import java.math.BigDecimal;

public record LabTestResponse(
    Long id,
    String name,
    String description,
    BigDecimal price,
    Integer turnaroundHours
) {
}

package com.medicare.healthcare.lab.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record LabTestCreateRequest(

    @NotBlank(message = "Test name is required")
    @Size(max = 150)
    String name,

    String description,

    @NotNull
    @DecimalMin(value = "0.00")
    @Digits(integer = 8, fraction = 2)
    BigDecimal price,

    @NotNull
    @Min(1)
    Integer turnaroundHours
) {
}

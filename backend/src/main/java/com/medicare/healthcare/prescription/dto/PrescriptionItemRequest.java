package com.medicare.healthcare.prescription.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PrescriptionItemRequest(

    @NotNull
    Long medicineId,

    @NotBlank
    @Size(max = 100)
    String dose,

    @NotBlank
    @Size(max = 100)
    String frequency,

    @NotBlank
    @Size(max = 100)
    String duration,

    @NotNull
    @Min(1)
    Integer quantity

) {}

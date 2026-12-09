package com.medicare.healthcare.pharmacy.dto;


import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PharmacySaleItemRequest(

    @NotNull
    Long prescriptionItemId,

    @NotNull
    @Min(1)
    Integer quantity

) {
}
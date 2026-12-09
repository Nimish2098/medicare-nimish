package com.medicare.healthcare.pharmacy.dto;


import com.medicare.healthcare.pharmacy.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record PharmacySaleCreateRequest(

    @NotNull
    Long prescriptionId,

    @NotNull
    PaymentMethod paymentMethod,

    @NotEmpty
    List<@Valid PharmacySaleItemRequest> items

) {
}
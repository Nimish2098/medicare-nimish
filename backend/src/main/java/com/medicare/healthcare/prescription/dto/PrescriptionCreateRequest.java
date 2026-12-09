package com.medicare.healthcare.prescription.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record PrescriptionCreateRequest(

    @NotNull
    Long appointmentId,

    @Size(max = 5000)
    String notes,

    @NotEmpty
    List<@Valid PrescriptionItemRequest> items

) {}

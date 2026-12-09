package com.medicare.healthcare.lab.dto;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record LabBookingCreateRequest(

    @NotNull(message = "Lab test ID is required")
    Long labTestId,

    @NotNull(message = "Booking date is required")
    @FutureOrPresent(message = "Booking date cannot be in the past")
    LocalDate bookingDate,

    @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
    String notes
) {
}


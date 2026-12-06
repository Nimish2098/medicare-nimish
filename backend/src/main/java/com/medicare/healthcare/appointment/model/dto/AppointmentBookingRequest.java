package com.medicare.healthcare.appointment.model.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentBookingRequest(

    @NotNull
    Long doctorId,

    @NotNull
    @FutureOrPresent
    LocalDate appointmentDate,

    @NotNull
    LocalTime slotTime,

    @NotBlank
    @Size(max = 1000)
    String reason

) {
}
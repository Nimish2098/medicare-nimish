package com.medicare.healthcare.appointment.model.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentRescheduleRequest(

    @NotNull
    @FutureOrPresent
    LocalDate appointmentDate,

    @NotNull
    LocalTime slotTime

) {
}
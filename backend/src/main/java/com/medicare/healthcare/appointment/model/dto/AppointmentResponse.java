package com.medicare.healthcare.appointment.model.dto;


import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record AppointmentResponse(
    Long id,
    Long doctorId,
    String doctorName,
    String specialization,
    LocalDate appointmentDate,
    LocalTime slotTime,
    LocalTime endTime,
    String reason,
    AppointmentStatus status,
    LocalDateTime createdAt
) {
}
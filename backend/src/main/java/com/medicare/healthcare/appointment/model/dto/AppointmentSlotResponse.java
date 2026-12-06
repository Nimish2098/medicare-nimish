package com.medicare.healthcare.appointment.model.dto;

import java.time.LocalTime;

public record AppointmentSlotResponse(
    LocalTime startTime,
    LocalTime endTime,
    String status
) {
}
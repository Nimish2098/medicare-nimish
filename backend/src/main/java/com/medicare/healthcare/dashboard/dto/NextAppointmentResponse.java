package com.medicare.healthcare.dashboard.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record NextAppointmentResponse(
    Long appointmentId,
    String doctorName,
    LocalDate date,
    LocalTime time
) {}

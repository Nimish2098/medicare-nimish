package com.medicare.healthcare.appointment.model.dto;

import java.time.LocalDate;
import java.util.List;

public record DoctorSlotsResponse(
    Long doctorId,
    LocalDate date,
    List<AppointmentSlotResponse> slots
) {
}
package com.medicare.healthcare.doctor.model.dto.response;

import java.time.LocalDate;

public record DoctorPatientResponse(
    Long patientId,
    String name,
    Integer age,
    String gender,
    String bloodGroup,
    LocalDate lastAppointmentDate,
    Long totalAppointments
) {}
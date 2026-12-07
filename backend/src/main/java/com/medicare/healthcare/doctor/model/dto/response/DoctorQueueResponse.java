package com.medicare.healthcare.doctor.model.dto.response;

import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalTime;

public record DoctorQueueResponse(

    Long appointmentId,

    LocalDate appointmentDate,

    LocalTime slotTime,

    LocalTime endTime,

    AppointmentStatus status,

    String reason,

    PatientSummary patient

) {

  public record PatientSummary(
      Long patientId,
      String name,
      Integer age,
      String bloodGroup
  ) {
  }
}
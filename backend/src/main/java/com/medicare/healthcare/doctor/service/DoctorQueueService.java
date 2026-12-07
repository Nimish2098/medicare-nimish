package com.medicare.healthcare.doctor.service;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.repository.AppointmentRepository;
import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.doctor.model.dto.response.DoctorQueueResponse;
import com.medicare.healthcare.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DoctorQueueService {

  private static final int SLOT_DURATION_MINUTES = 30;

  private static final ZoneId APP_ZONE =
      ZoneId.of("Asia/Kolkata");

  private final DoctorRepository doctorRepository;
  private final AppointmentRepository appointmentRepository;

  public List<DoctorQueueResponse> getTodayQueue(String email) {

    Doctor doctor = doctorRepository
        .findByUserEmailIgnoreCase(email)
        .orElseThrow(() ->
                         new ResourceNotFoundException(
                             "Doctor profile not found"
                         )
        );

    LocalDate today = LocalDate.now(APP_ZONE);

    List<Appointment> appointments =
        appointmentRepository
            .findByDoctor_IdAndAppointmentDateOrderBySlotTimeAsc(
                doctor.getId(),
                today
            );

    return appointments.stream()
                       .map(this::toResponse)
                       .toList();
  }

  private DoctorQueueResponse toResponse(Appointment appointment) {

    var patient = appointment.getPatient();

    return new DoctorQueueResponse(
        appointment.getId(),
        appointment.getAppointmentDate(),
        appointment.getSlotTime(),
        appointment.getSlotTime().plusMinutes(
            SLOT_DURATION_MINUTES
        ),
        appointment.getStatus(),
        appointment.getReason(),
        new DoctorQueueResponse.PatientSummary(
            patient.getId(),
            patient.getUser().getName(),
            patient.getAge(),
            patient.getBloodGroup()
        )
    );
  }
}
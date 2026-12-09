package com.medicare.healthcare.appointment.service;

import com.medicare.healthcare.appointment.exception.AppointmentConflictException;
import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.dto.AppointmentBookingRequest;
import com.medicare.healthcare.appointment.model.dto.AppointmentRescheduleRequest;
import com.medicare.healthcare.appointment.model.dto.AppointmentResponse;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
import com.medicare.healthcare.appointment.repository.AppointmentRepository;
import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.doctor.repository.DoctorRepository;
import com.medicare.healthcare.role.patient.model.Patient;
import com.medicare.healthcare.role.patient.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

  private static final int SLOT_DURATION_MINUTES = 30;
  private static final ZoneId APP_ZONE = ZoneId.of("Asia/Kolkata");

  private final AppointmentRepository appointmentRepository;
  private final DoctorRepository doctorRepository;
  private final PatientRepository patientRepository;

  private final AppointmentSlotService appointmentSlotService;

  @Transactional
  public AppointmentResponse bookAppointment(
      String email,
      AppointmentBookingRequest request
  ) {

    Patient patient = patientRepository.findByUserEmailIgnoreCase(email)
                                       .orElseThrow(() ->
                                                        new ResourceNotFoundException("Patient profile not found"));

    Doctor doctor = doctorRepository.findById(request.doctorId())
                                    .orElseThrow(() ->
                                                     new ResourceNotFoundException("Doctor not found"));

    if (!doctor.isAvailable() || !doctor.getUser().isActive()) {
      throw new IllegalArgumentException("Doctor is not available");
    }

    validateDateAndTime(request.appointmentDate(), request.slotTime());

    validateSlot(
        doctor.getId(),
        request.appointmentDate(),
        request.slotTime()
    );

    validatePatientOverlap(
        patient.getId(),
        request.appointmentDate(),
        request.slotTime()
    );

    Appointment appointment = new Appointment();
    appointment.setPatient(patient);
    appointment.setDoctor(doctor);
    appointment.setAppointmentDate(request.appointmentDate());
    appointment.setSlotTime(request.slotTime());
    appointment.setReason(request.reason().trim());
    appointment.setStatus(AppointmentStatus.BOOKED);

    try {
      Appointment saved = appointmentRepository.saveAndFlush(appointment);
      return toResponse(saved);
    } catch (DataIntegrityViolationException exception) {
      throw new AppointmentConflictException(
          "This appointment slot has already been booked"
      );
    }
  }

  private void validateDateAndTime(LocalDate date, LocalTime time) {

    LocalDateTime requestedDateTime = LocalDateTime.of(date, time);
    LocalDateTime now = LocalDateTime.now(APP_ZONE);

    if (requestedDateTime.isBefore(now)) {
      throw new IllegalArgumentException(
          "Cannot book an appointment in the past"
      );
    }
  }

  private void validateSlot(
      Long doctorId,
      LocalDate date,
      LocalTime requestedTime
  ) {

    var response = appointmentSlotService.getAvailableSlots(doctorId, date);

    boolean available = response.slots().stream()
                                .anyMatch(slot ->
                                              slot.startTime().equals(requestedTime)
                                              && slot.status().equals("AVAILABLE")
                                );

    if (!available) {
      throw new AppointmentConflictException(
          "Selected appointment slot is not available"
      );
    }
  }

  private void validatePatientOverlap(
      Long patientId,
      LocalDate date,
      LocalTime requestedStart
  ) {

    LocalTime requestedEnd =
        requestedStart.plusMinutes(SLOT_DURATION_MINUTES);

    List<Appointment> existingAppointments =
        appointmentRepository
            .findByPatient_IdAndAppointmentDateAndStatusNot(
                patientId,
                date,
                AppointmentStatus.CANCELLED
            );

    boolean overlaps = existingAppointments.stream()
                                           .anyMatch(existing -> {
                                             LocalTime existingStart = existing.getSlotTime();
                                             LocalTime existingEnd =
                                                 existingStart.plusMinutes(SLOT_DURATION_MINUTES);

                                             return requestedStart.isBefore(existingEnd)
                                                    && existingStart.isBefore(requestedEnd);
                                           });

    if (overlaps) {
      throw new AppointmentConflictException(
          "You already have another appointment during this time"
      );
    }

  }
  @Transactional(readOnly = true)
  public List<AppointmentResponse> getMyAppointments(
      String email,
      String filter
  ) {
    List<Appointment> appointments =
        appointmentRepository
            .findByPatient_User_EmailIgnoreCaseOrderByAppointmentDateDescSlotTimeDesc(
                email
            );

    LocalDateTime now = LocalDateTime.now(APP_ZONE);

    return appointments.stream()
                       .filter(appointment -> {
                         LocalDateTime appointmentDateTime =
                             LocalDateTime.of(
                                 appointment.getAppointmentDate(),
                                 appointment.getSlotTime()
                             );

                         return switch (filter.toLowerCase()) {
                           case "upcoming" ->
                               !appointmentDateTime.isBefore(now)
                               && appointment.getStatus()
                                  != AppointmentStatus.CANCELLED;

                           case "past" ->
                               appointmentDateTime.isBefore(now)
                               || appointment.getStatus()
                                  == AppointmentStatus.COMPLETED
                               || appointment.getStatus()
                                  == AppointmentStatus.NO_SHOW;

                           default -> throw new IllegalArgumentException(
                               "Invalid filter. Use upcoming or past"
                           );
                         };
                       })
                       .map(this::toResponse)
                       .toList();
  }
  @Transactional
  public AppointmentResponse cancelAppointment(
      String email,
      Long appointmentId
  ) {
    Appointment appointment = getPatientAppointment(
        email,
        appointmentId
    );

    if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
      throw new IllegalArgumentException(
          "Completed appointments cannot be cancelled"
      );
    }

    if (appointment.getStatus() != AppointmentStatus.BOOKED) {
      throw new IllegalArgumentException(
          "Only booked appointments can be cancelled"
      );
    }

    appointment.setStatus(AppointmentStatus.CANCELLED);

    Appointment saved = appointmentRepository.save(appointment);

    return toResponse(saved);
  }
  @Transactional
  public AppointmentResponse rescheduleAppointment(
      String email,
      Long appointmentId,
      AppointmentRescheduleRequest request
  ) {
    Appointment appointment = getPatientAppointment(
        email,
        appointmentId
    );

    if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
      throw new IllegalArgumentException(
          "Completed appointments cannot be rescheduled"
      );
    }

    if (appointment.getStatus() != AppointmentStatus.BOOKED) {
      throw new IllegalArgumentException(
          "Only booked appointments can be rescheduled"
      );
    }

    LocalDate newDate = request.appointmentDate();
    LocalTime newTime = request.slotTime();

    validateDateAndTime(newDate, newTime);

    // Rescheduling to the existing slot requires no database update.
    if (appointment.getAppointmentDate().equals(newDate)
        && appointment.getSlotTime().equals(newTime)) {
      return toResponse(appointment);
    }

    Long doctorId = appointment.getDoctor().getId();

    // Validate the selected doctor's new slot.
    validateSlot(doctorId, newDate, newTime);

    // Check whether the patient has another overlapping appointment.
    validatePatientOverlapExcludingCurrent(
        appointment.getPatient().getId(),
        appointmentId,
        newDate,
        newTime
    );

    appointment.setAppointmentDate(newDate);
    appointment.setSlotTime(newTime);

    try {
      Appointment saved = appointmentRepository.saveAndFlush(appointment);
      return toResponse(saved);
    } catch (DataIntegrityViolationException exception) {
      throw new AppointmentConflictException(
          "The selected appointment slot has already been booked"
      );
    }
  }
  private void validatePatientOverlapExcludingCurrent(
      Long patientId,
      Long currentAppointmentId,
      LocalDate date,
      LocalTime requestedStart
  ) {
    LocalTime requestedEnd =
        requestedStart.plusMinutes(SLOT_DURATION_MINUTES);

    List<Appointment> existingAppointments =
        appointmentRepository
            .findByPatient_IdAndAppointmentDateAndStatusNot(
                patientId,
                date,
                AppointmentStatus.CANCELLED
            );

    boolean overlaps = existingAppointments.stream()
                                           .filter(existing ->
                                                       !existing.getId().equals(currentAppointmentId))
                                           .anyMatch(existing -> {
                                             LocalTime existingStart = existing.getSlotTime();

                                             LocalTime existingEnd =
                                                 existingStart.plusMinutes(SLOT_DURATION_MINUTES);

                                             return requestedStart.isBefore(existingEnd)
                                                    && existingStart.isBefore(requestedEnd);
                                           });

    if (overlaps) {
      throw new AppointmentConflictException(
          "You already have another appointment during this time"
      );
    }
  }
  private Appointment getPatientAppointment(
      String email,
      Long appointmentId
  ) {
    Appointment appointment = appointmentRepository.findById(appointmentId)
                                                   .orElseThrow(() ->
                                                                    new ResourceNotFoundException("Appointment not found"));

    if (!appointment.getPatient().getUser().getEmail()
                    .equalsIgnoreCase(email)) {
      // Return 404 rather than revealing another patient's appointment.
      throw new ResourceNotFoundException("Appointment not found");
    }

    return appointment;
  }
  @Transactional
  public AppointmentResponse completeAppointment(Long appointmentId, String doctorEmail) {
    return updateVisitStatus(
        appointmentId,
        doctorEmail,
        AppointmentStatus.COMPLETED
    );
  }

  @Transactional
  public AppointmentResponse markNoShow(Long appointmentId, String doctorEmail) {
    return updateVisitStatus(
        appointmentId,
        doctorEmail,
        AppointmentStatus.NO_SHOW
    );
  }

  private AppointmentResponse updateVisitStatus(
      Long appointmentId,
      String doctorEmail,
      AppointmentStatus targetStatus
  ) {
    Appointment appointment = appointmentRepository
        .findByIdForStatusUpdate(appointmentId)
        .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

    // Verify that the authenticated doctor owns this appointment.
    if (!appointment.getDoctor().getUser().getEmail()
                    .equalsIgnoreCase(doctorEmail)) {
      throw new AccessDeniedException("You cannot update another doctor's appointment");
    }

    // Only BOOKED appointments can transition to a visit outcome.
    if (appointment.getStatus() != AppointmentStatus.BOOKED) {
      throw new IllegalStateException(
          "Only booked appointments can be completed or marked as no-show"
      );
    }

    LocalDateTime appointmentDateTime = LocalDateTime.of(
        appointment.getAppointmentDate(),
        appointment.getSlotTime()
    );

    if (appointmentDateTime.isAfter(LocalDateTime.now())) {
      throw new IllegalStateException(
          "Future appointments cannot be marked as completed or no-show"
      );
    }

    appointment.setStatus(targetStatus);

    return toResponse(appointment);
  }

  private AppointmentResponse toResponse(Appointment appointment) {

    return new AppointmentResponse(
        appointment.getId(),
        appointment.getDoctor().getId(),
        appointment.getDoctor().getUser().getName(),
        appointment.getDoctor().getSpecialization(),
        appointment.getAppointmentDate(),
        appointment.getSlotTime(),
        appointment.getSlotTime().plusMinutes(SLOT_DURATION_MINUTES),
        appointment.getReason(),
        appointment.getStatus(),
        appointment.getCreatedAt()
    );
  }
}
package com.medicare.healthcare.appointment.service;


import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.dto.AppointmentSlotResponse;
import com.medicare.healthcare.appointment.model.dto.DoctorSlotsResponse;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
import com.medicare.healthcare.appointment.repository.AppointmentRepository;
import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AppointmentSlotService {

  private static final int SLOT_DURATION_MINUTES = 30;

  private static final DateTimeFormatter TIME_FORMATTER =
      DateTimeFormatter.ofPattern("HH:mm");

  private final DoctorRepository doctorRepository;
  private final AppointmentRepository appointmentRepository;

  public DoctorSlotsResponse getAvailableSlots(Long doctorId, LocalDate date) {

    Doctor doctor = doctorRepository.findById(doctorId)
                                    .orElseThrow(() ->
                                                     new ResourceNotFoundException("Doctor not found"));

    if (!doctor.isAvailable() || !doctor.getUser().isActive()) {
      throw new IllegalArgumentException(
          "Doctor is currently unavailable");
    }

    DayOfWeek dayOfWeek = date.getDayOfWeek();
    String day = dayOfWeek.name();

    Map<String, List<String>> timings = doctor.getTimings();

    List<String> workingIntervals = timings.get(day);

    if (workingIntervals == null || workingIntervals.isEmpty()) {
      return new DoctorSlotsResponse(doctorId, date, List.of());
    }

    List<Appointment> appointments =
        appointmentRepository
            .findByDoctor_IdAndAppointmentDateOrderBySlotTimeAsc(
                doctorId, date
            );

    List<AppointmentSlotResponse> slots = new ArrayList<>();

    for (String interval : workingIntervals) {

      String[] times = interval.split("-");

      if (times.length != 2) {
        throw new IllegalStateException(
            "Invalid doctor timing configuration: " + interval);
      }

      LocalTime start = parseTime(times[0]);
      LocalTime end = parseTime(times[1]);

      if (!start.isBefore(end)) {
        throw new IllegalStateException(
            "Doctor timing start must be before end: " + interval);
      }

      LocalTime current = start;

      while (!current.plusMinutes(SLOT_DURATION_MINUTES).isAfter(end)) {

        LocalTime slotStart = current;
        LocalTime slotEnd =
            slotStart.plusMinutes(SLOT_DURATION_MINUTES);

        boolean booked = appointments.stream()
                                     .anyMatch(appointment ->
                                                   appointment.getStatus() != AppointmentStatus.CANCELLED
                                                   && appointment.getSlotTime().equals(slotStart)
                                     );

        slots.add(new AppointmentSlotResponse(
            slotStart,
            slotEnd,
            booked ? "BOOKED" : "AVAILABLE"
        ));

        current = slotEnd;
      }
    }

    return new DoctorSlotsResponse(doctorId, date, slots);
  }

  private LocalTime parseTime(String value) {
    try {
      return LocalTime.parse(value.trim(), TIME_FORMATTER);
    } catch (DateTimeParseException exception) {
      throw new IllegalStateException(
          "Invalid time format in doctor timings: " + value);
    }
  }
}
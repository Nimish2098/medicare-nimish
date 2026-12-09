package com.medicare.healthcare.appointment.controller;

import com.medicare.healthcare.appointment.model.dto.AppointmentBookingRequest;
import com.medicare.healthcare.appointment.model.dto.AppointmentRescheduleRequest;
import com.medicare.healthcare.appointment.model.dto.AppointmentResponse;
import com.medicare.healthcare.appointment.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

  private final AppointmentService appointmentService;

  @PostMapping
  @PreAuthorize("hasRole('PATIENT')")
  public AppointmentResponse bookAppointment(
      @Valid @RequestBody AppointmentBookingRequest request,
      Authentication authentication
  ) {
    return appointmentService.bookAppointment(
        authentication.getName(),
        request
    );
  }
  @GetMapping("/my")
  @PreAuthorize("hasRole('PATIENT')")
  public List<AppointmentResponse> getMyAppointments(
      @RequestParam(defaultValue = "upcoming") String filter,
      Authentication authentication
  ) {
    return appointmentService.getMyAppointments(
        authentication.getName(),
        filter
    );
  }
  @PutMapping("/{appointmentId}/cancel")
  @PreAuthorize("hasRole('PATIENT')")
  public AppointmentResponse cancelAppointment(
      @PathVariable Long appointmentId,
      Authentication authentication
  ) {
    return appointmentService.cancelAppointment(
        authentication.getName(),
        appointmentId
    );
  }
  @PutMapping("/{appointmentId}/reschedule")
  @PreAuthorize("hasRole('PATIENT')")
  public AppointmentResponse rescheduleAppointment(
      @PathVariable Long appointmentId,
      @Valid @RequestBody AppointmentRescheduleRequest request,
      Authentication authentication
  ) {
    return appointmentService.rescheduleAppointment(
        authentication.getName(),
        appointmentId,
        request
    );
  }
  @PutMapping("/{appointmentId}/complete")
  @PreAuthorize("hasRole('DOCTOR')")
  public ResponseEntity<AppointmentResponse> completeAppointment(
      @PathVariable Long appointmentId,
      Authentication authentication
  ) {
    AppointmentResponse response = appointmentService.completeAppointment(
        appointmentId,
        authentication.getName()
    );

    return ResponseEntity.ok(response);
  }

  @PutMapping("/{appointmentId}/no-show")
  @PreAuthorize("hasRole('DOCTOR')")
  public ResponseEntity<AppointmentResponse> markNoShow(
      @PathVariable Long appointmentId,
      Authentication authentication
  ) {
    AppointmentResponse response = appointmentService.markNoShow(
        appointmentId,
        authentication.getName()
    );

    return ResponseEntity.ok(response);
  }
}
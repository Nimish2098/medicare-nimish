package com.medicare.healthcare.appointment.controller;

import com.medicare.healthcare.appointment.model.dto.DoctorSlotsResponse;
import com.medicare.healthcare.appointment.service.AppointmentSlotService;
import jakarta.validation.constraints.FutureOrPresent;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/doctors")
@RequiredArgsConstructor
@Validated
public class DoctorSlotController {

  private final AppointmentSlotService appointmentSlotService;

  @GetMapping("/{doctorId}/slots")
  public DoctorSlotsResponse getAvailableSlots(
      @PathVariable Long doctorId,
      @RequestParam
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
      @FutureOrPresent
      LocalDate date
  ) {
    return appointmentSlotService.getAvailableSlots(doctorId, date);
  }
}
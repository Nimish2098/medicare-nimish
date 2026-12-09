package com.medicare.healthcare.lab.controller;

import com.medicare.healthcare.lab.dto.LabBookingCreateRequest;
import com.medicare.healthcare.lab.dto.LabBookingResponse;
import com.medicare.healthcare.lab.dto.LabBookingStatusUpdateRequest;
import com.medicare.healthcare.lab.service.LabBookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/lab-bookings")
public class LabBookingController {

  private final LabBookingService labBookingService;

  public LabBookingController(LabBookingService labBookingService) {
    this.labBookingService = labBookingService;
  }

  // Patient books a lab test
  @PostMapping
  @PreAuthorize("hasRole('PATIENT')")
  public ResponseEntity<LabBookingResponse> createBooking(
      @Valid @RequestBody LabBookingCreateRequest request,
      Authentication authentication
  ) {
    LabBookingResponse response =
        labBookingService.createBooking(
            authentication.getName(),
            request
        );

    return ResponseEntity
        .status(HttpStatus.CREATED)
        .body(response);
  }

  // Patient views only their own bookings
  @GetMapping("/my")
  @PreAuthorize("hasRole('PATIENT')")
  public ResponseEntity<List<LabBookingResponse>> getMyBookings(
      Authentication authentication
  ) {
    return ResponseEntity.ok(
        labBookingService.getMyBookings(authentication.getName())
    );
  }
  @PatchMapping("/{bookingId}/status")
  public LabBookingResponse updateStatus(
      @PathVariable Long bookingId,
      @Valid @RequestBody LabBookingStatusUpdateRequest request
  ) {
    return labBookingService.updateBookingStatus(
        bookingId,
        request.status()
    );
  }
}

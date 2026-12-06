package com.medicare.healthcare.role.doctor.controller;

import com.medicare.healthcare.role.doctor.model.dto.request.AdminCreateDoctorRequest;
import com.medicare.healthcare.role.doctor.model.dto.request.AdminUpdateDoctorRequest;
import com.medicare.healthcare.role.doctor.model.dto.request.DoctorAvailabilityRequest;
import com.medicare.healthcare.role.doctor.model.dto.response.DoctorResponse;
import com.medicare.healthcare.role.doctor.service.AdminDoctorService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/doctors")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDoctorController {

  private final AdminDoctorService adminDoctorService;

  public AdminDoctorController(
      AdminDoctorService adminDoctorService
  ) {
    this.adminDoctorService = adminDoctorService;
  }

  @PostMapping
  public ResponseEntity<DoctorResponse> createDoctor(
      @Valid @RequestBody AdminCreateDoctorRequest request
  ) {
    DoctorResponse response =
        adminDoctorService.createDoctor(request);

    return ResponseEntity
        .status(HttpStatus.CREATED)
        .body(response);
  }

  @PutMapping("/{doctorId}")
  public ResponseEntity<DoctorResponse> updateDoctor(
      @PathVariable Long doctorId,
      @Valid @RequestBody AdminUpdateDoctorRequest request
  ) {
    return ResponseEntity.ok(
        adminDoctorService.updateDoctor(doctorId, request)
    );
  }

  @PatchMapping("/{doctorId}/availability")
  public ResponseEntity<DoctorResponse> updateAvailability(
      @PathVariable Long doctorId,
      @Valid @RequestBody DoctorAvailabilityRequest request
  ) {
    return ResponseEntity.ok(
        adminDoctorService.updateAvailability(
            doctorId,
            request.available()
        )
    );
  }
}

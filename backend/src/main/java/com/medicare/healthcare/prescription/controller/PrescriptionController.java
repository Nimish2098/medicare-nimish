package com.medicare.healthcare.prescription.controller;


import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.prescription.dto.PrescriptionCreateRequest;
import com.medicare.healthcare.prescription.dto.PrescriptionDetailResponse;
import com.medicare.healthcare.prescription.dto.PrescriptionResponse;
import com.medicare.healthcare.prescription.dto.PrescriptionSummaryResponse;
import com.medicare.healthcare.prescription.service.PrescriptionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/prescriptions")
@PreAuthorize("hasRole('DOCTOR')")
public class PrescriptionController {

  private final PrescriptionService prescriptionService;

  public PrescriptionController(
      PrescriptionService prescriptionService
  ) {
    this.prescriptionService = prescriptionService;
  }

  @PostMapping
  public ResponseEntity<PrescriptionResponse> createPrescription(
      @Valid @RequestBody PrescriptionCreateRequest request,
      Authentication authentication
  ) {

    PrescriptionResponse response =
        prescriptionService.createPrescription(
            authentication.getName(),
            request
        );

    return ResponseEntity
        .status(HttpStatus.CREATED)
        .body(response);
  }
  @GetMapping("/my")
  @PreAuthorize("hasRole('PATIENT')")
  public ResponseEntity<List<PrescriptionSummaryResponse>> getMyPrescriptions(
      Authentication authentication
  ) {
    List<PrescriptionSummaryResponse> response =
        prescriptionService.getMyPrescriptions(
            authentication.getName()
        );

    return ResponseEntity.ok(response);
  }
  @GetMapping("/{prescriptionId}")
  @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
  public ResponseEntity<PrescriptionDetailResponse> getPrescriptionDetails(
      @PathVariable Long prescriptionId,
      Authentication authentication
  ) {
    PrescriptionDetailResponse response =
        prescriptionService.getPrescriptionDetails(
            prescriptionId,
            authentication.getName(),
            authentication.getAuthorities().stream()
                          .findFirst()
                          .orElseThrow()
                          .getAuthority()
                          .replace("ROLE_", "")
                          .equals("PATIENT")
            ? Role.PATIENT
            : Role.DOCTOR
        );

    return ResponseEntity.ok(response);
  }
}
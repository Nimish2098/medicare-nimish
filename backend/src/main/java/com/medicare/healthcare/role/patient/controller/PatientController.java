package com.medicare.healthcare.role.patient.controller;

import com.medicare.healthcare.role.patient.model.dto.PatientProfileRequest;
import com.medicare.healthcare.role.patient.model.dto.PatientProfileResponse;
import com.medicare.healthcare.role.patient.service.PatientService;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {

  private final PatientService patientService;

  public PatientController(PatientService patientService) {
    this.patientService = patientService;
  }

  @GetMapping("/me")
  public ResponseEntity<PatientProfileResponse> getMyProfile(
      Authentication authentication
  ) {

    return ResponseEntity.ok(
        patientService.getMyProfile(
            authentication.getName()
        )
    );
  }

  @PutMapping("/me")
  public ResponseEntity<PatientProfileResponse> updateMyProfile(
      Authentication authentication,
      @Valid @RequestBody PatientProfileRequest request
  ) {

    return ResponseEntity.ok(
        patientService.updateMyProfile(
            authentication.getName(),
            request
        )
    );
  }
}

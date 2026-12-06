package com.medicare.healthcare.role.doctor.controller;



import com.medicare.healthcare.role.doctor.model.dto.request.DoctorProfileUpdateRequest;
import com.medicare.healthcare.role.doctor.model.dto.response.DoctorResponse;
import com.medicare.healthcare.role.doctor.service.DoctorService;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/doctors")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {

  private final DoctorService doctorService;

  public DoctorController(DoctorService doctorService) {
    this.doctorService = doctorService;
  }

  @GetMapping("/me")
  public ResponseEntity<DoctorResponse> getMyProfile(
      Authentication authentication
  ) {
    return ResponseEntity.ok(
        doctorService.getMyProfile(authentication.getName())
    );
  }

  @PutMapping("/me")
  public ResponseEntity<DoctorResponse> updateMyProfile(
      Authentication authentication,
      @Valid @RequestBody DoctorProfileUpdateRequest request
  ) {
    return ResponseEntity.ok(
        doctorService.updateMyProfile(
            authentication.getName(),
            request
        )
    );
  }
}

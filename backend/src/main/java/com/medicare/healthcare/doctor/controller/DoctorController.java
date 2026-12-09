package com.medicare.healthcare.doctor.controller;



import com.medicare.healthcare.doctor.model.dto.request.DoctorProfileUpdateRequest;
import com.medicare.healthcare.doctor.model.dto.response.DoctorPatientResponse;
import com.medicare.healthcare.doctor.model.dto.response.DoctorQueueResponse;
import com.medicare.healthcare.doctor.model.dto.response.DoctorResponse;
import com.medicare.healthcare.doctor.service.DoctorPatientService;
import com.medicare.healthcare.doctor.service.DoctorQueueService;
import com.medicare.healthcare.doctor.service.DoctorService;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctors")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {

  private final DoctorService doctorService;
  private final DoctorPatientService doctorPatientService;
  private final DoctorQueueService doctorQueueService;
  public DoctorController(DoctorService doctorService,
                          DoctorPatientService doctorPatientService,
                          DoctorQueueService doctorQueueService
  ) {

    this.doctorService = doctorService;
    this.doctorPatientService = doctorPatientService;
    this.doctorQueueService = doctorQueueService;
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

  @GetMapping("/me/patients")
  public ResponseEntity<List<DoctorPatientResponse>> getMyPatients(
      Authentication authentication
  ){
    return ResponseEntity.ok(
        doctorPatientService.getMyPatients(authentication.getName())
    );
  }

  @GetMapping("/me/queue")
  public ResponseEntity<List<DoctorQueueResponse>>getTodayQueue(
      Authentication authentication
  ){
    return ResponseEntity.ok(
        doctorQueueService.getTodayQueue(authentication.getName())
    );
  }
}

package com.medicare.healthcare.role.doctor.controller;

import com.medicare.healthcare.role.doctor.model.dto.response.DoctorPublicResponse;
import com.medicare.healthcare.role.doctor.service.DoctorSearchService;
import jakarta.validation.constraints.Min;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/doctors")
@Validated
public class PublicDoctorController {

  private final DoctorSearchService doctorSearchService;

  public PublicDoctorController(
      DoctorSearchService doctorSearchService
  ) {
    this.doctorSearchService = doctorSearchService;
  }

  @GetMapping
  public ResponseEntity<Page<DoctorPublicResponse>> searchDoctors(

      @RequestParam(required = false)
      String query,

      @RequestParam(required = false)
      String specialization,

      @RequestParam(required = false)
      @Min(0)
      Integer minExperience,

      @RequestParam(required = false)
      BigDecimal minRating,

      @RequestParam(required = false)
      BigDecimal minFee,

      @RequestParam(required = false)
      BigDecimal maxFee,

      @RequestParam(defaultValue = "rating")
      String sortBy,

      @RequestParam(defaultValue = "desc")
      String direction,

      @RequestParam(defaultValue = "0")
      @Min(0)
      int page
  ) {
    return ResponseEntity.ok(
        doctorSearchService.searchDoctors(
            query,
            specialization,
            minExperience,
            minRating,
            minFee,
            maxFee,
            sortBy,
            direction,
            page
        )
    );
  }

  @GetMapping("/{doctorId}")
  public ResponseEntity<DoctorPublicResponse> getDoctorProfile(
      @PathVariable Long doctorId
  ) {
    return ResponseEntity.ok(
        doctorSearchService.getDoctorProfile(doctorId)
    );
  }
}

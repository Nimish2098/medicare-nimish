package com.medicare.healthcare.pharmacy.controller;

import com.medicare.healthcare.pharmacy.dto.PharmacySaleCreateRequest;
import com.medicare.healthcare.pharmacy.dto.PharmacySaleHistoryResponse;
import com.medicare.healthcare.pharmacy.dto.PharmacySaleResponse;
import com.medicare.healthcare.pharmacy.dto.PharmacySaleSummaryResponse;
import com.medicare.healthcare.pharmacy.dto.PrescriptionDispensingResponse;
import com.medicare.healthcare.pharmacy.entity.PaymentMethod;
import com.medicare.healthcare.pharmacy.entity.PaymentStatus;
import com.medicare.healthcare.pharmacy.service.PharmacySaleService;

import jakarta.validation.Valid;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/pharmacy")
public class PharmacySaleController {

  private final PharmacySaleService pharmacySaleService;

  public PharmacySaleController(
      PharmacySaleService pharmacySaleService
  ) {
    this.pharmacySaleService = pharmacySaleService;
  }

  @GetMapping("/prescriptions/{prescriptionId}")
  public ResponseEntity<PrescriptionDispensingResponse>
  getPrescriptionForDispensing(
      @PathVariable Long prescriptionId
  ) {
    return ResponseEntity.ok(
        pharmacySaleService.getPrescriptionForDispensing(
            prescriptionId
        )
    );
  }

  @PostMapping("/sales")
  public ResponseEntity<PharmacySaleResponse> createSale(
      @Valid @RequestBody PharmacySaleCreateRequest request,
      Authentication authentication
  ) {
    PharmacySaleResponse response =
        pharmacySaleService.createSale(
            authentication.getName(),
            request
        );

    return ResponseEntity
        .status(HttpStatus.CREATED)
        .body(response);
  }

  @GetMapping("/sales/my")
  @PreAuthorize("hasRole('PATIENT')")
  public ResponseEntity<Page<PharmacySaleSummaryResponse>> getMySales(
      Authentication authentication,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size
  ) {
    if (page < 0 || size < 1 || size > 50) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Invalid pagination parameters"
      );
    }

    Page<PharmacySaleSummaryResponse> response =
        pharmacySaleService.getMySales(
            authentication.getName(),
            PageRequest.of(page, size)
        );

    return ResponseEntity.ok(response);
  }
  @GetMapping("/sales/{saleId}")
  @PreAuthorize("hasAnyRole('PATIENT', 'PHARMACIST', 'ADMIN')")
  public ResponseEntity<PharmacySaleResponse> getSaleDetails(
      @PathVariable Long saleId,
      Authentication authentication
  ) {
    String role = authentication.getAuthorities()
                                .stream()
                                .map(authority -> authority.getAuthority())
                                .filter(authority ->
                                            authority.equals("ROLE_PATIENT")
                                            || authority.equals("ROLE_PHARMACIST")
                                            || authority.equals("ROLE_ADMIN"))
                                .findFirst()
                                .orElseThrow(() -> new AccessDeniedException("Access denied"));

    return ResponseEntity.ok(
        pharmacySaleService.getSaleDetails(
            saleId,
            authentication.getName(),
            role.substring("ROLE_".length())
        )
    );
  }


  @GetMapping("/sales")
  @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
  public ResponseEntity<Page<PharmacySaleHistoryResponse>> searchSales(
      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
      LocalDate fromDate,

      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
      LocalDate toDate,

      @RequestParam(required = false)
      String patientEmail,

      @RequestParam(required = false)
      PaymentMethod paymentMethod,

      @RequestParam(required = false)
      PaymentStatus paymentStatus,

      @RequestParam(defaultValue = "0")
      @Min(0) int page,

      @RequestParam(defaultValue = "10")
      @Min(1) @Max(50) int size
  ) {
    Page<PharmacySaleHistoryResponse> result =
        pharmacySaleService.searchSales(
            fromDate,
            toDate,
            patientEmail,
            paymentMethod,
            paymentStatus,
            PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
            )
        );

    return ResponseEntity.ok(result);
  }

}

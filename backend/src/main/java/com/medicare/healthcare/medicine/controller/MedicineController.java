package com.medicare.healthcare.medicine.controller;

import com.medicare.healthcare.medicine.dto.MedicineCreateRequest;
import com.medicare.healthcare.medicine.dto.MedicineDeleteResponse;
import com.medicare.healthcare.medicine.dto.MedicinePageResponse;
import com.medicare.healthcare.medicine.dto.MedicineResponse;
import com.medicare.healthcare.medicine.dto.MedicineStockStatus;
import com.medicare.healthcare.medicine.dto.MedicineUpdateRequest;
import com.medicare.healthcare.medicine.service.MedicineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/medicines")
@RequiredArgsConstructor
public class MedicineController {

  private final MedicineService medicineService;

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
  public MedicineResponse createMedicine(
      @Valid @RequestBody MedicineCreateRequest request
  ) {
    return medicineService.createMedicine(request);
  }

  @GetMapping("/{id}")
  public MedicineResponse getMedicine(
      @PathVariable Long id
  ) {
    return medicineService.getMedicine(id);
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
  public MedicineResponse updateMedicine(
      @PathVariable Long id,
      @Valid @RequestBody MedicineUpdateRequest request
  ) {
    return medicineService.updateMedicine(id, request);
  }

  @DeleteMapping("/{id}")
  @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
  public MedicineDeleteResponse deactivateMedicine(
      @PathVariable Long id
  ) {
    return medicineService.deactivateMedicine(id);
  }


  @GetMapping
  public ResponseEntity<MedicinePageResponse> searchMedicines(
      @RequestParam(required = false) String search,
      @RequestParam(required = false) String category,
      @RequestParam(defaultValue = "ALL") MedicineStockStatus status,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size,
      @RequestParam(defaultValue = "name") String sortBy,
      @RequestParam(defaultValue = "ASC") String direction
  ) {
    return ResponseEntity.ok(
        medicineService.searchMedicines(
            search, category, status,
            page, size, sortBy, direction
        )
    );
  }

  @GetMapping("/low-stock")
  @PreAuthorize("hasAnyRole('PHARMACIST', 'ADMIN')")
  public ResponseEntity<MedicinePageResponse> getLowStockMedicines(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size
  ) {
    return ResponseEntity.ok(
        medicineService.getLowStockMedicines(page, size)
    );
  }

}
package com.medicare.healthcare.lab.controller;



import com.medicare.healthcare.lab.dto.LabTestCreateRequest;
import com.medicare.healthcare.lab.dto.LabTestResponse;
import com.medicare.healthcare.lab.service.LabTestService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/lab-tests")
public class LabTestController {

  private final LabTestService labTestService;

  public LabTestController(LabTestService labTestService) {
    this.labTestService = labTestService;
  }

  // Public active test catalogue
  @GetMapping
  public ResponseEntity<Page<LabTestResponse>> getActiveTests(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size
  ) {
    if (page < 0 || size < 1 || size > 50) {
      throw new IllegalArgumentException(
          "Invalid pagination parameters"
      );
    }

    Pageable pageable = PageRequest.of(
        page,
        size,
        Sort.by(Sort.Direction.ASC, "name")
    );

    return ResponseEntity.ok(
        labTestService.getActiveTests(pageable)
    );
  }

  // Admin creates a test
  @PostMapping
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<LabTestResponse> createTest(
      @Valid @RequestBody LabTestCreateRequest request
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
                         .body(labTestService.createTest(request));
  }

  // Admin updates a test
  @PutMapping("/{testId}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<LabTestResponse> updateTest(
      @PathVariable Long testId,
      @Valid @RequestBody LabTestCreateRequest request
  ) {
    return ResponseEntity.ok(
        labTestService.updateTest(testId, request)
    );
  }

  // Admin deactivates a test
  @DeleteMapping("/{testId}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<Void> deactivateTest(
      @PathVariable Long testId
  ) {
    labTestService.deactivateTest(testId);
    return ResponseEntity.noContent().build();
  }
}

package com.medicare.healthcare.lab.service;

import com.medicare.healthcare.lab.dto.LabTestCreateRequest;
import com.medicare.healthcare.lab.dto.LabTestResponse;
import com.medicare.healthcare.lab.entity.LabTest;
import com.medicare.healthcare.lab.repository.LabTestRepository;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LabTestService {

  private final LabTestRepository labTestRepository;

  public LabTestService(LabTestRepository labTestRepository) {
    this.labTestRepository = labTestRepository;
  }

  @Transactional(readOnly = true)
  public Page<LabTestResponse> getActiveTests(Pageable pageable) {
    return labTestRepository.findAll(
        (root, query, cb) -> cb.isTrue(root.get("isActive")),
        pageable
    ).map(this::mapToResponse);
  }

  @Transactional
  public LabTestResponse createTest(LabTestCreateRequest request) {

    String name = request.name().trim();

    if (labTestRepository.existsByNameIgnoreCase(name)) {
      throw new IllegalArgumentException(
          "A lab test with this name already exists"
      );
    }

    LabTest test = new LabTest();
    test.setName(name);
    test.setDescription(request.description());
    test.setPrice(request.price());
    test.setTurnaroundHours(request.turnaroundHours());
    test.setIsActive(true);

    return mapToResponse(labTestRepository.save(test));
  }

  @Transactional
  public LabTestResponse updateTest(
      Long testId,
      LabTestCreateRequest request
  ) {
    LabTest test = labTestRepository.findById(testId)
                                    .orElseThrow(() ->
                                                     new EntityNotFoundException("Lab test not found"));

    String name = request.name().trim();

    if (labTestRepository.existsByNameIgnoreCaseAndIdNot(name, testId)) {
      throw new IllegalArgumentException(
          "Another lab test already uses this name"
      );
    }

    test.setName(name);
    test.setDescription(request.description());
    test.setPrice(request.price());
    test.setTurnaroundHours(request.turnaroundHours());

    return mapToResponse(test);
  }

  @Transactional
  public void deactivateTest(Long testId) {
    LabTest test = labTestRepository.findById(testId)
                                    .orElseThrow(() ->
                                                     new EntityNotFoundException("Lab test not found"));

    test.setIsActive(false);
  }

  private LabTestResponse mapToResponse(LabTest test) {
    return new LabTestResponse(
        test.getId(),
        test.getName(),
        test.getDescription(),
        test.getPrice(),
        test.getTurnaroundHours()
    );
  }
}

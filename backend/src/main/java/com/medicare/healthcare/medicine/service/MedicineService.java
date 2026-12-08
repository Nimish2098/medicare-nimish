package com.medicare.healthcare.medicine.service;

import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.medicine.MedicineSpecification;
import com.medicare.healthcare.medicine.dto.MedicineCreateRequest;
import com.medicare.healthcare.medicine.dto.MedicineDeleteResponse;
import com.medicare.healthcare.medicine.dto.MedicinePageResponse;
import com.medicare.healthcare.medicine.dto.MedicineResponse;
import com.medicare.healthcare.medicine.dto.MedicineSearchResponse;
import com.medicare.healthcare.medicine.dto.MedicineStockStatus;
import com.medicare.healthcare.medicine.dto.MedicineUpdateRequest;
import com.medicare.healthcare.medicine.entity.Medicine;
import com.medicare.healthcare.medicine.repository.MedicineRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MedicineService {

  private final MedicineRepository medicineRepository;

  public MedicineResponse createMedicine(
      MedicineCreateRequest request
  ) {

    Medicine medicine = Medicine.builder()
                                .name(request.name().trim())
                                .category(request.category().trim())
                                .description(request.description())
                                .price(request.price())
                                .stock(request.stock())
                                .expiryDate(request.expiryDate())
                                .isActive(true)
                                .build();

    Medicine saved = medicineRepository.save(medicine);

    return mapToResponse(saved);
  }

  @Transactional(readOnly = true)
  public MedicineResponse getMedicine(Long id) {

    Medicine medicine = medicineRepository.findById(id)
                                          .orElseThrow(() ->
                                                           new ResourceNotFoundException(
                                                               "Medicine not found"
                                                           )
                                          );

    if (!medicine.getIsActive()) {
      throw new ResourceNotFoundException(
          "Medicine not found"
      );
    }

    return mapToResponse(medicine);
  }

  public MedicineResponse updateMedicine(
      Long id,
      MedicineUpdateRequest request
  ) {

    Medicine medicine = medicineRepository.findById(id)
                                          .orElseThrow(() ->
                                                           new ResourceNotFoundException(
                                                               "Medicine not found"
                                                           )
                                          );

    if (!medicine.getIsActive()) {
      throw new ResourceNotFoundException(
          "Medicine not found"
      );
    }

    medicine.setName(request.name().trim());
    medicine.setCategory(request.category().trim());
    medicine.setDescription(request.description());
    medicine.setPrice(request.price());
    medicine.setStock(request.stock());
    medicine.setExpiryDate(request.expiryDate());

    Medicine updated = medicineRepository.save(medicine);

    return mapToResponse(updated);
  }

  public MedicineDeleteResponse deactivateMedicine(Long id) {

    Medicine medicine = medicineRepository.findById(id)
                                          .orElseThrow(() ->
                                                           new ResourceNotFoundException(
                                                               "Medicine not found"
                                                           )
                                          );

    if (!medicine.getIsActive()) {
      throw new IllegalStateException(
          "Medicine is already deactivated"
      );
    }

    medicine.setIsActive(false);

    medicineRepository.save(medicine);

    return new MedicineDeleteResponse(
        medicine.getId(),
        false,
        "Medicine deactivated successfully"
    );
  }

  public MedicinePageResponse searchMedicines(
      String search,
      String category,
      MedicineStockStatus status,
      int page,
      int size,
      String sortBy,
      String direction
  ) {
    if (page < 0) {
      throw new IllegalArgumentException("Page cannot be negative");
    }

    if (size < 1 || size > 100) {
      throw new IllegalArgumentException(
          "Page size must be between 1 and 100"
      );
    }

    if (!java.util.Set.of(
        "name", "price", "stock", "expiryDate", "createdAt"
    ).contains(sortBy)) {
      throw new IllegalArgumentException("Invalid sort field");
    }

    Sort.Direction sortDirection =
        Sort.Direction.fromString(direction);

    Pageable pageable = PageRequest.of(
        page,
        size,
        Sort.by(sortDirection, sortBy)
    );

    Specification<Medicine> specification =
        MedicineSpecification.isActive()
                             .and(MedicineSpecification.searchByName(search))
                             .and(MedicineSpecification.hasCategory(category))
                             .and(MedicineSpecification.hasStockStatus(status));

    Page<Medicine> result =
        medicineRepository.findAll(specification, pageable);

    List<MedicineSearchResponse> content =
        result.getContent()
              .stream()
              .map(this::toSearchResponse)
              .toList();

    return new MedicinePageResponse(
        content,
        result.getNumber(),
        result.getSize(),
        result.getTotalElements(),
        result.getTotalPages(),
        result.isLast()
    );
  }

  public MedicinePageResponse getLowStockMedicines(
      int page,
      int size
  ) {
    return searchMedicines(
        null,
        null,
        MedicineStockStatus.LOW_STOCK,
        page,
        size,
        "stock",
        "ASC"
    );
  }

  private MedicineSearchResponse toSearchResponse(Medicine medicine) {
    LocalDate today = LocalDate.now();

    return new MedicineSearchResponse(
        medicine.getId(),
        medicine.getName(),
        medicine.getCategory(),
        medicine.getDescription(),
        medicine.getPrice(),
        medicine.getStock(),
        medicine.getExpiryDate(),
        medicine.getStock() > 0 && medicine.getStock() < 10,
        medicine.getStock() == 0,
        medicine.getExpiryDate().isBefore(today)
    );
  }


  private MedicineResponse mapToResponse(Medicine medicine) {

    return new MedicineResponse(
        medicine.getId(),
        medicine.getName(),
        medicine.getCategory(),
        medicine.getDescription(),
        medicine.getPrice(),
        medicine.getStock(),
        medicine.getExpiryDate(),
        medicine.getIsActive(),
        medicine.getCreatedAt(),
        medicine.getUpdatedAt()
    );
  }
}
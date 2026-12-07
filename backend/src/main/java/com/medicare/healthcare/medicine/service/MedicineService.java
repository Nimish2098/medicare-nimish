package com.medicare.healthcare.medicine.service;

import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.medicine.dto.MedicineCreateRequest;
import com.medicare.healthcare.medicine.dto.MedicineDeleteResponse;
import com.medicare.healthcare.medicine.dto.MedicineResponse;
import com.medicare.healthcare.medicine.dto.MedicineUpdateRequest;
import com.medicare.healthcare.medicine.entity.Medicine;
import com.medicare.healthcare.medicine.repository.MedicineRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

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
package com.medicare.healthcare.pharmacy.service;


import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.medicine.entity.Medicine;
import com.medicare.healthcare.medicine.repository.MedicineRepository;
import com.medicare.healthcare.pharmacy.PharmacySaleSpecification;
import com.medicare.healthcare.pharmacy.dto.*;
import com.medicare.healthcare.pharmacy.entity.*;
import com.medicare.healthcare.pharmacy.repository.*;
import com.medicare.healthcare.prescription.entity.Prescription;
import com.medicare.healthcare.prescription.entity.PrescriptionItem;
import com.medicare.healthcare.prescription.repository.PrescriptionRepository;
import com.medicare.healthcare.prescription.repository.PrescriptionItemRepository;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PharmacySaleService {

  private final PharmacySaleRepository saleRepository;
  private final PharmacySaleItemRepository saleItemRepository;
  private final PrescriptionRepository prescriptionRepository;
  private final PrescriptionItemRepository prescriptionItemRepository;
  private final MedicineRepository medicineRepository;
  private final UserRepository userRepository;

  public PharmacySaleService(
      PharmacySaleRepository saleRepository,
      PharmacySaleItemRepository saleItemRepository,
      PrescriptionRepository prescriptionRepository,
      PrescriptionItemRepository prescriptionItemRepository,
      MedicineRepository medicineRepository,
      UserRepository userRepository
  ) {
    this.saleRepository = saleRepository;
    this.saleItemRepository = saleItemRepository;
    this.prescriptionRepository = prescriptionRepository;
    this.prescriptionItemRepository = prescriptionItemRepository;
    this.medicineRepository = medicineRepository;
    this.userRepository = userRepository;
  }

  @Transactional
  public PharmacySaleResponse createSale(
      String pharmacistEmail,
      PharmacySaleCreateRequest request
  ) {
    // 1. Resolve authenticated pharmacist.
    User pharmacist = userRepository
        .findByEmailIgnoreCase(pharmacistEmail)
        .orElseThrow(() -> new EntityNotFoundException(
            "Pharmacist account not found"
        ));

    // 2. Lock prescription to serialize dispensing.
    Prescription prescription = prescriptionRepository
        .findByIdForUpdate(request.prescriptionId())
        .orElseThrow(() -> new EntityNotFoundException(
            "Prescription not found"
        ));

    // 3. Verify request does not contain duplicate prescription items.
    Set<Long> requestedItemIds = new HashSet<>();

    for (PharmacySaleItemRequest item : request.items()) {
      if (!requestedItemIds.add(item.prescriptionItemId())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Duplicate prescription item in sale request"
        );
      }
    }

    // 4. Verify every requested item belongs to this prescription.
    Map<Long, PrescriptionItem> prescriptionItems =
        prescription.getItems()
                    .stream()
                    .collect(Collectors.toMap(
                        PrescriptionItem::getId,
                        Function.identity()
                    ));

    for (Long itemId : requestedItemIds) {
      if (!prescriptionItems.containsKey(itemId)) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Prescription item does not belong to this prescription"
        );
      }
    }

    // 5. Lock medicines in sorted ID order.
    List<Long> medicineIds = requestedItemIds.stream()
                                             .map(prescriptionItems::get)
                                             .map(item -> item.getMedicine().getId())
                                             .distinct()
                                             .sorted()
                                             .toList();

    Map<Long, Medicine> lockedMedicines = new HashMap<>();

    for (Long medicineId : medicineIds) {
      Medicine medicine = medicineRepository
          .findByIdForUpdate(medicineId)
          .orElseThrow(() -> new EntityNotFoundException(
              "Medicine not found: " + medicineId
          ));

      lockedMedicines.put(medicineId, medicine);
    }

    // 6. Prepare sale.
    PharmacySale sale = new PharmacySale();

    sale.setSaleReference(
        "PHARM-" + UUID.randomUUID()
                       .toString()
                       .replace("-", "")
                       .substring(0, 16)
                       .toUpperCase()
    );

    sale.setPatient(prescription.getPatient());
    sale.setPrescription(prescription);
    sale.setPharmacist(pharmacist);
    sale.setPaymentMethod(request.paymentMethod());
    sale.setPaymentStatus(PaymentStatus.PAID);

    BigDecimal totalAmount = BigDecimal.ZERO;

    // 7. Validate, calculate and prepare sale items.
    for (PharmacySaleItemRequest itemRequest : request.items()) {

      PrescriptionItem prescriptionItem =
          prescriptionItems.get(itemRequest.prescriptionItemId());

      Medicine medicine = lockedMedicines.get(
          prescriptionItem.getMedicine().getId()
      );

      // Medicine must be active.
      if (!Boolean.TRUE.equals(medicine.getIsActive())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            medicine.getName() + " is inactive"
        );
      }

      // Medicine must not be expired.
      if (medicine.getExpiryDate().isBefore(LocalDate.now())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            medicine.getName() + " is expired"
        );
      }

      // Calculate previously dispensed quantity.
      Long alreadyDispensed =
          saleItemRepository.getTotalDispensedQuantity(
              prescriptionItem.getId()
          );

      int prescribedQuantity = prescriptionItem.getQuantity();

      int remainingQuantity = prescribedQuantity
                              - alreadyDispensed.intValue();

      if (itemRequest.quantity() > remainingQuantity) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Only " + remainingQuantity
            + " remaining for " + medicine.getName()
        );
      }

      // Check stock.
      if (medicine.getStock() < itemRequest.quantity()) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Only " + medicine.getStock()
            + " left in stock for " + medicine.getName()
        );
      }

      // Calculate price using the database value.
      BigDecimal unitPrice = medicine.getPrice();

      BigDecimal lineTotal = unitPrice.multiply(
          BigDecimal.valueOf(itemRequest.quantity())
      );

      PharmacySaleItem saleItem = new PharmacySaleItem();

      saleItem.setMedicine(medicine);
      saleItem.setPrescriptionItem(prescriptionItem);
      saleItem.setQuantity(itemRequest.quantity());
      saleItem.setUnitPrice(unitPrice);
      saleItem.setLineTotal(lineTotal);

      sale.addItem(saleItem);

      totalAmount = totalAmount.add(lineTotal);

      // Deduct stock while holding the medicine lock.
      medicine.setStock(
          medicine.getStock() - itemRequest.quantity()
      );
    }

    // 8. Save final total.
    sale.setTotalAmount(totalAmount);

    // 9. Persist sale and cascading sale items.
    PharmacySale savedSale = saleRepository.save(sale);

    // 10. Persist stock updates.
    medicineRepository.saveAll(lockedMedicines.values());

    return mapToResponse(savedSale);
  }
  @Transactional(readOnly = true)
  public PrescriptionDispensingResponse getPrescriptionForDispensing(
      Long prescriptionId
  ) {
    Prescription prescription = prescriptionRepository
        .findById(prescriptionId)
        .orElseThrow(() -> new EntityNotFoundException(
            "Prescription not found"
        ));

    List<PrescriptionDispensingItemResponse> items =
        prescription.getItems().stream()
                    .map(item -> {
                      Medicine medicine = item.getMedicine();

                      Long dispensed =
                          saleItemRepository.getTotalDispensedQuantity(
                              item.getId()
                          );

                      int prescribed = item.getQuantity();

                      int remaining = Math.max(
                          0,
                          prescribed - dispensed.intValue()
                      );

                      return new PrescriptionDispensingItemResponse(
                          item.getId(),
                          medicine.getId(),
                          item.getMedicineName(),
                          prescribed,
                          dispensed,
                          remaining,
                          medicine.getStock(),
                          medicine.getPrice(),
                          medicine.getExpiryDate()
                      );
                    })
                    .toList();

    return new PrescriptionDispensingResponse(
        prescription.getId(),
        prescription.getPatient().getId(),
        prescription.getPatient().getUser().getName(),
        prescription.getDoctor().getId(),
        prescription.getDoctor().getUser().getName(),
        prescription.getCreatedAt(),
        items
    );
  }

  @Transactional(readOnly = true)
  public Page<PharmacySaleSummaryResponse> getMySales(
      String patientEmail,
      Pageable pageable
  ) {
    return saleRepository
        .findByPatient_User_EmailIgnoreCaseOrderByCreatedAtDesc(
            patientEmail,
            pageable
        )
        .map(sale -> new PharmacySaleSummaryResponse(
            sale.getId(),
            sale.getSaleReference(),
            sale.getPrescription() != null
            ? sale.getPrescription().getId()
            : null,
            sale.getTotalAmount(),
            sale.getPaymentMethod(),
            sale.getPaymentStatus(),
            sale.getItems().size(),
            sale.getCreatedAt()
        ));
  }
  @Transactional(readOnly = true)
  public PharmacySaleResponse getSaleDetails(
      Long saleId,
      String email,
      String role
  ) {
    PharmacySale sale;

    if ("PATIENT".equals(role)) {
      sale = saleRepository
          .findByIdAndPatient_User_EmailIgnoreCase(saleId, email)
          .orElseThrow(() -> new ResponseStatusException(
              HttpStatus.NOT_FOUND,
              "Pharmacy sale not found"
          ));

    } else if ("PHARMACIST".equals(role) || "ADMIN".equals(role)) {
      sale = saleRepository.findById(saleId)
                           .orElseThrow(() -> new ResponseStatusException(
                               HttpStatus.NOT_FOUND,
                               "Pharmacy sale not found"
                           ));

    } else {
      throw new AccessDeniedException(
          "You are not allowed to access this sale"
      );
    }

    return mapToResponse(sale);
  }

  @Transactional(readOnly = true)
  public Page<PharmacySaleHistoryResponse> searchSales(
      LocalDate fromDate,
      LocalDate toDate,
      String patientEmail,
      PaymentMethod paymentMethod,
      PaymentStatus paymentStatus,
      Pageable pageable
  ) {
    if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
      throw new IllegalArgumentException(
          "From date cannot be after to date"
      );
    }

    LocalDateTime from = fromDate != null
                         ? fromDate.atStartOfDay()
                         : null;

    // Exclusive next-day boundary includes the entire toDate.
    LocalDateTime toExclusive = toDate != null
                                ? toDate.plusDays(1).atStartOfDay()
                                : null;

    Specification<PharmacySale> specification =
        PharmacySaleSpecification.filter(
            from,
            toExclusive != null ? toExclusive.minusNanos(1) : null,
            patientEmail,
            paymentMethod,
            paymentStatus
        );

    return saleRepository.findAll(specification, pageable)
                         .map(this::mapToHistoryResponse);
  }

  private PharmacySaleHistoryResponse mapToHistoryResponse(
      PharmacySale sale
  ) {
    return new PharmacySaleHistoryResponse(
        sale.getId(),
        sale.getSaleReference(),
        sale.getPatient().getId(),
        sale.getPatient().getUser().getEmail(),
        sale.getPharmacist().getId(),
        sale.getPharmacist().getEmail(),
        sale.getPrescription() != null
        ? sale.getPrescription().getId()
        : null,
        sale.getTotalAmount(),
        sale.getPaymentMethod(),
        sale.getPaymentStatus(),
        sale.getItems().size(),
        sale.getCreatedAt()
    );
  }

  private PharmacySaleResponse mapToResponse(PharmacySale sale) {

    List<PharmacySaleItemResponse> items =
        sale.getItems().stream()
            .map(item -> new PharmacySaleItemResponse(
                item.getId(),
                item.getMedicine().getId(),
                item.getMedicineName(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getLineTotal()
            ))
            .toList();

    return new PharmacySaleResponse(
        sale.getId(),
        sale.getSaleReference(),
        sale.getPatient().getId(),
        sale.getPrescription().getId(),
        sale.getPharmacist().getId(),
        sale.getPaymentMethod(),
        sale.getPaymentStatus(),
        sale.getTotalAmount(),
        items,
        sale.getCreatedAt()
    );
  }
}
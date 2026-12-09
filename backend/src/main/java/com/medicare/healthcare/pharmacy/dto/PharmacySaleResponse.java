package com.medicare.healthcare.pharmacy.dto;

import com.medicare.healthcare.pharmacy.entity.PaymentMethod;
import com.medicare.healthcare.pharmacy.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PharmacySaleResponse(
    Long id,
    String saleReference,
    Long patientId,
    Long prescriptionId,
    Long pharmacistId,
    PaymentMethod paymentMethod,
    PaymentStatus paymentStatus,
    BigDecimal totalAmount,
    List<PharmacySaleItemResponse> items,
    LocalDateTime createdAt
) {
}
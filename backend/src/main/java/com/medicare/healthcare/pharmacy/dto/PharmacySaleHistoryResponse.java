package com.medicare.healthcare.pharmacy.dto;

import com.medicare.healthcare.pharmacy.entity.PaymentMethod;
import com.medicare.healthcare.pharmacy.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PharmacySaleHistoryResponse(
    Long id,
    String saleReference,
    Long patientId,
    String patientEmail,
    Long pharmacistId,
    String pharmacistEmail,
    Long prescriptionId,
    BigDecimal totalAmount,
    PaymentMethod paymentMethod,
    PaymentStatus paymentStatus,
    Integer itemCount,
    LocalDateTime createdAt
) {
}

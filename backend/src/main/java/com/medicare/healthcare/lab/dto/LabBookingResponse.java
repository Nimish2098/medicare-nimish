package com.medicare.healthcare.lab.dto;

import com.medicare.healthcare.lab.entity.LabBookingStatus;

import java.time.LocalDate;

public record LabBookingResponse(
    Long id,
    Long labTestId,
    String labTestName,
    LocalDate bookingDate,
    LabBookingStatus status,
    String reportUrl,
    boolean reportReady
) {
}

package com.medicare.healthcare.lab.dto;

import com.medicare.healthcare.lab.entity.LabBookingStatus;
import jakarta.validation.constraints.NotNull;

public record LabBookingStatusUpdateRequest(
    @NotNull LabBookingStatus status
) {}

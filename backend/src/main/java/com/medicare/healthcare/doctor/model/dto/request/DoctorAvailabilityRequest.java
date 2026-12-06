package com.medicare.healthcare.role.doctor.model.dto.request;

import jakarta.validation.constraints.NotNull;

public record DoctorAvailabilityRequest(
    @NotNull Boolean available
) {}

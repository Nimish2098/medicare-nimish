package com.medicare.healthcare.role.admin.dto.request;

import jakarta.validation.constraints.NotNull;

public record DoctorAvailabilityRequest(
    @NotNull Boolean available
) {}

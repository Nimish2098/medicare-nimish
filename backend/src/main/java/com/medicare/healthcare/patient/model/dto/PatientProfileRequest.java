package com.medicare.healthcare.role.patient.model.dto;


import jakarta.validation.constraints.*;

public record PatientProfileRequest(

    @NotNull(message = "Age is required")
    @Min(value = 1, message = "Age must be at least 1")
    @Max(value = 120, message = "Age cannot exceed 120")
    Integer age,

    @NotBlank(message = "Gender is required")
    @Pattern(
        regexp = "^(MALE|FEMALE|OTHER)$",
        flags = Pattern.Flag.CASE_INSENSITIVE,
        message = "Gender must be MALE, FEMALE or OTHER"
    )
    String gender,

    @NotBlank(message = "Blood group is required")
    @Pattern(
        regexp = "^(A|B|AB|O)[+-]$",
        flags = Pattern.Flag.CASE_INSENSITIVE,
        message = "Invalid blood group"
    )
    String bloodGroup,

    @Size(max = 500)
    String address,

    @Size(max = 1000)
    String allergies,

    @Pattern(
        regexp = "^[6-9]\\d{9}$",
        message = "Enter a valid 10-digit emergency contact"
    )
    String emergencyContact

) {}

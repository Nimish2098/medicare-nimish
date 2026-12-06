package com.medicare.healthcare.auth.model.dto.request;

import jakarta.validation.constraints.*;

public record RegisterRequest(

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name cannot exceed 100 characters")
    String name,

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Size(max = 150)
    String email,

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 72,
        message = "Password must contain 6 to 72 characters")
    String password,

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[6-9]\\d{9}$",
        message = "Enter a valid 10-digit Indian phone number")
    String phone

) {}

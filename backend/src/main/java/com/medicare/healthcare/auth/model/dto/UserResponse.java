package com.medicare.healthcare.auth.model.dto;

import java.time.Instant;

public record UserResponse(
    String name,
    String email,
    Instant created_at,
    Instant updated_at
)
{ }

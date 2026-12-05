package com.medicare.healthcare.auth.model.dto;

public record AuthResponse(
    String token, UserResponse userResponse
)
{
}

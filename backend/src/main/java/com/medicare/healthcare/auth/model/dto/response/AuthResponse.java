package com.medicare.healthcare.auth.model.dto.response;


public record AuthResponse(
    String token,
    String tokenType,
    UserResponse user
) {}

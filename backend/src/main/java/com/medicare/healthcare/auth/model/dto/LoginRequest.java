package com.medicare.healthcare.auth.model.dto;

public record LoginRequest(
    String email,
    String password
)
{ }

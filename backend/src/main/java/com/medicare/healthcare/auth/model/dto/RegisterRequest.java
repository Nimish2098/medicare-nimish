package com.medicare.healthcare.auth.model.dto;

public record RegisterRequest(
    String name,
    String email,
    String password
)
{
}

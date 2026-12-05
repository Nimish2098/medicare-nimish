package com.medicare.healthcare.auth.model.dto;

public record UserProfileResponse(Long id, String email, String fullName, String role, boolean active) {}

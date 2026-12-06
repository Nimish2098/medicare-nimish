package com.medicare.healthcare.auth.model.dto.response;


import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.model.enums.Role;

public record UserResponse(
    Long id,
    String name,
    String email,
    String phone,
    Role role
) {
  public static UserResponse from(User user) {
    return new UserResponse(
        user.getId(),
        user.getName(),
        user.getEmail(),
        user.getPhone(),
        user.getRole()
    );
  }
}

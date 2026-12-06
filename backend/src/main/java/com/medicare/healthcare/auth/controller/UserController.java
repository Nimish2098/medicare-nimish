package com.medicare.healthcare.auth.controller;

import com.medicare.healthcare.auth.model.dto.request.ChangePasswordRequest;
import com.medicare.healthcare.auth.model.dto.request.UpdateUserRequest;
import com.medicare.healthcare.auth.model.dto.response.UserResponse;
import com.medicare.healthcare.auth.service.UserService;
import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

  private final UserService userService;

  public UserController(UserService userService) {
    this.userService = userService;
  }

  @PutMapping("/me")
  public ResponseEntity<UserResponse> updateMyProfile(
      Authentication authentication,
      @Valid @RequestBody UpdateUserRequest request
  ) {

    return ResponseEntity.ok(
        userService.updateMyProfile(
            authentication.getName(),
            request
        )
    );
  }


  @PutMapping("/change-password")
  public ResponseEntity<Void> changePassword(
      Authentication authentication,
      @Valid @RequestBody ChangePasswordRequest request
  ) {

    userService.changePassword(
        authentication.getName(),
        request
    );

    return ResponseEntity.noContent().build();
  }

}

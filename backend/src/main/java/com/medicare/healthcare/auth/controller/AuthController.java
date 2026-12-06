package com.medicare.healthcare.auth.controller;

import com.medicare.healthcare.auth.model.dto.request.LoginRequest;
import com.medicare.healthcare.auth.model.dto.request.RegisterRequest;
import com.medicare.healthcare.auth.model.dto.response.AuthResponse;
import com.medicare.healthcare.auth.model.dto.response.UserResponse;
import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.auth.service.AuthService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

  private final AuthService authService;
  private final UserRepository userRepository;

  public AuthController(
      AuthService authService,
      UserRepository userRepository
  ) {
    this.authService = authService;
    this.userRepository = userRepository;
  }

  @PostMapping("/register")
  public ResponseEntity<UserResponse> register(
      @Valid @RequestBody RegisterRequest request
  ) {
    UserResponse response = authService.register(request);

    return ResponseEntity
        .status(HttpStatus.CREATED)
        .body(response);
  }

  @PostMapping("/login")
  public ResponseEntity<AuthResponse> login(
      @Valid @RequestBody LoginRequest request
  ) {
    return ResponseEntity.ok(
        authService.login(request)
    );
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponse> getCurrentUser(
      Authentication authentication
  ) {

    User user = userRepository
        .findByEmailIgnoreCase(authentication.getName())
        .orElseThrow();

    return ResponseEntity.ok(
        UserResponse.from(user)
    );
  }
}

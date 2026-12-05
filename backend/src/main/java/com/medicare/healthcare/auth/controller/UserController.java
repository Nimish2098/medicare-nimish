package com.medicare.healthcare.auth.controller;

import com.medicare.healthcare.domain.repository.UserRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController
{
  private final UserRepository userRepository;

  public UserController(UserRepository userRepository){
    this.userRepository = userRepository;
  }
//
//  @GetMapping("/me")
//  public ResponseEntity<UserProfileResponse> getCurrentUser()
}

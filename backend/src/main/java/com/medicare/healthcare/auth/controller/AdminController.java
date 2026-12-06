package com.medicare.healthcare.auth.controller;


import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

  @GetMapping("/ping")
  public String adminPing() {
    return "Admin authorization successful";
  }
}


package com.medicare.healthcare.auth.service;

import com.medicare.healthcare.auth.model.dto.request.LoginRequest;
import com.medicare.healthcare.auth.model.dto.request.RegisterRequest;
import com.medicare.healthcare.auth.model.dto.response.AuthResponse;
import com.medicare.healthcare.auth.model.dto.response.UserResponse;
import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.auth.security.JwtService;
import com.medicare.healthcare.role.patient.model.Patient;
import com.medicare.healthcare.role.patient.repository.PatientRepository;
import jakarta.transaction.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

  private final PatientRepository patientRepository;
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;
  private final JwtService jwtService;

  public AuthService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      AuthenticationManager authenticationManager,
      JwtService jwtService,
      PatientRepository patientRepository
  ) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.authenticationManager = authenticationManager;
    this.jwtService = jwtService;
    this.patientRepository = patientRepository;
  }


  @Transactional
  public UserResponse register(RegisterRequest request) {

    String email = request.email().trim().toLowerCase();

    if (userRepository.existsByEmailIgnoreCase(email)) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "Email is already registered"
      );
    }

    User user = new User();

    user.setName(request.name().trim());
    user.setEmail(email);
    user.setPhone(request.phone().trim());
    user.setPassword(
        passwordEncoder.encode(request.password())
    );

    user.setRole(Role.PATIENT);
    user.setActive(true);

    User savedUser = userRepository.save(user);

    Patient patient = new Patient();
    patient.setUser(savedUser);

    patientRepository.save(patient);

    return UserResponse.from(savedUser);
  }

  public AuthResponse login(LoginRequest request) {

    String email = request.email().trim().toLowerCase();

    authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(
            email,
            request.password()
        )
    );

    User user = userRepository.findByEmailIgnoreCase(email)
                              .orElseThrow(() ->
                                               new ResponseStatusException(
                                                   HttpStatus.UNAUTHORIZED,
                                                   "Invalid credentials"
                                               )
                              );

    String token = jwtService.generateToken(user);

    return new AuthResponse(
        token,
        "Bearer",
        UserResponse.from(user)
    );
  }
}

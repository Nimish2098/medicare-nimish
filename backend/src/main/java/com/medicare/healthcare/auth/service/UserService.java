package com.medicare.healthcare.auth.service;

import com.medicare.healthcare.auth.model.dto.request.ChangePasswordRequest;
import com.medicare.healthcare.auth.model.dto.request.UpdateUserRequest;
import com.medicare.healthcare.auth.model.dto.response.UserResponse;
import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  public UserService(UserRepository userRepository,PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
  }

  @Transactional
  public UserResponse updateMyProfile(
      String email,
      UpdateUserRequest request
  ) {

    User user = getUser(email);

    user.setName(request.name().trim());
    user.setPhone(request.phone());

    return UserResponse.from(
        userRepository.save(user)
    );
  }

  private User getUser(String email) {

    return userRepository.findByEmailIgnoreCase(email)
                         .orElseThrow(() ->
                                          new ResponseStatusException(
                                              HttpStatus.NOT_FOUND,
                                              "User not found"
                                          )
                         );
  }


  @Transactional
  public void changePassword(
      String email,
      ChangePasswordRequest request
  ) {

    User user = getUser(email);

    if (!passwordEncoder.matches(
        request.currentPassword(),
        user.getPassword()
    )) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Current password is incorrect"
      );
    }

    if (request.currentPassword().equals(request.newPassword())) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "New password must be different"
      );
    }

    user.setPassword(
        passwordEncoder.encode(request.newPassword())
    );

    userRepository.save(user);
  }

}

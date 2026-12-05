package com.medicare.healthcare.common.config;


import com.medicare.healthcare.domain.model.Role;
import com.medicare.healthcare.domain.model.User;
import com.medicare.healthcare.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrapSeeder implements ApplicationRunner {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final BootStrapAdminProperties adminProps;

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    // 1. Idempotency check: Do nothing if any Admin already exists
    if (userRepository.existsByRole(Role.ADMIN)) {
      log.info("Admin account already exists. Skipping bootstrap seed.");
      return;
    }

    // 2. Safety check: Ensure ADMIN_PASSWORD was actually provided via env
    if (!StringUtils.hasText(adminProps.email()) || !StringUtils.hasText(adminProps.password())) {
      log.warn("ADMIN_EMAIL or ADMIN_PASSWORD not set. Skipping initial admin creation.");
      return;
    }

    // 3. Create the initial Admin user
    User admin = new User();
    admin.setEmail(adminProps.email().trim().toLowerCase());
    admin.setPassword(passwordEncoder.encode(adminProps.password()));
    admin.setRole(Role.ADMIN);
    admin.setActive(true);

    userRepository.save(admin);
    log.info("Initial bootstrap admin created successfully for email: {}", admin.getEmail());
  }
}
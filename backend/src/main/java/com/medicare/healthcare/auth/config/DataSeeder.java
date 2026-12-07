package com.medicare.healthcare.auth.config;


import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.role.patient.model.Patient;
import com.medicare.healthcare.role.patient.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

  @Bean
  CommandLineRunner seedUsers(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder
  ) {

    return args -> {

      createUser(
          userRepository,
          passwordEncoder,
          "Hospital Admin",
          "admin@medicare.in",
          "admin123",
          "9876543210",
          Role.ADMIN
      );

      createUser(
          userRepository,
          passwordEncoder,
          "Dr. Rao",
          "dr.rao@medicare.in",
          "doctor123",
          "9876543211",
          Role.DOCTOR
      );

      createUser(
          userRepository,
          passwordEncoder,
          "Priya Sharma",
          "priya@medicare.in",
          "patient123",
          "9876543212",
          Role.PATIENT
      );

      createUser(
          userRepository,
          passwordEncoder,
          "Pharmacist",
          "pharma@medicare.in",
          "pharma123",
          "9876543213",
          Role.PHARMACIST
      );
    };
  }

  private void createUser(
      UserRepository repository,
      PasswordEncoder encoder,
      String name,
      String email,
      String password,
      String phone,
      Role role
  ) {

    if (repository.existsByEmailIgnoreCase(email)) {
      return;
    }

    User user = new User();

    user.setName(name);
    user.setEmail(email);
    user.setPassword(encoder.encode(password));
    user.setPhone(phone);
    user.setRole(role);
    user.setActive(true);

    repository.save(user);
  }

  @Bean
  CommandLineRunner createMissingPatientProfiles(
      UserRepository userRepository,
      PatientRepository patientRepository
  ) {
    return args -> userRepository.findAll()
                                 .stream()
                                 .filter(user -> user.getRole() == Role.PATIENT)
                                 .filter(user -> !patientRepository.existsByUserEmailIgnoreCase(user.getEmail()))
                                 .forEach(user -> {
                                   Patient patient = new Patient();
                                   patient.setUser(user);
                                   patientRepository.save(patient);
                                 });
  }
}

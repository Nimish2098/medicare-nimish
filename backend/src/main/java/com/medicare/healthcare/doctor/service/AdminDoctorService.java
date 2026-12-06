package com.medicare.healthcare.role.doctor.service;

import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.role.doctor.model.dto.request.AdminCreateDoctorRequest;
import com.medicare.healthcare.role.doctor.model.dto.request.AdminUpdateDoctorRequest;
import com.medicare.healthcare.role.doctor.model.dto.response.DoctorResponse;
import com.medicare.healthcare.role.doctor.model.Doctor;
import com.medicare.healthcare.role.doctor.repository.DoctorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminDoctorService {

  private final DoctorRepository doctorRepository;
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  public AdminDoctorService(
      DoctorRepository doctorRepository,
      UserRepository userRepository,
      PasswordEncoder passwordEncoder
  ) {
    this.doctorRepository = doctorRepository;
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
  }

  @Transactional
  public DoctorResponse createDoctor(
      AdminCreateDoctorRequest request
  ) {
    if (userRepository.existsByEmailIgnoreCase(request.email())) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "An account with this email already exists"
      );
    }

    User user = new User();
    user.setName(request.name().trim());
    user.setEmail(request.email().trim().toLowerCase());
    user.setPassword(
        passwordEncoder.encode(request.password())
    );
    user.setPhone(request.phone());
    user.setRole(Role.DOCTOR);
    user.setActive(true);

    User savedUser = userRepository.save(user);

    Doctor doctor = new Doctor();
    doctor.setUser(savedUser);
    doctor.setSpecialization(request.specialization().trim());
    doctor.setQualifications(request.qualifications().trim());
    doctor.setExperience(request.experience());
    doctor.setFee(request.fee());
    doctor.setBio(request.bio());
    doctor.setTimings(request.timings());
    doctor.setAvailable(true);

    Doctor savedDoctor = doctorRepository.save(doctor);

    return DoctorResponse.from(savedDoctor);
  }

  @Transactional
  public DoctorResponse updateDoctor(
      Long doctorId,
      AdminUpdateDoctorRequest request
  ) {
    Doctor doctor = getDoctorOrThrow(doctorId);
    User user = doctor.getUser();

    user.setName(request.name().trim());
    user.setPhone(request.phone());

    doctor.setSpecialization(request.specialization().trim());
    doctor.setQualifications(request.qualifications().trim());
    doctor.setExperience(request.experience());
    doctor.setFee(request.fee());
    doctor.setBio(request.bio());
    doctor.setTimings(request.timings());

    userRepository.save(user);
    Doctor updatedDoctor = doctorRepository.save(doctor);

    return DoctorResponse.from(updatedDoctor);
  }

  @Transactional
  public DoctorResponse updateAvailability(
      Long doctorId,
      boolean available
  ) {
    Doctor doctor = getDoctorOrThrow(doctorId);
    User user = doctor.getUser();

    doctor.setAvailable(available);
    user.setActive(available);

    userRepository.save(user);
    Doctor updatedDoctor = doctorRepository.save(doctor);

    return DoctorResponse.from(updatedDoctor);
  }

  private Doctor getDoctorOrThrow(Long doctorId) {
    return doctorRepository.findById(doctorId)
                           .orElseThrow(() -> new ResponseStatusException(
                               HttpStatus.NOT_FOUND,
                               "Doctor not found"
                           ));
  }
}

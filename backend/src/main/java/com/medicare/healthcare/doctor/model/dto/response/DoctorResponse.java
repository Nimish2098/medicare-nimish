package com.medicare.healthcare.role.doctor.model.dto.response;

import com.medicare.healthcare.role.doctor.model.Doctor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DoctorResponse(
    Long id,
    Long userId,
    String name,
    String email,
    String phone,
    String specialization,
    String qualifications,
    Integer experience,
    BigDecimal fee,
    BigDecimal rating,
    String bio,
    Map<String, List<String>> timings,
    boolean available,
    boolean active
) {
  public static DoctorResponse from(Doctor doctor) {
    return new DoctorResponse(
        doctor.getId(),
        doctor.getUser().getId(),
        doctor.getUser().getName(),
        doctor.getUser().getEmail(),
        doctor.getUser().getPhone(),
        doctor.getSpecialization(),
        doctor.getQualifications(),
        doctor.getExperience(),
        doctor.getFee(),
        doctor.getRating(),
        doctor.getBio(),
        doctor.getTimings(),
        doctor.isAvailable(),
        doctor.getUser().isActive()
    );
  }
}

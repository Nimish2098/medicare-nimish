package com.medicare.healthcare.role.doctor.model.dto.response;

import com.medicare.healthcare.role.doctor.model.Doctor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DoctorPublicResponse(
    Long id,
    String name,
    String specialization,
    String qualifications,
    Integer experience,
    BigDecimal fee,
    BigDecimal rating,
    String bio,
    Map<String, List<String>> timings,
    boolean available
) {
  public static DoctorPublicResponse from(Doctor doctor) {
    return new DoctorPublicResponse(
        doctor.getId(),
        doctor.getUser().getName(),
        doctor.getSpecialization(),
        doctor.getQualifications(),
        doctor.getExperience(),
        doctor.getFee(),
        doctor.getRating(),
        doctor.getBio(),
        doctor.getTimings(),
        doctor.isAvailable()
    );
  }
}

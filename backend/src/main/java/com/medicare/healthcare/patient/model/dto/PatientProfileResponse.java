package com.medicare.healthcare.role.patient.model.dto;


import com.medicare.healthcare.role.patient.model.Patient;

public record PatientProfileResponse(

    Long id,
    Long userId,
    String name,
    String email,
    String phone,
    Integer age,
    String gender,
    String bloodGroup,
    String address,
    String allergies,
    String emergencyContact

) {

  public static PatientProfileResponse from(Patient patient) {

    return new PatientProfileResponse(
        patient.getId(),
        patient.getUser().getId(),
        patient.getUser().getName(),
        patient.getUser().getEmail(),
        patient.getUser().getPhone(),
        patient.getAge(),
        patient.getGender(),
        patient.getBloodGroup(),
        patient.getAddress(),
        patient.getAllergies(),
        patient.getEmergencyContact()
    );
  }
}

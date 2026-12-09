package com.medicare.healthcare.role.patient.service;

import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.auth.repository.UserRepository;
import com.medicare.healthcare.prescription.repository.PrescriptionRepository;
import com.medicare.healthcare.role.patient.model.Patient;
import com.medicare.healthcare.role.patient.model.dto.PatientProfileRequest;
import com.medicare.healthcare.role.patient.model.dto.PatientProfileResponse;
import com.medicare.healthcare.role.patient.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PatientService {

  private final PatientRepository patientRepository;
  private final UserRepository userRepository;
  private final PrescriptionRepository prescriptionRepository;

  public PatientService(
      PatientRepository patientRepository,
      UserRepository userRepository,
      PrescriptionRepository prescriptionRepository
  ) {
    this.patientRepository = patientRepository;
    this.userRepository = userRepository;
    this.prescriptionRepository = prescriptionRepository;
  }

  @Transactional(readOnly = true)
  public PatientProfileResponse getMyProfile(String email) {

    Patient patient = patientRepository
        .findByUserEmailIgnoreCase(email)
        .orElseThrow(() ->
                         new ResponseStatusException(
                             HttpStatus.NOT_FOUND,
                             "Patient profile not found"
                         )
        );

    return PatientProfileResponse.from(patient);
  }

  @Transactional
  public PatientProfileResponse updateMyProfile(
      String email,
      PatientProfileRequest request
  ) {
    Patient patient = patientRepository
        .findByUserEmailIgnoreCase(email)
        .orElseThrow(() ->
                         new ResponseStatusException(
                             HttpStatus.NOT_FOUND,
                             "Patient profile not found"
                         )
        );

    patient.setAge(request.age());
    patient.setGender(request.gender().toUpperCase());
    patient.setBloodGroup(
        request.bloodGroup().toUpperCase()
    );
    patient.setAddress(request.address());
    patient.setAllergies(request.allergies());
    patient.setEmergencyContact(
        request.emergencyContact()
    );

    Patient updatedPatient = patientRepository.save(patient);

    return PatientProfileResponse.from(updatedPatient);
  }

  private User getPatientUser(String email) {

    User user = userRepository
        .findByEmailIgnoreCase(email)
        .orElseThrow(() ->
                         new ResponseStatusException(
                             HttpStatus.NOT_FOUND,
                             "User not found"
                         )
        );

    if (user.getRole() != Role.PATIENT) {
      throw new ResponseStatusException(
          HttpStatus.FORBIDDEN,
          "Only patients can access this resource"
      );
    }

    return user;
  }
}

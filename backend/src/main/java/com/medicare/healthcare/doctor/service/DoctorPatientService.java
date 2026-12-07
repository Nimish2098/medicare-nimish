package com.medicare.healthcare.doctor.service;


import com.medicare.healthcare.appointment.repository.AppointmentRepository;
import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.doctor.model.dto.response.DoctorPatientResponse;
import com.medicare.healthcare.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DoctorPatientService {

  private final DoctorRepository doctorRepository;
  private final AppointmentRepository appointmentRepository;

  public List<DoctorPatientResponse> getMyPatients(String email) {

    Doctor doctor = doctorRepository
        .findByUserEmailIgnoreCase(email)
        .orElseThrow(() ->
                         new ResourceNotFoundException("Doctor profile not found")
        );

    return appointmentRepository.findDoctorPatients(doctor.getId());
  }

}

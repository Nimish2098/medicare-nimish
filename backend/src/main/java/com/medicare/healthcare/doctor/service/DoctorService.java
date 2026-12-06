package com.medicare.healthcare.role.doctor.service;



import com.medicare.healthcare.role.doctor.model.dto.request.DoctorProfileUpdateRequest;
import com.medicare.healthcare.role.doctor.model.dto.response.DoctorResponse;
import com.medicare.healthcare.role.doctor.model.Doctor;
import com.medicare.healthcare.role.doctor.repository.DoctorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DoctorService {

  private final DoctorRepository doctorRepository;

  public DoctorService(DoctorRepository doctorRepository) {
    this.doctorRepository = doctorRepository;
  }

  @Transactional(readOnly = true)
  public DoctorResponse getMyProfile(String email) {

    Doctor doctor = getDoctorByEmail(email);

    return DoctorResponse.from(doctor);
  }

  @Transactional
  public DoctorResponse updateMyProfile(
      String email,
      DoctorProfileUpdateRequest request
  ) {

    Doctor doctor = getDoctorByEmail(email);

    doctor.setSpecialization(
        request.specialization().trim()
    );

    doctor.setQualifications(
        request.qualifications().trim()
    );

    doctor.setExperience(request.experience());
    doctor.setFee(request.fee());
    doctor.setBio(request.bio());
    doctor.setTimings(request.timings());

    Doctor updatedDoctor = doctorRepository.save(doctor);

    return DoctorResponse.from(updatedDoctor);
  }

  private Doctor getDoctorByEmail(String email) {

    return doctorRepository.findByUserEmailIgnoreCase(email)
                           .orElseThrow(() -> new ResponseStatusException(
                               HttpStatus.NOT_FOUND,
                               "Doctor profile not found"
                           ));
  }
}

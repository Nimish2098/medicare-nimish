package com.medicare.healthcare.role.patient.repository;



import com.medicare.healthcare.role.patient.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {

  Optional<Patient> findByUserEmailIgnoreCase(String email);

  boolean existsByUserEmailIgnoreCase(String email);


}

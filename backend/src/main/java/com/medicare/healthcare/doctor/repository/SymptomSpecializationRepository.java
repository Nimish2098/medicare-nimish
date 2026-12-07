package com.medicare.healthcare.doctor.repository;

import com.medicare.healthcare.doctor.model.SymptomSpecialization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SymptomSpecializationRepository
    extends JpaRepository<SymptomSpecialization, Long> {

  List<SymptomSpecialization>
  findBySymptomContainingIgnoreCase(String symptom);
}

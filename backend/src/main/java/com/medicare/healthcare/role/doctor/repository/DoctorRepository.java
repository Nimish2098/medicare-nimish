package com.medicare.healthcare.role.doctor.repository;


import com.medicare.healthcare.role.doctor.model.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.Optional;

public interface DoctorRepository
    extends JpaRepository<Doctor, Long>,
    JpaSpecificationExecutor<Doctor> {

  Optional<Doctor> findByUserId(Long userId);

  Optional<Doctor> findByUserEmailIgnoreCase(String email);

  boolean existsByUserId(Long userId);
}

package com.medicare.healthcare.prescription.repository;

import com.medicare.healthcare.prescription.entity.Prescription;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository
    extends JpaRepository<Prescription, Long> {

  Optional<Prescription> findByAppointmentId(Long appointmentId);

  boolean existsByAppointmentId(Long appointmentId);

  List<Prescription> findByPatientId(Long patientId);

  List<Prescription> findByDoctorId(Long doctorId);

  List<Prescription> findByPatient_User_EmailIgnoreCaseOrderByCreatedAtDesc(
      String email
  );

  Optional<Prescription> findByIdAndDoctor_User_EmailIgnoreCase(
      Long id,
      String email
  );

  Optional<Prescription> findByIdAndPatient_User_EmailIgnoreCase(
      Long id,
      String email
  );
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("""
    SELECT p
    FROM Prescription p
    WHERE p.id = :prescriptionId
""")
  Optional<Prescription> findByIdForUpdate(
      @Param("prescriptionId") Long prescriptionId
  );

  @EntityGraph(attributePaths = {
      "doctor",
      "doctor.user",
      "patient",
      "patient.user",
      "appointment",
      "items",
      "items.medicine"
  })
  Optional<Prescription> findWithDetailsById(Long id);
}

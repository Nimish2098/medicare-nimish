package com.medicare.healthcare.medicine.repository;

import com.medicare.healthcare.medicine.entity.Medicine;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MedicineRepository
    extends JpaRepository<Medicine, Long>,
    JpaSpecificationExecutor<Medicine> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("""
    SELECT m
    FROM Medicine m
    WHERE m.id = :medicineId
""")
  Optional<Medicine> findByIdForUpdate(
      @Param("medicineId") Long medicineId
  );
}

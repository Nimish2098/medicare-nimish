package com.medicare.healthcare.medicine.repository;

import com.medicare.healthcare.medicine.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicineRepository
    extends JpaRepository<Medicine, Long> {
}
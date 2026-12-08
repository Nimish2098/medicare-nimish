package com.medicare.healthcare.medicine.repository;

import com.medicare.healthcare.medicine.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MedicineRepository
    extends JpaRepository<Medicine, Long>,
    JpaSpecificationExecutor<Medicine> {
}

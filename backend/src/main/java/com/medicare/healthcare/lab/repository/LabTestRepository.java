package com.medicare.healthcare.lab.repository;

import com.medicare.healthcare.lab.entity.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface LabTestRepository extends JpaRepository<LabTest, Long>,
    JpaSpecificationExecutor<LabTest>
{


  boolean existsByNameIgnoreCase(String name);

  boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

  Optional<LabTest> findByIdAndIsActiveTrue(Long id);
}

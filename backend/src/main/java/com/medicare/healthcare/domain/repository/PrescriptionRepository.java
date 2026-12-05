package com.medicare.healthcare.domain.repository;

import com.medicare.healthcare.domain.model.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription,Long>
{
}

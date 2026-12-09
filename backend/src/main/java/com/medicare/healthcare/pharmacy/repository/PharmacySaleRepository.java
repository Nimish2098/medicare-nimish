package com.medicare.healthcare.pharmacy.repository;

import com.medicare.healthcare.pharmacy.entity.PharmacySale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface PharmacySaleRepository
    extends JpaRepository<PharmacySale, Long>,
    JpaSpecificationExecutor<PharmacySale>
{

  Optional<PharmacySale> findBySaleReference(String saleReference);

  boolean existsBySaleReference(String saleReference);

  Page<PharmacySale> findByPatient_User_EmailIgnoreCaseOrderByCreatedAtDesc(
      String email,
      Pageable pageable
  );

  Optional<PharmacySale> findByIdAndPatient_User_EmailIgnoreCase(
      Long id,
      String email
  );
}

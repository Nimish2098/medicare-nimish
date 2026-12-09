package com.medicare.healthcare.lab.repository;

import com.medicare.healthcare.lab.entity.LabBooking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LabBookingRepository
    extends JpaRepository<LabBooking, Long> {

  List<LabBooking>
  findByPatient_User_EmailIgnoreCaseOrderByBookingDateDescCreatedAtDesc(
      String email
  );

  Page<LabBooking> findAllByOrderByCreatedAtDesc(Pageable pageable);

  Optional<LabBooking> findByIdAndPatient_User_EmailIgnoreCase(
      Long id,
      String email
  );
}

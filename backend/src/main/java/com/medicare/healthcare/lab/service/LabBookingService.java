package com.medicare.healthcare.lab.service;

import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.lab.dto.LabBookingCreateRequest;
import com.medicare.healthcare.lab.dto.LabBookingResponse;
import com.medicare.healthcare.lab.entity.LabBooking;
import com.medicare.healthcare.lab.entity.LabBookingStatus;
import com.medicare.healthcare.lab.entity.LabTest;
import com.medicare.healthcare.lab.repository.LabBookingRepository;
import com.medicare.healthcare.lab.repository.LabTestRepository;

import com.medicare.healthcare.role.patient.model.Patient;
import com.medicare.healthcare.role.patient.repository.PatientRepository;
import jakarta.persistence.EntityNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class LabBookingService {

  private final LabBookingRepository bookingRepository;
  private final LabTestRepository labTestRepository;
  private final PatientRepository patientRepository;

  public LabBookingService(
      LabBookingRepository bookingRepository,
      LabTestRepository labTestRepository,
      PatientRepository patientRepository
  ) {
    this.bookingRepository = bookingRepository;
    this.labTestRepository = labTestRepository;
    this.patientRepository = patientRepository;
  }

  @Transactional
  public LabBookingResponse createBooking(
      String patientEmail,
      LabBookingCreateRequest request
  ) {
    Patient patient = patientRepository
        .findByUserEmailIgnoreCase(patientEmail)
        .orElseThrow(() ->
                         new EntityNotFoundException("Patient profile not found"));

    LabTest labTest = labTestRepository
        .findByIdAndIsActiveTrue(request.labTestId())
        .orElseThrow(() ->
                         new EntityNotFoundException(
                             "Active lab test not found"
                         ));

    if (request.bookingDate().isBefore(LocalDate.now())) {
      throw new IllegalArgumentException(
          "Booking date cannot be in the past"
      );
    }

    LabBooking booking = new LabBooking();
    booking.setPatient(patient);
    booking.setLabTest(labTest);
    booking.setBookingDate(request.bookingDate());
    booking.setNotes(request.notes());
    booking.setStatus(LabBookingStatus.BOOKED);

    LabBooking saved = bookingRepository.save(booking);

    return mapToResponse(saved);
  }

  @Transactional(readOnly = true)
  public List<LabBookingResponse> getMyBookings(String patientEmail) {

    return bookingRepository
        .findByPatient_User_EmailIgnoreCaseOrderByBookingDateDescCreatedAtDesc(
            patientEmail
        )
        .stream()
        .map(this::mapToResponse)
        .toList();
  }
  @Transactional
  public LabBookingResponse updateBookingStatus(
      Long bookingId,
      LabBookingStatus newStatus
  ) {

    LabBooking booking = bookingRepository.findById(bookingId)
                                             .orElseThrow(() ->
                                                              new ResourceNotFoundException("Lab booking not found"));

    if (booking.getStatus() == LabBookingStatus.BOOKED
        && newStatus == LabBookingStatus.SAMPLE_COLLECTED) {

      booking.setStatus(LabBookingStatus.SAMPLE_COLLECTED);

    } else if (booking.getStatus() == LabBookingStatus.SAMPLE_COLLECTED
               && newStatus == LabBookingStatus.REPORT_READY) {

      booking.setStatus(LabBookingStatus.REPORT_READY);

    } else {
      throw new IllegalStateException(
          "Invalid lab booking status transition"
      );
    }

    return mapToResponse(bookingRepository.save(booking));
  }
  private LabBookingResponse mapToResponse(LabBooking booking) {

    boolean reportReady =
        booking.getStatus() == LabBookingStatus.REPORT_READY
        && booking.getReportUrl() != null
        && !booking.getReportUrl().isBlank();

    return new LabBookingResponse(
        booking.getId(),
        booking.getLabTest().getId(),
        booking.getLabTest().getName(),
        booking.getBookingDate(),
        booking.getStatus(),
        booking.getReportUrl(),
        reportReady
    );
  }
}


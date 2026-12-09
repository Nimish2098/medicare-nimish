package com.medicare.healthcare.lab.entity;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.role.patient.model.Patient;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "lab_bookings",
    indexes = {
        @Index(name = "idx_lab_bookings_patient", columnList = "patient_id"),
        @Index(name = "idx_lab_bookings_test", columnList = "lab_test_id"),
        @Index(name = "idx_lab_bookings_date", columnList = "booking_date"),
        @Index(name = "idx_lab_bookings_status", columnList = "status")
    }
)
public class LabBooking {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "patient_id", nullable = false)
  private Patient patient;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "lab_test_id", nullable = false)
  private LabTest labTest;

  @Column(name = "booking_date", nullable = false)
  private LocalDate bookingDate;

  @Column(columnDefinition = "TEXT")
  private String notes;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private LabBookingStatus status = LabBookingStatus.BOOKED;

  @Column(name = "report_url", columnDefinition = "TEXT")
  private String reportUrl;

  @Column(name = "created_at", nullable = false, updatable = false)
  private LocalDateTime createdAt;

  @Column(name = "updated_at", nullable = false)
  private LocalDateTime updatedAt;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "appointment_id")
  private Appointment appointment;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ordered_by_doctor_id")
  private Doctor orderedByDoctor;
  @PrePersist
  protected void onCreate() {
    LocalDateTime now = LocalDateTime.now();
    createdAt = now;
    updatedAt = now;
  }

  @PreUpdate
  protected void onUpdate() {
    updatedAt = LocalDateTime.now();
  }

  public Long getId() {
    return id;
  }

  public Patient getPatient() {
    return patient;
  }

  public void setPatient(Patient patient) {
    this.patient = patient;
  }

  public LabTest getLabTest() {
    return labTest;
  }

  public void setLabTest(LabTest labTest) {
    this.labTest = labTest;
  }

  public LocalDate getBookingDate() {
    return bookingDate;
  }

  public void setBookingDate(LocalDate bookingDate) {
    this.bookingDate = bookingDate;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public LabBookingStatus getStatus() {
    return status;
  }

  public void setStatus(LabBookingStatus status) {
    this.status = status;
  }

  public String getReportUrl() {
    return reportUrl;
  }

  public void setReportUrl(String reportUrl) {
    this.reportUrl = reportUrl;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }
}

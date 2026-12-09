package com.medicare.healthcare.prescription.entity;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.role.patient.model.Patient;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "prescriptions",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_prescription_appointment",
            columnNames = "appointment_id"
        )
    },
    indexes = {
        @Index(name = "idx_prescription_doctor", columnList = "doctor_id"),
        @Index(name = "idx_prescription_patient", columnList = "patient_id")
    }
)
public class Prescription {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(
      name = "appointment_id",
      nullable = false,
      unique = true
  )
  private Appointment appointment;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "doctor_id", nullable = false)
  private Doctor doctor;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "patient_id", nullable = false)
  private Patient patient;

  @Column(columnDefinition = "TEXT")
  private String notes;

  @OneToMany(
      mappedBy = "prescription",
      cascade = CascadeType.ALL,
      orphanRemoval = true
  )
  private List<PrescriptionItem> items = new ArrayList<>();

  @Column(nullable = false, updatable = false)
  private LocalDateTime createdAt;

  @Column(nullable = false)
  private LocalDateTime updatedAt;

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

  public void addItem(PrescriptionItem item) {
    items.add(item);
    item.setPrescription(this);
  }

  public void removeItem(PrescriptionItem item) {
    items.remove(item);
    item.setPrescription(null);
  }

  public Long getId() {
    return id;
  }

  public Appointment getAppointment() {
    return appointment;
  }

  public void setAppointment(Appointment appointment) {
    this.appointment = appointment;
  }

  public Doctor getDoctor() {
    return doctor;
  }

  public void setDoctor(Doctor doctor) {
    this.doctor = doctor;
  }

  public Patient getPatient() {
    return patient;
  }

  public void setPatient(Patient patient) {
    this.patient = patient;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public List<PrescriptionItem> getItems() {
    return items;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }
}

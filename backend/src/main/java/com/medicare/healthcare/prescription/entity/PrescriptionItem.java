package com.medicare.healthcare.prescription.entity;

import com.medicare.healthcare.medicine.entity.Medicine;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "prescription_items",
    indexes = {
        @Index(
            name = "idx_prescription_item_prescription",
            columnList = "prescription_id"
        ),
        @Index(
            name = "idx_prescription_item_medicine",
            columnList = "medicine_id"
        )
    }
)
public class PrescriptionItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "prescription_id", nullable = false)
  private Prescription prescription;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "medicine_id", nullable = false)
  private Medicine medicine;

  @Column(nullable = false, length = 150)
  private String medicineName;

  @Column(nullable = false, length = 100)
  private String dose;

  @Column(nullable = false, length = 100)
  private String frequency;

  @Column(nullable = false, length = 100)
  private String duration;

  @Column(nullable = false)
  private Integer quantity;

  @Column(nullable = false, updatable = false)
  private LocalDateTime createdAt;

  @PrePersist
  protected void onCreate() {
    createdAt = LocalDateTime.now();
  }

  public Long getId() {
    return id;
  }

  public Prescription getPrescription() {
    return prescription;
  }

  public void setPrescription(Prescription prescription) {
    this.prescription = prescription;
  }

  public Medicine getMedicine() {
    return medicine;
  }

  public void setMedicine(Medicine medicine) {
    this.medicine = medicine;
    if (medicine != null) {
      this.medicineName = medicine.getName();
    }
  }

  public String getMedicineName() {
    return medicineName;
  }

  public void setMedicineName(String medicineName) {
    this.medicineName = medicineName;
  }

  public String getDose() {
    return dose;
  }

  public void setDose(String dose) {
    this.dose = dose;
  }

  public String getFrequency() {
    return frequency;
  }

  public void setFrequency(String frequency) {
    this.frequency = frequency;
  }

  public String getDuration() {
    return duration;
  }

  public void setDuration(String duration) {
    this.duration = duration;
  }

  public Integer getQuantity() {
    return quantity;
  }

  public void setQuantity(Integer quantity) {
    this.quantity = quantity;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }
}

package com.medicare.healthcare.pharmacy.entity;

import com.medicare.healthcare.auth.model.entity.User;
import com.medicare.healthcare.prescription.entity.Prescription;
import com.medicare.healthcare.role.patient.model.Patient;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "pharmacy_sales",
    indexes = {
        @Index(name = "idx_pharmacy_sales_patient", columnList = "patient_id"),
        @Index(name = "idx_pharmacy_sales_pharmacist", columnList = "pharmacist_id"),
        @Index(name = "idx_pharmacy_sales_prescription", columnList = "prescription_id"),
        @Index(name = "idx_pharmacy_sales_created_at", columnList = "created_at"),
        @Index(name = "idx_pharmacy_sales_payment_status", columnList = "payment_status")
    }
)
public class PharmacySale {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "sale_reference", nullable = false, unique = true, length = 40)
  private String saleReference;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "patient_id", nullable = false)
  private Patient patient;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "prescription_id")
  private Prescription prescription;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "pharmacist_id", nullable = false)
  private User pharmacist;

  @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
  private BigDecimal totalAmount = BigDecimal.ZERO;

  @Enumerated(EnumType.STRING)
  @Column(name = "payment_method", nullable = false, length = 20)
  private PaymentMethod paymentMethod;

  @Enumerated(EnumType.STRING)
  @Column(name = "payment_status", nullable = false, length = 20)
  private PaymentStatus paymentStatus = PaymentStatus.PENDING;

  @OneToMany(
      mappedBy = "sale",
      cascade = CascadeType.ALL,
      orphanRemoval = true
  )
  private List<PharmacySaleItem> items = new ArrayList<>();

  @Column(name = "created_at", nullable = false, updatable = false)
  private LocalDateTime createdAt;

  @PrePersist
  protected void onCreate() {
    createdAt = LocalDateTime.now();

    if (paymentStatus == null) {
      paymentStatus = PaymentStatus.PENDING;
    }
  }

  public void addItem(PharmacySaleItem item) {
    items.add(item);
    item.setSale(this);
  }

  public void removeItem(PharmacySaleItem item) {
    items.remove(item);
    item.setSale(null);
  }

  // Getters and setters

  public Long getId() {
    return id;
  }

  public String getSaleReference() {
    return saleReference;
  }

  public void setSaleReference(String saleReference) {
    this.saleReference = saleReference;
  }

  public Patient getPatient() {
    return patient;
  }

  public void setPatient(Patient patient) {
    this.patient = patient;
  }

  public Prescription getPrescription() {
    return prescription;
  }

  public void setPrescription(Prescription prescription) {
    this.prescription = prescription;
  }

  public User getPharmacist() {
    return pharmacist;
  }

  public void setPharmacist(User pharmacist) {
    this.pharmacist = pharmacist;
  }

  public BigDecimal getTotalAmount() {
    return totalAmount;
  }

  public void setTotalAmount(BigDecimal totalAmount) {
    this.totalAmount = totalAmount;
  }

  public PaymentMethod getPaymentMethod() {
    return paymentMethod;
  }

  public void setPaymentMethod(PaymentMethod paymentMethod) {
    this.paymentMethod = paymentMethod;
  }

  public PaymentStatus getPaymentStatus() {
    return paymentStatus;
  }

  public void setPaymentStatus(PaymentStatus paymentStatus) {
    this.paymentStatus = paymentStatus;
  }

  public List<PharmacySaleItem> getItems() {
    return items;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }
}
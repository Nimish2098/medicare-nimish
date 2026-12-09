package com.medicare.healthcare.pharmacy.entity;

import com.medicare.healthcare.medicine.entity.Medicine;
import com.medicare.healthcare.prescription.entity.PrescriptionItem;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "pharmacy_sale_items",
    indexes = {
        @Index(name = "idx_sale_items_sale", columnList = "sale_id"),
        @Index(name = "idx_sale_items_medicine", columnList = "medicine_id"),
        @Index(name = "idx_sale_items_prescription_item", columnList = "prescription_item_id")
    },
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_sale_prescription_item",
            columnNames = {"sale_id", "prescription_item_id"}
        )
    }
)
public class PharmacySaleItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "sale_id", nullable = false)
  private PharmacySale sale;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "medicine_id", nullable = false)
  private Medicine medicine;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "prescription_item_id")
  private PrescriptionItem prescriptionItem;

  @Column(name = "medicine_name", nullable = false, length = 200)
  private String medicineName;

  @Column(nullable = false)
  private Integer quantity;

  @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
  private BigDecimal unitPrice;

  @Column(name = "line_total", nullable = false, precision = 12, scale = 2)
  private BigDecimal lineTotal;

  @Column(name = "created_at", nullable = false, updatable = false)
  private LocalDateTime createdAt;

  @PrePersist
  protected void onCreate() {
    createdAt = LocalDateTime.now();
  }

  public void setMedicine(Medicine medicine) {
    this.medicine = medicine;

    if (medicine != null) {
      this.medicineName = medicine.getName();
    }
  }

  // Getters and setters

  public Long getId() {
    return id;
  }

  public PharmacySale getSale() {
    return sale;
  }

  public void setSale(PharmacySale sale) {
    this.sale = sale;
  }

  public Medicine getMedicine() {
    return medicine;
  }

  public PrescriptionItem getPrescriptionItem() {
    return prescriptionItem;
  }

  public void setPrescriptionItem(PrescriptionItem prescriptionItem) {
    this.prescriptionItem = prescriptionItem;
  }

  public String getMedicineName() {
    return medicineName;
  }

  public void setMedicineName(String medicineName) {
    this.medicineName = medicineName;
  }

  public Integer getQuantity() {
    return quantity;
  }

  public void setQuantity(Integer quantity) {
    this.quantity = quantity;
  }

  public BigDecimal getUnitPrice() {
    return unitPrice;
  }

  public void setUnitPrice(BigDecimal unitPrice) {
    this.unitPrice = unitPrice;
  }

  public BigDecimal getLineTotal() {
    return lineTotal;
  }

  public void setLineTotal(BigDecimal lineTotal) {
    this.lineTotal = lineTotal;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }
}
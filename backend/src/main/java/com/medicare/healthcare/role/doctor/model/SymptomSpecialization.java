package com.medicare.healthcare.role.doctor.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "symptom_specializations",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_symptom_specialization",
            columnNames = {"symptom", "specialization"}
        )
    },
    indexes = {
        @Index(name = "idx_symptom", columnList = "symptom")
    }
)
public class SymptomSpecialization {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 100)
  private String symptom;

  @Column(nullable = false, length = 100)
  private String specialization;

  protected SymptomSpecialization() {}

  public SymptomSpecialization(
      String symptom,
      String specialization
  ) {
    this.symptom = symptom.toLowerCase().trim();
    this.specialization = specialization;
  }

  public Long getId() { return id; }
  public String getSymptom() { return symptom; }
  public String getSpecialization() { return specialization; }
}


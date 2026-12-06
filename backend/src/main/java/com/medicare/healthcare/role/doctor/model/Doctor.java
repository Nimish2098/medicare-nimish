package com.medicare.healthcare.role.doctor.model;


import com.medicare.healthcare.auth.model.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Entity
@Table(
    name = "doctors",
    indexes = {
        @Index(name = "idx_doctor_specialization", columnList = "specialization"),
        @Index(name = "idx_doctor_available", columnList = "is_available")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Doctor {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(
      name = "user_id",
      nullable = false,
      unique = true
  )
  private User user;

  @Column(nullable = false, length = 100)
  private String specialization;

  @Column(nullable = false, length = 500)
  private String qualifications;

  @Column(nullable = false)
  private Integer experience;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal fee;

  @Column(precision = 3, scale = 2)
  private BigDecimal rating = BigDecimal.ZERO;

  @Column(length = 2000)
  private String bio;

  @JdbcTypeCode(SqlTypes.JSON)
  @Column(columnDefinition = "jsonb")
  private Map<String, List<String>> timings;

  @Column(name = "is_available", nullable = false)
  private boolean isAvailable = true;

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

}

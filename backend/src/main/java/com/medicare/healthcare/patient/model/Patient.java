package com.medicare.healthcare.role.patient.model;



import com.medicare.healthcare.auth.model.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "patients",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_patient_user",
            columnNames = "user_id"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Patient {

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

  private Integer age;

  @Column(length = 20)
  private String gender;

  @Column(length = 10)
  private String bloodGroup;

  @Column(length = 500)
  private String address;

  @Column(length = 1000)
  private String allergies;

  @Column(length = 15)
  private String emergencyContact;

  private LocalDateTime createdAt;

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

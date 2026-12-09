package com.medicare.healthcare.pharmacy;

import com.medicare.healthcare.pharmacy.entity.PaymentMethod;
import com.medicare.healthcare.pharmacy.entity.PaymentStatus;
import com.medicare.healthcare.pharmacy.entity.PharmacySale;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public final class PharmacySaleSpecification {

  private PharmacySaleSpecification() {
  }

  public static Specification<PharmacySale> filter(
      LocalDateTime from,
      LocalDateTime to,
      String patientEmail,
      PaymentMethod paymentMethod,
      PaymentStatus paymentStatus
  ) {
    return (root, query, criteriaBuilder) -> {

      List<Predicate> predicates = new ArrayList<>();

      if (from != null) {
        predicates.add(
            criteriaBuilder.greaterThanOrEqualTo(
                root.get("createdAt"), from
            )
        );
      }

      if (to != null) {
        predicates.add(
            criteriaBuilder.lessThanOrEqualTo(
                root.get("createdAt"), to
            )
        );
      }

      if (patientEmail != null && !patientEmail.isBlank()) {
        predicates.add(
            criteriaBuilder.equal(
                criteriaBuilder.lower(
                    root.get("patient").get("user").get("email")
                ),
                patientEmail.trim().toLowerCase()
            )
        );
      }

      if (paymentMethod != null) {
        predicates.add(
            criteriaBuilder.equal(
                root.get("paymentMethod"), paymentMethod
            )
        );
      }

      if (paymentStatus != null) {
        predicates.add(
            criteriaBuilder.equal(
                root.get("paymentStatus"), paymentStatus
            )
        );
      }

      return criteriaBuilder.and(
          predicates.toArray(new Predicate[0])
      );
    };
  }
}

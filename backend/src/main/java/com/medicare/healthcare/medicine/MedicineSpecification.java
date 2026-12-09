package com.medicare.healthcare.medicine;

import com.medicare.healthcare.medicine.dto.MedicineStockStatus;
import com.medicare.healthcare.medicine.entity.Medicine;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class MedicineSpecification {

  private MedicineSpecification() {
  }

  public static Specification<Medicine> isActive() {
    return (root, query, cb) ->
        cb.isTrue(root.get("isActive"));
  }

  public static Specification<Medicine> searchByName(String search) {
    return (root, query, cb) -> {
      if (search == null || search.isBlank()) {
        return cb.conjunction();
      }

      return cb.like(
          cb.lower(root.get("name")),
          "%" + search.trim().toLowerCase() + "%"
      );
    };
  }

  public static Specification<Medicine> hasCategory(String category) {
    return (root, query, cb) -> {
      if (category == null || category.isBlank()) {
        return cb.conjunction();
      }

      return cb.equal(
          cb.lower(root.get("category")),
          category.trim().toLowerCase()
      );
    };
  }

  public static Specification<Medicine> hasStockStatus(
      MedicineStockStatus status
  ) {
    return (root, query, cb) -> {
      if (status == null || status == MedicineStockStatus.ALL) {
        return cb.conjunction();
      }

      return switch (status) {
        case LOW_STOCK -> cb.and(
            cb.greaterThan(root.get("stock"), 0),
            cb.lessThan(root.get("stock"), 10)
        );

        case OUT_OF_STOCK ->
            cb.equal(root.get("stock"), 0);

        case IN_STOCK ->
            cb.greaterThan(root.get("stock"), 0);

        case EXPIRED ->
            cb.lessThan(
                root.get("expiryDate"),
                LocalDate.now()
            );

        default -> cb.conjunction();
      };
    };
  }
}

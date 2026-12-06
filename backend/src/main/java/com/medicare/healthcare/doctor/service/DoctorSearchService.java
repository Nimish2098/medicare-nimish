package com.medicare.healthcare.role.doctor.service;


import com.medicare.healthcare.role.doctor.model.Doctor;
import com.medicare.healthcare.role.doctor.model.SymptomSpecialization;
import com.medicare.healthcare.role.doctor.model.dto.response.DoctorPublicResponse;
import com.medicare.healthcare.role.doctor.repository.DoctorRepository;
import com.medicare.healthcare.role.doctor.repository.SymptomSpecializationRepository;
import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class DoctorSearchService {

  private static final int PAGE_SIZE = 10;

  private final DoctorRepository doctorRepository;
  private final SymptomSpecializationRepository symptomRepository;

  public DoctorSearchService(
      DoctorRepository doctorRepository,
      SymptomSpecializationRepository symptomRepository
  ) {
    this.doctorRepository = doctorRepository;
    this.symptomRepository = symptomRepository;
  }

  @Transactional(readOnly = true)
  public Page<DoctorPublicResponse> searchDoctors(
      String query,
      String specialization,
      Integer minExperience,
      BigDecimal minRating,
      BigDecimal minFee,
      BigDecimal maxFee,
      String sortBy,
      String direction,
      int page
  ) {
    if (page < 0) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Page number cannot be negative"
      );
    }

    validateFilters(
        minExperience, minRating, minFee, maxFee
    );

    List<String> symptomSpecializations = findSymptomSpecializations(query);

    Specification<Doctor> specification =
        buildSpecification(
            query,
            specialization,
            minExperience,
            minRating,
            minFee,
            maxFee,
            symptomSpecializations
        );

    Sort sort = buildSort(sortBy, direction);
    Pageable pageable = PageRequest.of(page, PAGE_SIZE, sort);

    Page<Doctor> doctors = doctorRepository.findAll(
        specification,
        pageable
    );

    if (doctors.isEmpty()) {
      throw new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "No available doctors found matching the search criteria"
      );
    }

    return doctors.map(DoctorPublicResponse::from);
  }

  @Transactional(readOnly = true)
  public DoctorPublicResponse getDoctorProfile(Long doctorId) {

    Doctor doctor = doctorRepository.findOne(
        visibleDoctorWithId(doctorId)
    ).orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND,
        "Doctor not found"
    ));

    return DoctorPublicResponse.from(doctor);
  }

  private List<String> findSymptomSpecializations(String query) {

    if (query == null || query.isBlank()) {
      return List.of();
    }

    return symptomRepository
        .findBySymptomContainingIgnoreCase(query.trim())
        .stream()
        .map(SymptomSpecialization::getSpecialization)
        .distinct()
        .toList();
  }

  private Specification<Doctor> buildSpecification(
      String query,
      String specialization,
      Integer minExperience,
      BigDecimal minRating,
      BigDecimal minFee,
      BigDecimal maxFee,
      List<String> symptomSpecializations
  ) {
    return (root, criteriaQuery, cb) -> {

      List<Predicate> predicates = new ArrayList<>();

      // Never expose unavailable or deactivated doctors.
      predicates.add(cb.isTrue(root.get("isAvailable")));
      predicates.add(
          cb.isTrue(root.get("user").get("isActive"))
      );

      if (query != null && !query.isBlank()) {
        String pattern = "%"
                         + query.trim().toLowerCase(Locale.ROOT)
                         + "%";

        Predicate nameMatch = cb.like(
            cb.lower(root.get("user").get("name")),
            pattern
        );

        Predicate specializationMatch = cb.like(
            cb.lower(root.get("specialization")),
            pattern
        );

        Predicate symptomMatch = cb.disjunction();

        if (!symptomSpecializations.isEmpty()) {
          symptomMatch = root.get("specialization")
                             .in(symptomSpecializations);
        }

        predicates.add(
            cb.or(
                nameMatch,
                specializationMatch,
                symptomMatch
            )
        );
      }

      if (specialization != null && !specialization.isBlank()) {
        predicates.add(
            cb.like(
                cb.lower(root.get("specialization")),
                "%" + specialization.trim().toLowerCase(Locale.ROOT) + "%"
            )
        );
      }

      if (minExperience != null) {
        predicates.add(
            cb.greaterThanOrEqualTo(
                root.get("experience"),
                minExperience
            )
        );
      }

      if (minRating != null) {
        predicates.add(
            cb.greaterThanOrEqualTo(
                root.get("rating"),
                minRating
            )
        );
      }

      if (minFee != null) {
        predicates.add(
            cb.greaterThanOrEqualTo(
                root.get("fee"),
                minFee
            )
        );
      }

      if (maxFee != null) {
        predicates.add(
            cb.lessThanOrEqualTo(
                root.get("fee"),
                maxFee
            )
        );
      }

      return cb.and(predicates.toArray(new Predicate[0]));
    };
  }

  private Specification<Doctor> visibleDoctorWithId(Long doctorId) {
    return (root, criteriaQuery, cb) -> cb.and(
        cb.equal(root.get("id"), doctorId),
        cb.isTrue(root.get("isAvailable")),
        cb.isTrue(root.get("user").get("isActive"))
    );
  }

  private Sort buildSort(String sortBy, String direction) {

    String property = switch (
        sortBy == null ? "rating" : sortBy.toLowerCase(Locale.ROOT)
        ) {
      case "rating" -> "rating";
      case "fee" -> "fee";
      case "experience" -> "experience";
      default -> throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Invalid sort field. Use rating, fee or experience"
      );
    };

    Sort.Direction sortDirection;

    try {
      sortDirection = Sort.Direction.fromString(
          direction == null ? "desc" : direction
      );
    } catch (IllegalArgumentException exception) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Invalid sort direction. Use asc or desc"
      );
    }

    return Sort.by(sortDirection, property);
  }

  private void validateFilters(
      Integer minExperience,
      BigDecimal minRating,
      BigDecimal minFee,
      BigDecimal maxFee
  ) {
    if (minExperience != null && minExperience < 0) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Minimum experience cannot be negative"
      );
    }

    if (minRating != null &&
        (minRating.compareTo(BigDecimal.ZERO) < 0 ||
         minRating.compareTo(BigDecimal.valueOf(5)) > 0)) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Rating must be between 0 and 5"
      );
    }

    if (minFee != null &&
        minFee.compareTo(BigDecimal.ZERO) < 0) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Minimum fee cannot be negative"
      );
    }

    if (maxFee != null &&
        maxFee.compareTo(BigDecimal.ZERO) < 0) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Maximum fee cannot be negative"
      );
    }

    if (minFee != null && maxFee != null &&
        minFee.compareTo(maxFee) > 0) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Minimum fee cannot exceed maximum fee"
      );
    }
  }
}

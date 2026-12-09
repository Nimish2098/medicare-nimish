package com.medicare.healthcare.prescription.dto;

import java.util.List;

public record PrescriptionDetailResponse(
    Long id,
    Long appointmentId,
    DoctorInfo doctor,
    PatientInfo patient,
    String notes,
    List<PrescriptionItemResponse> items
) {
  public record DoctorInfo(
      Long id,
      String name,
      String specialization
  ) {}

  public record PatientInfo(
      Long id,
      String name
  ) {}
}
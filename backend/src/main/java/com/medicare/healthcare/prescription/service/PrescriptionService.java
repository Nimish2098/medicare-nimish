package com.medicare.healthcare.prescription.service;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
import com.medicare.healthcare.appointment.repository.AppointmentRepository;
import com.medicare.healthcare.auth.model.enums.Role;
import com.medicare.healthcare.common.exception.ResourceNotFoundException;
import com.medicare.healthcare.doctor.model.Doctor;
import com.medicare.healthcare.doctor.repository.DoctorRepository;
import com.medicare.healthcare.medicine.entity.Medicine;
import com.medicare.healthcare.medicine.repository.MedicineRepository;
import com.medicare.healthcare.prescription.dto.*;
import com.medicare.healthcare.prescription.entity.Prescription;
import com.medicare.healthcare.prescription.entity.PrescriptionItem;
import com.medicare.healthcare.prescription.repository.PrescriptionRepository;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class PrescriptionService {

  private final PrescriptionRepository prescriptionRepository;
  private final AppointmentRepository appointmentRepository;
  private final DoctorRepository doctorRepository;
  private final MedicineRepository medicineRepository;

  public PrescriptionService(
      PrescriptionRepository prescriptionRepository,
      AppointmentRepository appointmentRepository,
      DoctorRepository doctorRepository,
      MedicineRepository medicineRepository
  ) {
    this.prescriptionRepository = prescriptionRepository;
    this.appointmentRepository = appointmentRepository;
    this.doctorRepository = doctorRepository;
    this.medicineRepository = medicineRepository;
  }

  @Transactional
  public PrescriptionResponse createPrescription(
      String doctorEmail,
      PrescriptionCreateRequest request
  ) {

    // 1. Resolve authenticated doctor
    Doctor doctor = doctorRepository
        .findByUserEmailIgnoreCase(doctorEmail)
        .orElseThrow(() ->
                         new EntityNotFoundException(
                             "Doctor profile not found"
                         )
        );

    // 2. Find appointment
    Appointment appointment = appointmentRepository
        .findById(request.appointmentId())
        .orElseThrow(() ->
                         new EntityNotFoundException(
                             "Appointment not found"
                         )
        );

    // 3. Verify appointment ownership
    if (!appointment.getDoctor().getId()
                    .equals(doctor.getId())) {
      throw new AccessDeniedException(
          "You cannot prescribe for another doctor's appointment"
      );
    }

    // 4. Appointment must be completed
    if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST,
          "Prescription can only be created for completed appointments"
      );
    }

    // 5. Prevent duplicate prescription
    if (prescriptionRepository.existsByAppointmentId(
        appointment.getId())) {
      throw new ResponseStatusException(
          HttpStatus.CONFLICT,
          "A prescription already exists for this appointment"
      );
    }

    // 6. Build prescription
    Prescription prescription = new Prescription();

    prescription.setAppointment(appointment);
    prescription.setDoctor(doctor);
    prescription.setPatient(appointment.getPatient());
    prescription.setNotes(request.notes());

    // 7. Add prescription items
    for (PrescriptionItemRequest itemRequest : request.items()) {

      Medicine medicine = medicineRepository
          .findById(itemRequest.medicineId())
          .orElseThrow(() ->
                           new EntityNotFoundException(
                               "Medicine not found: "
                               + itemRequest.medicineId()
                           )
          );

      if (!Boolean.TRUE.equals(medicine.getIsActive())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Medicine is inactive: " + medicine.getName()
        );
      }

      PrescriptionItem item = new PrescriptionItem();

      item.setMedicine(medicine);
      item.setDose(itemRequest.dose());
      item.setFrequency(itemRequest.frequency());
      item.setDuration(itemRequest.duration());
      item.setQuantity(itemRequest.quantity());

      prescription.addItem(item);
    }

    // 8. Save prescription and items together
    Prescription saved =
        prescriptionRepository.save(prescription);

    return toResponse(saved);
  }
  @Transactional(readOnly = true)
  public List<PrescriptionSummaryResponse> getMyPrescriptions(String email) {

    List<Prescription> prescriptions =
        prescriptionRepository
            .findByPatient_User_EmailIgnoreCaseOrderByCreatedAtDesc(email);

    return prescriptions.stream()
                        .map(prescription -> new PrescriptionSummaryResponse(
                            prescription.getId(),
                            prescription.getAppointment().getId(),
                            "Dr. " + prescription.getDoctor().getUser().getName(),
                            prescription.getAppointment().getAppointmentDate(),
                            prescription.getCreatedAt()
                        ))
                        .toList();
  }
  @Transactional(readOnly = true)
  public PrescriptionDetailResponse getPrescriptionDetails(
      Long prescriptionId,
      String email,
      Role role
  ) {
    Prescription prescription = prescriptionRepository
        .findWithDetailsById(prescriptionId)
        .orElseThrow(() ->
                         new ResourceNotFoundException("Prescription not found")
        );

    boolean isOwnerPatient =
        role == Role.PATIENT &&
        prescription.getPatient().getUser().getEmail()
                    .equalsIgnoreCase(email);

    boolean isPrescribingDoctor =
        role == Role.DOCTOR &&
        prescription.getDoctor().getUser().getEmail()
                    .equalsIgnoreCase(email);

    if (!isOwnerPatient && !isPrescribingDoctor) {
      throw new AccessDeniedException(
          "You are not authorized to view this prescription"
      );
    }

    var doctor = prescription.getDoctor();
    var patient = prescription.getPatient();

    List<PrescriptionItemResponse> items =
        prescription.getItems().stream()
                    .map(item -> new PrescriptionItemResponse(
                        item.getId(),
                        item.getMedicine().getId(),
                        item.getMedicineName(),
                        item.getDose(),
                        item.getFrequency(),
                        item.getDuration(),
                        item.getQuantity()
                    ))
                    .toList();

    return new PrescriptionDetailResponse(
        prescription.getId(),
        prescription.getAppointment().getId(),
        new PrescriptionDetailResponse.DoctorInfo(
            doctor.getId(),
            "Dr. " + doctor.getUser().getName(),
            doctor.getSpecialization()
        ),
        new PrescriptionDetailResponse.PatientInfo(
            patient.getId(),
            patient.getUser().getName()
        ),
        prescription.getNotes(),
        items
    );
  }

  private PrescriptionResponse toResponse(
      Prescription prescription
  ) {

    List<PrescriptionItemResponse> items =
        prescription.getItems()
                    .stream()
                    .map(item -> new PrescriptionItemResponse(
                        item.getId(),
                        item.getMedicine().getId(),
                        item.getMedicineName(),
                        item.getDose(),
                        item.getFrequency(),
                        item.getDuration(),
                        item.getQuantity()
                    ))
                    .toList();

    return new PrescriptionResponse(
        prescription.getId(),
        prescription.getAppointment().getId(),
        prescription.getDoctor().getId(),
        prescription.getPatient().getId(),
        prescription.getNotes(),
        items,
        prescription.getCreatedAt()
    );
  }
}

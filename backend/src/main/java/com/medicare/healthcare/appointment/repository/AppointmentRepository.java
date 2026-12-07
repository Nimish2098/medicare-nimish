package com.medicare.healthcare.appointment.repository;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
import com.medicare.healthcare.doctor.model.dto.response.DoctorPatientResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository
    extends JpaRepository<Appointment, Long> {

  boolean existsByDoctor_IdAndAppointmentDateAndSlotTimeAndStatusNot(
      Long doctorId,
      LocalDate appointmentDate,
      LocalTime slotTime,
      AppointmentStatus status
  );

  List<Appointment> findByDoctor_IdAndAppointmentDateOrderBySlotTimeAsc(
      Long doctorId,
      LocalDate appointmentDate
  );

  List<Appointment> findByPatient_User_EmailIgnoreCaseOrderByAppointmentDateDescSlotTimeDesc(
      String email
  );

  @Query("""
            SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END
            FROM Appointment a
            WHERE a.patient.id = :patientId
              AND a.appointmentDate = :date
              AND a.status <> :cancelled
              AND a.slotTime < :requestedEnd
              AND FUNCTION('ADDTIME', a.slotTime, '00:30:00') > :requestedStart
            """)
  boolean hasOverlappingAppointment(
      @Param("patientId") Long patientId,
      @Param("date") LocalDate date,
      @Param("requestedStart") LocalTime requestedStart,
      @Param("requestedEnd") LocalTime requestedEnd,
      @Param("cancelled") AppointmentStatus cancelled
  );

  List<Appointment> findByPatient_IdAndAppointmentDateAndStatusNot(
      Long patientId,
      LocalDate appointmentDate,
      AppointmentStatus status
  );

  @Query("""
    SELECT new com.medicare.dto.DoctorPatientResponse(
        p.id,
        u.name,
        p.age,
        p.gender,
        p.bloodGroup,
        MAX(a.appointmentDate),
        COUNT(a.id)
    )
    FROM Appointment a
    JOIN a.patient p
    JOIN p.user u
    WHERE a.doctor.id = :doctorId
      AND a.status IN (
          com.medicare.entity.AppointmentStatus.COMPLETED,
          com.medicare.entity.AppointmentStatus.BOOKED
      )
    GROUP BY
        p.id,
        u.name,
        p.age,
        p.gender,
        p.bloodGroup
    ORDER BY MAX(a.appointmentDate) DESC
""")
  List<DoctorPatientResponse> findDoctorPatients(
      @Param("doctorId") Long doctorId
  );

}
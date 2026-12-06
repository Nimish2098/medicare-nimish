package com.medicare.healthcare.appointment.repository;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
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
  
}
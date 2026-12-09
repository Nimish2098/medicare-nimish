package com.medicare.healthcare.appointment.repository;

import com.medicare.healthcare.appointment.model.Appointment;
import com.medicare.healthcare.appointment.model.enums.AppointmentStatus;
import com.medicare.healthcare.doctor.model.dto.response.DoctorPatientResponse;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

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
    SELECT new com.medicare.healthcare.doctor.model.dto.response.DoctorPatientResponse(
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
          com.medicare.healthcare.appointment.model.enums.AppointmentStatus.COMPLETED,
          com.medicare.healthcare.appointment.model.enums.AppointmentStatus.BOOKED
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

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT a FROM Appointment a WHERE a.id = :id")
  Optional<Appointment> findByIdForStatusUpdate(@Param("id") Long id);

  long countByPatient_User_EmailIgnoreCaseAndStatusAndAppointmentDateGreaterThanEqual(
      String email,
      AppointmentStatus status,
      LocalDate date
  );
  @Query("""
    SELECT a FROM Appointment a
    WHERE LOWER(a.patient.user.email) = LOWER(:email)
      AND a.status = :status
      AND (
          a.appointmentDate > :today
          OR (a.appointmentDate = :today AND a.slotTime >= :currentTime)
      )
    ORDER BY a.appointmentDate ASC, a.slotTime ASC
""")
  List<Appointment> findNextAppointment(
      @Param("email") String email,
      @Param("status") AppointmentStatus status,
      @Param("today") LocalDate today,
      @Param("currentTime") LocalTime currentTime,
      Pageable pageable
  );
  List<Appointment>
  findTop5ByPatient_User_EmailIgnoreCaseAndStatusOrderByAppointmentDateDescSlotTimeDesc(
      String email,
      AppointmentStatus status
  );
}
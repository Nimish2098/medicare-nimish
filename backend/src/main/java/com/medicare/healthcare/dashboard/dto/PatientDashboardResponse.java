package com.medicare.healthcare.dashboard.dto;


import java.math.BigDecimal;
import java.util.List;

public record PatientDashboardResponse(
    long upcomingAppointments,
    long activePrescriptions,
    long reportsReady,
    BigDecimal monthlyMedicineSpend,
    NextAppointmentResponse nextAppointment,
    List<RecentVisitResponse> recentVisits
) {}
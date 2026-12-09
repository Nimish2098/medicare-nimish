# MediCare --- Smart Hospital & Pharmacy Management System

## End-to-end implementation plan

**Project:** `medicare-nimish`\
**Backend:** Java 21, Spring Boot 3.5.x, Spring Security, JWT, Spring
Data JPA/Hibernate\
**Database:** PostgreSQL\
**Frontend:** React, TypeScript, Vite\
**API base path:** `/api/v1`\
**Document type:** Implementation roadmap and API contract reference

------------------------------------------------------------------------

## 1. Project objective

Build a database-backed, multi-role hospital and pharmacy management
application. Patients discover doctors, book appointments, view
prescriptions, order medicines, and book lab tests. Doctors manage their
profiles, daily queues, visits, and prescriptions. Pharmacists manage
medicine inventory and fulfil orders. Administrators manage the hospital
and monitor operational activity.

The application must work end-to-end:

**React frontend → REST API → service/business rules → PostgreSQL**

The frontend must not contain hard-coded business data. Doctor lists,
appointment slots, medicine stock, orders, lab tests, and dashboard
metrics must come from backend APIs.

### 1.1 Roles

  ------------------------------------------------------------------------
  Role                                Main capabilities
  ----------------------------------- ------------------------------------
  `PATIENT`                           Register, manage own profile, search
                                      doctors, book/manage own
                                      appointments, view prescriptions,
                                      order medicines, book/track lab
                                      tests

  `DOCTOR`                            Manage own doctor profile and
                                      timings, view own queue and
                                      patients, complete visits, write
                                      prescriptions, request lab tests

  `PHARMACIST`                        Manage medicine catalogue and stock,
                                      view and fulfil pharmacy orders

  `ADMIN`                             Manage doctors and patients, manage
                                      lab bookings, view
                                      appointments/orders/prescriptions,
                                      monitor dashboards and reports
  ------------------------------------------------------------------------

### 1.2 Global implementation loop

Complete each phase in this order:

1.  Database schema and constraints.
2.  Backend entity, repository, service, DTO, controller, validation and
    authorization.
3.  Postman tests for success cases, invalid input, authorization and
    business-rule failures.
4.  Frontend pages and API integration.
5.  UI tests and responsive checks.
6.  Commit the completed phase before starting the next one.

### 1.3 API conventions

-   All endpoints below are relative to `/api/v1`.
-   Protected endpoints require `Authorization: Bearer <JWT>`.
-   JSON examples show representative bodies. Generated IDs, timestamps,
    pagination metadata and names will depend on the database.
-   `GET` collection endpoints return an empty collection when no
    records match; a missing individual resource returns `404`.
-   Use `400` for invalid input/business validation, `401` for
    missing/invalid authentication, `403` for insufficient
    role/ownership where resource existence may be disclosed, `404` for
    missing or deliberately concealed resources, and `409` for
    uniqueness/concurrency conflicts.
-   For creation endpoints, prefer `201 Created`; for successful reads
    and updates, `200 OK`; for successful deletion with no body,
    `204 No Content`.
-   Keep a consistent error response shape, for example:

``` json
{
  "timestamp": "2026-12-06T12:00:00",
  "status": 409,
  "error": "Conflict",
  "message": "The selected appointment slot has already been booked",
  "path": "/api/v1/appointments"
}
```

------------------------------------------------------------------------

# Phase 0 --- Project setup and foundation

## Goal

Establish a reproducible backend, frontend and PostgreSQL development
environment.

## Parts

### Part 0.1 --- Repository and project structure

-   Create the repository and backend/frontend/database/docs folders.
-   Configure `.gitignore` and `.env.example`.
-   Keep secrets and real environment files out of Git.
-   Establish naming conventions and package structure.

### Part 0.2 --- Backend foundation

-   Create the Spring Boot application.
-   Configure PostgreSQL connection using environment variables.
-   Configure JPA/Hibernate and schema management/migrations.
-   Add global exception handling, validation conventions and CORS.
-   Add a health endpoint.

### Part 0.3 --- Frontend foundation

-   Create the React + TypeScript + Vite application.
-   Add routing, API client configuration and environment variables.
-   Add a basic application shell and not-found page.

## APIs

  Method   Endpoint    Access   Purpose
  -------- ----------- -------- -----------------------------------------
  `GET`    `/health`   Public   Verify backend and service availability

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "status": "UP",
  "service": "medicare-api"
}
```

## Completion tests

-   Backend starts and connects to PostgreSQL.
-   Frontend loads.
-   Frontend can call the health endpoint.
-   CORS works for the local frontend origin.
-   First setup commit is pushed.

------------------------------------------------------------------------

# Phase 1 --- Authentication and common user

## Goal

Create accounts, authenticate users and enforce role-based access.

## Parts

### Part 1.1 --- User model and role foundation

-   Create the `users` table.
-   Add roles: `ADMIN`, `DOCTOR`, `PATIENT`, `PHARMACIST`.
-   Enforce unique email.
-   Store passwords using BCrypt; never store plain-text passwords.
-   Add active/inactive account state and audit timestamps.

### Part 1.2 --- Registration and login

-   Public registration creates a PATIENT account only.
-   Hash passwords before persistence.
-   Reject duplicate email addresses.
-   Authenticate credentials and issue a JWT.

### Part 1.3 --- JWT and authorization

-   Add JWT validation filter and user-details loading.
-   Configure public and protected routes.
-   Enforce role checks at URL and/or method level.
-   Return consistent `401` and `403` responses.

### Part 1.4 --- Demo accounts and frontend authentication

-   Seed one demo account for each role.
-   Build Login and Register pages.
-   Add authentication context, token handling, protected routes and
    role-based redirects.
-   Logout clears client authentication state.

## APIs

### `POST /auth/register` --- Public

**Request:**

``` json
{
  "name": "Amit Patel",
  "email": "amit@example.com",
  "password": "Patient@123",
  "phone": "9876500011"
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 21,
  "name": "Amit Patel",
  "email": "amit@example.com",
  "phone": "9876500011",
  "role": "PATIENT",
  "isActive": true
}
```

### `POST /auth/login` --- Public

**Request:**

``` json
{
  "email": "amit@example.com",
  "password": "Patient@123"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "accessToken": "<jwt-token>",
  "tokenType": "Bearer",
  "user": {
    "id": 21,
    "name": "Amit Patel",
    "email": "amit@example.com",
    "role": "PATIENT"
  }
}
```

### `GET /auth/me` --- Authenticated

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 21,
  "name": "Amit Patel",
  "email": "amit@example.com",
  "phone": "9876500011",
  "role": "PATIENT",
  "isActive": true
}
```

## Completion tests

-   Register a patient and verify the user row.
-   Duplicate email returns `409`.
-   Invalid email, weak password and invalid phone return `400`.
-   Wrong password is rejected.
-   Missing/invalid JWT returns `401`.
-   Wrong role returns `403`.
-   Each demo account is directed to the correct dashboard.
-   Logout blocks access to protected frontend routes.

------------------------------------------------------------------------

# Phase 2 --- Patient profile

## Goal

Create and maintain the authenticated patient's personal and health
profile.

## Parts

### Part 2.1 --- Patient profile model

-   Create a one-to-one patient profile linked to a user.
-   Store age, gender, blood group, address, allergies and emergency
    contact.
-   Automatically create the patient profile during patient
    registration.

### Part 2.2 --- Patient profile read/update

-   Read the authenticated patient's own profile.
-   Update health/profile details.
-   Do not accept another patient's ID as an ownership selector.

### Part 2.3 --- Common user profile and password

-   Allow the authenticated user to update their name and phone.
-   Allow password change after verifying the current password.
-   Hash the new password.

### Part 2.4 --- Frontend

-   Patient layout and profile page.
-   Health information form.
-   Personal information and change-password forms.
-   Inline validation and success/error feedback.

## APIs

### `GET /patients/me` --- PATIENT

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 7,
  "userId": 21,
  "name": "Amit Patel",
  "email": "amit@example.com",
  "phone": "9876500011",
  "age": 28,
  "gender": "MALE",
  "bloodGroup": "O+",
  "address": "Bhopal, Madhya Pradesh",
  "allergies": "Penicillin",
  "emergencyContact": "9876500099"
}
```

### `PUT /patients/me` --- PATIENT

**Request:**

``` json
{
  "age": 28,
  "gender": "MALE",
  "bloodGroup": "O+",
  "address": "Bhopal, Madhya Pradesh",
  "allergies": "Penicillin",
  "emergencyContact": "9876500099"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 7,
  "age": 28,
  "gender": "MALE",
  "bloodGroup": "O+",
  "address": "Bhopal, Madhya Pradesh",
  "allergies": "Penicillin",
  "emergencyContact": "9876500099"
}
```

### `PUT /users/me` --- Authenticated

**Request:**

``` json
{
  "name": "Amit P. Patel",
  "phone": "9876500011"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 21,
  "name": "Amit P. Patel",
  "email": "amit@example.com",
  "phone": "9876500011",
  "role": "PATIENT"
}
```

### `PUT /users/change-password` --- Authenticated

**Request:**

``` json
{
  "currentPassword": "Patient@123",
  "newPassword": "NewPatient@123"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "message": "Password changed successfully"
}
```

## Completion tests

-   Registration creates a patient profile.
-   Updated profile persists after reload.
-   Old password no longer works after password change; new password
    works.
-   A patient cannot access another patient's profile.

------------------------------------------------------------------------

# Phase 3 --- Doctor profile, administration and search

## Goal

Allow admins to create/manage doctors, doctors to manage their own
professional profile, and patients to search available doctors.

## Parts

### Part 3.1 --- Doctor and symptom-specialization data

-   Create doctor profile linked one-to-one to a user.
-   Store specialization, qualifications, experience, consultation fee,
    rating, bio, weekly timings and availability.
-   Create symptom-to-specialization mappings, such as fever → General
    Physician.
-   Store weekly timings in a consistent day/range format.

### Part 3.2 --- Admin doctor management

-   Create a doctor user and doctor profile in one transaction.
-   Edit professional details.
-   Activate/deactivate a doctor.
-   Deactivation must prevent new bookings and remove the doctor from
    public search.

### Part 3.3 --- Doctor self-service

-   Doctor reads own profile.
-   Doctor updates permitted professional details and timings.
-   Doctor cannot update administrative availability, account role or
    rating through the self-service endpoint.

### Part 3.4 --- Public doctor search and profile

-   Search by doctor name, specialization or symptom.
-   Filter by specialization, minimum experience, rating and fee range.
-   Sort and paginate results (10 per page).
-   Exclude inactive/unavailable doctors from public results.
-   Return a public profile without private account fields.

### Part 3.5 --- Frontend

-   Patient Find Doctors page, filters, sort and pagination.
-   Doctor profile details page.
-   Doctor profile/timings editor.
-   Admin doctor list, create, edit and availability controls.

## APIs

### `POST /admin/doctors` --- ADMIN

**Request:**

``` json
{
  "name": "Dr. Rahul Sharma",
  "email": "rahul.doctor@example.com",
  "password": "Doctor@123",
  "phone": "9876500001",
  "specialization": "General Physician",
  "qualifications": "MBBS, MD",
  "experience": 8,
  "fee": 500,
  "bio": "General physician focused on primary healthcare.",
  "timings": {
    "MONDAY": ["09:00-12:00", "14:00-17:00"],
    "TUESDAY": ["09:00-12:00"],
    "WEDNESDAY": [],
    "THURSDAY": ["09:00-12:00"],
    "FRIDAY": ["09:00-12:00", "14:00-17:00"],
    "SATURDAY": ["09:00-12:00"],
    "SUNDAY": []
  }
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 1,
  "userId": 22,
  "name": "Dr. Rahul Sharma",
  "email": "rahul.doctor@example.com",
  "phone": "9876500001",
  "specialization": "General Physician",
  "qualifications": "MBBS, MD",
  "experience": 8,
  "fee": 500.0,
  "rating": 0.0,
  "bio": "General physician focused on primary healthcare.",
  "isAvailable": true
}
```

### `PUT /admin/doctors/{doctorId}` --- ADMIN

**Request:**

``` json
{
  "specialization": "Internal Medicine",
  "qualifications": "MBBS, MD",
  "experience": 9,
  "fee": 600,
  "bio": "Experienced internal medicine specialist.",
  "timings": {
    "MONDAY": ["09:00-13:00"],
    "TUESDAY": ["09:00-13:00"],
    "WEDNESDAY": [],
    "THURSDAY": ["09:00-13:00"],
    "FRIDAY": ["09:00-13:00"],
    "SATURDAY": [],
    "SUNDAY": []
  }
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "name": "Dr. Rahul Sharma",
  "specialization": "Internal Medicine",
  "experience": 9,
  "fee": 600.0,
  "isAvailable": true
}
```

### `PATCH /admin/doctors/{doctorId}/availability` --- ADMIN

**Request:**

``` json
{
  "available": false
}
```

**Expected response --- `200 OK`:**

``` json
{
  "doctorId": 1,
  "isAvailable": false,
  "message": "Doctor availability updated"
}
```

### `GET /doctors/me` --- DOCTOR

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "userId": 22,
  "name": "Dr. Rahul Sharma",
  "email": "rahul.doctor@example.com",
  "specialization": "General Physician",
  "qualifications": "MBBS, MD",
  "experience": 8,
  "fee": 500.0,
  "bio": "General physician focused on primary healthcare.",
  "timings": {
    "MONDAY": ["09:00-12:00", "14:00-17:00"],
    "TUESDAY": ["09:00-12:00"]
  },
  "isAvailable": true
}
```

### `PUT /doctors/me` --- DOCTOR

**Request:**

``` json
{
  "specialization": "General Physician",
  "qualifications": "MBBS, MD",
  "experience": 9,
  "fee": 550,
  "bio": "Primary care and preventive medicine.",
  "timings": {
    "MONDAY": ["09:00-12:00", "14:00-17:00"],
    "TUESDAY": ["09:00-12:00"],
    "WEDNESDAY": [],
    "THURSDAY": ["09:00-12:00"],
    "FRIDAY": ["09:00-12:00"],
    "SATURDAY": ["09:00-12:00"],
    "SUNDAY": []
  }
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "specialization": "General Physician",
  "experience": 9,
  "fee": 550.0,
  "isAvailable": true
}
```

### `GET /doctors` --- Public

**Example request:**
`GET /doctors?query=fever&specialization=General%20Physician&minExperience=3&minRating=3&minFee=200&maxFee=800&sortBy=fee&direction=asc&page=0`

**Expected response --- `200 OK`:**

``` json
{
  "content": [
    {
      "id": 1,
      "name": "Dr. Rahul Sharma",
      "specialization": "General Physician",
      "qualifications": "MBBS, MD",
      "experience": 9,
      "fee": 550.0,
      "rating": 4.6,
      "isAvailable": true
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

### `GET /doctors/{doctorId}` --- Public

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "name": "Dr. Rahul Sharma",
  "specialization": "General Physician",
  "qualifications": "MBBS, MD",
  "experience": 9,
  "fee": 550.0,
  "rating": 4.6,
  "bio": "Primary care and preventive medicine.",
  "timings": {
    "MONDAY": ["09:00-12:00", "14:00-17:00"],
    "TUESDAY": ["09:00-12:00"]
  }
}
```

## Completion tests

-   Search by symptom, name and specialization.
-   Verify filters, sorting and pagination.
-   Verify unavailable doctors disappear from search.
-   Verify doctor profile changes are reflected from the database.
-   Verify only admins can create/edit/deactivate doctors.

------------------------------------------------------------------------

# Phase 4 --- Slot generation and appointment booking

## Goal

Generate live appointment slots and implement secure booking, viewing,
cancellation and rescheduling.

## Parts

### Part 4.1 --- Appointment model and database constraints

-   Create appointment records linked to patient and doctor.
-   Store date, start time, reason, status and timestamps.
-   Use statuses such as `BOOKED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`.
-   Add a PostgreSQL partial unique index on
    `(doctor_id, appointment_date, slot_time)` for rows whose status is
    not `CANCELLED`.
-   Index doctor/date lookups.

### Part 4.2 --- Slot generation

-   Generate slots from doctor weekly timings and configured slot
    duration (currently 30 minutes).
-   Do not generate slots on weekly off days.
-   Mark non-cancelled occupied slots as `BOOKED`.
-   Mark free slots as `AVAILABLE`.
-   Reject unavailable/inactive doctors.

### Part 4.3 --- Booking validation

-   Patient selects doctor, date, time and reason.
-   Reject past dates/times, weekly-off dates and times outside doctor
    working intervals.
-   Reject already-booked doctor slots.
-   Reject patient appointment overlaps with another doctor.
-   Enforce doctor availability.
-   Convert database uniqueness races into `409 Conflict`.

### Part 4.4 --- Patient appointment list

-   List the authenticated patient's appointments.
-   Support `upcoming` and `past` filters.
-   Do not expose other patients' appointments.

### Part 4.5 --- Cancellation and rescheduling

-   Only the owning patient can modify the appointment.
-   Cancellation changes status to `CANCELLED` and releases the slot.
-   Rescheduling validates the destination slot and patient overlap.
-   Completed appointments cannot be cancelled or rescheduled.

### Part 4.6 --- Frontend

-   Booking calendar with past dates and weekly off days disabled.
-   Live slot selection.
-   Reason field and confirmation screen with appointment ID.
-   My Appointments page with upcoming/past tabs, cancel and reschedule
    actions.

## APIs

### `GET /doctors/{doctorId}/slots?date=YYYY-MM-DD` --- Public

**Expected response --- `200 OK`:**

``` json
{
  "doctorId": 1,
  "date": "2026-12-07",
  "slots": [
    {
      "startTime": "09:00:00",
      "endTime": "09:30:00",
      "status": "AVAILABLE"
    },
    {
      "startTime": "09:30:00",
      "endTime": "10:00:00",
      "status": "BOOKED"
    }
  ]
}
```

### `POST /appointments` --- PATIENT

**Request:**

``` json
{
  "doctorId": 1,
  "appointmentDate": "2026-12-07",
  "slotTime": "09:00:00",
  "reason": "Fever and headache for two days"
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 101,
  "doctorId": 1,
  "doctorName": "Dr. Rahul Sharma",
  "specialization": "General Physician",
  "appointmentDate": "2026-12-07",
  "slotTime": "09:00:00",
  "endTime": "09:30:00",
  "reason": "Fever and headache for two days",
  "status": "BOOKED",
  "createdAt": "2026-12-06T12:00:00"
}
```

### `GET /appointments/my?filter=upcoming` --- PATIENT

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 101,
    "doctorId": 1,
    "doctorName": "Dr. Rahul Sharma",
    "specialization": "General Physician",
    "appointmentDate": "2026-12-07",
    "slotTime": "09:00:00",
    "endTime": "09:30:00",
    "reason": "Fever and headache for two days",
    "status": "BOOKED"
  }
]
```

Use `filter=past` for past appointments. Empty results return `[]`.

### `PUT /appointments/{appointmentId}/cancel` --- PATIENT

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 101,
  "status": "CANCELLED",
  "message": "Appointment cancelled successfully"
}
```

### `PUT /appointments/{appointmentId}/reschedule` --- PATIENT

**Request:**

``` json
{
  "appointmentDate": "2026-12-08",
  "slotTime": "10:00:00"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 101,
  "doctorId": 1,
  "doctorName": "Dr. Rahul Sharma",
  "appointmentDate": "2026-12-08",
  "slotTime": "10:00:00",
  "endTime": "10:30:00",
  "status": "BOOKED"
}
```

## Completion tests

-   A booked slot appears as booked for other users.
-   Two requests for the same doctor slot cannot both succeed.
-   Past date/time and weekly-off booking are rejected.
-   Outside-hours booking is rejected.
-   Patient overlap across doctors is rejected.
-   Cancellation releases the slot.
-   Rescheduling to an occupied slot returns `409`.
-   Patient A cannot read or modify Patient B's appointment.
-   Completed appointments cannot be cancelled/rescheduled.
-   Include a concurrent booking integration test if possible.

------------------------------------------------------------------------

# Phase 5 --- Doctor queue and visit status

## Goal

Give doctors a time-ordered view of their daily appointments and allow
them to close visits.

## Parts

### Part 5.1 --- Doctor's daily queue

-   Return today's appointments for the authenticated doctor only.
-   Sort by appointment time.
-   Include patient name and permitted patient details.
-   Support queue status display.

### Part 5.2 --- Visit status actions

-   Doctor marks own appointment `COMPLETED` or `NO_SHOW`.
-   A doctor cannot update another doctor's appointment.
-   Validate allowed state transitions.
-   Completed appointments become immutable for patient
    cancellation/rescheduling.

### Part 5.3 --- Doctor's patient list

-   List patients who have appointments with the authenticated doctor.
-   Do not expose another doctor's patients.

### Part 5.4 --- Frontend

-   Today's Queue screen.
-   Patient summary and appointment time.
-   Complete and No-show actions with confirmation.

## APIs

### `GET /doctors/me/queue` --- DOCTOR

**Expected response --- `200 OK`:**

``` json
[
  {
    "appointmentId": 101,
    "appointmentDate": "2026-12-07",
    "slotTime": "09:00:00",
    "status": "BOOKED",
    "patient": {
      "id": 7,
      "name": "Amit Patel",
      "age": 28,
      "bloodGroup": "O+"
    },
    "reason": "Fever and headache"
  }
]
```

### `PUT /appointments/{appointmentId}/complete` --- Owning DOCTOR

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "appointmentId": 101,
  "status": "COMPLETED",
  "message": "Visit marked as completed"
}
```

### `PUT /appointments/{appointmentId}/no-show` --- Owning DOCTOR

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "appointmentId": 102,
  "status": "NO_SHOW",
  "message": "Appointment marked as no-show"
}
```

### `GET /doctors/me/patients` --- DOCTOR

**Expected response --- `200 OK`:**

``` json
[
  {
    "patientId": 7,
    "name": "Amit Patel",
    "phone": "9876500011",
    "lastAppointmentDate": "2026-12-07"
  }
]
```

## Completion tests

-   Queue contains only the authenticated doctor's appointments and is
    time-ordered.
-   Complete and no-show actions update the database.
-   Doctor A cannot complete Doctor B's appointment.
-   Completed appointment cannot be changed by patient.
-   Doctor patient list is restricted to that doctor.

------------------------------------------------------------------------

# Phase 6 --- Medicine master and inventory

## Goal

Allow pharmacists/admins to maintain the medicine catalogue and monitor
stock/expiry.

## Parts

### Part 6.1 --- Medicine model and constraints

-   Create medicine master with name, category, description, price,
    stock, expiry date and active flag.
-   Add database check constraint preventing negative stock.
-   Use soft deletion (`is_active=false`) so historical
    order/prescription references remain valid.
-   Add indexes for common searches.

### Part 6.2 --- Medicine CRUD

-   Pharmacist/Admin can create and edit medicines.
-   Pharmacist/Admin can soft-delete medicines.
-   Patients can browse active medicines but cannot manage stock.

### Part 6.3 --- Search, pagination and stock indicators

-   Search by medicine name/category.
-   Paginate all list APIs.
-   Mark stock below 10 as low stock.
-   Mark stock 0 as out of stock.
-   Mark expiry before today as expired.
-   Expose low-stock list.

### Part 6.4 --- Frontend

-   Pharmacy inventory table.
-   Search, filters and pagination.
-   Add/edit medicine form.
-   Low-stock, out-of-stock and expired indicators.

## APIs

### `POST /medicines` --- PHARMACIST or ADMIN

**Request:**

``` json
{
  "name": "Paracetamol 500mg",
  "category": "Analgesic",
  "description": "Paracetamol tablets",
  "price": 25.00,
  "stock": 100,
  "expiryDate": "2028-06-30"
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 1,
  "name": "Paracetamol 500mg",
  "category": "Analgesic",
  "description": "Paracetamol tablets",
  "price": 25.00,
  "stock": 100,
  "expiryDate": "2028-06-30",
  "isActive": true,
  "stockStatus": "IN_STOCK",
  "expired": false
}
```

### `GET /medicines` --- Authenticated or public catalogue per final security decision

**Example request:**
`GET /medicines?query=para&category=Analgesic&page=0&size=10`

**Expected response --- `200 OK`:**

``` json
{
  "content": [
    {
      "id": 1,
      "name": "Paracetamol 500mg",
      "category": "Analgesic",
      "price": 25.00,
      "stock": 100,
      "expiryDate": "2028-06-30",
      "stockStatus": "IN_STOCK",
      "expired": false
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

### `GET /medicines/{medicineId}` --- Catalogue access

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "name": "Paracetamol 500mg",
  "category": "Analgesic",
  "description": "Paracetamol tablets",
  "price": 25.00,
  "stock": 100,
  "expiryDate": "2028-06-30",
  "isActive": true,
  "stockStatus": "IN_STOCK",
  "expired": false
}
```

### `PUT /medicines/{medicineId}` --- PHARMACIST or ADMIN

**Request:**

``` json
{
  "name": "Paracetamol 500mg",
  "category": "Analgesic",
  "description": "Updated pack description",
  "price": 28.00,
  "stock": 80,
  "expiryDate": "2028-06-30"
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "name": "Paracetamol 500mg",
  "price": 28.00,
  "stock": 80,
  "isActive": true
}
```

### `DELETE /medicines/{medicineId}` --- PHARMACIST or ADMIN

**Request:** No body.

**Expected response --- `200 OK`:**

``` json
{
  "id": 1,
  "isActive": false,
  "message": "Medicine deactivated"
}
```

### `GET /medicines/low-stock` --- PHARMACIST or ADMIN

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 2,
    "name": "Cetirizine 10mg",
    "stock": 8,
    "stockStatus": "LOW_STOCK"
  },
  {
    "id": 3,
    "name": "Omeprazole 20mg",
    "stock": 0,
    "stockStatus": "OUT_OF_STOCK"
  }
]
```

## Completion tests

-   Create, edit and soft-delete medicines.
-   Stock 8 is low; stock 0 is out of stock.
-   Expired medicine is flagged.
-   Negative stock/price is rejected.
-   Patient cannot create or edit medicines.
-   Soft-deleted medicines remain readable in historical records.

------------------------------------------------------------------------

# Phase 7 --- Prescriptions

## Goal

Allow doctors to create prescriptions linked to completed appointments
and patients to view their own prescriptions.

## Parts

### Part 7.1 --- Prescription data model

-   Create `prescriptions` linked to appointment, doctor and patient.
-   Enforce one prescription per appointment with a unique constraint on
    `appointment_id`.
-   Create prescription items linked to medicines.
-   Store notes/advice and item dose, frequency, duration and quantity.
-   Preserve historical medicine details when a medicine is later
    deactivated.

### Part 7.2 --- Doctor prescription creation

-   Doctor creates prescription for an appointment they own.
-   Appointment must exist and be in an allowed visit state (normally
    completed).
-   Appointment's doctor and patient determine prescription ownership;
    do not trust IDs supplied independently by client.
-   Reject duplicate prescription for the same appointment.

### Part 7.3 --- Medicine search for prescription editor

-   Search active medicines.
-   Return relevant medicine details.
-   Keep historical prescription items readable if a medicine is later
    soft-deleted.

### Part 7.4 --- Prescription update and patient access

-   Doctor edits own prescription under defined edit rules.
-   Patient lists and views only their own prescriptions.
-   Provide print-friendly page or PDF download.

### Part 7.5 --- Frontend

-   Doctor prescription editor from queue.
-   Medicine search and item entry.
-   Patient My Prescriptions list/detail.
-   Print/download action.

## APIs

### `POST /prescriptions` --- DOCTOR

**Request:**

``` json
{
  "appointmentId": 101,
  "notes": "Rest, hydration and follow-up if symptoms persist.",
  "items": [
    {
      "medicineId": 1,
      "dose": "1 tablet",
      "frequency": "Twice daily",
      "duration": "5 days",
      "quantity": 10
    },
    {
      "medicineId": 2,
      "dose": "1 tablet",
      "frequency": "Once daily",
      "duration": "3 days",
      "quantity": 3
    }
  ]
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 501,
  "appointmentId": 101,
  "doctorId": 1,
  "patientId": 7,
  "notes": "Rest, hydration and follow-up if symptoms persist.",
  "items": [
    {
      "id": 9001,
      "medicineId": 1,
      "medicineName": "Paracetamol 500mg",
      "dose": "1 tablet",
      "frequency": "Twice daily",
      "duration": "5 days",
      "quantity": 10
    }
  ],
  "createdAt": "2026-12-07T10:00:00"
}
```

### `GET /medicines/search?query=para` --- DOCTOR / PHARMACIST as appropriate

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 1,
    "name": "Paracetamol 500mg",
    "category": "Analgesic",
    "price": 25.00,
    "isActive": true
  }
]
```

### `PUT /prescriptions/{prescriptionId}` --- Owning DOCTOR

**Request:**

``` json
{
  "notes": "Updated advice: follow up in one week.",
  "items": [
    {
      "medicineId": 1,
      "dose": "1 tablet",
      "frequency": "Twice daily",
      "duration": "5 days",
      "quantity": 10
    }
  ]
}
```

**Expected response --- `200 OK`:**

``` json
{
  "id": 501,
  "appointmentId": 101,
  "notes": "Updated advice: follow up in one week.",
  "items": [
    {
      "medicineId": 1,
      "medicineName": "Paracetamol 500mg",
      "dose": "1 tablet",
      "frequency": "Twice daily",
      "duration": "5 days",
      "quantity": 10
    }
  ]
}
```

### `GET /prescriptions/my` --- PATIENT

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 501,
    "appointmentId": 101,
    "doctorName": "Dr. Rahul Sharma",
    "appointmentDate": "2026-12-07",
    "createdAt": "2026-12-07T10:00:00"
  }
]
```

### `GET /prescriptions/{prescriptionId}` --- Owning PATIENT or DOCTOR

**Expected response --- `200 OK`:**

``` json
{
  "id": 501,
  "appointmentId": 101,
  "doctor": {
    "id": 1,
    "name": "Dr. Rahul Sharma",
    "specialization": "General Physician"
  },
  "patient": {
    "id": 7,
    "name": "Amit Patel"
  },
  "notes": "Rest and hydration.",
  "items": [
    {
      "medicineId": 1,
      "medicineName": "Paracetamol 500mg",
      "dose": "1 tablet",
      "frequency": "Twice daily",
      "duration": "5 days",
      "quantity": 10
    }
  ]
}
```

### `GET /prescriptions/{prescriptionId}/pdf` --- Owning PATIENT or DOCTOR

**Request:** No body.

**Expected response:** `200 OK`, `application/pdf` binary content; not a
JSON response.

## Completion tests

-   Doctor writes prescription for an eligible appointment.
-   Duplicate prescription is rejected.
-   Doctor cannot prescribe for another doctor's appointment.
-   Patient cannot access another patient's prescription.
-   Historical prescription remains readable after medicine soft
    deletion.
-   PDF/print output contains the correct patient, doctor, appointment
    and medicine details.

------------------------------------------------------------------------
# Phase 8 — Pharmacy Dispensing and Sales Management

## Goal

Allow patients to purchase prescribed medicines directly from the hospital pharmacy. Pharmacists verify prescriptions, dispense medicines, record purchases and maintain accurate stock.

Patients do not place delivery orders. They visit the hospital pharmacy, show their prescription and collect available medicines.

## Parts

### Part 8.1 — Pharmacy Sales Data Model

- Create `pharmacy_sales` and `pharmacy_sale_items` tables.
- Store patient, prescription reference, pharmacist, purchased quantities, price snapshots, total amount, payment method, payment status and transaction timestamp.
- Store medicine name and price at the time of purchase so later catalogue changes do not rewrite transaction history.
- Link each sale item to its corresponding prescription item when the purchase is prescription-based.
- Support multiple sales against one prescription to allow partial dispensing.
- Maintain historical sales records; do not delete completed transactions.

### Part 8.2 — Prescription Verification and Medicine Dispensing

- Pharmacist searches for a prescription using its ID or patient details.
- Retrieve prescription details, doctor information and patient information.
- Verify that the prescription exists and is valid.
- Display prescribed medicines, prescribed quantities, previously dispensed quantities and remaining quantities.
- Allow the pharmacist to record the quantities actually dispensed.
- Validate that medicines are active and not expired.
- Validate available stock before dispensing.
- Prevent dispensing quantities greater than the remaining prescribed quantity.
- Calculate medicine prices and the total amount on the backend; never trust client-supplied prices or totals.
- Decrement stock atomically within a single transaction.
- Prevent negative stock and handle concurrent dispensing attempts.
- Reject duplicate or excessive dispensing caused by concurrent requests.

### Part 8.3 — Patient Purchase History

- Patient views only their own pharmacy purchases.
- Display purchase date, prescription reference, medicines, quantities, total amount and payment status.
- Allow patients to view individual purchase details.
- Provide a printable purchase receipt.
- Preserve purchase history even if a medicine is later deactivated or its price changes.

### Part 8.4 — Pharmacist Sales and Transaction Management

- Pharmacist searches and verifies prescriptions.
- Pharmacist records medicine dispensing and completes sales.
- Pharmacist records payment method: CASH, UPI or CARD.
- Maintain payment status: PAID or PENDING.
- Generate a unique sale reference and receipt.
- Pharmacist views sales history with date, patient and payment filters.
- Pharmacist can view individual transaction details.
- Admin can view all pharmacy sales and transaction records.
- Prevent modification or deletion of completed sales through ordinary operations.

### Part 8.5 — Frontend

**Patient:**
- My Prescriptions.
- My Pharmacy Purchases.
- Purchase details and receipt.
- Print receipt.

**Pharmacist:**
- Prescription lookup.
- Prescription verification screen.
- Medicine dispensing screen.
- Display available stock and remaining prescription quantities.
- Medicine quantity entry.
- Checkout and payment method selection.
- Sale confirmation and receipt generation.
- Sales history with search and filters.

**Admin:**
- Pharmacy sales overview.
- View transaction history.
- Filter sales by date, pharmacist and payment status.

## APIs

### `GET /pharmacy/prescriptions/{prescriptionId}` — PHARMACIST

Retrieve prescription details for verification and dispensing.

**Expected response — `200 OK`:**

```json
{
  "prescriptionId": 501,
  "patient": {
    "id": 7,
    "name": "Amit Patel"
  },
  "doctor": {
    "id": 1,
    "name": "Dr. Rahul Sharma"
  },
  "createdAt": "2026-12-07T10:00:00",
  "items": [
    {
      "prescriptionItemId": 1,
      "medicineId": 1,
      "medicineName": "Paracetamol 500mg",
      "prescribedQuantity": 10,
      "dispensedQuantity": 0,
      "remainingQuantity": 10,
      "availableStock": 80,
      "unitPrice": 25.00,
      "expiryDate": "2027-08-31"
    }
  ]
}
```

### `POST /pharmacy/sales` — PHARMACIST

Record a pharmacy sale and dispense medicines.

**Request:**

```json
{
  "prescriptionId": 501,
  "paymentMethod": "UPI",
  "paymentStatus": "PAID",
  "items": [
    {
      "prescriptionItemId": 1,
      "quantity": 10
    },
    {
      "prescriptionItemId": 2,
      "quantity": 2
    }
  ]
}
```

**Expected response — `201 Created`:**

```json
{
  "id": 801,
  "saleReference": "PHARM-2026-000801",
  "patientId": 7,
  "prescriptionId": 501,
  "pharmacistId": 12,
  "paymentMethod": "UPI",
  "paymentStatus": "PAID",
  "items": [
    {
      "medicineId": 1,
      "medicineName": "Paracetamol 500mg",
      "quantity": 10,
      "unitPrice": 25.00,
      "lineTotal": 250.00
    }
  ],
  "totalAmount": 250.00,
  "createdAt": "2026-12-09T11:00:00"
}
```

### `GET /pharmacy/sales/my` — PATIENT

Retrieve the authenticated patient's purchase history.

**Expected response — `200 OK`:**

```json
[
  {
    "id": 801,
    "saleReference": "PHARM-2026-000801",
    "prescriptionId": 501,
    "totalAmount": 250.00,
    "paymentStatus": "PAID",
    "itemCount": 1,
    "createdAt": "2026-12-09T11:00:00"
  }
]
```

### `GET /pharmacy/sales/{saleId}` — Owning PATIENT or PHARMACIST/ADMIN

Retrieve individual sale details and receipt information.

**Expected response — `200 OK`:**

```json
{
  "id": 801,
  "saleReference": "PHARM-2026-000801",
  "prescriptionId": 501,
  "patient": {
    "id": 7,
    "name": "Amit Patel"
  },
  "pharmacist": {
    "id": 12,
    "name": "Pharmacist Name"
  },
  "paymentMethod": "UPI",
  "paymentStatus": "PAID",
  "totalAmount": 250.00,
  "items": [
    {
      "medicineName": "Paracetamol 500mg",
      "quantity": 10,
      "unitPrice": 25.00,
      "lineTotal": 250.00
    }
  ],
  "createdAt": "2026-12-09T11:00:00"
}
```

### `GET /pharmacy/sales` — PHARMACIST or ADMIN

Retrieve paginated pharmacy sales.

**Example request:**

`GET /pharmacy/sales?paymentStatus=PAID&page=0&size=10`

**Expected response — `200 OK`:**

```json
{
  "content": [
    {
      "id": 801,
      "saleReference": "PHARM-2026-000801",
      "patientName": "Amit Patel",
      "pharmacistName": "Pharmacist Name",
      "totalAmount": 250.00,
      "paymentMethod": "UPI",
      "paymentStatus": "PAID",
      "createdAt": "2026-12-09T11:00:00"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

## Completion Tests

- Pharmacist can retrieve and verify a valid prescription.
- Patient cannot access another patient's prescription or purchase history.
- Pharmacist can record a sale against a valid prescription.
- Purchase of all prescribed medicines is recorded correctly.
- Partial dispensing is supported; remaining quantities can be purchased later.
- Dispensed quantity cannot exceed the remaining prescribed quantity.
- Ordering an inactive, expired or out-of-stock medicine is rejected.
- Requesting more than available stock returns `400` with the available quantity.
- Stock decreases by exactly the dispensed quantity.
- Two simultaneous dispensing requests cannot dispense the same remaining prescription quantity.
- Two simultaneous dispensing requests cannot make stock negative.
- Sale totals are calculated using backend prices.
- Historical sales retain the original medicine names and prices.
- Patient sees only their own purchases.
- Pharmacist can view and record sales but cannot access patient-only account operations.
- Completed transactions cannot be casually modified or deleted.
- Receipt displays the correct patient, pharmacist, medicines, quantities, prices and payment details.

------------------------------------------------------------------------
# Phase 9 — Lab Tests and Bookings

## Goal

Allow patients to book lab tests and track the booking lifecycle.

## Parts

### Part 9.1 — Lab test catalogue
- Create lab test master data with name, description, price and turnaround hours.
- Provide active test catalogue and pagination.

### Part 9.2 — Patient booking
- Patient books a lab test.
- Create booking with initial status `BOOKED`.
- Patient can view own bookings only.

### Part 9.3 — Admin/lab workflow
- Admin updates status in sequence: `BOOKED` → `SAMPLE_COLLECTED` → `REPORT_READY`.
- Reject skipped or invalid transitions.
- For the MVP, `REPORT_READY` represents that the report is available at the hospital; no file upload, storage or download is implemented.
- A doctor may request a test from the prescription/visit workflow.

### Part 9.4 — Frontend
- Patient lab catalogue, booking and status tracking.
- Admin lab bookings table and status controls.
- Doctor lab test ordering from the prescription/visit workflow.

## APIs

### `GET /lab-tests` — Catalogue access

**Expected response — `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Complete Blood Count",
    "description": "Routine blood count test",
    "price": 350.00,
    "turnaroundHours": 24
  },
  {
    "id": 2,
    "name": "Liver Function Test",
    "description": "Liver profile test",
    "price": 700.00,
    "turnaroundHours": 24
  }
]
```

### `POST /lab-bookings` — PATIENT

**Request:**

```json
{
  "labTestId": 1,
  "bookingDate": "2026-12-09",
  "notes": "Fasting as advised"
}
```

**Expected response — `201 Created`:**

```json
{
  "id": 801,
  "labTestId": 1,
  "labTestName": "Complete Blood Count",
  "bookingDate": "2026-12-09",
  "status": "BOOKED",
  "reportUrl": null
}
```

### `GET /lab-bookings/my` — PATIENT

**Expected response — `200 OK`:**

```json
[
  {
    "id": 801,
    "labTestName": "Complete Blood Count",
    "bookingDate": "2026-12-09",
    "status": "SAMPLE_COLLECTED",
    "reportReady": false
  }
]
```

### `PATCH /admin/lab-bookings/{bookingId}/status` — ADMIN

**Request:**

```json
{
  "status": "SAMPLE_COLLECTED"
}
```

**Expected response — `200 OK`:**

```json
{
  "id": 801,
  "status": "SAMPLE_COLLECTED",
  "message": "Lab booking status updated"
}
```

The same endpoint advances `SAMPLE_COLLECTED` to `REPORT_READY`. Invalid transitions must be rejected.

### `POST /appointments/{appointmentId}/lab-orders` — Owning DOCTOR

**Request:**

```json
{
  "labTestIds": [1, 2],
  "notes": "Investigations advised during consultation"
}
```

**Expected response — `201 Created`:**

```json
{
  "appointmentId": 101,
  "patientId": 7,
  "createdBookings": [
    {
      "bookingId": 801,
      "labTestId": 1,
      "status": "BOOKED"
    },
    {
      "bookingId": 802,
      "labTestId": 2,
      "status": "BOOKED"
    }
  ]
}
```

## Completion tests

-  Patient can book and list own tests.
-  Admin advances status one step at a time.
-  Skipping a status is rejected.
-  Patient sees the updated booking status.
-  Doctor can request tests only for an authorized appointment.
-  Patient cannot access another patient's bookings.
-  All role-based access checks pass.

------------------------------------------------------------------------

# Phase 10 --- Dashboards and administration

## Goal

Provide role-specific summaries backed by live database queries and give
admins operational visibility.

## Parts

### Part 10.1 --- Patient dashboard

-   Upcoming appointment count and next appointment.
-   Active prescriptions.
-   Reports ready.
-   Monthly medicine spend.
-   Recent visits and orders.

### Part 10.2 --- Doctor dashboard

-   Today's appointment count.
-   Pending, completed and no-show counts.
-   Today's queue summary.
-   Recent patient/visit activity.

### Part 10.3 --- Admin dashboard

-   Total patients and doctors.
-   Today's appointments.
-   Revenue/ordered amount summary with clearly defined calculation.
-   Appointments over the last seven days.
-   Patients by department/specialization.
-   Latest appointments and recent registrations.
-   Low-stock medicines.
-   Recent orders and prescriptions.

### Part 10.4 --- Admin management views

-   Search/paginate patients and manage active state.
-   View all appointments.
-   View prescriptions and orders.
-   Apply filters by status, date, doctor, patient and other useful
    fields.
-   Do not physically delete records needed for medical/order history;
    use deactivation or controlled archival.

### Part 10.5 --- Frontend

-   Patient, doctor and admin dashboard pages.
-   KPI cards, bar charts and donut charts using API responses.
-   Loading skeletons, empty states and error states.
-   All displayed counts and charts must match database data.

## APIs

### `GET /dashboard/patient` --- PATIENT

**Expected response --- `200 OK`:**

``` json
{
  "upcomingAppointments": 2,
  "activePrescriptions": 1,
  "reportsReady": 1,
  "monthlyMedicineSpend": 850.00,
  "nextAppointment": {
    "appointmentId": 101,
    "doctorName": "Dr. Rahul Sharma",
    "date": "2026-12-08",
    "time": "10:00:00"
  },
  "recentVisits": [
    {
      "appointmentId": 95,
      "doctorName": "Dr. Priya Verma",
      "date": "2026-11-28",
      "status": "COMPLETED"
    }
  ]
}
```

### `GET /dashboard/doctor` --- DOCTOR

**Expected response --- `200 OK`:**

``` json
{
  "todayAppointments": 8,
  "pending": 3,
  "completed": 4,
  "noShow": 1
}
```

### `GET /dashboard/admin` --- ADMIN

**Expected response --- `200 OK`:**

``` json
{
  "totalPatients": 120,
  "totalDoctors": 12,
  "todayAppointments": 18,
  "revenue": 24500.00,
  "appointmentsLast7Days": [
    {
      "date": "2026-12-01",
      "count": 12
    },
    {
      "date": "2026-12-02",
      "count": 15
    }
  ],
  "patientsByDepartment": [
    {
      "department": "Cardiology",
      "count": 32
    },
    {
      "department": "General Physician",
      "count": 45
    }
  ],
  "lowStockMedicines": [
    {
      "medicineId": 2,
      "name": "Cetirizine 10mg",
      "stock": 8
    }
  ],
  "recentRegistrations": [
    {
      "userId": 21,
      "name": "Amit Patel",
      "registeredAt": "2026-12-06T10:00:00"
    }
  ]
}
```

### `GET /admin/patients` --- ADMIN

**Example request:**
`GET /admin/patients?query=amit&active=true&page=0&size=10`

**Expected response --- `200 OK`:**

``` json
{
  "content": [
    {
      "patientId": 7,
      "userId": 21,
      "name": "Amit Patel",
      "email": "amit@example.com",
      "phone": "9876500011",
      "isActive": true
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

### `PATCH /admin/patients/{patientId}/status` --- ADMIN

**Request:**

``` json
{
  "active": false
}
```

**Expected response --- `200 OK`:**

``` json
{
  "patientId": 7,
  "isActive": false,
  "message": "Patient account deactivated"
}
```

### `GET /admin/appointments` --- ADMIN

**Example request:**
`GET /admin/appointments?status=BOOKED&date=2026-12-07&page=0&size=10`

**Expected response --- `200 OK`:**

``` json
{
  "content": [
    {
      "id": 101,
      "patientName": "Amit Patel",
      "doctorName": "Dr. Rahul Sharma",
      "appointmentDate": "2026-12-07",
      "slotTime": "09:00:00",
      "status": "BOOKED"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 1,
  "totalPages": 1
}
```

### `GET /admin/prescriptions` --- ADMIN

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 501,
    "appointmentId": 101,
    "patientName": "Amit Patel",
    "doctorName": "Dr. Rahul Sharma",
    "createdAt": "2026-12-07T10:00:00"
  }
]
```

### `GET /admin/orders` --- ADMIN

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 701,
    "patientName": "Amit Patel",
    "status": "PENDING",
    "totalAmount": 60.00,
    "createdAt": "2026-12-07T11:00:00"
  }
]
```

## Completion tests

-   Booking changes dashboard appointment counts.
-   Order creation changes patient spend and admin revenue according to
    the chosen metric.
-   Direct database changes are reflected on the next dashboard read.
-   Dashboard charts match independent SQL aggregate queries.
-   Admin-only endpoints reject non-admin users.
-   List endpoints support pagination and relevant filters.

------------------------------------------------------------------------

# Phase 11 --- Polish, quality and optional bonus features

## Goal

Improve usability, maintainability and evaluation quality after all core
workflows function.

## Parts

### Part 11.1 --- Reviews (optional bonus)

-   Patients may review only doctors they have visited in a completed
    appointment.
-   Enforce rating range 1--5.
-   Prevent duplicate reviews per appointment/patient as defined by the
    data model.
-   Recalculate or aggregate doctor rating consistently.

### Part 11.2 --- CSV export

-   Export relevant admin reports, such as appointments, orders,
    medicines or patient summaries.
-   Enforce admin authorization and avoid exporting unnecessary
    sensitive health data.

### Part 11.3 --- API documentation

-   Add Swagger/OpenAPI.
-   Document roles, request DTOs, response DTOs, status codes and
    examples.
-   Keep the Postman collection aligned with the API.

### Part 11.4 --- Frontend polish

-   Toast notifications.
-   Loading, empty, success and error states.
-   Form-level and field-level validation.
-   Responsive layouts for desktop, tablet and mobile.
-   Accessible labels and keyboard navigation.
-   Remove console errors and unused code.
-   Ensure no business data is hard-coded in frontend arrays.

## Optional APIs

### `POST /reviews` --- PATIENT

**Request:**

``` json
{
  "appointmentId": 101,
  "rating": 5,
  "comment": "Clear explanation and professional consultation."
}
```

**Expected response --- `201 Created`:**

``` json
{
  "id": 301,
  "appointmentId": 101,
  "doctorId": 1,
  "rating": 5,
  "comment": "Clear explanation and professional consultation.",
  "createdAt": "2026-12-07T12:00:00"
}
```

### `GET /doctors/{doctorId}/reviews` --- Public

**Expected response --- `200 OK`:**

``` json
[
  {
    "id": 301,
    "patientDisplayName": "Amit P.",
    "rating": 5,
    "comment": "Clear explanation and professional consultation.",
    "createdAt": "2026-12-07T12:00:00"
  }
]
```

### `GET /admin/reports/appointments/export` --- ADMIN

**Example request:**
`GET /admin/reports/appointments/export?from=2026-12-01&to=2026-12-31`

**Expected response:** `200 OK`, `text/csv` file content.

## Completion tests

-   Review eligibility and rating validation work.
-   CSV export respects filters and permissions.
-   Swagger documents implemented APIs.
-   Forms display useful validation errors.
-   All main pages are usable at mobile widths.
-   No hard-coded business data or browser console errors remain.

------------------------------------------------------------------------

# Phase 12 --- Seed data, regression and database dump

## Goal

Prepare a complete, reproducible dataset and verify all critical
workflows together.

## Parts

### Part 12.1 --- Seed data minimums

The evaluation brief calls for at least: - 12 or more users across
roles. - 5--6 doctors. - 10 or more patients (project test dataset
target). - 15 or more medicines, including at least one low-stock and
one out-of-stock medicine. - 10 or more appointments. - 6 or more lab
tests. - 3 or more prescriptions. - At least one pharmacist and one
admin. - Demo accounts for all four roles.

Use realistic but fictional data. Avoid using real patient information.

### Part 12.2 --- Regression suite

Verify the five end-to-end flows:

1.  Login with all four roles.
2.  Patient searches for a doctor, books an appointment and cannot
    double-book.
3.  Doctor completes the visit and writes a prescription.
4.  Patient orders medicines and stock decreases.
5.  Admin dashboard reflects live counts and operational data.

Also retest: - Authentication and role authorization. - Patient data
isolation. - Doctor availability and slot rules. - Cancellation and
rescheduling. - Prescription ownership. - Medicine expiry and stock
concurrency. - Lab status progression and report access.

### Part 12.3 --- Database dump and restore

-   Export schema and data to `database/medicare_dump.sql`.
-   Keep `schema.sql` and `seed.sql` if useful.
-   Restore into a clean database.
-   Start the backend and log in with every demo account.

## APIs

No new business APIs are required in this phase. This phase verifies the
APIs from Phases 1--10 as one integrated system.

## Completion tests

-   All minimum seed counts are satisfied.
-   The five core workflows pass.
-   Database dump restores without manual fixes.
-   Demo logins work after restore.
-   No critical errors in backend logs or browser console.

------------------------------------------------------------------------

# Phase 13 --- README and project documentation

## Goal

Make the repository understandable and runnable by another developer or
evaluator.

## Parts

### Part 13.1 --- README

Include: - Project overview and problem statement. - Architecture and
technology versions. - Features by role. - Screenshots. - Environment
variables. - PostgreSQL setup and restore steps. - Backend and frontend
startup steps. - Ports and API base URL. - Demo credentials for all four
roles. - Folder structure. - Known limitations and out-of-scope
features. - Business rules and edge cases handled.

### Part 13.2 --- Supporting docs

-   ER diagram.
-   API documentation/OpenAPI link or exported spec.
-   Postman collection and environment.
-   Database schema and seed instructions.
-   Architecture diagram if useful.

### Part 13.3 --- Clean-clone test

-   Clone the public repository into a clean directory.
-   Follow README exactly.
-   Restore the database.
-   Start backend and frontend.
-   Complete a core workflow without relying on undocumented local
    setup.

## APIs

No new APIs. Documentation must accurately describe the APIs implemented
in earlier phases.

## Completion tests

-   A new developer can run the project using the README.
-   Postman collection imports and runs with documented environment
    variables.
-   ER diagram matches actual database relationships.
-   README does not claim unimplemented features.

------------------------------------------------------------------------

# Phase 14 --- Deployment (optional, recommended if time permits)

## Goal

Deploy the database, backend and frontend and verify production
configuration.

## Parts

### Part 14.1 --- Production database

-   Provision PostgreSQL using a managed provider.
-   Apply schema/migrations.
-   Restore seed data or create controlled demo accounts.
-   Configure backups and connection restrictions.

### Part 14.2 --- Backend deployment

-   Containerize the Spring Boot application.
-   Configure production environment variables and secrets.
-   Configure allowed CORS origins.
-   Configure health checks, logs and database connection pool.
-   Ensure JWT signing secret is strong and not committed.

### Part 14.3 --- Frontend deployment

-   Build and deploy the React application.
-   Configure production API base URL.
-   Configure SPA routing fallback.
-   Verify HTTPS and browser access.

### Part 14.4 --- Production smoke test

-   Log in with each role.
-   Search and book a doctor.
-   Complete appointment and create prescription.
-   Place an order and verify stock.
-   Verify admin dashboard.

## APIs

No new business APIs. The deployed application must expose the same
versioned API contract.

## Completion tests

-   Production frontend can reach backend.
-   Database is not publicly exposed.
-   Secrets are configured outside source control.
-   All four roles can log in.
-   Core workflows pass on the deployed system.

------------------------------------------------------------------------

# Phase 15 --- Demo video and final submission

## Goal

Package the project for evaluation and demonstrate the core business
workflow clearly.

## Parts

### Part 15.1 --- Demo preparation

-   Ensure seed data is present.
-   Prepare demo accounts for patient, doctor, pharmacist and admin.
-   Verify all credentials.
-   Reset test data if necessary so the demonstration is predictable.

### Part 15.2 --- Record a 3--6 minute video with voice-over

Recommended order: 1. Show backend and frontend running. 2. Patient logs
in, searches for a doctor and books a slot. 3. Doctor opens today's
queue, completes the visit and writes a prescription. 4. Patient views
the prescription and orders medicines. 5. Show medicine stock
decreasing. 6. Admin dashboard reflects updated data. 7. Show one
important edge case, such as double-booking or out-of-stock rejection.

### Part 15.3 --- Final repository and submission checks

-   Public repository with frontend, backend, database and docs.
-   Meaningful commit history (at least 5--10 meaningful commits).
-   `database/medicare_dump.sql` included.
-   README and demo credentials included.
-   Video link is accessible to anyone with the link.
-   Test video link in an incognito/private browser.
-   Send repository, database dump and video links through the requested
    submission channel.

## Completion tests

-   Repository is public.
-   Database dump exists and restores.
-   Demo works from a clean setup.
-   Video is accessible and demonstrates the required workflow.
-   Submission links and credentials are verified.

------------------------------------------------------------------------

# 2. Consolidated API inventory

This is the planned API surface. Endpoints marked optional/planned are
additions to implement only if included in the final scope. Confirm
actual controller mappings before treating this as generated API
documentation.

  ---------------------------------------------------------------------------------------------------------
  Phase             Method            Endpoint                                     Role
  ----------------- ----------------- -------------------------------------------- ------------------------
  0                 GET               `/health`                                    Public

  1                 POST              `/auth/register`                             Public

  1                 POST              `/auth/login`                                Public

  1                 GET               `/auth/me`                                   Authenticated

  2                 GET               `/patients/me`                               PATIENT

  2                 PUT               `/patients/me`                               PATIENT

  2                 PUT               `/users/me`                                  Authenticated

  2                 PUT               `/users/change-password`                     Authenticated

  3                 POST              `/admin/doctors`                             ADMIN

  3                 PUT               `/admin/doctors/{doctorId}`                  ADMIN

  3                 PATCH             `/admin/doctors/{doctorId}/availability`     ADMIN

  3                 GET               `/doctors/me`                                DOCTOR

  3                 PUT               `/doctors/me`                                DOCTOR

  3                 GET               `/doctors`                                   Public

  3                 GET               `/doctors/{doctorId}`                        Public

  4                 GET               `/doctors/{doctorId}/slots?date=`            Public

  4                 POST              `/appointments`                              PATIENT

  4                 GET               `/appointments/my?filter=`                   PATIENT

  4                 PUT               `/appointments/{appointmentId}/cancel`       PATIENT

  4                 PUT               `/appointments/{appointmentId}/reschedule`   PATIENT

  5                 GET               `/doctors/me/queue`                          DOCTOR

  5                 PUT               `/appointments/{appointmentId}/complete`     Owning DOCTOR

  5                 PUT               `/appointments/{appointmentId}/no-show`      Owning DOCTOR

  5                 GET               `/doctors/me/patients`                       DOCTOR

  6                 POST              `/medicines`                                 PHARMACIST/ADMIN

  6                 GET               `/medicines`                                 Catalogue

  6                 GET               `/medicines/{medicineId}`                    Catalogue

  6                 PUT               `/medicines/{medicineId}`                    PHARMACIST/ADMIN

  6                 DELETE            `/medicines/{medicineId}`                    PHARMACIST/ADMIN

  6                 GET               `/medicines/low-stock`                       PHARMACIST/ADMIN

  7                 POST              `/prescriptions`                             DOCTOR

  7                 GET               `/medicines/search?query=`                   Authorized roles

  7                 PUT               `/prescriptions/{prescriptionId}`            Owning DOCTOR

  7                 GET               `/prescriptions/my`                          PATIENT

  7                 GET               `/prescriptions/{prescriptionId}`            Owner/authorized doctor

  7                 GET               `/prescriptions/{prescriptionId}/pdf`        Owner/authorized doctor

  8                 POST              `/orders`                                    PATIENT

  8                 GET               `/orders/my`                                 PATIENT

  8                 GET               `/orders/{orderId}`                          Owner/PHARMACIST/ADMIN

  8                 GET               `/orders`                                    PHARMACIST/ADMIN

  8                 PUT               `/orders/{orderId}/deliver`                  PHARMACIST

  9                 GET               `/lab-tests`                                 Catalogue

  9                 POST              `/lab-bookings`                              PATIENT

  9                 GET               `/lab-bookings/my`                           PATIENT

  9                 PATCH             `/admin/lab-bookings/{bookingId}/status`     ADMIN

  9                 POST              `/admin/lab-bookings/{bookingId}/report`     ADMIN

  9                 GET               `/lab-bookings/{bookingId}/report`           Owner/authorized roles

  9                 POST              `/appointments/{appointmentId}/lab-orders`   Owning DOCTOR

  10                GET               `/dashboard/patient`                         PATIENT

  10                GET               `/dashboard/doctor`                          DOCTOR

  10                GET               `/dashboard/admin`                           ADMIN

  10                GET               `/admin/patients`                            ADMIN

  10                PATCH             `/admin/patients/{patientId}/status`         ADMIN

  10                GET               `/admin/appointments`                        ADMIN

  10                GET               `/admin/prescriptions`                       ADMIN

  10                GET               `/admin/orders`                              ADMIN

  11                POST              `/reviews`                                   PATIENT, optional

  11                GET               `/doctors/{doctorId}/reviews`                Public, optional

  11                GET               `/admin/reports/appointments/export`         ADMIN, optional
  ---------------------------------------------------------------------------------------------------------

------------------------------------------------------------------------

# 3. Cross-cutting business rules and quality gates

  --------------------------------------------------------------------------
  Rule                    Expected behavior          Enforcement
  ----------------------- -------------------------- -----------------------
  R1 --- Appointment      Same doctor/date/time      Database partial unique
  uniqueness              cannot have two            index plus service
                          non-cancelled appointments validation

  R2 --- Valid            No past booking,           Backend validation and
  appointment time        weekly-off booking or      slot generator
                          booking outside working    
                          hours                      

  R3 --- Completed        Completed appointment      Appointment service
  appointment             cannot be cancelled or     state checks
                          rescheduled                

  R4 --- Stock            Stock cannot go below      Transactional order
  availability            zero; insufficient         service, locking/atomic
                          quantity is rejected       update and DB check
                                                     constraint

  R5 --- Prescription     Prescription appointment   Service ownership
  ownership               must exist and belong to   checks and unique
                          requesting doctor; one     constraint
                          prescription per           
                          appointment                

  R7 --- Account identity Email unique; validate     Database unique
                          email and phone            constraint and request
                                                     validation

  R8 --- Medicine expiry  Expired medicine cannot be Backend order
                          ordered                    validation

  R9 --- Doctor           Inactive/unavailable       Search query and
  availability            doctor hidden from search  booking service
                          and cannot receive new     
                          bookings                   

  R10 --- List APIs       Search is                  Repository query and
                          case-insensitive/partial   API contract
                          where appropriate; list    
                          APIs are paginated         
  --------------------------------------------------------------------------

Additional system-wide requirements: - Never trust user IDs, doctor IDs,
prices, totals or ownership supplied by a client when the server can
derive them from authentication or database relationships. - Enforce
ownership in backend services, not only by hiding frontend controls. -
Use database constraints for invariants that must survive concurrent
requests. - Use transactions for multi-table writes such as
registration, doctor creation, prescription creation and order
placement. - Use soft deletion/deactivation where historical records
must remain readable. - Keep medical and personal information restricted
to authorized roles and owners. - Do not log passwords, JWTs or
sensitive health information. - Use pagination for potentially large
list endpoints. - Use consistent error response bodies.

------------------------------------------------------------------------

# 4. Final definition of done

The project is complete when:

-   All four roles authenticate and see the correct role-specific
    experience.
-   Patient can find a doctor, see live slots and book without
    double-booking.
-   Doctor can view the queue, complete a visit and create a
    prescription.
-   Patient can view the prescription and order medicines.
-   Pharmacy stock decreases correctly and never becomes negative.
-   Patient can book and track lab tests and access reports only when
    authorized.
-   Admin can manage operational data and see live dashboard metrics.
-   All list data and dashboard metrics are database-backed.
-   Validation, authorization, ownership checks and concurrency
    protections are tested.
-   Seed data meets the required minimums.
-   Database dump restores successfully.
-   README, ER diagram and Postman collection are complete.
-   The public repository and demonstration video are ready.

## Scope note

Phases 0--10 form the core functional product. Phase 11 adds quality and
optional bonus capabilities. Phases 12--15 prepare, verify, document,
deploy and submit the finished application. Endpoint names and response
examples for future phases are proposed API contracts; align them with
the actual DTOs and controller mappings as implementation progresses.

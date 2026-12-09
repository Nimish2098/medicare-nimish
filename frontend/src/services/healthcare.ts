import { api } from './api'
import type {
  Appointment,
  AppointmentCancelResponse,
  AppointmentRescheduleResponse,
  AppointmentSlot,
  AppointmentStatusActionResponse,
  AuthResponse,
  AdminDoctorCreateResponse,
  AdminDoctorUpdateResponse,
  Doctor,
  DoctorAvailabilityResponse,
  DoctorDetailsRequest,
  DoctorPatient,
  DoctorProfileUpdateResponse,
  DoctorSelfProfile,
  DoctorQueueItem,
  DoctorLabOrderRequest,
  DoctorLabOrderResponse,
  LabTest,
  LabBooking,
  LabBookingRequest,
  LabBookingResponse,
  LabBookingStatusUpdateRequest,
  LabBookingStatusUpdateResponse,
  LowStockMedicine,
  Medicine,
  MedicineDeleteResponse,
  MedicineRequest,
  MedicineUpdateResponse,
  Page,
  PharmacySaleDetail,
  PharmacySaleSummary,
  PharmacyPrescriptionDetail,
  PharmacySalesCreateRequest,
  PharmacySalesCreateResponse,
  PharmacySalesListResponse,
  PasswordChangeResponse,
  PatientProfile,
  PatientProfileUpdateResponse,
  PrescriptionDetail,
  PrescriptionItemRequest,
  PrescriptionSummary,
  RegisterRequest,
  User,
} from '../types'

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/api/v1/auth/login', { email, password }),
  register: (request: RegisterRequest) =>
    api.post<User>('/api/v1/auth/register', request),
  currentUser: () => api.get<User>('/api/v1/auth/me'),
}

export const patientApi = {
  profile: () => api.get<PatientProfile>('/api/v1/patients/me'),
  updateProfile: (data: Pick<PatientProfile, 'age' | 'gender' | 'bloodGroup' | 'address' | 'allergies' | 'emergencyContact'>) =>
    api.put<PatientProfileUpdateResponse>('/api/v1/patients/me', data),
  searchDoctors: (params: {
    query?: string
    specialization?: string
    minExperience?: number
    minRating?: number
    minFee?: number
    maxFee?: number
    sortBy?: string
    direction?: string
    page?: number
    size?: number
  }) => api.get<Page<Doctor>>('/api/v1/doctors', { params }),
  doctor: (id: number) => api.get<Doctor>(`/api/v1/doctors/${id}`),
  slots: (doctorId: number, date: string) =>
    api.get<{ doctorId: number; date: string; slots: AppointmentSlot[] }>(
      `/api/v1/doctors/${doctorId}/slots`,
      { params: { date } },
    ),
  appointments: (filter: 'upcoming' | 'past' = 'upcoming') =>
    api.get<Appointment[]>('/api/v1/appointments/my', { params: { filter } }),
  book: (data: {
    doctorId: number
    appointmentDate: string
    slotTime: string
    reason: string
  }) => api.post<Appointment>('/api/v1/appointments', data),
  cancel: (appointmentId: number) =>
    api.put<AppointmentCancelResponse>(`/api/v1/appointments/${appointmentId}/cancel`),
  reschedule: (
    appointmentId: number,
    data: { appointmentDate: string; slotTime: string },
  ) => api.put<AppointmentRescheduleResponse>(`/api/v1/appointments/${appointmentId}/reschedule`, data),
}

export const doctorApi = {
  profile: () => api.get<DoctorSelfProfile>('/api/v1/doctors/me'),
  updateProfile: (data: DoctorDetailsRequest) =>
    api.put<DoctorProfileUpdateResponse>('/api/v1/doctors/me', data),
  queue: () => api.get<DoctorQueueItem[]>('/api/v1/doctors/me/queue'),
  patients: () => api.get<DoctorPatient[]>('/api/v1/doctors/me/patients'),
  complete: (appointmentId: number) =>
    api.put<AppointmentStatusActionResponse>(`/api/v1/appointments/${appointmentId}/complete`),
  noShow: (appointmentId: number) =>
    api.put<AppointmentStatusActionResponse>(`/api/v1/appointments/${appointmentId}/no-show`),
}

export const accountApi = {
  update: (data: { name: string; phone: string }) =>
    api.put<User>('/api/v1/users/me', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put<PasswordChangeResponse>('/api/v1/users/change-password', data),
}

export const adminApi = {
  ping: () => api.get<string>('/api/v1/admin/ping'),
  createDoctor: (data: DoctorDetailsRequest & {
    name: string
    email: string
    password: string
    phone: string
  }) => api.post<AdminDoctorCreateResponse>('/api/v1/admin/doctors', data),
  updateDoctor: (doctorId: number, data: DoctorDetailsRequest) =>
    api.put<AdminDoctorUpdateResponse>(`/api/v1/admin/doctors/${doctorId}`, data),
  setDoctorAvailability: (doctorId: number, available: boolean) =>
    api.patch<DoctorAvailabilityResponse>(`/api/v1/admin/doctors/${doctorId}/availability`, { available }),
}

export const medicineApi = {
  searchActive: (query: string) =>
    api.get<Medicine[] | Page<Medicine>>('/api/v1/medicines', { params: { search:query } }),
  list: (params: { query?: string; category?: string; page?: number; size?: number }) =>
    api.get<Page<Medicine>>('/api/v1/medicines', { params }),
  get: (medicineId: number) =>
    api.get<Medicine>(`/api/v1/medicines/${medicineId}`),
  create: (data: MedicineRequest) =>
    api.post<Medicine>('/api/v1/medicines', data),
  update: (medicineId: number, data: MedicineRequest) =>
    api.put<MedicineUpdateResponse>(`/api/v1/medicines/${medicineId}`, data),
  remove: (medicineId: number) =>
    api.delete<MedicineDeleteResponse>(`/api/v1/medicines/${medicineId}`),
  lowStock: () =>
    api.get<LowStockMedicine[]>('/api/v1/medicines/low-stock'),
}

export const prescriptionApi = {
  my: () => api.get<PrescriptionSummary[]>('/api/v1/prescriptions/my'),
  get: (prescriptionId: number) =>
    api.get<PrescriptionDetail>(`/api/v1/prescriptions/${prescriptionId}`),
  create: (data: { appointmentId: number; notes: string; items: PrescriptionItemRequest[] }) =>
    api.post<PrescriptionDetail>('/api/v1/prescriptions', data),
  update: (prescriptionId: number, data: { notes: string; items: PrescriptionItemRequest[] }) =>
    api.put<PrescriptionDetail>(`/api/v1/prescriptions/${prescriptionId}`, data),
  pdf: (prescriptionId: number) =>
    api.get<Blob>(`/api/v1/prescriptions/${prescriptionId}/pdf`, { responseType: 'blob' }),
}

export const pharmacySaleApi = {
  my: () => api.get<PharmacySaleSummary[]>('/api/v1/pharmacy/sales/my'),
  get: (saleId: number) =>
    api.get<PharmacySaleDetail>(`/api/v1/pharmacy/sales/${saleId}`),
  prescription: (prescriptionId: number) =>
    api.get<PharmacyPrescriptionDetail>(`/api/v1/pharmacy/prescriptions/${prescriptionId}`),
  create: (data: PharmacySalesCreateRequest) =>
    api.post<PharmacySalesCreateResponse>('/api/v1/pharmacy/sales', data),
  list: (params: { paymentStatus?: string; page?: number; size?: number; startDate?: string; endDate?: string; pharmacistId?: string | number }) =>
    api.get<PharmacySalesListResponse>('/api/v1/pharmacy/sales', { params }),
}

export const labApi = {
  tests: () =>
    api.get<LabTest[]>('/api/v1/lab-tests'),
  book: (data: LabBookingRequest) =>
    api.post<LabBooking>('/api/v1/lab-bookings', data),
  myBookings: () =>
    api.get<LabBookingResponse[]>('/api/v1/lab-bookings/my'),
  updateStatus: (bookingId: number, data: LabBookingStatusUpdateRequest) =>
    api.patch<LabBookingStatusUpdateResponse>(`/api/v1/admin/lab-bookings/${bookingId}/status`, data),
  orderFromAppointment: (appointmentId: number, data: DoctorLabOrderRequest) =>
    api.post<DoctorLabOrderResponse>(`/api/v1/appointments/${appointmentId}/lab-orders`, data),
}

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
  Page,
  PasswordChangeResponse,
  PatientProfile,
  PatientProfileUpdateResponse,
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

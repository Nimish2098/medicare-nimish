export type Role = 'USER' | 'ADMIN' | 'DOCTOR' | 'PHARMACIST' | 'PATIENT'

export interface User {
  id: number
  name: string
  email: string
  phone: string
  role: Role
}

export interface AuthResponse {
  token: string
  tokenType: string
  user: User
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  phone: string
}

export interface PatientProfile {
  id: number
  userId: number
  name: string
  email: string
  phone: string
  age: number
  gender: string
  bloodGroup: string
  address: string
  allergies: string
  emergencyContact: string
}

export interface PatientProfileUpdateResponse {
  id: number
  age: number
  gender: string
  bloodGroup: string
  address: string
  allergies: string
  emergencyContact: string
}

export interface PasswordChangeResponse {
  message: string
}

export interface Doctor {
  id: number
  name: string
  specialization: string
  qualifications: string
  experience: number
  fee: number
  rating: number
  bio?: string
  timings?: Record<string, string[]>
  isAvailable?: boolean
}

export interface Appointment {
  id: number
  doctorId: number
  doctorName: string
  specialization: string
  appointmentDate: string
  slotTime: string
  endTime: string
  reason: string
  status: 'BOOKED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
  createdAt?: string
}

export interface AppointmentCancelResponse {
  id: number
  status: 'CANCELLED'
  message: string
}

export interface AppointmentRescheduleResponse {
  id: number
  doctorId: number
  doctorName: string
  appointmentDate: string
  slotTime: string
  endTime: string
  status: 'BOOKED'
}

export interface AppointmentSlot {
  startTime: string
  endTime: string
  status: string
}

export interface DoctorQueueItem {
  appointmentId: number
  appointmentDate: string
  slotTime: string
  endTime?: string
  status: Appointment['status']
  reason: string
  patient: {
    id?: number
    patientId?: number
    name: string
    age?: number | null
    bloodGroup?: string | null
  }
}

export interface AppointmentStatusActionResponse {
  appointmentId: number
  status: 'COMPLETED' | 'NO_SHOW'
  message: string
}

export interface DoctorPatient {
  patientId: number
  name: string
  phone?: string | null
  age?: number | null
  gender?: string | null
  bloodGroup?: string | null
  lastAppointmentDate: string
  totalAppointments?: number | null
}

export interface DoctorSelfProfile {
  id: number
  userId: number
  name: string
  email: string
  specialization: string
  qualifications: string
  experience: number
  fee: number
  bio: string
  timings: Record<string, string[]>
  isAvailable: boolean
}

export interface DoctorProfileUpdateResponse {
  id: number
  specialization: string
  experience: number
  fee: number
  isAvailable: boolean
}

export interface AdminDoctorCreateResponse {
  id: number
  userId: number
  name: string
  email: string
  phone: string
  specialization: string
  qualifications: string
  experience: number
  fee: number
  rating: number
  bio: string
  isAvailable: boolean
}

export interface AdminDoctorUpdateResponse {
  id: number
  name: string
  specialization: string
  experience: number
  fee: number
  isAvailable: boolean
}

export interface DoctorAvailabilityResponse {
  doctorId: number
  isAvailable: boolean
  message: string
}

export interface DoctorDetailsRequest {
  specialization: string
  qualifications: string
  experience: number
  fee: number
  bio: string
  timings: Record<string, string[]>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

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

export type MedicineStockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'

export interface Medicine {
  id: number
  name: string
  category: string
  description?: string
  price: number
  stock: number
  expiryDate: string
  isActive?: boolean
  stockStatus?: MedicineStockStatus
  expired?: boolean
}

export interface PrescriptionItemRequest {
  medicineId: number
  dose: string
  frequency: string
  duration: string
  quantity: number
}

export interface PrescriptionSummary {
  id: number
  appointmentId: number
  doctorName: string
  appointmentDate: string
  createdAt: string
}

export interface PrescriptionItemDetail {
  id?: number
  medicineId?: number
  medicineName: string
  medicine?: { id: number; name: string }
  dose: string
  frequency: string
  duration: string
  quantity: number
}

export interface PrescriptionDetail {
  id: number
  appointmentId?: number
  doctor: string | { name?: string }
  patient: string | { name?: string }
  notes: string
  items: PrescriptionItemDetail[]
}

export interface PharmacySaleSummary {
  id: number
  saleReference: string
  prescriptionId: number
  totalAmount: number
  paymentStatus: string
  itemCount: number
  createdAt: string
}

export interface PharmacySaleDetail {
  id: number
  saleReference: string
  prescriptionId: number
  patient: { id: number; name: string }
  pharmacist: { id: number; name: string }
  paymentMethod: string
  paymentStatus: string
  totalAmount: number
  items: {
    medicineName: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }[]
  createdAt: string
}

export interface MedicineRequest {
  name: string
  category: string
  description: string
  price: number
  stock: number
  expiryDate: string
}

export interface MedicineUpdateResponse {
  id: number
  name: string
  price: number
  stock: number
  isActive: boolean
}

export interface MedicineDeleteResponse {
  id: number
  isActive: boolean
  message: string
}

export interface LowStockMedicine {
  id: number
  name: string
  stock: number
  stockStatus: 'LOW_STOCK' | 'OUT_OF_STOCK'
}

export interface PharmacyPrescriptionItem {
  prescriptionItemId: number
  medicineId: number
  medicineName: string
  prescribedQuantity: number
  dispensedQuantity: number
  remainingQuantity: number
  availableStock: number
  unitPrice: number
  expiryDate: string
}

export interface PharmacyPrescriptionDetail {
  prescriptionId: number
  patient: { id: number; name: string }
  doctor: { id: number; name: string }
  createdAt: string
  items: PharmacyPrescriptionItem[]
}

export interface PharmacySalesCreateRequest {
  prescriptionId: number
  paymentMethod: 'UPI' | 'CASH' | 'CARD'
  paymentStatus: 'PAID'
  items: Array<{ prescriptionItemId: number; quantity: number }>
}

export interface PharmacySalesCreateResponse {
  id: number
  saleReference: string
  patientId: number
  prescriptionId: number
  pharmacistId: number
  paymentMethod: string
  paymentStatus: string
  items: Array<{ medicineId: number; medicineName: string; quantity: number; unitPrice: number; lineTotal: number }>
  totalAmount: number
  createdAt: string
}

export interface PharmacySalesListResponse {
  content: Array<{
    id: number
    saleReference: string
    patientName: string
    pharmacistName: string
    totalAmount: number
    paymentMethod: string
    paymentStatus: string
    createdAt: string
  }>
  page: number
  size: number
  totalElements: number
  totalPages: number
}

// ===== Lab Tests & Bookings =====
export type LabBookingStatus = 'BOOKED' | 'SAMPLE_COLLECTED' | 'REPORT_READY'

export interface LabTest {
  id: number
  name: string
  description: string
  price: number
  turnaroundHours: number
}

export interface LabBookingRequest {
  labTestId: number
  bookingDate: string
  notes?: string
}

export interface LabBooking {
  id: number
  labTestId: number
  labTestName: string
  bookingDate: string
  status: LabBookingStatus
  reportUrl: string | null
}

export interface LabBookingResponse {
  id: number
  labTestId: number
  labTestName: string
  bookingDate: string
  status: LabBookingStatus
  reportReady: boolean
}

export interface LabBookingStatusUpdateRequest {
  status: LabBookingStatus
}

export interface LabBookingStatusUpdateResponse {
  id: number
  status: LabBookingStatus
  message: string
}

export interface DoctorLabOrderRequest {
  labTestIds: number[]
  notes?: string
}

export interface DoctorLabOrderResponse {
  appointmentId: number
  patientId: number
  createdBookings: Array<{
    bookingId: number
    labTestId: number
    status: LabBookingStatus
  }>
}

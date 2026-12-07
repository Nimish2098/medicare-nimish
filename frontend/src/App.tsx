import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardLayout, RoleHome } from './components/DashboardLayout'
import { AccountPage } from './pages/AccountPage'
import { AuthPage } from './pages/AuthPage'
import { DoctorDashboard, DoctorPatients } from './pages/DoctorPages'
import { AdminDoctorManagementPage } from './pages/AdminDoctorManagementPage'
import { DoctorProfileEditorPage, PublicDoctorProfilePage } from './pages/DoctorProfilePage'
import { LandingPage } from './pages/LandingPage'
import { PatientDashboard, PatientDoctorSearch } from './pages/PatientPages'
import { PatientAppointmentsPage } from './pages/PatientAppointmentsPage'
import { PatientProfilePage } from './pages/PatientProfilePage'
import { AdminDashboard, PharmacistDashboard } from './pages/RolePages'
import type { Role } from './types'
import { useAuth } from './context/useAuth'

function RoleRoute({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="page-loading">Restoring your secure session…</div>
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<RoleHome />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="patient" element={
            <RoleRoute roles={['PATIENT']}><PatientDashboard /></RoleRoute>
          } />
          <Route path="patient/doctors" element={
            <RoleRoute roles={['PATIENT']}><PatientDoctorSearch /></RoleRoute>
          } />
          <Route path="patient/doctors/:doctorId" element={
            <RoleRoute roles={['PATIENT']}><PublicDoctorProfilePage /></RoleRoute>
          } />
          <Route path="patient/profile" element={
            <RoleRoute roles={['PATIENT']}><PatientProfilePage /></RoleRoute>
          } />
          <Route path="patient/appointments" element={
            <RoleRoute roles={['PATIENT']}><PatientAppointmentsPage /></RoleRoute>
          } />
          <Route path="doctor" element={
            <RoleRoute roles={['DOCTOR']}><DoctorDashboard /></RoleRoute>
          } />
          <Route path="doctor/patients" element={
            <RoleRoute roles={['DOCTOR']}><DoctorPatients /></RoleRoute>
          } />
          <Route path="doctor/profile" element={
            <RoleRoute roles={['DOCTOR']}><DoctorProfileEditorPage /></RoleRoute>
          } />
          <Route path="admin" element={
            <RoleRoute roles={['ADMIN']}><AdminDashboard /></RoleRoute>
          } />
          <Route path="admin/doctors" element={
            <RoleRoute roles={['ADMIN']}><AdminDoctorManagementPage /></RoleRoute>
          } />
          <Route path="pharmacist" element={
            <RoleRoute roles={['PHARMACIST']}><PharmacistDashboard /></RoleRoute>
          } />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

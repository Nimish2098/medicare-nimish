import { Activity, CalendarDays, LayoutDashboard, LogOut, Pill, Search, Stethoscope, Users, UserRound } from 'lucide-react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { roleHomePath } from '../utils/navigation'
import type { Role } from '../types'

type NavItem = { label: string; path: string; icon: typeof LayoutDashboard }

const navigation: Record<Role, NavItem[]> = {
  PATIENT: [
    { label: 'Overview', path: '/dashboard/patient', icon: LayoutDashboard },
    { label: 'Find a doctor', path: '/dashboard/patient/doctors', icon: Search },
    { label: 'My appointments', path: '/dashboard/patient/appointments', icon: CalendarDays },
    { label: 'Medicines', path: '/dashboard/patient/medicines', icon: Pill },
    { label: 'Patient profile', path: '/dashboard/patient/profile', icon: UserRound },
  ],
  DOCTOR: [
    { label: "Today's queue", path: '/dashboard/doctor', icon: CalendarDays },
    { label: 'My patients', path: '/dashboard/doctor/patients', icon: Users },
    { label: 'Professional profile', path: '/dashboard/doctor/profile', icon: UserRound },
  ],
  ADMIN: [
    { label: 'Overview', path: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Doctors', path: '/dashboard/admin/doctors', icon: Stethoscope },
    { label: 'Pharmacy Sales', path: '/dashboard/admin/pharmacy/sales', icon: Pill },
    { label: 'Medicines', path: '/dashboard/admin/medicines', icon: Pill },
  ],
  PHARMACIST: [{ label: 'Inventory', path: '/dashboard/pharmacist', icon: Pill }],
  USER: [{ label: 'Account', path: '/dashboard/account', icon: UserRound }],
}

const roleLabels: Record<Role, string> = {
  USER: 'Account',
  ADMIN: 'Administrator',
  DOCTOR: 'Doctor',
  PHARMACIST: 'Pharmacist',
  PATIENT: 'Patient',
}

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  if (!user) return null

  const roleNavigation = navigation[user.role]
  const title = roleNavigation.find((item) => item.path === location.pathname)?.label
    ?? roleLabels[user.role]

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <NavLink className="brand-lockup" to="/">
          <span className="brand-mark"><Activity size={19} strokeWidth={2.5} /></span>
          <span>MediCare</span>
        </NavLink>

        <div className="sidebar-role">
          <span className="eyebrow">WORKSPACE</span>
          <strong>{roleLabels[user.role]}</strong>
        </div>

        <nav className="sidebar-nav" aria-label={`${roleLabels[user.role]} navigation`}>
          {roleNavigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/dashboard/account"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <UserRound size={18} />
            <span>My account</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="avatar">{user.name.trim().charAt(0).toUpperCase()}</span>
            <span className="sidebar-user-copy">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <button
            type="button"
            className="sidebar-logout"
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-title">
            <span className="eyebrow">{roleLabels[user.role].toUpperCase()} WORKSPACE</span>
            <h1>{title}</h1>
          </div>
          <div className="topbar-user">
            <span>{user.name}</span>
            <span className="avatar avatar-light">{user.name.trim().charAt(0).toUpperCase()}</span>
          </div>
        </header>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function RoleHome() {
  const { user } = useAuth()
  return user ? <Navigate to={roleHomePath(user.role)} replace /> : null
}

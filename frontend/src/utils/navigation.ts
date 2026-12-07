import type { Role } from '../types'

export function roleHomePath(role: Role) {
  const paths: Record<Role, string> = {
    USER: '/dashboard/account',
    ADMIN: '/dashboard/admin',
    DOCTOR: '/dashboard/doctor',
    PHARMACIST: '/dashboard/pharmacist',
    PATIENT: '/dashboard/patient',
  }
  return paths[role]
}

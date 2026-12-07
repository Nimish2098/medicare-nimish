import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { accountApi, authApi } from '../services/healthcare'
import { AuthContext } from './authStore'
import type { AuthResponse, RegisterRequest, Role, User } from '../types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isRole(value: unknown): value is Role {
  return value === 'USER'
    || value === 'ADMIN'
    || value === 'DOCTOR'
    || value === 'PHARMACIST'
    || value === 'PATIENT'
}

function readUser(value: unknown): User {
  const candidate = isRecord(value) && 'user' in value ? value.user : value
  if (
    !isRecord(candidate)
    || typeof candidate.id !== 'number'
    || typeof candidate.name !== 'string'
    || typeof candidate.email !== 'string'
    || typeof candidate.phone !== 'string'
    || !isRole(candidate.role)
  ) {
    throw new Error('The authentication API returned an invalid user response.')
  }

  return {
    id: candidate.id,
    name: candidate.name,
    email: candidate.email,
    phone: candidate.phone,
    role: candidate.role,
  }
}

function readAuthResponse(value: unknown): AuthResponse {
  if (
    !isRecord(value)
    || typeof value.token !== 'string'
    || typeof value.tokenType !== 'string'
  ) {
    throw new Error('The login API returned an invalid authentication response.')
  }

  return {
    token: value.token,
    tokenType: value.tokenType,
    user: readUser(value.user),
  }
}

function persistSession(response: AuthResponse) {
  localStorage.setItem('medicare_token', response.token)
  localStorage.setItem('medicare_user', JSON.stringify(response.user))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem('medicare_token')
    localStorage.removeItem('medicare_user')
    setUser(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('medicare_token')
    if (!token) {
      setIsLoading(false)
      return
    }

    authApi.currentUser()
      .then(({ data }) => {
        const restoredUser = readUser(data)
        localStorage.setItem('medicare_user', JSON.stringify(restoredUser))
        setUser(restoredUser)
      })
      .catch((error: unknown) => {
        console.error(
          'Unable to restore the saved MediCare session:',
          error instanceof Error ? error.message : 'Unknown error',
        )
        logout()
      })
      .finally(() => setIsLoading(false))
  }, [logout])

  useEffect(() => {
    window.addEventListener('medicare:unauthorized', logout)
    return () => window.removeEventListener('medicare:unauthorized', logout)
  }, [logout])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authApi.login(email, password)
    const response = readAuthResponse(data)
    persistSession(response)
    setUser(response.user)
    return response.user
  }, [])

  const register = useCallback(async (request: RegisterRequest) => {
    const { data } = await authApi.register(request)
    return readUser(data)
  }, [])

  const updateAccount = useCallback(async (data: { name: string; phone: string }) => {
    const response = await accountApi.update(data)
    const updatedUser = readUser(response.data)
    localStorage.setItem('medicare_user', JSON.stringify(updatedUser))
    setUser(updatedUser)
    return updatedUser
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, login, register, updateAccount, logout }),
    [user, isLoading, login, register, updateAccount, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

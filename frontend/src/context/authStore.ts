import { createContext } from 'react'
import type { User } from '../types'

export interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (request: {
    name: string
    email: string
    password: string
    phone: string
  }) => Promise<User>
  updateAccount: (data: { name: string; phone: string }) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

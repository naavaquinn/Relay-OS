import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { apiRequest } from '../services/api'

type User = {
  id: string
  organization_id: string
  email: string
  first_name: string
  last_name: string
  role: string
  is_active: boolean
}

type AuthResponse = {
  access_token: string
  token_type: string
  user: User
}

type AuthContextType = {
  user: User | null
  login: (data: {
    organization_slug: string
    email: string
    password: string
  }) => Promise<void>
  register: (data: Record<string, string>) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('relay_user')
    return saved ? JSON.parse(saved) as User : null
  })

  async function authenticate(path: string, data: object) {
    const result = await apiRequest<AuthResponse>(path, {
      method: 'POST',
      body: JSON.stringify(data),
    })

    sessionStorage.setItem('relay_access_token', result.access_token)
    sessionStorage.setItem('relay_user', JSON.stringify(result.user))
    setUser(result.user)
  }

  async function login(data: {
    organization_slug: string
    email: string
    password: string
  }) {
    await authenticate('/auth/login', data)
  }

  async function register(data: Record<string, string>) {
    await authenticate('/auth/register', data)
  }

  function logout() {
    sessionStorage.removeItem('relay_access_token')
    sessionStorage.removeItem('relay_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

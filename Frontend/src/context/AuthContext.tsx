import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getCurrentUser } from '../api'
import type { User } from '../types'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (token: string, user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')))

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (!storedToken) {
      return
    }

    getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser)
        setToken(storedToken)
      })
      .catch(() => {
        localStorage.removeItem('token')
        setUser(null)
        setToken(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login: (nextToken, nextUser) => {
        localStorage.setItem('token', nextToken)
        setToken(nextToken)
        setUser(nextUser)
      },
      logout: () => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
      },
    }),
    [user, token, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}

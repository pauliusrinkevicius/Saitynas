import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, clearAuth, getStoredAuth, saveAuth } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const stored = getStoredAuth()
  const [user, setUser] = useState(stored.user)
  const [loading, setLoading] = useState(Boolean(stored.accessToken))

  const navigate = useNavigate()

  useEffect(() => {
    const sessionEnded = () => {
      setUser(null)
      navigate('/login', { replace: true })
    }
    window.addEventListener('auth-session-ended', sessionEnded)
    if (stored.accessToken) {
      apiRequest('/api/auth/me', { _skipRefresh: false }).then((result) => {
        if (result.ok) setUser(result.data.user)
        else if (result.status === 401) clearAuth()
      }).finally(() => setLoading(false))
    }
    return () => window.removeEventListener('auth-session-ended', sessionEnded)
  }, [])

  const login = async (email, password) => {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      _skipRefresh: true
    })
    if (result.ok) {
      saveAuth(result.data)
      setUser(result.data.user)
    }
    return result
  }

  const register = async (form) => {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(form),
      _skipRefresh: true
    })
  }

  const logout = async () => {
    const refreshToken = getStoredAuth().refreshToken
    if (refreshToken) {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
        _skipRefresh: true
      })
    }
    clearAuth()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>
    {children}
  </AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

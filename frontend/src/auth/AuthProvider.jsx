import { useCallback, useMemo, useState } from 'react'
import { api } from '../api/client'
import { AuthContext } from './authContext'
import { clearAuth, getAuthToken, getStoredUser, persistAuth } from './authStorage'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [token, setToken] = useState(() => getAuthToken() || null)

  const login = useCallback(async ({ email, password }) => {
    const data = await api.login({ email, password })
    persistAuth(data)
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const data = await api.register({ name, email, password })
    persistAuth(data)
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      ready: true,
      isAuthenticated: Boolean(token && user),
      isAdmin: Boolean(user?.isAdmin),
      login,
      register,
      logout,
    }),
    [user, token, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

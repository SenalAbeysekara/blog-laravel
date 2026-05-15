import { useCallback, useEffect, useState } from 'react'
import { apiRequest, getErrorMessage } from '../services/api'

export function useAuthSession() {
  const [token, setToken] = useState(localStorage.getItem('auth_token') || '')
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    localStorage.removeItem('auth_token')
    setToken('')
    setCurrentUser(null)
  }, [])

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const user = await apiRequest('/user', 'GET', null, token)
        setCurrentUser(user)
      } catch (requestError) {
        console.error('Failed to load user:', getErrorMessage(requestError))
        clearSession()
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [clearSession, token])

  const handleAuthSuccess = (nextToken, user) => {
    localStorage.setItem('auth_token', nextToken)
    setToken(nextToken)
    setCurrentUser(user)
  }

  const handleLogout = async () => {
    try {
      await apiRequest('/logout', 'POST', null, token)
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      clearSession()
    }
  }

  return {
    token,
    currentUser,
    loading,
    isAuthenticated: Boolean(token && currentUser),
    handleAuthSuccess,
    handleLogout,
  }
}

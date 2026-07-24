import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    let isMounted = true

    const initializeSession = async () => {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      if (isMounted) {
        setSession(currentSession)
        setAuthReady(true)
      }
    }

    initializeSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (isMounted) {
        setSession(currentSession)
        setAuthReady(true)
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const submitAuth = async (email, password) => {
    setLoading(true)
    setError('')

    const action = mode === 'login'
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password })

    const { data, error: authError } = await action

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) {
      setError(sessionError.message)
      setLoading(false)
      return
    }

    setSession(sessionData.session)
    setAuthReady(true)
    setLoading(false)
  }

  const toggleMode = () => {
    setMode((currentMode) => currentMode === 'login' ? 'signup' : 'login')
    setError('')
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setAuthReady(true)
    setError('')
  }

  const value = useMemo(() => ({
    session,
    mode,
    loading,
    error,
    submitAuth,
    toggleMode,
    logout,
    isAuthenticated: authReady ? Boolean(session) : false,
  }), [session, mode, loading, error, authReady])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

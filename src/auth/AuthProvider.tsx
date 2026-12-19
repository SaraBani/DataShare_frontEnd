import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { login as requestLogin, type Credentials } from '../api/auth'
import { AuthContext } from './AuthContext'
import { clearSession, readSession, saveSession, type Session } from './session'

/** Garde la session et la partage avec toutes les pages. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  const login = useCallback(async (credentials: Credentials) => {
    const { accessToken, expiresIn, user } = await requestLogin(credentials)
    const newSession = { token: accessToken, user, expiresAt: Date.now() + expiresIn * 1000 }
    saveSession(newSession)
    setSession(newSession)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  // Déconnecte l'utilisateur quand son token expire (1 heure).
  useEffect(() => {
    if (!session) return
    const timer = setTimeout(logout, session.expiresAt - Date.now())
    return () => clearTimeout(timer)
  }, [session, logout])

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

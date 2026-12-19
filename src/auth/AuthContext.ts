import { createContext, useContext } from 'react'
import type { Credentials } from '../api/auth'
import type { Session } from './session'

interface AuthContextValue {
  /** null quand personne n'est connecté. */
  session: Session | null
  login: (credentials: Credentials) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/** Donne à un composant la session et les actions de connexion. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans <AuthProvider>.')
  return context
}

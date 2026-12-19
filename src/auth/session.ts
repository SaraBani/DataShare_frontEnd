import type { User } from '../api/auth'

// La session est gardée dans le localStorage pour rester connecté après un rechargement.
// Risque connu : un script malveillant injecté dans la page pourrait lire le token.
// React échappe les textes affichés et le token ne dure qu'une heure, ce qui limite ce risque.

const STORAGE_KEY = 'datashare.session'

export interface Session {
  token: string
  user: User
  /** Date de fin du token, en millisecondes. */
  expiresAt: number
}

/** La session enregistrée, ou null si elle est absente, illisible ou expirée. */
export function readSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null
    if (session?.token && session.user?.email && session.expiresAt > Date.now()) return session
  } catch {
    // Contenu illisible ou stockage bloqué : on repart déconnecté.
  }
  return null
}

export function saveSession(session: Session): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Stockage bloqué : la session durera jusqu'au prochain rechargement.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Stockage bloqué : il n'y a rien à effacer.
  }
}

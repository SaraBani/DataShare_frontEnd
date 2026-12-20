import { apiFetch } from './client'

/** Ce que voit une personne qui ouvre un lien de partage. */
export interface LinkDetails {
  name: string
  mimeType: string
  size: number
  expiresAt: string
  passwordProtected: boolean
}

interface DownloadTicket {
  ticket: string
  expiresIn: number
}

const linkPath = (token: string) => `/links/${encodeURIComponent(token)}`

/** US02 : voir les informations du fichier. */
export function getLink(token: string): Promise<LinkDetails> {
  return apiFetch<LinkDetails>(linkPath(token))
}

/** US09 : échanger le mot de passe contre un ticket de téléchargement (5 minutes). */
export function unlockLink(token: string, password: string): Promise<DownloadTicket> {
  return apiFetch<DownloadTicket>(`${linkPath(token)}/access`, {
    method: 'POST',
    body: { password },
  })
}

/**
 * US02 : télécharger le fichier.
 * Le navigateur enregistre lui-même le fichier : un fichier de 1 Go ne remplit pas la mémoire.
 */
export function startDownload(token: string, ticket?: string): void {
  const query = ticket ? `?ticket=${encodeURIComponent(ticket)}` : ''
  const link = document.createElement('a')
  link.href = `/api/v1${linkPath(token)}/content${query}`
  link.download = '' // le nom du fichier est donné par le back
  document.body.append(link)
  link.click()
  link.remove()
}

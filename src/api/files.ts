import { ApiError, apiFetch, networkError, parseError } from './client'

export interface SharedFile {
  id: string
  name: string
  mimeType: string
  size: number
  createdAt: string
  expiresAt: string
  status: 'valid' | 'expired'
  passwordProtected: boolean
  tags: string[]
  /** Le lien à partager. */
  shareUrl: string
}

export interface UploadRequest {
  file: File
  expiresInDays: number
  /** Vide si le fichier n'est pas protégé. */
  password: string
  tags: string[]
}

/**
 * US01 : envoyer un fichier.
 * On utilise XMLHttpRequest, car fetch ne donne pas la progression de l'envoi.
 * @param onProgress reçoit le pourcentage envoyé, de 0 à 100
 */
export function uploadFile(
  { file, expiresInDays, password, tags }: UploadRequest,
  token: string,
  onProgress: (percent: number) => void,
): Promise<SharedFile> {
  const form = new FormData()
  form.append('file', file)
  form.append('expiresInDays', String(expiresInDays))
  if (password) form.append('password', password)
  for (const tag of tags) form.append('tags', tag)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/v1/files')
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      if (lengthComputable) onProgress(Math.round((loaded / total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status === 201) resolve(JSON.parse(xhr.responseText) as SharedFile)
      else reject(new ApiError(xhr.status, parseError(xhr.responseText)))
    }
    xhr.onerror = () => reject(networkError())
    xhr.send(form)
  })
}

export type StatusFilter = SharedFile['status'] | 'all'

/** US05 : voir ses fichiers, du plus récent au plus ancien. */
export function listFiles(
  filters: { status: StatusFilter; tag?: string },
  token: string,
): Promise<SharedFile[]> {
  const query = new URLSearchParams({ status: filters.status })
  if (filters.tag) query.set('tag', filters.tag)
  return apiFetch<SharedFile[]>(`/files?${query}`, { token })
}

/** US06 : supprimer un de ses fichiers. Son lien ne marche plus. */
export function deleteFile(id: string, token: string): Promise<void> {
  return apiFetch<void>(`/files/${encodeURIComponent(id)}`, { method: 'DELETE', token })
}

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { deleteFile, listFiles, type SharedFile, type StatusFilter } from '../api/files'
import { useAuth } from '../auth/AuthContext'
import Callout from '../components/Callout'
import FileRow from '../components/FileRow'
import styles from './MySpacePage.module.css'

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'valid', label: 'Actifs' },
  { value: 'expired', label: 'Expirés' },
]

/** US05 et US06 : voir, filtrer et supprimer ses fichiers. */
export default function MySpacePage() {
  const { session, logout } = useAuth()
  const token = session?.token
  const [status, setStatus] = useState<StatusFilter>('valid')
  const [tag, setTag] = useState('')
  /** null pendant le chargement. */
  const [files, setFiles] = useState<SharedFile[] | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState('')

  const showError = useCallback(
    (cause: unknown) => {
      // Token refusé : RequireAuth renvoie alors vers la connexion.
      if (cause instanceof ApiError && cause.status === 401) logout()
      else setError(cause instanceof ApiError ? cause.message : 'Une erreur est survenue.')
    },
    [logout],
  )

  // Recharge la liste à l'ouverture de la page et à chaque changement de filtre.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    setFiles(null)
    setError('')
    setMessage('')
    listFiles({ status, tag }, token)
      .then((found) => {
        if (!cancelled) setFiles(found)
      })
      .catch((cause: unknown) => {
        if (!cancelled) showError(cause)
      })
    return () => {
      cancelled = true // un autre filtre a été choisi avant la réponse
    }
  }, [status, tag, token, showError])

  const handleDelete = async (file: SharedFile) => {
    if (!token) return
    const confirmed = window.confirm(
      `Supprimer définitivement « ${file.name} » ?\nSon lien de partage ne marchera plus.`,
    )
    if (!confirmed) return

    setDeletingId(file.id)
    setError('')
    setMessage('')
    try {
      await deleteFile(file.id, token)
      setFiles((current) => current?.filter(({ id }) => id !== file.id) ?? null)
      setMessage(`« ${file.name} » a été supprimé.`)
    } catch (cause) {
      showError(cause)
    } finally {
      setDeletingId('')
    }
  }

  return (
    <section className={styles.section} aria-labelledby="my-files">
      <h1 id="my-files" className={styles.title}>
        Mes fichiers
      </h1>

      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Filtrer par statut">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={styles.filter}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
            >
              {label}
            </button>
          ))}
        </div>
        {tag && (
          <button
            type="button"
            className={styles.activeTag}
            aria-label={`Retirer le filtre ${tag}`}
            onClick={() => setTag('')}
          >
            Tag : {tag} ✕
          </button>
        )}
      </div>

      <p role="status" className={styles.success}>
        {message}
      </p>
      {error && <Callout tone="danger">{error}</Callout>}

      {files === null ? (
        !error && <p>Chargement…</p>
      ) : files.length === 0 ? (
        <p className={styles.empty}>
          Aucun fichier à afficher. <Link to="/">Partager un fichier</Link>
        </p>
      ) : (
        <ul className={styles.list}>
          {files.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              deleting={deletingId === file.id}
              onDelete={() => void handleDelete(file)}
              onSelectTag={setTag}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

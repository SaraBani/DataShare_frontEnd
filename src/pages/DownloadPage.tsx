import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { ApiError } from '../api/client'
import { getLink, startDownload, unlockLink, type LinkDetails } from '../api/links'
import Button from '../components/Button'
import Callout from '../components/Callout'
import Card from '../components/Card'
import FileSummary from '../components/FileSummary'
import { DownloadCloudIcon } from '../components/icons'
import TextField from '../components/TextField'
import { daysUntil, expirationLabel } from '../files/expiration'
import styles from './DownloadPage.module.css'

/** US02 et US09 : ouvrir un lien de partage, sans compte. */
export default function DownloadPage() {
  const { token = '' } = useParams()
  const [link, setLink] = useState<LinkDetails | null>(null)
  const [linkError, setLinkError] = useState('')

  // Charge les informations du fichier à l'ouverture de la page.
  useEffect(() => {
    let cancelled = false
    getLink(token)
      .then((details) => {
        if (!cancelled) setLink(details)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLinkError(messageOf(error))
      })
    return () => {
      cancelled = true // la page a été quittée avant la réponse
    }
  }, [token])

  return (
    <Card title="Télécharger un fichier">
      {linkError ? (
        <Callout tone="danger">{linkError}</Callout>
      ) : link ? (
        <DownloadForm token={token} link={link} onUnavailable={setLinkError} />
      ) : (
        <p role="status">Chargement…</p>
      )}
    </Card>
  )
}

interface DownloadFormProps {
  token: string
  link: LinkDetails
  /** Le lien a expiré ou a été supprimé depuis l'ouverture de la page. */
  onUnavailable: (message: string) => void
}

function DownloadForm({ token, link, onUnavailable }: DownloadFormProps) {
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [generalError, setGeneralError] = useState('')
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)

  const expiresAt = new Date(link.expiresAt)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setGeneralError('')
    setStarted(false)
    if (link.passwordProtected && !password) {
      setPasswordError('Le mot de passe est obligatoire.')
      return
    }

    setLoading(true)
    try {
      if (link.passwordProtected) {
        const { ticket } = await unlockLink(token, password)
        startDownload(token, ticket)
      } else {
        await getLink(token) // vérifie que le lien est toujours valide
        startDownload(token)
      }
      setStarted(true)
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0
      if (status === 404 || status === 410) onUnavailable(messageOf(error))
      else if (status === 400 || status === 403) setPasswordError(messageOf(error))
      else setGeneralError(messageOf(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.details}>
        <FileSummary name={link.name} size={link.size} />
        <Callout tone={daysUntil(expiresAt) <= 1 ? 'warning' : 'info'}>
          Ce fichier expirera {expirationLabel(expiresAt)}.
        </Callout>
        {link.passwordProtected && (
          <TextField
            label="Mot de passe"
            type="password"
            autoComplete="off"
            placeholder="Saisis le mot de passe du fichier..."
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setPasswordError('')
            }}
            error={passwordError}
          />
        )}
      </div>
      {generalError && <Callout tone="danger">{generalError}</Callout>}
      <Button type="submit" fullWidth disabled={loading}>
        <DownloadCloudIcon /> {loading ? 'Vérification…' : 'Télécharger'}
      </Button>
      {started && <p role="status">Le téléchargement va commencer.</p>}
    </form>
  )
}

function messageOf(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Une erreur est survenue.'
  return error.details.at(0)?.message ?? error.message
}

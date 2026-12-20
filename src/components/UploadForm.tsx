import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { uploadFile, type SharedFile } from '../api/files'
import { useAuth } from '../auth/AuthContext'
import {
  checkFile,
  checkFilePassword,
  checkTags,
  DEFAULT_DAYS,
  DURATION_OPTIONS,
  parseTags,
} from '../files/fileRules'
import Button from './Button'
import FileSummary from './FileSummary'
import { UploadCloudIcon } from './icons'
import SelectField from './SelectField'
import TextField from './TextField'
import styles from './UploadForm.module.css'

interface UploadFormProps {
  file: File
  onChangeFile: () => void
  onUploaded: (file: SharedFile) => void
}

interface UploadErrors {
  password?: string
  tags?: string
  general?: string
}

/** Les options d'envoi du fichier choisi : mot de passe, durée et tags. */
export default function UploadForm({ file, onChangeFile, onUploaded }: UploadFormProps) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [days, setDays] = useState(DEFAULT_DAYS)
  const [tagsText, setTagsText] = useState('')
  const [errors, setErrors] = useState<UploadErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [progress, setProgress] = useState(0)

  const fileError = checkFile(file)
  const generalError = fileError ?? errors.general

  const goToLogin = () => void navigate('/login', { state: { from: '/' } })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session) {
      goToLogin()
      return
    }

    const tags = parseTags(tagsText)
    const found = { password: checkFilePassword(password), tags: checkTags(tags) }
    setErrors(found)
    if (fileError || found.password || found.tags) return

    setSubmitting(true)
    setProgress(0)
    try {
      onUploaded(
        await uploadFile({ file, expiresInDays: days, password, tags }, session.token, setProgress),
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        logout()
        goToLogin()
        return
      }
      setErrors(readErrors(error))
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <FileSummary
        name={file.name}
        size={file.size}
        action={
          <Button variant="outline" onClick={onChangeFile} disabled={submitting}>
            Changer
          </Button>
        }
      />
      {generalError && (
        <p role="alert" className={styles.error}>
          {generalError}
        </p>
      )}
      <div className={styles.fields}>
        <TextField
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          placeholder="Optionnel"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        <SelectField
          label="Expiration"
          options={DURATION_OPTIONS}
          value={days}
          onChange={(event) => setDays(Number(event.target.value))}
        />
        <TextField
          label="Tags"
          placeholder="Optionnel, séparés par des virgules"
          value={tagsText}
          onChange={(event) => setTagsText(event.target.value)}
          error={errors.tags}
        />
      </div>
      {submitting && (
        <progress
          className={styles.progress}
          max={100}
          value={progress}
          aria-label="Progression de l’envoi"
        />
      )}
      <Button type="submit" disabled={submitting || fileError !== undefined}>
        <UploadCloudIcon /> {submitting ? `Téléversement… ${progress} %` : 'Téléverser'}
      </Button>
    </form>
  )
}

/** Place l'erreur du back sous son champ, sinon au-dessus du formulaire. */
function readErrors(error: unknown): UploadErrors {
  if (!(error instanceof ApiError)) return { general: 'Une erreur est survenue.' }
  const detail = error.details.at(0)
  if (detail?.field === 'password' || detail?.field === 'tags') {
    return { [detail.field]: detail.message }
  }
  return { general: detail?.message ?? error.message }
}

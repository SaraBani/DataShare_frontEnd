import { useState, type ChangeEvent, type FormEvent } from 'react'
import { register } from '../api/auth'
import { ApiError } from '../api/client'
import { validateRegister, type RegisterErrors, type RegisterForm } from '../auth/validation'
import Button from '../components/Button'
import Card from '../components/Card'
import TextField from '../components/TextField'
import styles from './AuthForm.module.css'

const EMPTY_FORM: RegisterForm = { email: '', password: '', confirmation: '' }

/** US03 : créer un compte. */
export default function RegisterPage() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState(false)

  /** Chaque champ porte le nom de sa valeur dans « form ». */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // sinon le navigateur recharge la page
    setServerError('')

    const found = validateRegister(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await register({ email: form.email.trim(), password: form.password })
      setCreated(true)
    } catch (error) {
      const fieldErrors = readFieldErrors(error)
      setErrors(fieldErrors)
      if (Object.keys(fieldErrors).length === 0) {
        setServerError(error instanceof ApiError ? error.message : 'Une erreur est survenue.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <Card title="Compte créé">
        <p role="status" className={styles.success}>
          Ton compte est prêt. Tu peux maintenant te connecter.
        </p>
        <Button to="/login">Se connecter</Button>
      </Card>
    )
  }

  return (
    <Card title="Créer un compte">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <p role="alert" className={styles.alert}>
          {serverError}
        </p>
        <div className={styles.fields}>
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Saisissez votre email..."
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />
          <TextField
            label="Mot de passe"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Saisissez votre mot de passe..."
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <TextField
            label="Vérification du mot de passe"
            type="password"
            name="confirmation"
            autoComplete="new-password"
            placeholder="Saisissez-le à nouveau"
            value={form.confirmation}
            onChange={handleChange}
            error={errors.confirmation}
            required
          />
        </div>
        <div className={styles.actions}>
          <Button to="/login" variant="link" fullWidth>
            J’ai déjà un compte
          </Button>
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Création…' : 'Créer mon compte'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** Les erreurs de l'API à afficher sous un champ précis. */
function readFieldErrors(error: unknown): RegisterErrors {
  if (!(error instanceof ApiError)) return {}
  if (error.code === 'EMAIL_ALREADY_USED') return { email: error.message }

  const errors: RegisterErrors = {}
  for (const { field, message } of error.details) {
    if (field === 'email' || field === 'password') errors[field] = message
  }
  return errors
}

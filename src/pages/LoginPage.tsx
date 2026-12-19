import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { validateLogin, type LoginErrors, type LoginForm } from '../auth/validation'
import Button from '../components/Button'
import Card from '../components/Card'
import TextField from '../components/TextField'
import styles from './AuthForm.module.css'

const EMPTY_FORM: LoginForm = { email: '', password: '' }

/** US04 : se connecter. */
export default function LoginPage() {
  const { session, login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Déjà connecté, ou connexion réussie : on ouvre la page demandée.
  if (session) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/mon-espace'} replace />
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setServerError('')

    const found = validateLogin(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await login({ email: form.email.trim(), password: form.password })
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? (error.details[0]?.message ?? error.message)
          : 'Une erreur est survenue.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card title="Connexion">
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
            autoComplete="current-password"
            placeholder="Saisissez votre mot de passe..."
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
        </div>
        <div className={styles.actions}>
          <Button to="/register" variant="link" fullWidth>
            Créer un compte
          </Button>
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Connexion…' : 'Connexion'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

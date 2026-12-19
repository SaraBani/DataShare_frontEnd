import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { ApiError } from '../api/client'
import App from '../App'

const user = { id: 'u1', email: 'lisa@datashare.fr', createdAt: '2026-12-19T10:00:00Z' }

async function submitForm(confirmation = 'motdepasse123') {
  await userEvent.type(screen.getByLabelText('Email'), 'lisa@datashare.fr')
  await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse123')
  await userEvent.type(screen.getByLabelText('Vérification du mot de passe'), confirmation)
  await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }))
}

describe('Page d’inscription (US03)', () => {
  beforeEach(() => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
    )
  })

  it('crée le compte puis propose de se connecter', async () => {
    const register = vi.spyOn(authApi, 'register').mockResolvedValue(user)

    await submitForm()

    expect(await screen.findByRole('heading', { name: 'Compte créé' })).toBeInTheDocument()
    expect(register).toHaveBeenCalledWith({
      email: 'lisa@datashare.fr',
      password: 'motdepasse123',
    })
  })

  it('refuse deux mots de passe différents sans appeler l’API', async () => {
    const register = vi.spyOn(authApi, 'register')

    await submitForm('autre-chose')

    expect(screen.getByLabelText('Vérification du mot de passe')).toHaveAccessibleDescription(
      'Les mots de passe ne correspondent pas.',
    )
    expect(register).not.toHaveBeenCalled()
  })

  it('affiche sous l’email qu’il est déjà utilisé', async () => {
    const message = 'Un compte existe déjà avec cette adresse email.'
    vi.spyOn(authApi, 'register').mockRejectedValue(
      new ApiError(409, { code: 'EMAIL_ALREADY_USED', message }),
    )

    await submitForm()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(message)
  })

  it('affiche sous le champ l’erreur de validation du back', async () => {
    vi.spyOn(authApi, 'register').mockRejectedValue(
      new ApiError(400, {
        code: 'VALIDATION_ERROR',
        message: 'Certains champs sont invalides.',
        details: [{ field: 'password', message: 'Mot de passe refusé.' }],
      }),
    )

    await submitForm()

    expect(await screen.findByText('Mot de passe refusé.')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInvalid()
  })

  it('affiche une erreur générale et permet de réessayer', async () => {
    const message = 'Trop de tentatives. Réessayez dans une minute.'
    vi.spyOn(authApi, 'register').mockRejectedValue(
      new ApiError(429, { code: 'TOO_MANY_REQUESTS', message }),
    )

    await submitForm()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Créer mon compte' })).toBeEnabled()
  })
})

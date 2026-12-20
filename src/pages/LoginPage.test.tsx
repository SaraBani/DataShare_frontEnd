import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { ApiError } from '../api/client'
import * as filesApi from '../api/files'
import { readSession, saveSession } from '../auth/session'
import { renderApp } from '../test/renderApp'

const user = { id: 'u1', email: 'lisa@datashare.fr', createdAt: '2026-12-19T10:00:00Z' }
const HOUR = 3_600_000

async function submitForm() {
  await userEvent.type(screen.getByLabelText('Email'), user.email)
  await userEvent.type(screen.getByLabelText('Mot de passe'), 'motdepasse123')
  await userEvent.click(screen.getByRole('button', { name: 'Connexion' }))
}

describe('Connexion (US04)', () => {
  beforeEach(() => {
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([])
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renvoie un visiteur vers la connexion, puis ouvre la page demandée', async () => {
    const login = vi
      .spyOn(authApi, 'login')
      .mockResolvedValue({ accessToken: 'jwt', expiresIn: 3600, user })
    renderApp('/mon-espace')
    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()

    await submitForm()

    expect(await screen.findByRole('heading', { name: 'Mes fichiers' })).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith({ email: user.email, password: 'motdepasse123' })
    expect(readSession()).toMatchObject({ token: 'jwt', user })
  })

  it('affiche l’erreur du back et reste sur la page', async () => {
    const message = 'Email ou mot de passe incorrect.'
    vi.spyOn(authApi, 'login').mockRejectedValue(
      new ApiError(401, { code: 'INVALID_CREDENTIALS', message }),
    )
    renderApp('/login')

    await submitForm()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Connexion' })).toBeEnabled()
    expect(readSession()).toBeNull()
  })

  it('n’appelle pas l’API si les champs sont vides', async () => {
    const login = vi.spyOn(authApi, 'login')
    renderApp('/login')

    await userEvent.click(screen.getByRole('button', { name: 'Connexion' }))

    expect(screen.getByLabelText('Email')).toBeInvalid()
    expect(screen.getByLabelText('Mot de passe')).toBeInvalid()
    expect(login).not.toHaveBeenCalled()
  })

  it('garde la session après un rechargement, jusqu’à la déconnexion', async () => {
    saveSession({ token: 'jwt', user, expiresAt: Date.now() + HOUR })
    renderApp('/mon-espace')
    expect(screen.getByRole('heading', { name: 'Mes fichiers' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Déconnexion' }))

    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(readSession()).toBeNull()
  })

  it('refuse une session déjà expirée', () => {
    saveSession({ token: 'jwt', user, expiresAt: Date.now() - 1 })
    renderApp('/mon-espace')

    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  })

  it('déconnecte quand le token expire', () => {
    vi.useFakeTimers()
    saveSession({ token: 'jwt', user, expiresAt: Date.now() + HOUR })
    renderApp('/mon-espace')
    expect(screen.getByRole('heading', { name: 'Mes fichiers' })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(HOUR))

    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  })
})

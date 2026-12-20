import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import * as filesApi from '../api/files'
import { readSession, saveSession } from '../auth/session'
import { renderApp } from '../test/renderApp'

const report: filesApi.SharedFile = {
  id: 'f1',
  name: 'rapport.pdf',
  mimeType: 'application/pdf',
  size: 2048,
  createdAt: '2026-12-20T10:00:00Z',
  expiresAt: new Date(Date.now() + 3 * 86_400_000).toISOString(),
  status: 'valid',
  passwordProtected: true,
  tags: ['facture'],
  shareUrl: 'http://localhost:5173/d/abc',
}
const old: filesApi.SharedFile = {
  ...report,
  id: 'f2',
  name: 'ancien.txt',
  status: 'expired',
  passwordProtected: false,
  tags: [],
}

/** Ouvre « Mon espace » et renvoie la ligne du fichier demandé. */
async function openRow(name: string) {
  renderApp('/mon-espace')
  const text = await screen.findByText(name)
  return within(text.closest('li')!)
}

describe('Mon espace (US05, US06)', () => {
  beforeEach(() => {
    saveSession({
      token: 'jwt',
      user: { id: 'u1', email: 'lisa@datashare.fr', createdAt: '2026-12-19T10:00:00Z' },
      expiresAt: Date.now() + 3_600_000,
    })
  })

  it('affiche les fichiers actifs par défaut', async () => {
    const list = vi.spyOn(filesApi, 'listFiles').mockResolvedValue([report])

    const row = await openRow('rapport.pdf')

    expect(list).toHaveBeenCalledWith({ status: 'valid', tag: '' }, 'jwt')
    expect(row.getByText(/Expire dans 3 jours/)).toBeInTheDocument()
    expect(row.getByText('Protégé par un mot de passe')).toBeInTheDocument()
    expect(row.getByRole('link', { name: 'Accéder à rapport.pdf' })).toHaveAttribute('href', '/d/abc')
  })

  it('n’ouvre pas un fichier expiré', async () => {
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([old])

    const row = await openRow('ancien.txt')

    expect(row.getByText('Expiré')).toBeInTheDocument()
    expect(row.queryByRole('link')).not.toBeInTheDocument()
  })

  it('filtre par statut et par tag', async () => {
    const list = vi.spyOn(filesApi, 'listFiles').mockResolvedValue([report])
    const row = await openRow('rapport.pdf')

    await userEvent.click(row.getByRole('button', { name: 'Filtrer par le tag facture' }))
    expect(list).toHaveBeenLastCalledWith({ status: 'valid', tag: 'facture' }, 'jwt')

    await userEvent.click(screen.getByRole('button', { name: 'Tous' }))
    expect(list).toHaveBeenLastCalledWith({ status: 'all', tag: 'facture' }, 'jwt')
    expect(screen.getByRole('button', { name: 'Tous', pressed: true })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Retirer le filtre facture' }))
    expect(list).toHaveBeenLastCalledWith({ status: 'all', tag: '' }, 'jwt')
  })

  it('supprime un fichier après confirmation', async () => {
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([report])
    const remove = vi.spyOn(filesApi, 'deleteFile').mockResolvedValue(undefined)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const row = await openRow('rapport.pdf')

    await userEvent.click(row.getByRole('button', { name: 'Supprimer rapport.pdf' }))

    expect(await screen.findByText('« rapport.pdf » a été supprimé.')).toBeInTheDocument()
    expect(remove).toHaveBeenCalledWith('f1', 'jwt')
    expect(screen.queryByText('rapport.pdf')).not.toBeInTheDocument()
  })

  it('ne supprime rien sans confirmation', async () => {
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([report])
    const remove = vi.spyOn(filesApi, 'deleteFile')
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const row = await openRow('rapport.pdf')

    await userEvent.click(row.getByRole('button', { name: 'Supprimer rapport.pdf' }))

    expect(remove).not.toHaveBeenCalled()
    expect(screen.getByText('rapport.pdf')).toBeInTheDocument()
  })

  it('garde le fichier si la suppression échoue', async () => {
    vi.spyOn(filesApi, 'listFiles').mockResolvedValue([report])
    vi.spyOn(filesApi, 'deleteFile').mockRejectedValue(
      new ApiError(500, { code: 'INTERNAL_ERROR', message: 'Une erreur est survenue.' }),
    )
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const row = await openRow('rapport.pdf')

    await userEvent.click(row.getByRole('button', { name: 'Supprimer rapport.pdf' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Une erreur est survenue.')
    expect(screen.getByText('rapport.pdf')).toBeInTheDocument()
  })

  it('redemande la connexion si le back refuse le token', async () => {
    vi.spyOn(filesApi, 'listFiles').mockRejectedValue(
      new ApiError(401, { code: 'UNAUTHORIZED', message: 'Veuillez vous reconnecter.' }),
    )
    renderApp('/mon-espace')

    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(readSession()).toBeNull()
  })
})

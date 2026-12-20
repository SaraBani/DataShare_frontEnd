import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import * as filesApi from '../api/files'
import { readSession, saveSession } from '../auth/session'
import { renderApp } from '../test/renderApp'

const shared: filesApi.SharedFile = {
  id: 'f1',
  name: 'rapport.pdf',
  mimeType: 'application/pdf',
  size: 7,
  createdAt: '2026-12-20T10:00:00Z',
  expiresAt: '2026-12-23T10:00:00Z',
  status: 'valid',
  passwordProtected: true,
  tags: ['facture', 'projet'],
  shareUrl: 'http://localhost:5173/d/abc',
}

/** Ouvre l'accueil en étant connecté, puis choisit un fichier. */
async function chooseFile(name = 'rapport.pdf') {
  const user = userEvent.setup()
  saveSession({
    token: 'jwt',
    user: { id: 'u1', email: 'lisa@datashare.fr', createdAt: '2026-12-19T10:00:00Z' },
    expiresAt: Date.now() + 3_600_000,
  })
  renderApp('/')
  const file = new File(['contenu'], name)
  await user.upload(screen.getByLabelText('Fichier à partager'), file)
  return { user, file }
}

describe('Envoi de fichier (US01)', () => {
  it('renvoie un visiteur vers la connexion', async () => {
    renderApp('/')

    await userEvent.click(screen.getByRole('button', { name: 'Choisir un fichier à partager' }))

    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
  })

  it('envoie le fichier avec ses options, puis copie le lien', async () => {
    const upload = vi.spyOn(filesApi, 'uploadFile').mockResolvedValue(shared)
    const { user, file } = await chooseFile()
    expect(screen.getByLabelText('Expiration')).toHaveDisplayValue('Une semaine')

    await user.type(screen.getByLabelText('Mot de passe'), 'secret')
    await user.selectOptions(screen.getByLabelText('Expiration'), '3 jours')
    await user.type(screen.getByLabelText('Tags'), 'facture, projet')
    await user.click(screen.getByRole('button', { name: 'Téléverser' }))

    expect(await screen.findByRole('link', { name: shared.shareUrl })).toBeInTheDocument()
    expect(screen.getByText(/pendant 3 jours/)).toBeInTheDocument()
    expect(upload).toHaveBeenCalledWith(
      { file, expiresInDays: 3, password: 'secret', tags: ['facture', 'projet'] },
      'jwt',
      expect.any(Function),
    )

    await user.click(screen.getByRole('button', { name: 'Copier le lien' }))
    expect(await screen.findByText('Lien copié !')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(shared.shareUrl)

    await user.click(screen.getByRole('button', { name: 'Envoyer un autre fichier' }))
    expect(screen.getByRole('heading', { name: 'Tu veux partager un fichier ?' })).toBeInTheDocument()
  })

  it('refuse un fichier interdit', async () => {
    await chooseFile('virus.exe')

    expect(screen.getByRole('alert')).toHaveTextContent('Ce type de fichier n’est pas autorisé.')
    expect(screen.getByRole('button', { name: 'Téléverser' })).toBeDisabled()
  })

  it('refuse un mot de passe trop court sans appeler l’API', async () => {
    const upload = vi.spyOn(filesApi, 'uploadFile')
    const { user } = await chooseFile()

    await user.type(screen.getByLabelText('Mot de passe'), 'court')
    await user.click(screen.getByRole('button', { name: 'Téléverser' }))

    expect(screen.getByLabelText('Mot de passe')).toBeInvalid()
    expect(upload).not.toHaveBeenCalled()
  })

  it('affiche la progression, puis l’erreur du back', async () => {
    let fail: (error: ApiError) => void = () => undefined
    vi.spyOn(filesApi, 'uploadFile').mockImplementation((_request, _token, onProgress) => {
      onProgress(40)
      return new Promise((_resolve, reject) => {
        fail = reject
      })
    })
    const { user } = await chooseFile()

    await user.click(screen.getByRole('button', { name: 'Téléverser' }))
    expect(screen.getByRole('button', { name: 'Téléversement… 40 %' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Changer' })).toBeDisabled()

    fail(new ApiError(413, { code: 'FILE_TOO_LARGE', message: 'Le fichier dépasse 1 Go.' }))
    expect(await screen.findByText('Le fichier dépasse 1 Go.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Téléverser' })).toBeEnabled()
  })

  it('redemande la connexion si le back refuse le token', async () => {
    vi.spyOn(filesApi, 'uploadFile').mockRejectedValue(
      new ApiError(401, { code: 'UNAUTHORIZED', message: 'Veuillez vous reconnecter.' }),
    )
    const { user } = await chooseFile()

    await user.click(screen.getByRole('button', { name: 'Téléverser' }))

    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(readSession()).toBeNull()
  })
})

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import * as linksApi from '../api/links'
import { renderApp } from '../test/renderApp'

const link: linksApi.LinkDetails = {
  name: 'rapport.pdf',
  mimeType: 'application/pdf',
  size: 2048,
  expiresAt: new Date(Date.now() + 3 * 86_400_000).toISOString(),
  passwordProtected: false,
}
const expired = new ApiError(410, { code: 'LINK_EXPIRED', message: 'Ce lien a expiré.' })

/** Ouvre le lien « abc » et attend son bouton de téléchargement. */
async function openLink(details: linksApi.LinkDetails) {
  const getLink = vi.spyOn(linksApi, 'getLink').mockResolvedValue(details)
  const startDownload = vi.spyOn(linksApi, 'startDownload').mockReturnValue(undefined)
  renderApp('/d/abc')
  const button = await screen.findByRole('button', { name: 'Télécharger' })
  return { getLink, startDownload, button }
}

describe('Téléchargement (US02, US09)', () => {
  it('télécharge un fichier sans mot de passe', async () => {
    const { startDownload, button } = await openLink(link)
    expect(screen.getByText('rapport.pdf')).toBeInTheDocument()
    expect(screen.getByText('Ce fichier expirera dans 3 jours.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Mot de passe')).not.toBeInTheDocument()

    await userEvent.click(button)

    expect(await screen.findByText('Le téléchargement va commencer.')).toBeInTheDocument()
    expect(startDownload).toHaveBeenCalledWith('abc')
  })

  it('échange le mot de passe contre un ticket, puis télécharge', async () => {
    const unlock = vi
      .spyOn(linksApi, 'unlockLink')
      .mockResolvedValue({ ticket: 'ticket', expiresIn: 300 })
    const { startDownload, button } = await openLink({ ...link, passwordProtected: true })

    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret1')
    await userEvent.click(button)

    expect(await screen.findByText('Le téléchargement va commencer.')).toBeInTheDocument()
    expect(unlock).toHaveBeenCalledWith('abc', 'secret1')
    expect(startDownload).toHaveBeenCalledWith('abc', 'ticket')
  })

  it('demande le mot de passe s’il est vide', async () => {
    const unlock = vi.spyOn(linksApi, 'unlockLink')
    const { button } = await openLink({ ...link, passwordProtected: true })

    await userEvent.click(button)

    expect(screen.getByLabelText('Mot de passe')).toBeInvalid()
    expect(unlock).not.toHaveBeenCalled()
  })

  it.each([
    [403, 'INVALID_FILE_PASSWORD', 'Mot de passe incorrect.'],
    [429, 'TOO_MANY_REQUESTS', 'Trop de tentatives. Réessayez dans une minute.'],
  ])('affiche l’erreur %i sans télécharger', async (status, code, message) => {
    vi.spyOn(linksApi, 'unlockLink').mockRejectedValue(new ApiError(status, { code, message }))
    const { startDownload, button } = await openLink({ ...link, passwordProtected: true })

    await userEvent.type(screen.getByLabelText('Mot de passe'), 'mauvais')
    await userEvent.click(button)

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(button).toBeEnabled()
    expect(startDownload).not.toHaveBeenCalled()
  })

  it('explique qu’un lien a expiré', async () => {
    vi.spyOn(linksApi, 'getLink').mockRejectedValue(expired)
    renderApp('/d/abc')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ce lien a expiré.')
    expect(screen.queryByRole('button', { name: 'Télécharger' })).not.toBeInTheDocument()
  })

  it('détecte un lien expiré depuis l’ouverture de la page', async () => {
    const { getLink, startDownload, button } = await openLink(link)
    getLink.mockRejectedValue(expired)

    await userEvent.click(button)

    expect(await screen.findByRole('alert')).toHaveTextContent('Ce lien a expiré.')
    expect(startDownload).not.toHaveBeenCalled()
  })
})

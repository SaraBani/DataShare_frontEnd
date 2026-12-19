import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import App from './App'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

it('affiche l’accueil dans la structure commune', () => {
  renderAt('/')

  expect(screen.getByRole('heading', { name: 'Tu veux partager un fichier ?' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Se connecter' })).toHaveAttribute('href', '/login')
})

it('affiche « Page introuvable » pour une adresse inconnue', () => {
  renderAt('/nimporte-quoi')

  expect(screen.getByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
})

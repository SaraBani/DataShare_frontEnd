import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { renderApp } from './test/renderApp'

it('affiche l’accueil dans la structure commune', () => {
  renderApp('/')

  expect(screen.getByRole('heading', { name: 'Tu veux partager un fichier ?' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Se connecter' })).toHaveAttribute('href', '/login')
})

it('affiche « Page introuvable » pour une adresse inconnue', () => {
  renderApp('/nimporte-quoi')

  expect(screen.getByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
})

import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import TextField from './TextField'

it('relie le libellé et l’erreur au champ', () => {
  render(<TextField label="Email" error="L'email n'est pas valide." />)

  const input = screen.getByLabelText('Email')
  expect(input).toBeInvalid()
  expect(input).toHaveAccessibleDescription("L'email n'est pas valide.")
})

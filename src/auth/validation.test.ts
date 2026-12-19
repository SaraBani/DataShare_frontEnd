import { describe, expect, it } from 'vitest'
import { validateLogin, validateRegister } from './validation'

const valid = { email: 'lisa@datashare.fr', password: '12345678', confirmation: '12345678' }

describe('validateRegister', () => {
  it('accepte un formulaire correct', () => {
    expect(validateRegister(valid)).toEqual({})
  })

  it.each(['', '   ', 'lisa', 'lisa@datashare', `${'a'.repeat(250)}@test.fr`])(
    'refuse l’email « %s »',
    (email) => {
      expect(validateRegister({ ...valid, email })).toHaveProperty('email')
    },
  )

  it.each([
    [7, false],
    [8, true],
    [128, true],
    [129, false],
  ])('mot de passe de %i caractères : accepté = %s', (length, accepted) => {
    const password = 'a'.repeat(length)
    const errors = validateRegister({ ...valid, password, confirmation: password })
    expect(errors.password === undefined).toBe(accepted)
  })

  it('refuse une confirmation différente', () => {
    expect(validateRegister({ ...valid, confirmation: 'autre' })).toHaveProperty('confirmation')
  })
})

describe('validateLogin', () => {
  it('demande seulement un email valide et un mot de passe', () => {
    expect(validateLogin({ email: 'lisa@datashare.fr', password: 'court' })).toEqual({})
    expect(Object.keys(validateLogin({ email: 'lisa', password: '' }))).toEqual(['email', 'password'])
  })
})

import { expect, it } from 'vitest'
import { expirationLabel } from './expiration'

it.each([
  ['le soir même', new Date(2026, 11, 20, 23, 0), 'aujourd’hui'],
  ['trois heures après, mais le lendemain', new Date(2026, 11, 21, 1, 0), 'demain'],
  ['une semaine après', new Date(2026, 11, 27, 9, 0), 'dans 7 jours'],
])('%s : « %s »', (_case, date, label) => {
  const now = new Date(2026, 11, 20, 22, 0)
  expect(expirationLabel(date, now)).toBe(label)
})

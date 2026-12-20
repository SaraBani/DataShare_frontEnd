import { describe, expect, it } from 'vitest'
import { checkFile, checkFilePassword, checkTags, formatFileSize, parseTags } from './fileRules'

const GO = 1024 ** 3

describe('règles des fichiers', () => {
  it.each([
    ['rapport.pdf', 10, true],
    ['sans-extension', 10, true],
    ['limite.zip', GO, true],
    ['trop-gros.zip', GO + 1, false],
    ['virus.exe', 10, false],
    ['VIRUS.EXE', 10, false],
    ['virus.exe. ', 10, false],
    ['exe.txt', 10, true],
  ])('%s (%i octets) : accepté = %s', (name, size, accepted) => {
    expect(checkFile({ name, size }) === undefined).toBe(accepted)
  })

  it.each([
    [0, true],
    [5, false],
    [6, true],
    [128, true],
    [129, false],
  ])('mot de passe de %i caractères : accepté = %s', (length, accepted) => {
    expect(checkFilePassword('a'.repeat(length)) === undefined).toBe(accepted)
  })

  it('sépare les tags, sans vide ni doublon', () => {
    expect(parseTags(' facture, projet,, facture ')).toEqual(['facture', 'projet'])
    expect(parseTags('')).toEqual([])
  })

  it('limite un tag à 30 caractères', () => {
    expect(checkTags(['a'.repeat(30)])).toBeUndefined()
    expect(checkTags(['a'.repeat(31)])).toBeDefined()
  })

  it('affiche une taille lisible', () => {
    expect(formatFileSize(512)).toBe('512 o')
    expect(formatFileSize(2_726_297)).toBe('2,6 Mo')
    expect(formatFileSize(GO)).toBe('1 Go')
  })
})

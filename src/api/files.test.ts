import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadFile } from './files'

/** Faux XMLHttpRequest : le test choisit la réponse et la progression. */
class FakeXhr {
  static last: FakeXhr
  status = 0
  responseText = ''
  upload: { onprogress?: (event: Partial<ProgressEvent>) => void } = {}
  onload?: () => void
  onerror?: () => void
  open = vi.fn()
  setRequestHeader = vi.fn()
  send = vi.fn<(form: FormData) => void>()

  constructor() {
    FakeXhr.last = this
  }

  respond(status: number, body: string) {
    this.status = status
    this.responseText = body
    this.onload?.()
  }
}

const request = {
  file: new File(['contenu'], 'rapport.pdf'),
  expiresInDays: 3,
  password: 'secret',
  tags: ['facture', 'projet'],
}

describe('uploadFile', () => {
  beforeEach(() => {
    vi.stubGlobal('XMLHttpRequest', FakeXhr)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('envoie le formulaire avec le token et suit la progression', async () => {
    const onProgress = vi.fn()
    const promise = uploadFile(request, 'jwt', onProgress)
    const xhr = FakeXhr.last

    expect(xhr.open).toHaveBeenCalledWith('POST', '/api/v1/files')
    expect(xhr.setRequestHeader).toHaveBeenCalledWith('Authorization', 'Bearer jwt')
    const form = xhr.send.mock.calls[0][0]
    expect(form.get('expiresInDays')).toBe('3')
    expect(form.get('password')).toBe('secret')
    expect(form.getAll('tags')).toEqual(['facture', 'projet'])

    xhr.upload.onprogress?.({ lengthComputable: true, loaded: 25, total: 100 })
    expect(onProgress).toHaveBeenCalledWith(25)

    xhr.respond(201, '{"id":"f1"}')
    await expect(promise).resolves.toEqual({ id: 'f1' })
  })

  it('n’envoie pas de mot de passe vide', () => {
    void uploadFile({ ...request, password: '' }, 'jwt', vi.fn())

    expect(FakeXhr.last.send.mock.calls[0][0].has('password')).toBe(false)
  })

  it('transmet l’erreur du back', async () => {
    const promise = uploadFile(request, 'jwt', vi.fn())
    FakeXhr.last.respond(415, '{"code":"FILE_TYPE_FORBIDDEN","message":"Type interdit."}')

    await expect(promise).rejects.toMatchObject({ status: 415, message: 'Type interdit.' })
  })

  it('signale un serveur injoignable', async () => {
    const promise = uploadFile(request, 'jwt', vi.fn())
    FakeXhr.last.onerror?.()

    await expect(promise).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})

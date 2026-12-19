import { describe, expect, it, vi } from 'vitest'
import { apiFetch } from './client'

const mockResponse = (body: unknown, status: number) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  )

describe('apiFetch', () => {
  it('appelle /api/v1 avec le JSON et le token', async () => {
    const fetchSpy = mockResponse({ ok: true }, 200)

    const result = await apiFetch('/files', { method: 'POST', body: { a: 1 }, token: 'jwt' })

    expect(result).toEqual({ ok: true })
    expect(fetchSpy).toHaveBeenCalledWith('/api/v1/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
      body: '{"a":1}',
    })
  })

  it('accepte une réponse sans contenu (204)', async () => {
    mockResponse(undefined, 204)

    await expect(apiFetch('/files/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('transmet le code, le message et les champs refusés', async () => {
    const details = [{ field: 'email', message: "L'email n'est pas valide." }]
    mockResponse(
      { statusCode: 400, code: 'VALIDATION_ERROR', message: 'Certains champs sont invalides.', details },
      400,
    )

    await expect(apiFetch('/auth/register')).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Certains champs sont invalides.',
      details,
    })
  })

  it('garde un message général si la réponse n’est pas lisible', async () => {
    mockResponse(undefined, 500)

    await expect(apiFetch('/files')).rejects.toMatchObject({ status: 500, code: 'UNKNOWN_ERROR' })
  })

  it('signale un serveur injoignable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(apiFetch('/files')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})

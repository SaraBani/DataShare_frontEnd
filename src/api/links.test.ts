import { expect, it, vi } from 'vitest'
import { startDownload } from './links'

it.each([
  ['sans ticket', undefined, '/api/v1/links/abc/content'],
  ['avec un ticket', 'a+b/c', '/api/v1/links/abc/content?ticket=a%2Bb%2Fc'],
])('télécharge %s', (_case, ticket, url) => {
  let clicked: string | null = null
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    clicked = this.getAttribute('href')
  })

  startDownload('abc', ticket)

  expect(clicked).toBe(url)
})

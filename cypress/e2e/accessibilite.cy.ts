/// <reference types="cypress" />
import type { AxeResults } from 'axe-core'

/** Contrôle la page affichée avec axe : contrastes, libellés, titres… */
function checkAccessibility() {
  cy.document().its('fonts.status').should('eq', 'loaded')
  cy.readFile('node_modules/axe-core/axe.min.js').then((axeSource: string) => {
    cy.window().then((win) => win.eval(axeSource))
  })
  cy.window().then({ timeout: 30_000 }, async (win) => {
    const { violations } = (await win.eval('axe.run()')) as AxeResults
    const problems = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target, failureSummary }) => `${id} ${target.join(' ')} : ${failureSummary}`),
    )
    expect(problems.join('\n'), 'problèmes d’accessibilité').to.equal('')
  })
}

const inThreeDays = new Date(Date.now() + 3 * 86_400_000).toISOString()

/** Ouvre une page avec une session factice : l'API est simulée dans ces tests. */
function visitLoggedIn(path: string) {
  cy.visit(path, {
    onBeforeLoad: (win) =>
      win.localStorage.setItem(
        'datashare.session',
        JSON.stringify({
          token: 'test',
          user: { id: 'u1', email: 'lisa@example.com', createdAt: inThreeDays },
          expiresAt: Date.now() + 3_600_000,
        }),
      ),
  })
}

describe('Accessibilité', () => {
  it('accueil', () => {
    cy.visit('/')
    cy.contains('h1', 'Tu veux partager un fichier ?')
    checkAccessibility()
  })

  it('inscription, avec des erreurs', () => {
    cy.visit('/register')
    cy.contains('button', 'Créer mon compte').click()
    cy.contains('L’email est obligatoire.')
    checkAccessibility()
  })

  it('connexion', () => {
    cy.visit('/login')
    cy.contains('h1', 'Connexion')
    checkAccessibility()
  })

  it('formulaire d’envoi', () => {
    visitLoggedIn('/')
    cy.get('input[type=file]').selectFile(
      { contents: Cypress.Buffer.from('test'), fileName: 'test.txt' },
      { force: true },
    )
    cy.contains('h1', 'Ajouter un fichier')
    checkAccessibility()
  })

  it('téléchargement d’un fichier protégé', () => {
    cy.intercept('GET', '/api/v1/links/test', {
      name: 'test.txt',
      mimeType: 'text/plain',
      size: 4,
      expiresAt: inThreeDays,
      passwordProtected: true,
    })
    cy.visit('/d/test')
    cy.contains('button', 'Télécharger')
    checkAccessibility()
  })

  it('mon espace', () => {
    const file = {
      id: 'f1',
      name: 'test.txt',
      mimeType: 'text/plain',
      size: 4,
      createdAt: inThreeDays,
      expiresAt: inThreeDays,
      status: 'valid',
      passwordProtected: true,
      tags: ['facture'],
      shareUrl: 'http://localhost:5173/d/test',
    }
    cy.intercept('GET', '/api/v1/files*', [
      file,
      { ...file, id: 'f2', name: 'ancien.txt', status: 'expired' },
    ])
    visitLoggedIn('/mon-espace')
    cy.contains('li', 'ancien.txt')
    checkAccessibility()
  })
})

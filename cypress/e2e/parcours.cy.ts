/// <reference types="cypress" />

const email = `e2e-${Date.now()}@example.com`
const password = 'motdepasse123'
const filePassword = 'secret123'
const fileName = 'rapport-été.txt'
const content = 'Rapport de test DataShare'

/** Trouve un champ par son libellé, comme un utilisateur. */
const field = (label: string) =>
  cy
    .contains('label', new RegExp(`^${label}$`))
    .invoke('attr', 'for')
    .then((id) => cy.get(`[id="${id}"]`))

/** Le parcours complet, avec la vraie API. */
it('crée un compte, partage un fichier, le télécharge, puis le supprime', () => {
  // US03 : inscription
  cy.visit('/register')
  field('Email').type(email)
  field('Mot de passe').type(password)
  field('Vérification du mot de passe').type(password)
  cy.contains('button', 'Créer mon compte').click()
  cy.contains('h1', 'Compte créé')

  // US04 : connexion, d'abord avec un mauvais mot de passe
  cy.contains('a', 'Se connecter').click()
  field('Email').type(email)
  field('Mot de passe').type('mauvais-mot-de-passe')
  cy.contains('button', 'Connexion').click()
  cy.contains('Email ou mot de passe incorrect.')
  field('Mot de passe').clear()
  field('Mot de passe').type(password)
  cy.contains('button', 'Connexion').click()
  cy.contains('h1', 'Mes fichiers')
  cy.contains('Aucun fichier à afficher.')

  // US01 : envoi d'un fichier protégé, avec des tags
  cy.contains('a', 'Ajouter des fichiers').click()
  cy.get('input[type=file]').selectFile(
    { contents: Cypress.Buffer.from(content), fileName },
    { force: true },
  )
  field('Mot de passe').type(filePassword)
  field('Expiration').select('3 jours')
  field('Tags').type('facture, projet')
  cy.contains('button', 'Téléverser').click()
  cy.contains('pendant 3 jours')

  cy.get('a[href*="/d/"]')
    .invoke('attr', 'href')
    .then((href) => {
      const path = new URL(String(href)).pathname

      // US02 et US09 : téléchargement sans compte
      cy.window().then((win) => {
        const session = String(win.localStorage.getItem('datashare.session'))
        win.localStorage.clear()

        cy.visit(path)
        cy.contains('a', 'Se connecter')
        cy.contains('Ce fichier expirera dans 3 jours.')
        field('Mot de passe').type('mauvais')
        cy.contains('button', 'Télécharger').click()
        cy.contains('Mot de passe incorrect.')
        field('Mot de passe').clear()
        field('Mot de passe').type(filePassword)
        cy.contains('button', 'Télécharger').click()
        cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`).should('eq', content)

        // US05 : liste et filtres, une fois reconnecté
        cy.visit('/mon-espace', {
          onBeforeLoad: (page) => page.localStorage.setItem('datashare.session', session),
        })
      })
      cy.contains('li', fileName).contains('Expire dans 3 jours')
      cy.contains('li', fileName).contains('button', 'projet').click()
      cy.contains('button', 'Tag : projet')
      cy.contains('li', fileName)
      cy.contains('button', 'Expirés').click()
      cy.contains('Aucun fichier à afficher.')
      cy.contains('button', 'Actifs').click()

      // US06 : suppression (Cypress accepte la confirmation), puis lien mort
      cy.contains('li', fileName).contains('button', 'Supprimer').click()
      cy.contains(`« ${fileName} » a été supprimé.`)
      cy.visit(path)
      cy.contains("Ce lien est invalide ou n'existe plus.")
    })
})

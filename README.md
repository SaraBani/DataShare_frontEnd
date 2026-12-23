# DataShare - Front-end

Interface web de DataShare : on envoie un fichier, on obtient un lien à partager, et le destinataire le télécharge sans compte. Un lien est valable de 1 à 7 jours.

## Technologies

| Besoin | Outil |
|---|---|
| Interface | React 19, TypeScript, React Router 7 |
| Serveur de développement et build | Vite 7 |
| Styles | CSS Modules |
| Tests unitaires et de composants | Vitest, Testing Library |
| Tests de bout en bout et accessibilité | Cypress, axe-core |
| Qualité du code | ESLint |

## Lancer le projet

Prérequis : Node.js 22.12 ou plus récent, et l'API DataShare (.NET) lancée sur http://localhost:5000. L'API est dans le dépôt [DataShare_backEnd](https://github.com/SaraBani/DataShare_backEnd) : son README explique comment l'installer.

```bash
npm install
npm run dev
```

L'application est disponible sur http://localhost:5173. Vite relaie les appels `/api` vers l'API. En production, le serveur web devra faire de même et renvoyer `index.html` pour les adresses des pages.

## Pages

| Adresse | Page | US | Connexion |
|---|---|---|---|
| `/` | Accueil et envoi d'un fichier | US01 | Pour envoyer |
| `/register` | Inscription | US03 | Non |
| `/login` | Connexion | US04 | Non |
| `/d/:token` | Téléchargement, avec ou sans mot de passe | US02, US09 | Non |
| `/mon-espace` | Liste, filtres et suppression de ses fichiers | US05, US06 | Oui |

## Organisation du code

| Dossier | Contenu |
|---|---|
| `src/pages` | Une page par adresse |
| `src/components` | Les composants réutilisés |
| `src/api` | Les appels à l'API |
| `src/auth` | La session, la protection des pages et la validation des formulaires |
| `src/files` | Les règles des fichiers et les dates d'expiration |
| `cypress/e2e` | Les tests dans le navigateur |

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et version de production |
| `npm run lint` | Analyse du code |
| `npm test` | Tests unitaires et de composants |
| `npm run e2e` | Tests Cypress |
| `npm run e2e:open` | Tests Cypress avec leur interface |

Avant les tests Cypress, lancez l'API et `npm run dev`. Le parcours complet crée un compte `e2e-...@example.com` dans la base utilisée par l'API. Il supprime son fichier, mais le compte reste.

## Sécurité

- Le token JWT est gardé dans le `localStorage` pendant une heure au plus. Un script malveillant injecté dans la page pourrait le lire : React échappe les textes affichés, ce qui limite ce risque.
- Le mot de passe d'un fichier n'apparaît jamais dans une adresse : il est échangé contre un ticket de 5 minutes.
- Le front vérifie les formulaires pour répondre vite, mais c'est l'API qui décide.

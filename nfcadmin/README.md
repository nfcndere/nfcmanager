# NFC Admin

Interface d'administration autonome, en français, branchée sur les routes API
du site public situé dans `../nfcwebsite`. NFC Admin ne possède pas de schéma
Prisma, de migration, ni d'accès direct à la base de données du club.

## Démarrer

1. Installer Node.js 20 ou plus récent.
2. Installer les dépendances du projet (`npm install`).
3. Copier `.env.example` vers `.env.local`.
4. Définir `NFCWEBSITE_API_URL` à la racine du site public, par exemple
   `https://ngaounderefc.cm` ou `http://localhost:3001`.
5. `npm run dev`, puis ouvrir `http://localhost:3000`.

En production, `NFCWEBSITE_API_URL` doit utiliser HTTPS. Le navigateur
s'authentifie auprès de `/api/auth/login` du site. NFC Admin conserve uniquement
le jeton d'accès existant dans un cookie `httpOnly`; chaque demande aux routes
protégées est transmise à nfcwebsite avec ce Bearer token. Seuls les rôles
`ADMIN` et `EDITOR` sont acceptés.

## Contrat et limites d'API

Les opérations sont limitées aux endpoints réellement présents dans
`../nfcwebsite/src/app/api` et documentés dans
[docs/INVENTAIRE_NFCWEBSITE.md](./docs/INVENTAIRE_NFCWEBSITE.md).

- Matchs : liste, création, modification du statut et des scores, suppression
  via `GET/POST /api/matches` et `GET/PATCH/DELETE /api/matches/[id]`.
- Effectif : lecture et gestion des joueurs via `GET/POST /api/players` et
  `GET/PATCH/DELETE /api/players/[id]`.
- Actualités : l'API publique ne liste que les articles publiés. Elle accepte
  `POST /api/articles`, mais n'offre aucun moyen de lister les brouillons. Les
  modifications sont limitées aux routes réellement offertes par le site.
- Classement : `GET /api/standings` seulement; nfcwebsite n'expose pas d'API
  pour modifier le classement NFC.
- Sessions : `POST /api/auth/login` et `GET /api/auth/me`; aucune route de
  renouvellement du jeton d'accès, de changement de mot de passe ou de mot de
  passe oublié n'a été repérée. La session nécessite donc une nouvelle
  authentification après expiration du jeton du site.

Les suppressions d'articles, matchs et joueurs suivent exactement le contrat
public existant, qui est une suppression définitive. NFC Admin ne prétend pas
offrir de suppression logique, d'audit, de gestion des comptes, de paramètres,
de médias ou de campagnes e-mail sans endpoint correspondant côté site.

## PWA et hors connexion

Ouvrir l'application en HTTPS (ou localhost) puis choisir « Installer
l'application » dans le navigateur. Le service worker met en cache la page de
secours et les ressources statiques de Next; il ne met pas en cache les routes
API, les mutations ou la page de connexion. L'édition hors connexion avec
resynchronisation n'est pas prise en charge.

## Contrôles

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

Les tests ne nécessitent aucune connexion à une base. Les fonctions disponibles
dépendent de la disponibilité de l'API nfcwebsite et des droits associés au
compte existant.

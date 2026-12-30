# Fan 2 Harmonie

Site vitrine Astro, avec une administration Sveltia CMS utilisée par Stéphanie. Architecture, tests et mise en ligne : `README.md` et `docs/MISE-EN-LIGNE.md`.

## Attention

- **Un push sur `main` met le site en ligne.** Travailler sur une branche et ouvrir une pull request. Le site est aussi reconstruit chaque nuit.
- Stéphanie modifie le contenu directement sur `main` depuis `/admin` : faire `git fetch` avant de commencer et ne jamais écraser `src/content/`.
- Dépôt public : aucun secret, aucune donnée personnelle, aucune note interne.

## Commandes (tout passe par Docker)

- Développer : `docker compose up`, puis http://localhost:4321
- Avant de dire « fini » : `docker compose run --rm app npm test`, puis `npm run check`, `npm run build` et `npm run test:e2e` de la même façon
- PHP touché : `npm run test:php` et `npm run test:php81` ; `.htaccess` touché : `npm run test:apache` après la construction
- Avant une mise en ligne : `docker compose run --rm app npm run verifier:mise-en-ligne`

## Pièges

- Aucun `.htaccess` de sous-dossier ne contient de directive `Rewrite…` : il annulerait en silence les refus de la racine.
- `AUDIT_SITE_URL` et `ASTRO_BASE` ne servent qu'aux essais, jamais en production.
- Aucun service tiers, aucune donnée de visiteur hors de France : ne pas ajouter de police distante, de statistiques ni de formulaire externe.
- Les tests de `/admin` dépendent des libellés de Sveltia : les revoir à chaque changement de version de `@sveltia/cms`.

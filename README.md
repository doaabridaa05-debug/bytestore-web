# ByteStore — Architecture Headless (WordPress + Next.js)

Vitrine e-commerce **ByteStore** réalisée dans le cadre du **TP1 CMS (Option 2 : Headless)**.  
Le projet sépare le backend **WordPress / WPGraphQL** du frontend **Next.js (App Router)** déployé sur **Vercel**.

- **Démonstration en ligne :** https://bytestore-web.vercel.app
- **Dépôt GitHub :** https://github.com/doaabrifaa05-debug/bytestore-web

---

## Architecture technique

- **Backend CMS (local)** : WordPress sous XAMPP / MariaDB avec le plugin **WPGraphQL** (`http://localhost/MonSite/graphql`).
- **Frontend** : Next.js (App Router) + TypeScript (`app/page.tsx`, `app/[slug]/page.tsx`).
- **Couche de données** : `lib/wordpress.ts` centralise les requêtes GraphQL (`generalSettings`, `pages`, `page(id: $slug, idType: URI)`) avec mise en cache ISR (`revalidate: 60`).
- **Déploiement** : GitHub (`main`) connecté à Vercel.

## Gestion de l'environnement Vercel (Mode Fallback)

Le backend WordPress local n'étant pas exposé en HTTPS sur Internet, `lib/wordpress.ts` intègre un **mode de secours (`FALLBACK_DATA`)** :
- Si `WORDPRESS_GRAPHQL_ENDPOINT` est absent, pointe vers `localhost` / `127.0.0.1`, ou ne répond pas, l'application affiche automatiquement les données de démonstration **ByteStore** et les 7 pages du site (`contact`, `a-propos`, `accueil`, `mon-compte`, `commande`, `panier`, `boutique`).
- Dès qu'un endpoint WordPress HTTPS public est renseigné dans les variables d'environnement Vercel (`WORDPRESS_GRAPHQL_ENDPOINT`), le site bascule automatiquement sur les données live.

---

## Structure du projet

```text
bytestore-web/
├── app/
│   ├── [slug]/
│   │   └── page.tsx      # Routes dynamiques pour chaque page WordPress
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx          # Page d'accueil + navigation vers les pages
├── lib/
│   └── wordpress.ts      # Client WPGraphQL + données de secours (fallback)
├── next.config.ts
├── package.json
└── tsconfig.json

















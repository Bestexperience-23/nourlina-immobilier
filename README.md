# Nourlina Immobilier Marrakech

Portail immobilier de prestige bilingue (FR / EN) et multi-devises (MAD / EUR) pour **Nourlina Immobilier** à Marrakech.

## Stack Technique

- **Framework :** Next.js 16 (App Router, Static Site Generation)
- **Langage :** TypeScript (Strict Mode)
- **Styles :** Tailwind CSS v4 — typographies `Cormorant Garamond` & `Plus Jakarta Sans`
- **Backend / Données :** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) & données vérifiées des biens en local (`public/properties/`)

## Installation Locale

```bash
npm install
cp .env.example .env.local
# Complétez .env.local avec vos identifiants Supabase et WhatsApp
npm run dev
```

Ou en mode production :

```bash
npm run build
npm run start
```

## Déploiement sur Vercel

1. Importez ce dépôt GitHub sur [Vercel](https://vercel.com/new).
2. Laissez **Framework Preset** sur `Next.js`.
3. Ajoutez les variables d'environnement dans **Settings → Environment Variables** :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_MAD_TO_EUR_RATE` (`0.092`)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (`212700171306`)
4. Cliquez sur **Deploy**.

## Espace Vendeurs (`/vendre`) & Tableau de Bord Agence (`/admin`)

1. Dans votre projet Supabase (`SQL Editor`), exécutez le fichier [`supabase/schema.sql`](supabase/schema.sql) pour créer la table `seller_leads`, les politiques RLS, et le bucket Storage `property-images`.
2. Dans **Supabase → Authentication → Users**, créez le compte email/mot de passe de Meriem pour accéder à `/admin`.
3. Pour activer l'envoi automatique d'emails à chaque demande vendeur sur `/vendre`, ajoutez sur Vercel :
   - `RESEND_API_KEY` (compte gratuit sur [resend.com](https://resend.com))
   - `LEAD_NOTIFICATION_EMAIL` (votre boîte de réception actuelle ou future `Contact@nourlina-immobilier.com`)


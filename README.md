# QCM Studio

Plateforme de préparation aux examens QCM en architecture 3-tiers (Next.js 15 + Prisma + PostgreSQL Neon).

## Architecture

- **Tier 1 — Présentation** : Next.js 15 (App Router), React 19, Tailwind CSS
- **Tier 2 — API / Logique métier** : Route Handlers Next.js, NextAuth v5, calcul de score côté serveur
- **Tier 3 — Données** : PostgreSQL sur Neon, accès via Prisma ORM

## Démarrage

1. Cloner le projet et installer les dépendances :
```bash
   git clone https://github.com/MOHAMEDELWAZANI/qcmcloud.git
   cd qcmcloud
   npm install
```

2. Créer un projet PostgreSQL sur https://neon.tech et copier la Connection String.

3. Créer `.env.local` à la racine en s'inspirant de `.env.example` :
```bash
   cp .env.example .env.local
```
   Puis remplir les valeurs (Connection String Neon, générer `AUTH_SECRET` avec `openssl rand -base64 32`).

4. Initialiser la base de données et importer les questions :
```bash
   npx prisma db push
   npm run db:seed
```

5. Lancer le serveur :
```bash
   npm run dev
```

   Ouvrir http://localhost:3000

## Compte de test après seed

- Email : `admin@qcm.local`
- Mot de passe : `Admin1234!`

## Scripts utiles

- `npm run dev` — serveur de développement
- `npm run build` — build de production
- `npm run db:push` — synchronise le schéma Prisma vers Neon
- `npm run db:seed` — peuple la base avec les 199 questions
- `npm run db:studio` — interface graphique pour explorer la DB

## Sécurité

- Mots de passe hashés avec bcrypt
- Score calculé côté serveur uniquement
- Les bonnes réponses (`isCorrect`) ne sont jamais envoyées au navigateur
- Toutes les routes privées protégées par NextAuth
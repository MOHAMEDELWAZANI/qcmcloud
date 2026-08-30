<div align="center">

![QCM Cloud](public/QCMCloud.png)

**Plateforme d'entraînement aux QCM de Cloud Computing**

Next.js 15 · React 19 · Prisma · PostgreSQL (Neon) · NextAuth v5 · Tailwind CSS

</div>

---

## Pourquoi ce projet

<img src="public/QCMIcon.png" width="80" align="left" hspace="18" vspace="4" alt="" />

J'ai construit **QCM Cloud** pendant que je révisais mon examen de Cloud
Computing. Je voulais un outil qui me pose des séries de questions au hasard,
qui corrige tout seul et qui garde une trace de mes scores pour voir où
j'avançais — plutôt que de relire mes notes en boucle.

Mais réviser n'était que la moitié de l'objectif. Le projet m'a aussi servi de
terrain d'entraînement : à la base, je le faisais tourner **avec Docker puis
Kubernetes**, justement pour apprendre ces outils en même temps que le cours qui
en parlait. Réviser le cloud en déployant réellement quelque chose, c'était le
meilleur moyen de faire rentrer les deux.

<br clear="left" />

### Comment il a évolué

| | Version | Ce que j'ai appris |
| --- | --- | --- |
| **v1** | Application Next.js autonome, questions en JSON, scores dans le `localStorage`. Exécutée en local **dans Docker, puis sur Kubernetes**. | Conteneurisation, images, orchestration — le sujet même du cours. *(Les manifestes ne sont pas dans ce dépôt : c'était un bac à sable local.)* |
| **v2** | Réécriture en **architecture 3-tiers** : comptes utilisateurs, base PostgreSQL managée, correction côté serveur, déploiement serverless sur Vercel. | Le cloud vu depuis l'autre bout : base managée, authentification, séparation présentation / logique / données. |

C'est la v2 qui vit dans ce dépôt.

---

## Fonctionnalités

- **Examens tirés au sort** — 40 questions par session, questions et propositions mélangées à chaque fois
- **Filtres** — par catégorie et par niveau de difficulté, avec recherche de catégorie
- **Réponses multiples** — une question n'est comptée juste que si *toutes* les bonnes propositions sont cochées et aucune mauvaise
- **Correction détaillée** — bonne réponse, réponse donnée et explication, question par question
- **Historique personnel** — chaque tentative est enregistrée avec son score, ses filtres et sa date
- **Comptes utilisateurs** — inscription, connexion, chaque historique reste privé
- **Thème clair / sombre** — mémorisé d'une visite à l'autre

## Architecture 3-tiers

```mermaid
flowchart LR
    A["<b>Tier 1 — Présentation</b><br/>Next.js 15 App Router<br/>React 19 · Tailwind"]
    B["<b>Tier 2 — Logique métier</b><br/>Route Handlers · NextAuth v5<br/>calcul du score · validation Zod"]
    C["<b>Tier 3 — Données</b><br/>PostgreSQL sur Neon<br/>via Prisma ORM"]
    A -- "fetch / Server Actions" --> B
    B -- "Prisma Client" --> C
```

Le point important : **le navigateur ne reçoit jamais les bonnes réponses.**
`/api/questions` renvoie les propositions sans le champ `isCorrect`. À la
soumission, le serveur recharge les questions depuis la base et recalcule le
score lui-même — impossible de tricher depuis le client.

### Routes API

| Méthode | Route | Rôle |
| --- | --- | --- |
| `GET` | `/api/questions` | Questions filtrées, **sans** les bonnes réponses |
| `GET` | `/api/questions/categories` | Liste des catégories |
| `POST` | `/api/attempts` | Soumet un examen, calcule et enregistre le score |
| `GET` | `/api/attempts/[id]` | Détail d'une tentative + correction (auteur uniquement) |
| `GET` | `/api/me/attempts` | Historique de l'utilisateur connecté |
| `POST` | `/api/auth/register` | Création de compte |
| `*` | `/api/auth/[...nextauth]` | Connexion / déconnexion / session |

## La banque de questions

**199 questions** réparties en 5 catégories, dont 139 à réponses multiples.

| Catégorie | Questions |
| --- | ---: |
| PaaS | 40 |
| Conteneurs & Orchestration | 40 |
| Fondamentaux et Architectures du Cloud Computing | 40 |
| Software as a Service (SaaS) | 40 |
| Cloud Computing, Virtualisation et Conteneurs | 39 |

Par difficulté : 60 faciles · 4 moyennes · 135 difficiles.

Elles vivent dans `data/questions.json` et sont chargées en base par le script
de seed. Pour en ajouter, il suffit de compléter ce fichier (avec un `id`
unique) et de relancer `npm run db:seed` : les questions déjà présentes sont
ignorées.

---

## Démarrage en local

**1. Cloner et installer**

```bash
git clone https://github.com/MOHAMEDELWAZANI/qcmcloud.git
cd qcmcloud
npm install
```

**2. Créer une base PostgreSQL** sur [neon.tech](https://neon.tech) et copier les
deux connection strings (*pooled* et *direct*).

**3. Configurer l'environnement**

```bash
cp .env.example .env.local
```

Puis remplir `.env.local` :

| Variable | Valeur |
| --- | --- |
| `DATABASE_URL` | Connection string Neon **pooled** (`...-pooler...`) — utilisée par l'app |
| `DIRECT_URL` | Connection string Neon **directe** — utilisée par les migrations |
| `AUTH_SECRET` | Généré avec `openssl rand -base64 32` |

**4. Créer les tables et importer les questions**

```bash
npx prisma db push
npm run db:seed
```

**5. Lancer**

```bash
npm run dev
```

→ [http://localhost:3000](http://localhost:3000)

### Compte de test créé par le seed

```
admin@qcm.local  /  Admin1234!
```

## Déploiement sur Vercel

Définir les mêmes variables dans **Settings → Environment Variables**
(Production *et* Preview) : `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`.

`AUTH_URL` n'est pas nécessaire : `trustHost: true` laisse NextAuth déduire
l'URL depuis l'hôte fourni par Vercel.

Le build (`prisma generate && next build`) **ne se connecte pas à la base** — il
réussit même si les variables ne sont pas encore renseignées. Le schéma doit en
revanche être poussé une fois vers Neon (`npx prisma db push` puis
`npm run db:seed` en local, en pointant sur la base de production).

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (`prisma generate` inclus) |
| `npm start` | Sert le build de production |
| `npm run lint` | ESLint |
| `npm run db:push` | Synchronise le schéma Prisma vers la base |
| `npm run db:seed` | Importe les 199 questions + le compte admin |
| `npm run db:studio` | Explorateur graphique de la base |

## Sécurité

- Mots de passe hachés avec **bcrypt**
- Score calculé **uniquement côté serveur**, à partir de la base
- Les bonnes réponses (`isCorrect`) ne sont **jamais** envoyées au navigateur
- Toutes les pages sauf `/login` et `/register` sont protégées par le middleware NextAuth
- Chaque route API vérifie la session ; une tentative n'est lisible que par son auteur
- Toutes les entrées sont validées avec **Zod** avant d'atteindre la base

## Structure du projet

```
app/
  page.tsx              Accueil : filtres et lancement d'un examen
  login/  register/     Authentification (Server Actions)
  exam/                 Passage de l'examen (client)
  result/               Score et correction détaillée
  history/              Historique des tentatives
  api/                  Route Handlers (tier 2)
components/             Composants d'interface réutilisables
lib/
  prisma.ts             Client Prisma (singleton)
  validators.ts         Schémas Zod
  auth-helpers.ts       requireUser / requireAdmin
prisma/
  schema.prisma         Modèles User, Question, Choice, Attempt
  seed.ts               Import de data/questions.json
data/questions.json     La banque de questions
auth.ts                 NextAuth (runtime Node : bcrypt + Prisma)
auth.config.ts          Config partagée, compatible Edge (middleware)
middleware.ts           Protection des routes
```

---

<div align="center">
<img src="public/QCMIcon.png" width="48" alt="" />
<br/>
<sub>Fait en révisant le cloud — et en apprenant à le déployer.</sub>
</div>

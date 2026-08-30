import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

// Quand un prisma.config.ts existe, Prisma ne charge plus les fichiers .env
// automatiquement : on le fait ici. `.env.local` (convention Next.js) d'abord,
// puis `.env` en repli.
loadEnv({ path: ".env.local" });
loadEnv();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // Pas de bloc `datasource` (ni `engine: "classic"`, qui l'exigerait) :
  // l'URL vient de `env("DATABASE_URL")` dans le schema. La declarer ici
  // rendrait DATABASE_URL obligatoire pour `prisma generate`, qui n'a pourtant
  // pas besoin de la base de donnees (build Vercel).
});

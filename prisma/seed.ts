import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin de test
  const passwordHash = await bcrypt.hash("Admin1234!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@qcm.local" },
    update: {},
    create: {
      email: "admin@qcm.local",
      passwordHash,
      name: "Admin",
      role: "ADMIN",
    },
  });
  console.log("Admin créé:", admin.email);

  // Un QCM d'exemple
  const qcm = await prisma.qcm.upsert({
    where: { slug: "javascript-basics" },
    update: {},
    create: {
      slug: "javascript-basics",
      title: "Bases de JavaScript",
      description: "QCM d'introduction à JavaScript",
      category: "Web",
      difficulty: "EASY",
      durationSec: 300,
      published: true,
      questions: {
        create: [
          {
            text: "Quel mot-clé déclare une constante en JavaScript ?",
            order: 1,
            explanation: "const est introduit en ES6.",
            choices: {
              create: [
                { text: "var", isCorrect: false, order: 1 },
                { text: "let", isCorrect: false, order: 2 },
                { text: "const", isCorrect: true, order: 3 },
                { text: "final", isCorrect: false, order: 4 },
              ],
            },
          },
          {
            text: "typeof null renvoie ?",
            order: 2,
            explanation: "Bug historique conservé pour rétrocompatibilité.",
            choices: {
              create: [
                { text: '"null"', isCorrect: false, order: 1 },
                { text: '"object"', isCorrect: true, order: 2 },
                { text: '"undefined"', isCorrect: false, order: 3 },
                { text: '"number"', isCorrect: false, order: 4 },
              ],
            },
          },
        ],
      },
    },
  });
  console.log("QCM créé:", qcm.slug);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
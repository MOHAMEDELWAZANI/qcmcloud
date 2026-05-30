import { PrismaClient, Difficulty } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

interface RawQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  explanation: string;
}

function parseCorrectAnswers(answer: string): string[] {
  return answer.split(";").map((s) => s.trim()).filter(Boolean);
}

function toDifficulty(d: string): Difficulty {
  return d === "easy" ? "EASY" : d === "hard" ? "HARD" : "MEDIUM";
}

async function main() {
  const passwordHash = await bcrypt.hash("Admin1234!", 10);
  await prisma.user.upsert({
    where: { email: "admin@qcm.local" },
    update: {},
    create: {
      email: "admin@qcm.local",
      passwordHash,
      name: "Admin",
      role: "ADMIN",
    },
  });
  console.log("Admin cree : admin@qcm.local / Admin1234!");

  const filePath = path.join(process.cwd(), "data", "questions.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  const questions = JSON.parse(raw) as RawQuestion[];
  console.log(`-> ${questions.length} questions trouvees dans data/questions.json`);

  let inserted = 0;
  let skipped = 0;

  for (const q of questions) {
    const correctAnswers = parseCorrectAnswers(q.answer);

    const existing = await prisma.question.findUnique({
      where: { legacyId: q.id },
    });
    if (existing) {
      skipped++;
      continue;
    }

    await prisma.question.create({
      data: {
        legacyId: q.id,
        text: q.question,
        category: q.category,
        difficulty: toDifficulty(q.difficulty),
        explanation: q.explanation || null,
        choices: {
          create: q.options.map((opt, index) => ({
            text: opt,
            isCorrect: correctAnswers.includes(opt),
            order: index,
          })),
        },
      },
    });
    inserted++;
  }

  console.log(`${inserted} questions inserees, ${skipped} deja presentes`);

  const allQ = await prisma.question.findMany({ include: { choices: true } });
  const broken = allQ.filter((q) => !q.choices.some((c) => c.isCorrect));
  if (broken.length > 0) {
    console.warn(`${broken.length} questions n'ont AUCUNE reponse correcte :`);
    broken.slice(0, 5).forEach((q) =>
      console.warn(`   - legacyId=${q.legacyId} : "${q.text.slice(0, 60)}..."`)
    );
  } else {
    console.log("Toutes les questions ont au moins une reponse correcte");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
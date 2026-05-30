import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const difficulty = searchParams.get("difficulty");

  const where: {
    category?: string;
    difficulty?: "EASY" | "MEDIUM" | "HARD";
  } = {};
  if (category && category !== "all") where.category = category;
  if (difficulty && difficulty !== "all") {
    where.difficulty = difficulty.toUpperCase() as "EASY" | "MEDIUM" | "HARD";
  }

  const questions = await prisma.question.findMany({
    where,
    select: {
      id: true,
      legacyId: true,
      text: true,
      category: true,
      difficulty: true,
      explanation: true,
      choices: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          text: true,
          order: true,
          // isCorrect VOLONTAIREMENT EXCLU — jamais envoyé au client
        },
      },
    },
  });

  return NextResponse.json(questions);
}
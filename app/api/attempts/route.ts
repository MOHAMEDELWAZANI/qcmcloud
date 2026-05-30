import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { submitAttemptSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const parsed = submitAttemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { startedAt, filters, answers } = parsed.data;

    // Recharger les questions et leurs bonnes reponses cote serveur (jamais confiance au client)
    const questionIds = answers.map((a) => a.questionId);
    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: { choices: true },
    });

    if (questions.length !== answers.length) {
      return NextResponse.json(
        { error: "Some questions were not found" },
        { status: 400 }
      );
    }

    // Calcul du score
    let correctCount = 0;
    const correction: {
      questionId: string;
      correctChoiceIds: string[];
      selectedChoiceIds: string[];
      isCorrect: boolean;
    }[] = [];

    for (const ans of answers) {
      const q = questions.find((x) => x.id === ans.questionId);
      if (!q) continue;

      const correctIds = q.choices.filter((c) => c.isCorrect).map((c) => c.id);
      const selected = [...ans.selectedChoiceIds].sort();
      const correct = [...correctIds].sort();

      // Toutes les bonnes reponses cochees ET aucune mauvaise = correct
      const isCorrect =
        selected.length === correct.length &&
        selected.every((id, i) => id === correct[i]);

      if (isCorrect) correctCount++;

      correction.push({
        questionId: q.id,
        correctChoiceIds: correctIds,
        selectedChoiceIds: ans.selectedChoiceIds,
        isCorrect,
      });
    }

    const totalQuestions = answers.length;
    const incorrectCount = totalQuestions - correctCount;
    const score = totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;
    const scoreOn20 = Math.round((score / 100) * 20 * 100) / 100;

    const attempt = await prisma.attempt.create({
      data: {
        userId: user.id,
        score,
        scoreOn20,
        totalQuestions,
        correctCount,
        incorrectCount,
        filters,
        answers,
        startedAt: new Date(startedAt),
      },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      scoreOn20,
      correctCount,
      incorrectCount,
      totalQuestions,
      correction,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
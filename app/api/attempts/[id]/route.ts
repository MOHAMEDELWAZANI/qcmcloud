import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const attempt = await prisma.attempt.findUnique({
      where: { id },
    });
    if (!attempt) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (attempt.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // Pour la correction : recharger les questions + bonnes réponses
    const submitted = attempt.answers as { questionId: string; selectedChoiceIds: string[] }[];
    const questionIds = submitted.map((a) => a.questionId);
    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: { choices: true },
    });

    const correction = submitted.map((a) => {
      const q = questions.find((x) => x.id === a.questionId);
      if (!q) return null;
      const correctIds = q.choices.filter((c) => c.isCorrect).map((c) => c.id);
      const sel = [...a.selectedChoiceIds].sort();
      const cor = [...correctIds].sort();
      const isCorrect =
        sel.length === cor.length && sel.every((id, i) => id === cor[i]);
      return {
        questionId: q.id,
        questionText: q.text,
        explanation: q.explanation,
        choices: q.choices.map((c) => ({
          id: c.id,
          text: c.text,
          isCorrect: c.isCorrect,
          wasSelected: a.selectedChoiceIds.includes(c.id),
        })),
        isCorrect,
      };
    }).filter(Boolean);

    return NextResponse.json({
      id: attempt.id,
      score: attempt.score,
      scoreOn20: attempt.scoreOn20,
      correctCount: attempt.correctCount,
      incorrectCount: attempt.incorrectCount,
      totalQuestions: attempt.totalQuestions,
      startedAt: attempt.startedAt,
      finishedAt: attempt.finishedAt,
      filters: attempt.filters,
      correction,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
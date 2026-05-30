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
    const { qcmId, startedAt, answers } = parsed.data;

    // ⚠️ On RECHARGE depuis la DB — jamais confiance au client
    const qcm = await prisma.qcm.findUnique({
      where: { id: qcmId },
      include: { questions: { include: { choices: true } } },
    });
    if (!qcm) return NextResponse.json({ error: "QCM not found" }, { status: 404 });

    // Map des bonnes réponses : questionId -> choiceId correct
    const correctMap = new Map<string, string>();
    for (const q of qcm.questions) {
      const correct = q.choices.find((c) => c.isCorrect);
      if (correct) correctMap.set(q.id, correct.id);
    }

    let correctCount = 0;
    const correction: { questionId: string; correctChoiceId: string }[] = [];
    for (const q of qcm.questions) {
      const submitted = answers.find((a) => a.questionId === q.id);
      const correctId = correctMap.get(q.id);
      if (submitted && correctId && submitted.choiceId === correctId) {
        correctCount++;
      }
      if (correctId) correction.push({ questionId: q.id, correctChoiceId: correctId });
    }

    const totalQuestions = qcm.questions.length;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const attempt = await prisma.attempt.create({
      data: {
        userId: user.id,
        qcmId: qcm.id,
        score,
        correctCount,
        totalQuestions,
        answers: answers,
        startedAt: new Date(startedAt),
      },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      correctCount,
      totalQuestions,
      correction,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
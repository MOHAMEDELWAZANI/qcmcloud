import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";

export async function GET() {
  try {
    const user = await requireUser();
    const attempts = await prisma.attempt.findMany({
      where: { userId: user.id },
      orderBy: { finishedAt: "desc" },
      take: 50,
      select: {
        id: true,
        score: true,
        scoreOn20: true,
        correctCount: true,
        incorrectCount: true,
        totalQuestions: true,
        startedAt: true,
        finishedAt: true,
        filters: true,
      },
    });
    return NextResponse.json(attempts);
  } catch (e) {
    if (e instanceof Response) return e;
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
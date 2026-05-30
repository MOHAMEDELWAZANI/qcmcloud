import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const qcms = await prisma.qcm.findMany({
    where: { published: true },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      category: true,
      difficulty: true,
      durationSec: true,
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(qcms);
}
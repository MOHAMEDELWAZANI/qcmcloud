"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

type Correction = {
  questionId: string;
  questionText: string;
  explanation: string | null;
  isCorrect: boolean;
  choices: { id: string; text: string; isCorrect: boolean; wasSelected: boolean }[];
};

type AttemptResult = {
  id: string;
  score: number;
  scoreOn20: number;
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
  startedAt: string;
  finishedAt: string;
  correction: Correction[];
};

export default function ResultClient() {
  const router = useRouter();
  const params = useSearchParams();
  const attemptId = params.get("attemptId");
  const [data, setData] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    let cancelled = false;

    fetch(`/api/attempts/${attemptId}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/login");
          return null;
        }
        if (!r.ok) throw new Error("Résultat introuvable");
        return (await r.json()) as AttemptResult;
      })
      .then((d) => {
        if (cancelled || d === null) return;
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Impossible de charger ce résultat.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attemptId, router]);

  if (!attemptId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Link href="/" className="underline">
          Aucun résultat — retour à l&apos;accueil
        </Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-2xl border border-danger/30 bg-card p-8 text-center">
          <p>{error}</p>
          <Link href="/history" className="mt-4 inline-block underline">
            Retour à l&apos;historique
          </Link>
        </div>
      </main>
    );
  }

  if (loading || !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Chargement du résultat…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-2xl font-semibold">Résultat</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm"
            >
              <Home className="h-4 w-4" />
              Accueil
            </Link>
            <Link
              href="/history"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm"
            >
              Historique
              <ArrowRight className="h-4 w-4" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <section className="grid gap-6 py-8 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
            <p className="text-sm text-muted-foreground">Score</p>
            <p className="mt-2 text-6xl font-semibold text-foreground">
              {data.scoreOn20}<span className="text-2xl text-muted-foreground">/20</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{data.score}%</p>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Bonnes réponses</p>
              <p className="mt-1 text-2xl font-semibold">
                {data.correctCount} / {data.totalQuestions}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Erreurs</p>
              <p className="mt-1 text-2xl font-semibold">{data.incorrectCount}</p>
            </div>
          </div>
        </section>

        <section className="space-y-4 pb-8">
          <h2 className="text-xl font-semibold">Correction détaillée</h2>
          {data.correction.map((c, i) => (
            <div
              key={c.questionId}
              className={`rounded-2xl border bg-card p-6 ${
                c.isCorrect ? "border-success/30" : "border-danger/30"
              }`}
            >
              <p className="text-sm text-muted-foreground">Question {i + 1}</p>
              <h3 className="mt-2 font-semibold">{c.questionText}</h3>
              <ul className="mt-4 space-y-2">
                {c.choices.map((ch) => (
                  <li
                    key={ch.id}
                    className={`rounded-lg border px-4 py-2 text-sm ${
                      ch.isCorrect
                        ? "border-success/30 bg-success/5"
                        : ch.wasSelected
                          ? "border-danger/30 bg-danger/5"
                          : "border-border"
                    }`}
                  >
                    {ch.text}
                    {ch.isCorrect && <span className="ml-2 text-xs">✓ bonne réponse</span>}
                    {ch.wasSelected && !ch.isCorrect && (
                      <span className="ml-2 text-xs">✗ votre choix</span>
                    )}
                  </li>
                ))}
              </ul>
              {c.explanation && (
                <p className="mt-4 text-sm text-muted-foreground">{c.explanation}</p>
              )}
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
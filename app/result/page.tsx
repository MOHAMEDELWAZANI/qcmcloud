"use client";

import Link from "next/link";
import { CheckCircle2, History, Home, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { ResultCard } from "@/components/ResultCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { readCurrentResult } from "@/lib/storage";
import { cn, getDifficultyLabel } from "@/lib/utils";
import type { ExamResult } from "@/types/history";

export default function ResultPage() {
  const [result, setResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    setResult(readCurrentResult());
  }, []);

  if (!result) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-subtle">
            <p className="text-sm text-muted-foreground">Aucun résultat disponible</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-normal text-foreground">
              Terminez un examen pour afficher la correction.
            </h1>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background"
            >
              <Home className="h-4 w-4" />
              Retour à l’accueil
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Correction détaillée</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-foreground">
              Résultats de l’examen
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted"
            >
              <History className="h-4 w-4" />
              Historique
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <section className="space-y-6 py-8">
          <ResultCard result={result} />

          <div className="space-y-4">
            {result.corrections.map((item, index) => (
              <article
                key={item.questionId}
                className="rounded-2xl border border-border bg-card p-6 shadow-subtle"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                      <span className="rounded-full border border-border bg-background px-2.5 py-1">
                        Question {index + 1}
                      </span>
                      <span className="rounded-full border border-border bg-background px-2.5 py-1">
                        {item.category}
                      </span>
                      <span className="rounded-full border border-border bg-background px-2.5 py-1">
                        {getDifficultyLabel(item.difficulty)}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold leading-7 tracking-normal text-foreground">
                      {item.question}
                    </h2>
                  </div>

                  <div
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium",
                      item.isCorrect
                        ? "border-success/30 bg-success/10 text-foreground"
                        : "border-danger/30 bg-danger/10 text-foreground"
                    )}
                  >
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {item.isCorrect ? "Correct" : "Incorrect"}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-sm font-medium text-muted-foreground">Réponse sélectionnée</p>
                    {item.selectedOptions.length > 0 ? (
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
                        {item.selectedOptions.map((option) => (
                          <li key={option}>{option}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">Aucune réponse sélectionnée.</p>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-sm font-medium text-muted-foreground">Bonne réponse</p>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground">
                      {item.correctAnswers.map((option) => (
                        <li key={option}>{option}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {item.explanation.trim() && (
                  <div className="mt-4 rounded-xl border border-border bg-background p-4">
                    <p className="text-sm font-medium text-muted-foreground">Explication</p>
                    <p className="mt-2 text-sm leading-6 text-foreground">{item.explanation}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background"
          >
            <Home className="h-4 w-4" />
            Nouvel examen
          </Link>
          <Link
            href="/history"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted"
          >
            <History className="h-4 w-4" />
            Voir l’historique
          </Link>
        </footer>
      </div>
    </main>
  );
}

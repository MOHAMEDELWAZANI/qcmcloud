"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

type Attempt = {
  id: string;
  score: number;
  scoreOn20: number;
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
  finishedAt: string;
  filters: { category: string; difficulty: string };
};

export default function HistoryPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/me/attempts")
      .then((r) => r.json())
      .then((d) => {
        setAttempts(d);
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-border pb-5">
          <h1 className="text-2xl font-semibold">Historique</h1>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm"
            >
              <Home className="h-4 w-4" />
              Accueil
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <section className="py-8">
          {loading && <p className="text-muted-foreground">Chargement…</p>}
          {!loading && attempts.length === 0 && (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <p>Aucune tentative pour l'instant.</p>
              <Link href="/" className="mt-4 inline-block underline">
                Lancer un examen
              </Link>
            </div>
          )}
          {!loading && attempts.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-left">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Réponses</th>
                    <th className="px-4 py-3">Filtres</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        {new Date(a.finishedAt).toLocaleString("fr-FR")}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {a.scoreOn20}/20
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.correctCount}/{a.totalQuestions}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {a.filters.category} · {a.filters.difficulty}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/result?attemptId=${a.id}`}
                          className="text-sm underline"
                        >
                          Détail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Flag, Home } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProgressBar } from "@/components/ProgressBar";

type ApiChoice = { id: string; text: string; order: number };
type ApiQuestion = {
  id: string;
  legacyId: number;
  text: string;
  category: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation: string | null;
  choices: ApiChoice[];
};

const MAX = 40;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}

export default function ExamClient() {
  const router = useRouter();
  const params = useSearchParams();
  const category = params.get("category") ?? "all";
  const difficulty = params.get("difficulty") ?? "all";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<ApiQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startedAt] = useState(() => new Date().toISOString());

  useEffect(() => {
    const qs = new URLSearchParams();
    if (category !== "all") qs.set("category", category);
    if (difficulty !== "all") qs.set("difficulty", difficulty);

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/questions?${qs.toString()}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/login");
          return null;
        }
        if (!r.ok) throw new Error("Chargement impossible");
        return (await r.json()) as ApiQuestion[];
      })
      .then((all) => {
        if (cancelled || all === null) return;
        const picked = shuffle(all)
          .slice(0, MAX)
          .map((q) => ({ ...q, choices: shuffle(q.choices) }));
        setQuestions(picked);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Impossible de charger les questions. Réessayez.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, difficulty, router]);

  const total = questions.length;
  const current: ApiQuestion | undefined = questions[currentIndex];
  const selectedIds = current ? answers[current.id] ?? [] : [];

  const toggleChoice = (choiceId: string) => {
    if (!current) return;
    const currentId = current.id;
    setAnswers((prev) => {
      const cur = prev[currentId] ?? [];
      const next = cur.includes(choiceId)
        ? cur.filter((id) => id !== choiceId)
        : [...cur, choiceId];
      return { ...prev, [currentId]: next };
    });
  };

  const submit = async () => {
    if (!confirm("Voulez-vous vraiment terminer l'examen ?")) return;
    setSubmitting(true);

    const payload = {
      startedAt,
      filters: {
        category,
        difficulty: difficulty as "all" | "easy" | "medium" | "hard",
        categorySearch: "",
      },
      answers: questions.map((q) => ({
        questionId: q.id,
        selectedChoiceIds: answers[q.id] ?? [],
      })),
    };

    const res = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 401) {
      router.push("/login");
      return;
    }

    if (!res.ok) {
      setError("Erreur lors de l'envoi de vos réponses. Réessayez.");
      setSubmitting(false);
      return;
    }

    const data = await res.json();
    router.push(`/result?attemptId=${data.attemptId}`);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Chargement des questions…</p>
      </main>
    );
  }

  if (error && total === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-2xl border border-danger/30 bg-card p-8 text-center">
          <p>{error}</p>
          <Link href="/" className="mt-4 inline-block underline">
            Retour à l&apos;accueil
          </Link>
        </div>
      </main>
    );
  }

  // Guard unique : à partir d'ici, current est garanti défini
  if (total === 0 || !current) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p>Aucune question ne correspond aux filtres.</p>
          <Link href="/" className="mt-4 inline-block underline">
            Retour à l&apos;accueil
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-2xl font-semibold">Examen QCM</h1>
          </div>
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

        <section className="space-y-6 py-8">
          <div className="rounded-2xl border border-border bg-card p-6">
            <ProgressBar value={currentIndex + 1} total={total} />
            <p className="mt-4 text-sm text-muted-foreground">
              Question {currentIndex + 1} sur {total}
            </p>
          </div>

          <article className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-border bg-background px-2.5 py-1">
                {current.category}
              </span>
              <span className="rounded-full border border-border bg-background px-2.5 py-1">
                {current.difficulty}
              </span>
            </div>
            <h2 className="mt-6 text-xl font-semibold leading-8 text-foreground sm:text-2xl">
              {current.text}
            </h2>
            <div className="mt-8 space-y-3">
              {current.choices.map((c) => (
                <label
                  key={c.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 ${
                    selectedIds.includes(c.id)
                      ? "border-accent bg-accent/10"
                      : "border-border bg-background"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(c.id)}
                    onChange={() => toggleChoice(c.id)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm">{c.text}</span>
                </label>
              ))}
            </div>
          </article>
        </section>

        {error && (
          <p className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm">
            {error}
          </p>
        )}

        <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Précédent
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm disabled:opacity-50"
            >
              <Flag className="h-4 w-4" />
              {submitting ? "Envoi..." : "Terminer"}
            </button>
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
              disabled={currentIndex === total - 1}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm text-background disabled:opacity-50"
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
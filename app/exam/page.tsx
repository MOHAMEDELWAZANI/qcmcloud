"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Flag, Home } from "lucide-react";

import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useExamSession } from "@/hooks/useExamSession";

export default function ExamPage() {
  const router = useRouter();
  const {
    session,
    ready,
    currentQuestion,
    answeredCount,
    updateAnswer,
    goToNext,
    goToPrevious,
    completeExam
  } = useExamSession();

  const handleSubmit = () => {
    if (!session) {
      return;
    }

    const shouldSubmit = window.confirm("Voulez-vous vraiment terminer l'examen ?");

    if (!shouldSubmit) {
      return;
    }

    const result = completeExam();

    if (result) {
      router.push("/result");
    }
  };

  if (!ready) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">Chargement de la session…</p>
        </div>
      </main>
    );
  }

  if (!session || !currentQuestion) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-subtle">
            <p className="text-sm text-muted-foreground">Aucune session active</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-normal text-foreground">
              Lancez un nouvel examen pour commencer.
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

  const selectedOptions = session.answers[String(currentQuestion.id)]?.selectedOptions ?? [];
  const isLastQuestion = session.currentIndex === session.totalQuestions - 1;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Session en cours</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-foreground">
              Examen QCM
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted"
            >
              <Home className="h-4 w-4" />
              Accueil
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <section className="space-y-6 py-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
            <ProgressBar value={session.currentIndex + 1} total={session.totalQuestions} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
              <p>
                Question {session.currentIndex + 1} sur {session.totalQuestions}
              </p>
              <p>
                {answeredCount} réponse{answeredCount > 1 ? "s" : ""} enregistrée
                {answeredCount > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <QuestionCard
            question={currentQuestion}
            index={session.currentIndex}
            total={session.totalQuestions}
            selectedOptions={selectedOptions}
            onAnswerChange={(nextSelection) => updateAnswer(currentQuestion.id, nextSelection)}
          />
        </section>

        <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={goToPrevious}
            disabled={session.currentIndex === 0}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Précédent
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted"
            >
              <Flag className="h-4 w-4" />
              Terminer l’examen
            </button>

            {!isLastQuestion ? (
              <button
                type="button"
                onClick={goToNext}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-92"
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-92"
              >
                Soumettre
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
}

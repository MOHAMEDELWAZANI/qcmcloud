import { describeFilters, formatDateTime, formatPercentage, formatScore } from "@/lib/utils";
import type { ExamResult } from "@/types/history";

interface ResultCardProps {
  result: ExamResult;
}

export function ResultCard({ result }: ResultCardProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Résultat final</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal text-foreground sm:text-4xl">
            {formatScore(result.scoreOn20)} / 20
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {result.mention} · {formatPercentage(result.percentage)}%
          </p>
        </div>
        <div className="rounded-xl border border-border bg-background px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-normal text-muted-foreground">Terminé le</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {formatDateTime(result.completedAt)}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Bonnes réponses</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{result.correctAnswersCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Mauvaises réponses</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{result.incorrectAnswersCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Total de questions</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{result.totalQuestions}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-muted-foreground">Configuration</p>
          <p className="mt-2 text-sm font-medium leading-6 text-foreground">
            {describeFilters(result.filters)}
          </p>
        </div>
      </div>
    </section>
  );
}

import { describeFilters, formatDateTime, formatPercentage, formatScore } from "@/lib/utils";
import type { HistoryEntry } from "@/types/history";

interface HistoryTableProps {
  entries: HistoryEntry[];
}

export function HistoryTable({ entries }: HistoryTableProps) {
  if (entries.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-subtle">
        Aucun examen enregistré pour le moment.
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card shadow-subtle">
      <div className="overflow-x-auto">
        <table className="hidden min-w-full divide-y divide-border md:table">
          <thead className="bg-muted/60">
            <tr className="text-left text-xs uppercase tracking-normal text-muted-foreground">
              <th className="px-5 py-4 font-medium">Date</th>
              <th className="px-5 py-4 font-medium">Score</th>
              <th className="px-5 py-4 font-medium">Pourcentage</th>
              <th className="px-5 py-4 font-medium">Bonnes</th>
              <th className="px-5 py-4 font-medium">Mauvaises</th>
              <th className="px-5 py-4 font-medium">Mention</th>
              <th className="px-5 py-4 font-medium">Filtres</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map((entry) => (
              <tr key={entry.id} className="text-sm text-foreground">
                <td className="px-5 py-4">{formatDateTime(entry.date)}</td>
                <td className="px-5 py-4 font-medium">{formatScore(entry.scoreOn20)} / 20</td>
                <td className="px-5 py-4">{formatPercentage(entry.percentage)}%</td>
                <td className="px-5 py-4">{entry.correctAnswers}</td>
                <td className="px-5 py-4">{entry.incorrectAnswers}</td>
                <td className="px-5 py-4">{entry.mention}</td>
                <td className="px-5 py-4 text-muted-foreground">
                  {describeFilters(entry.filters)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="divide-y divide-border md:hidden">
          {entries.map((entry) => (
            <article key={entry.id} className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {formatScore(entry.scoreOn20)} / 20
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{entry.mention}</p>
                </div>
                <p className="text-sm text-muted-foreground">{formatPercentage(entry.percentage)}%</p>
              </div>
              <div className="grid gap-2 text-sm text-muted-foreground">
                <p>{formatDateTime(entry.date)}</p>
                <p>
                  {entry.correctAnswers} bonnes · {entry.incorrectAnswers} mauvaises
                </p>
                <p>{describeFilters(entry.filters)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

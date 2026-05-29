"use client";

import Link from "next/link";
import { Download, History, Home, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { HistoryTable } from "@/components/HistoryTable";
import { ThemeToggle } from "@/components/ThemeToggle";
import { clearHistory, readHistory } from "@/lib/storage";
import { formatScore } from "@/lib/utils";
import type { HistoryEntry } from "@/types/history";

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setEntries(readHistory());
  }, []);

  const stats = useMemo(() => {
    if (entries.length === 0) {
      return {
        averageScore: 0,
        bestScore: 0,
        totalExams: 0
      };
    }

    const totalScore = entries.reduce((sum, entry) => sum + entry.scoreOn20, 0);
    const bestScore = entries.reduce(
      (maxScore, entry) => Math.max(maxScore, entry.scoreOn20),
      0
    );

    return {
      averageScore: Number((totalScore / entries.length).toFixed(2)),
      bestScore,
      totalExams: entries.length
    };
  }, [entries]);

  const handleReset = () => {
    const shouldReset = window.confirm("Voulez-vous vraiment réinitialiser l'historique ?");

    if (!shouldReset) {
      return;
    }

    clearHistory();
    setEntries([]);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: "application/json"
    });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `qcm-history-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.URL.revokeObjectURL(downloadUrl);
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Suivi des performances</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-foreground">
              Historique des examens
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
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
              <p className="text-sm text-muted-foreground">Total d’examens</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">{stats.totalExams}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
              <p className="text-sm text-muted-foreground">Moyenne générale</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {formatScore(stats.averageScore)} / 20
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
              <p className="text-sm text-muted-foreground">Meilleur score</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {formatScore(stats.bestScore)} / 20
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
              <p className="text-sm text-muted-foreground">Conservation locale</p>
              <p className="mt-2 text-sm leading-6 text-foreground">
                Les 20 dernières tentatives sont gardées dans le navigateur.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Dernières tentatives</p>
              <h2 className="mt-1 text-xl font-semibold tracking-normal text-foreground">
                Historique détaillé
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleExport}
                disabled={entries.length === 0}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={entries.length === 0}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" />
                Réinitialiser
              </button>
            </div>
          </div>

          <HistoryTable entries={entries} />
        </section>

        <footer className="mt-auto border-t border-border pt-6">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background"
          >
            <History className="h-4 w-4" />
            Revenir à l’accueil
          </Link>
        </footer>
      </div>
    </main>
  );
}

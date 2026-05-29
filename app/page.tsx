"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, History, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { DEFAULT_FILTERS, MAX_EXAM_QUESTIONS, buildExamSession, filterQuestions, getAvailableCategories } from "@/lib/exam";
import { questionBank } from "@/lib/question-bank";
import { clearCurrentResult, readExamFilters, writeExamFilters, writeExamSession } from "@/lib/storage";
import { cn, getDifficultyLabel } from "@/lib/utils";
import type { DifficultyFilter, ExamFilters } from "@/types/question";

const difficultyOptions: DifficultyFilter[] = ["all", "easy", "medium", "hard"];

export default function HomePage() {
  const router = useRouter();
  const [filters, setFilters] = useState<ExamFilters>(DEFAULT_FILTERS);
  const categories = useMemo(() => getAvailableCategories(questionBank), []);

  useEffect(() => {
    setFilters(readExamFilters());
  }, []);

  useEffect(() => {
    writeExamFilters(filters);
  }, [filters]);

  const filteredQuestions = useMemo(
    () => filterQuestions(questionBank, filters),
    [filters]
  );

  const visibleCategories = useMemo(() => {
    const search = filters.categorySearch.trim().toLocaleLowerCase("fr");

    return categories.filter((category) =>
      search.length === 0 ? true : category.toLocaleLowerCase("fr").includes(search)
    );
  }, [categories, filters.categorySearch]);

  const readyCount = Math.min(filteredQuestions.length, MAX_EXAM_QUESTIONS);

  const handleStartExam = () => {
    if (filteredQuestions.length === 0) {
      return;
    }

    const session = buildExamSession(questionBank, filters);
    clearCurrentResult();
    writeExamSession(session);
    router.push("/exam");
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Préparation aux examens</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-foreground">
              QCM Studio
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <History className="h-4 w-4" />
              Historique
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <section className="grid flex-1 gap-6 py-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
              <p className="text-sm font-medium text-muted-foreground">Plateforme personnelle</p>
              <h2 className="mt-3 text-4xl font-semibold tracking-normal text-foreground sm:text-5xl">
                Sessions d’examen aléatoires, score automatique, correction détaillée.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                Chaque session mélange l’ordre des questions et des réponses, conserve votre progression localement et produit un résultat complet immédiatement exploitable.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm text-muted-foreground">Questions disponibles</p>
                  <p className="mt-2 text-3xl font-semibold text-foreground">{questionBank.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm text-muted-foreground">Catégories</p>
                  <p className="mt-2 text-3xl font-semibold text-foreground">{categories.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm text-muted-foreground">Questions pour la session</p>
                  <p className="mt-2 text-3xl font-semibold text-foreground">{readyCount}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleStartExam}
                  disabled={filteredQuestions.length === 0}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Commencer un examen
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href="/history"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground shadow-subtle transition-colors hover:bg-muted"
                >
                  <History className="h-4 w-4" />
                  Historique
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Configuration</p>
                  <h3 className="mt-2 text-xl font-semibold tracking-normal text-foreground">
                    Ciblez la session avant de lancer l’examen.
                  </h3>
                </div>
                <div className="rounded-lg border border-border bg-background px-3 py-2 text-right">
                  <p className="text-xs uppercase tracking-normal text-muted-foreground">Correspondance</p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {filteredQuestions.length} question{filteredQuestions.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-6">
                <div className="space-y-3">
                  <label
                    htmlFor="category-search"
                    className="text-sm font-medium text-foreground"
                  >
                    Recherche par catégorie
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="category-search"
                      type="text"
                      value={filters.categorySearch}
                      onChange={(event) =>
                        setFilters((current) => ({
                          ...current,
                          categorySearch: event.target.value
                        }))
                      }
                      placeholder="Exemple : Cloud, PaaS, Conteneurs"
                      className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-accent"
                    />
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <label htmlFor="category" className="text-sm font-medium text-foreground">
                      Catégorie
                    </label>
                    <select
                      id="category"
                      value={filters.category}
                      onChange={(event) =>
                        setFilters((current) => ({
                          ...current,
                          category: event.target.value
                        }))
                      }
                      className="h-11 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition-colors focus:border-accent"
                    >
                      <option value="all">Toutes les catégories</option>
                      {visibleCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <span className="text-sm font-medium text-foreground">Difficulté</span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {difficultyOptions.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setFilters((current) => ({
                              ...current,
                              difficulty: option
                            }))
                          }
                          className={cn(
                            "rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
                            filters.difficulty === option
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          {getDifficultyLabel(option)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
            <p className="text-sm font-medium text-muted-foreground">Synthèse</p>
            <h3 className="mt-2 text-xl font-semibold tracking-normal text-foreground">
              Session prête pour une utilisation immédiate.
            </h3>

            <div className="mt-6 grid gap-4">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-muted-foreground">Questions retenues</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{readyCount}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Limite maximale par examen : {MAX_EXAM_QUESTIONS}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-muted-foreground">Catégories visibles</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">
                  {visibleCategories.length}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Filtrées selon votre recherche actuelle.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-muted-foreground">Moteur de session</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
                  <li>Ordre des questions aléatoire</li>
                  <li>Ordre des réponses mélangé</li>
                  <li>Sauvegarde locale automatique</li>
                  <li>Correction détaillée après soumission</li>
                </ul>
              </div>

              {filteredQuestions.length === 0 && (
                <div className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-foreground">
                  Aucun résultat ne correspond au filtre actuel. Ajustez la catégorie ou la difficulté avant de lancer l’examen.
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

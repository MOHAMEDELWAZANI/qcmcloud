import type { Difficulty, DifficultyFilter, ExamFilters } from "@/types/question";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatScore(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercentage(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 1
  }).format(value);
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

export function getDifficultyLabel(difficulty: DifficultyFilter): string {
  if (difficulty === "all") {
    return "Tous niveaux";
  }

  const labels: Record<Difficulty, string> = {
    easy: "Facile",
    medium: "Intermédiaire",
    hard: "Difficile"
  };

  return labels[difficulty];
}

export function describeFilters(filters: ExamFilters): string {
  const parts: string[] = [];

  if (filters.category !== "all") {
    parts.push(filters.category);
  }

  if (filters.categorySearch.trim()) {
    parts.push(`Recherche : ${filters.categorySearch.trim()}`);
  }

  if (filters.difficulty !== "all") {
    parts.push(getDifficultyLabel(filters.difficulty));
  }

  return parts.length > 0 ? parts.join(" · ") : "Toutes les questions";
}

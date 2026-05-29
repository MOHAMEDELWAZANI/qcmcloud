import { DEFAULT_FILTERS } from "@/lib/exam";
import type { ExamResult, HistoryEntry } from "@/types/history";
import type { ExamFilters, ExamSession } from "@/types/question";

export const STORAGE_KEYS = {
  examSession: "qcm-platform.exam-session",
  currentResult: "qcm-platform.current-result",
  history: "qcm-platform.history",
  theme: "qcm-platform.theme",
  filters: "qcm-platform.filters"
} as const;

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function readStorage<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? (JSON.parse(rawValue) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeStorage(key: string): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(key);
}

export function readExamFilters(): ExamFilters {
  return readStorage<ExamFilters>(STORAGE_KEYS.filters, DEFAULT_FILTERS);
}

export function writeExamFilters(filters: ExamFilters): void {
  writeStorage(STORAGE_KEYS.filters, filters);
}

export function readExamSession(): ExamSession | null {
  return readStorage<ExamSession | null>(STORAGE_KEYS.examSession, null);
}

export function writeExamSession(session: ExamSession): void {
  writeStorage(STORAGE_KEYS.examSession, session);
}

export function clearExamSession(): void {
  removeStorage(STORAGE_KEYS.examSession);
}

export function readCurrentResult(): ExamResult | null {
  return readStorage<ExamResult | null>(STORAGE_KEYS.currentResult, null);
}

export function clearCurrentResult(): void {
  removeStorage(STORAGE_KEYS.currentResult);
}

export function readHistory(): HistoryEntry[] {
  return readStorage<HistoryEntry[]>(STORAGE_KEYS.history, []);
}

export function clearHistory(): void {
  removeStorage(STORAGE_KEYS.history);
}

function toHistoryEntry(result: ExamResult): HistoryEntry {
  return {
    id: result.sessionId,
    date: result.completedAt,
    scoreOn20: result.scoreOn20,
    percentage: result.percentage,
    correctAnswers: result.correctAnswersCount,
    incorrectAnswers: result.incorrectAnswersCount,
    totalQuestions: result.totalQuestions,
    mention: result.mention,
    filters: result.filters
  };
}

export function persistExamResult(result: ExamResult): void {
  writeStorage(STORAGE_KEYS.currentResult, result);
  const updatedHistory = [toHistoryEntry(result), ...readHistory()].slice(0, 20);
  writeStorage(STORAGE_KEYS.history, updatedHistory);
}

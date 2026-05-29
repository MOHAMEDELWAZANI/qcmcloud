import type { Difficulty, ExamFilters, UserAnswer } from "@/types/question";

export type Mention =
  | "Excellent"
  | "Très Bien"
  | "Bien"
  | "Passable"
  | "Insuffisant";

export interface ExamCorrectionItem {
  questionId: number;
  question: string;
  options: string[];
  selectedOptions: string[];
  correctAnswers: string[];
  isCorrect: boolean;
  explanation: string;
  category: string;
  difficulty: Difficulty;
}

export interface ExamResult {
  sessionId: string;
  startedAt: string;
  completedAt: string;
  totalQuestions: number;
  scoreOn20: number;
  percentage: number;
  correctAnswersCount: number;
  incorrectAnswersCount: number;
  mention: Mention;
  filters: ExamFilters;
  answers: Record<string, UserAnswer>;
  corrections: ExamCorrectionItem[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  scoreOn20: number;
  percentage: number;
  correctAnswers: number;
  incorrectAnswers: number;
  totalQuestions: number;
  mention: Mention;
  filters: ExamFilters;
}

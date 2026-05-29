export type Difficulty = "easy" | "medium" | "hard";
export type DifficultyFilter = Difficulty | "all";

export interface Question {
  id: number;
  question: string;
  options: string[];
  answer: string;
  category: string;
  difficulty: Difficulty;
  explanation: string;
}

export interface UserAnswer {
  questionId: number;
  selectedOptions: string[];
}

export interface ExamFilters {
  category: string;
  difficulty: DifficultyFilter;
  categorySearch: string;
}

export interface ExamQuestion extends Question {
  correctAnswers: string[];
  allowsMultipleAnswers: boolean;
}

export interface ExamSession {
  id: string;
  startedAt: string;
  filters: ExamFilters;
  questions: ExamQuestion[];
  answers: Record<string, UserAnswer>;
  currentIndex: number;
  totalQuestions: number;
}

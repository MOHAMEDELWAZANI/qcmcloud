import { shuffleArray } from "@/lib/shuffle";
import type { ExamFilters, ExamQuestion, ExamSession, Question } from "@/types/question";

export const MAX_EXAM_QUESTIONS = 40;

export const DEFAULT_FILTERS: ExamFilters = {
  category: "all",
  difficulty: "all",
  categorySearch: ""
};

export function parseCorrectAnswers(answer: string): string[] {
  return answer
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getAvailableCategories(questions: Question[]): string[] {
  return [...new Set(questions.map((question) => question.category))]
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right, "fr"));
}

export function filterQuestions(questions: Question[], filters: ExamFilters): Question[] {
  const search = filters.categorySearch.trim().toLocaleLowerCase("fr");

  return questions.filter((question) => {
    const categoryMatches =
      filters.category === "all" || question.category === filters.category;
    const difficultyMatches =
      filters.difficulty === "all" || question.difficulty === filters.difficulty;
    const searchMatches =
      search.length === 0 ||
      question.category.toLocaleLowerCase("fr").includes(search);

    return categoryMatches && difficultyMatches && searchMatches;
  });
}

function toExamQuestion(question: Question): ExamQuestion {
  const correctAnswers = parseCorrectAnswers(question.answer);

  return {
    ...question,
    options: shuffleArray(question.options),
    correctAnswers,
    allowsMultipleAnswers: correctAnswers.length > 1
  };
}

export function buildExamSession(
  questions: Question[],
  filters: ExamFilters
): ExamSession {
  const filteredQuestions = filterQuestions(questions, filters);
  const selectedQuestions = shuffleArray(filteredQuestions)
    .slice(0, Math.min(MAX_EXAM_QUESTIONS, filteredQuestions.length))
    .map(toExamQuestion);

  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}`,
    startedAt: new Date().toISOString(),
    filters,
    questions: selectedQuestions,
    answers: {},
    currentIndex: 0,
    totalQuestions: selectedQuestions.length
  };
}

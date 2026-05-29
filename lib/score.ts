import type { ExamResult, Mention } from "@/types/history";
import type { ExamQuestion, ExamSession } from "@/types/question";

function normalizeAnswers(values: string[]): string[] {
  return [...new Set(values.map((item) => item.trim()).filter(Boolean))].sort((left, right) =>
    left.localeCompare(right, "fr")
  );
}

export function isAnswerCorrect(selectedOptions: string[], correctAnswers: string[]): boolean {
  const normalizedSelected = normalizeAnswers(selectedOptions);
  const normalizedCorrect = normalizeAnswers(correctAnswers);

  if (normalizedSelected.length !== normalizedCorrect.length) {
    return false;
  }

  return normalizedSelected.every((answer, index) => answer === normalizedCorrect[index]);
}

export function getMention(scoreOn20: number): Mention {
  if (scoreOn20 >= 16) {
    return "Excellent";
  }

  if (scoreOn20 >= 14) {
    return "Très Bien";
  }

  if (scoreOn20 >= 12) {
    return "Bien";
  }

  if (scoreOn20 >= 10) {
    return "Passable";
  }

  return "Insuffisant";
}

function buildCorrectionItem(question: ExamQuestion, selectedOptions: string[]) {
  const isCorrect = isAnswerCorrect(selectedOptions, question.correctAnswers);

  return {
    questionId: question.id,
    question: question.question,
    options: question.options,
    selectedOptions,
    correctAnswers: question.correctAnswers,
    isCorrect,
    explanation: question.explanation,
    category: question.category,
    difficulty: question.difficulty
  };
}

export function calculateScoreOn20(correctAnswers: number, totalQuestions: number): number {
  if (totalQuestions === 0) {
    return 0;
  }

  return Number(((correctAnswers / totalQuestions) * 20).toFixed(2));
}

export function calculatePercentage(correctAnswers: number, totalQuestions: number): number {
  if (totalQuestions === 0) {
    return 0;
  }

  return Number(((correctAnswers / totalQuestions) * 100).toFixed(1));
}

export function computeExamResult(session: ExamSession): ExamResult {
  const corrections = session.questions.map((question) => {
    const selectedOptions = session.answers[String(question.id)]?.selectedOptions ?? [];
    return buildCorrectionItem(question, selectedOptions);
  });

  const correctAnswersCount = corrections.filter((item) => item.isCorrect).length;
  const incorrectAnswersCount = session.totalQuestions - correctAnswersCount;
  const scoreOn20 = calculateScoreOn20(correctAnswersCount, session.totalQuestions);
  const percentage = calculatePercentage(correctAnswersCount, session.totalQuestions);

  return {
    sessionId: session.id,
    startedAt: session.startedAt,
    completedAt: new Date().toISOString(),
    totalQuestions: session.totalQuestions,
    scoreOn20,
    percentage,
    correctAnswersCount,
    incorrectAnswersCount,
    mention: getMention(scoreOn20),
    filters: session.filters,
    answers: session.answers,
    corrections
  };
}

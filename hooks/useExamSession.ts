"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { computeExamResult } from "@/lib/score";
import {
  clearExamSession,
  persistExamResult,
  readExamSession,
  writeExamSession
} from "@/lib/storage";
import type { ExamResult } from "@/types/history";
import type { ExamSession } from "@/types/question";

export function useExamSession() {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(readExamSession());
    setReady(true);
  }, []);

  const commitSession = useCallback((nextSession: ExamSession) => {
    setSession(nextSession);
    writeExamSession(nextSession);
  }, []);

  const currentQuestion = useMemo(() => {
    if (!session) {
      return null;
    }

    return session.questions[session.currentIndex] ?? null;
  }, [session]);

  const answeredCount = useMemo(() => {
    if (!session) {
      return 0;
    }

    return Object.values(session.answers).filter((answer) => answer.selectedOptions.length > 0).length;
  }, [session]);

  const updateAnswer = useCallback(
    (questionId: number, selectedOptions: string[]) => {
      if (!session) {
        return;
      }

      commitSession({
        ...session,
        answers: {
          ...session.answers,
          [String(questionId)]: {
            questionId,
            selectedOptions
          }
        }
      });
    },
    [commitSession, session]
  );

  const goToQuestion = useCallback(
    (nextIndex: number) => {
      if (!session) {
        return;
      }

      const boundedIndex = Math.min(Math.max(nextIndex, 0), session.totalQuestions - 1);
      commitSession({
        ...session,
        currentIndex: boundedIndex
      });
    },
    [commitSession, session]
  );

  const goToNext = useCallback(() => {
    if (!session) {
      return;
    }

    goToQuestion(session.currentIndex + 1);
  }, [goToQuestion, session]);

  const goToPrevious = useCallback(() => {
    if (!session) {
      return;
    }

    goToQuestion(session.currentIndex - 1);
  }, [goToQuestion, session]);

  const completeExam = useCallback((): ExamResult | null => {
    if (!session) {
      return null;
    }

    const result = computeExamResult(session);
    persistExamResult(result);
    clearExamSession();
    setSession(null);
    return result;
  }, [session]);

  return {
    session,
    ready,
    currentQuestion,
    answeredCount,
    updateAnswer,
    goToQuestion,
    goToNext,
    goToPrevious,
    completeExam
  };
}

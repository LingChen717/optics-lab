import { create } from "zustand";
import { quizQuestions } from "../data/quiz";

type QuizState = {
  answers: Record<string, number>;
  setAnswer: (questionId: string, optionIndex: number) => void;
  reset: () => void;
};

export const useQuizStore = create<QuizState>((set) => ({
  answers: {},
  setAnswer: (questionId, optionIndex) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: optionIndex },
    })),
  reset: () =>
    set({
      answers: {},
    }),
}));

export function calculateQuizScore(answers: Record<string, number>): number {
  const correct = quizQuestions.reduce((count, question) => {
    return count + (answers[question.id] === question.answer ? 1 : 0);
  }, 0);
  return Math.round((correct / quizQuestions.length) * 100);
}

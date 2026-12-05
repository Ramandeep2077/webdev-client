"use client";
import { create } from "zustand";
import { axiosWithCredentials } from "./api";

export type QuizChoice = {
  _id: string;
  text: string;
  isCorrect: boolean;
};

export type QuizQuestion = {
  _id: string;
  type: "Multiple Choice" | "True/False" | "Fill in the Blank";
  title: string;
  points: number;
  question: string;
  choices: QuizChoice[];
  correctAnswer: boolean;
  possibleAnswers: string[];
};

export type Quiz = {
  _id: string;
  title: string;
  description: string;
  course: string;
  quizType: "Graded Quiz" | "Practice Quiz" | "Graded Survey" | "Ungraded Survey";
  assignmentGroup: "Quizzes" | "Exams" | "Assignments" | "Project";
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  published: boolean;
  questions: QuizQuestion[];
};

export type QuizAttemptAnswer = {
  questionId: string;
  answer: string | boolean;
  isCorrect: boolean;
};

export type QuizAttempt = {
  _id: string;
  quiz: string;
  user: string;
  score: number;
  totalPoints: number;
  dateTaken: string;
  attemptNumber: number;
  answers: QuizAttemptAnswer[];
};

type QuizState = {
  quizzes: Quiz[];
  fetchQuizzes: (courseId: string) => Promise<void>;
  createQuiz: (courseId: string) => Promise<Quiz>;
  updateQuiz: (quizId: string, quiz: Partial<Quiz>) => Promise<void>;
  deleteQuiz: (quizId: string) => Promise<void>;
  publishQuiz: (quizId: string, published: boolean) => Promise<void>;
  submitAttempt: (quizId: string, answers: { questionId: string; answer: unknown }[]) => Promise<QuizAttempt>;
  getLastAttempt: (quizId: string) => Promise<QuizAttempt | null>;
  getAttemptCount: (quizId: string) => Promise<number>;
};

const DEFAULT_QUIZ: Omit<Quiz, "_id" | "course"> = {
  title: "New Quiz",
  description: "",
  quizType: "Graded Quiz",
  assignmentGroup: "Quizzes",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: "",
  availableDate: "",
  untilDate: "",
  published: false,
  questions: [],
};

export const useQuizStore = create<QuizState>((set, get) => ({
  quizzes: [],

  fetchQuizzes: async (courseId) => {
    const r = await axiosWithCredentials.get<Quiz[]>(`/api/courses/${courseId}/quizzes`);
    set({ quizzes: r.data });
  },

  createQuiz: async (courseId) => {
    const r = await axiosWithCredentials.post<Quiz>(`/api/courses/${courseId}/quizzes`, DEFAULT_QUIZ);
    set((s) => ({ quizzes: [...s.quizzes, r.data] }));
    return r.data;
  },

  updateQuiz: async (quizId, quiz) => {
    const r = await axiosWithCredentials.put<Quiz>(`/api/quizzes/${quizId}`, quiz);
    set((s) => ({ quizzes: s.quizzes.map((q) => (q._id === quizId ? r.data : q)) }));
  },

  deleteQuiz: async (quizId) => {
    await axiosWithCredentials.delete(`/api/quizzes/${quizId}`);
    set((s) => ({ quizzes: s.quizzes.filter((q) => q._id !== quizId) }));
  },

  publishQuiz: async (quizId, published) => {
    const r = await axiosWithCredentials.put<Quiz>(`/api/quizzes/${quizId}/publish`, { published });
    set((s) => ({ quizzes: s.quizzes.map((q) => (q._id === quizId ? r.data : q)) }));
  },

  submitAttempt: async (quizId, answers) => {
    const r = await axiosWithCredentials.post<QuizAttempt>(`/api/quizzes/${quizId}/attempts`, { answers });
    return r.data;
  },

  getLastAttempt: async (quizId) => {
    const r = await axiosWithCredentials.get<QuizAttempt | null>(`/api/quizzes/${quizId}/attempts/last`);
    return r.data;
  },

  getAttemptCount: async (quizId) => {
    const r = await axiosWithCredentials.get<{ count: number }>(`/api/quizzes/${quizId}/attempts/count`);
    return r.data.count;
  },
}));

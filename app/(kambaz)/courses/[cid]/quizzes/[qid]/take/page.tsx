"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { axiosWithCredentials } from "../../../../../store/api";
import { type Quiz, type QuizQuestion, type QuizAttempt, useQuizStore } from "../../../../../store/useQuizStore";

type Answers = Record<string, string | boolean>;

function QuestionView({
  q,
  index,
  answer,
  submitted,
  attempt,
  showCorrectAnswers,
  onChange,
}: {
  q: QuizQuestion;
  index: number;
  answer: string | boolean | undefined;
  submitted: boolean;
  attempt: QuizAttempt | null;
  showCorrectAnswers: string;
  onChange: (val: string | boolean) => void;
}) {
  const gradedAnswer = attempt?.answers.find((a) => String(a.questionId) === String(q._id));
  const isCorrect = gradedAnswer?.isCorrect ?? null;
  const revealAnswers = submitted && showCorrectAnswers !== "Never" && showCorrectAnswers !== "" && showCorrectAnswers !== "never";

  return (
    <div className={`mb-4 rounded border p-4 text-sm ${submitted && isCorrect !== null ? (isCorrect ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50") : "border-neutral-200 bg-white"}`}>
      <p className="mb-2 font-semibold">
        Question {index + 1}: {q.title} <span className="font-normal text-neutral-400">({q.points} pts)</span>
        {submitted && isCorrect !== null && (
          <span className={`ms-2 font-bold ${isCorrect ? "text-green-700" : "text-red-700"}`}>
            {isCorrect ? "✓ Correct" : "✗ Incorrect"}
          </span>
        )}
      </p>
      {q.question && <p className="mb-3 text-neutral-700">{q.question}</p>}

      {q.type === "Multiple Choice" && (
        <div className="space-y-1">
          {q.choices.map((c) => (
            <label key={c._id} className={`flex items-center gap-2 rounded px-2 py-1 hover:bg-neutral-50 ${revealAnswers && c.isCorrect ? "bg-green-100 font-semibold" : ""}`}>
              <input
                type="radio"
                name={q._id}
                checked={String(answer) === String(c._id)}
                onChange={() => onChange(c._id)}
                disabled={submitted}
              />
              {c.text}
              {revealAnswers && c.isCorrect && <span className="ms-1 text-xs text-green-700">(correct answer)</span>}
            </label>
          ))}
        </div>
      )}

      {q.type === "True/False" && (
        <div className="flex gap-4">
          {[true, false].map((val) => (
            <label key={String(val)} className="flex items-center gap-2">
              <input
                type="radio"
                name={q._id}
                checked={String(answer) === String(val)}
                onChange={() => onChange(val)}
                disabled={submitted}
              />
              {val ? "True" : "False"}
              {revealAnswers && String(val) === String(q.correctAnswer) && (
                <span className="ms-1 text-xs text-green-700">(correct answer)</span>
              )}
            </label>
          ))}
        </div>
      )}

      {q.type === "Fill in the Blank" && (
        <input
          value={typeof answer === "string" ? answer : ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={submitted}
          placeholder="Your answer"
          className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
      )}

      {revealAnswers && !isCorrect && q.type === "Fill in the Blank" && q.possibleAnswers?.length > 0 && (
        <p className="mt-2 text-xs text-green-700">Accepted answers: {q.possibleAnswers.join(", ")}</p>
      )}
    </div>
  );
}

export default function TakeQuizPage({
  params,
}: {
  params: Promise<{ cid: string; qid: string }>;
}) {
  const { cid, qid } = use(params);
  const router = useRouter();
  const { submitAttempt } = useQuizStore();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [accessCode, setAccessCode] = useState("");
  const [accessGranted, setAccessGranted] = useState(false);
  const [accessError, setAccessError] = useState("");

  useEffect(() => {
    axiosWithCredentials.get<Quiz>(`/api/quizzes/${qid}`).then((r) => setQuiz(r.data));
    axiosWithCredentials
      .get<QuizAttempt | null>(`/api/quizzes/${qid}/attempts/last`)
      .then((r) => {
        if (r.data) {
          setAttempt(r.data);
          const prev: Answers = {};
          for (const a of r.data.answers) {
            prev[a.questionId] = a.answer as string | boolean;
          }
          setAnswers(prev);
          setSubmitted(true);
          // Student already completed the quiz — bypass access code gate
          setAccessGranted(true);
        }
      })
      .catch(() => {});
  }, [qid]);

  if (!quiz) return <p className="p-4 text-sm text-neutral-500">Loading…</p>;

  const totalPoints = quiz.questions.reduce((s, q) => s + (q.points || 0), 0);
  const requiresCode = quiz.accessCode && quiz.accessCode.trim() !== "";

  if (requiresCode && !accessGranted) {
    return (
      <div id="wd-take-quiz" className="max-w-md">
        <h2 className="mb-4 text-xl font-bold">{quiz.title}</h2>
        <div className="rounded border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-sm text-neutral-700">This quiz requires an access code to begin.</p>
          <label className="mb-1 block text-sm font-medium">Access Code</label>
          <input
            type="text"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            className="mb-3 w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Enter access code"
          />
          {accessError && <p className="mb-3 text-sm text-red-600">{accessError}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (accessCode.trim() === quiz.accessCode?.trim()) {
                  setAccessGranted(true);
                  setAccessError("");
                } else {
                  setAccessError("Incorrect access code. Please try again.");
                }
              }}
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
            >
              Submit
            </button>
            <button
              onClick={() => router.push(`/courses/${cid}/quizzes/${qid}`)}
              className="rounded border border-neutral-300 px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const answerPayload = quiz.questions.map((q) => ({
        questionId: q._id,
        answer: answers[q._id] ?? "",
      }));
      const result = await submitAttempt(qid, answerPayload);
      setAttempt(result);
      setSubmitted(true);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Submission failed.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="wd-take-quiz" className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">{quiz.title}</h2>
        <button onClick={() => router.push(`/courses/${cid}/quizzes/${qid}`)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm">
          ← Back
        </button>
      </div>

      {submitted && attempt && (
        <div className="mb-4 rounded bg-blue-50 border border-blue-300 p-4 text-sm font-semibold text-blue-800">
          Score: {attempt.score} / {totalPoints} — Attempt #{attempt.attemptNumber} on {new Date(attempt.dateTaken).toLocaleString()}
        </div>
      )}

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {quiz.questions.map((q, i) => (
        <QuestionView
          key={q._id}
          q={q}
          index={i}
          answer={answers[q._id]}
          submitted={submitted}
          attempt={attempt}
          showCorrectAnswers={quiz.showCorrectAnswers || "Never"}
          onChange={(val) => setAnswers((prev) => ({ ...prev, [q._id]: val }))}
        />
      ))}

      {quiz.questions.length === 0 && (
        <p className="text-sm text-neutral-500">This quiz has no questions yet.</p>
      )}

      {!submitted && quiz.questions.length > 0 && (
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="rounded bg-red-600 px-6 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit Quiz"}
        </button>
      )}

      {submitted && quiz.multipleAttempts && attempt && attempt.attemptNumber < quiz.howManyAttempts && (
        <button
          onClick={() => { setSubmitted(false); setAttempt(null); setAnswers({}); }}
          className="mt-3 rounded border border-neutral-300 px-4 py-2 text-sm"
        >
          Retake Quiz
        </button>
      )}
    </div>
  );
}

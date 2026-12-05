"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { axiosWithCredentials } from "../../../../../store/api";
import { type Quiz, type QuizQuestion } from "../../../../../store/useQuizStore";

type Answers = Record<string, string | boolean>;

function QuestionView({
  q,
  answer,
  submitted,
  onChange,
}: {
  q: QuizQuestion;
  answer: string | boolean | undefined;
  submitted: boolean;
  onChange: (val: string | boolean) => void;
}) {
  const isCorrect = (() => {
    if (!submitted) return null;
    if (q.type === "Multiple Choice") {
      const correct = q.choices.find((c) => c.isCorrect);
      return correct && String(correct._id) === String(answer);
    }
    if (q.type === "True/False") return String(answer) === String(q.correctAnswer);
    if (q.type === "Fill in the Blank") {
      return q.possibleAnswers.some(
        (pa) => pa.trim().toLowerCase() === String(answer || "").trim().toLowerCase()
      );
    }
    return false;
  })();

  return (
    <div className={`mb-4 rounded border p-4 text-sm ${submitted ? (isCorrect ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50") : "border-neutral-200 bg-white"}`}>
      <p className="mb-1 font-semibold">
        {q.title} <span className="text-neutral-400">({q.points} pts)</span>
        {submitted && (
          <span className={`ms-2 font-bold ${isCorrect ? "text-green-700" : "text-red-700"}`}>
            {isCorrect ? "✓ Correct" : "✗ Incorrect"}
          </span>
        )}
      </p>
      {q.question && <p className="mb-3 text-neutral-700">{q.question}</p>}

      {q.type === "Multiple Choice" && (
        <div className="space-y-1">
          {q.choices.map((c) => (
            <label key={c._id} className={`flex items-center gap-2 rounded px-2 py-1 ${submitted && c.isCorrect ? "bg-green-100 font-semibold" : ""}`}>
              <input
                type="radio"
                name={q._id}
                checked={String(answer) === String(c._id)}
                onChange={() => onChange(c._id)}
                disabled={submitted}
              />
              {c.text}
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
              {String(val).charAt(0).toUpperCase() + String(val).slice(1)}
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

      {submitted && !isCorrect && q.type === "Multiple Choice" && (
        <p className="mt-2 text-xs text-green-700">
          Correct: {q.choices.find((c) => c.isCorrect)?.text}
        </p>
      )}
      {submitted && !isCorrect && q.type === "True/False" && (
        <p className="mt-2 text-xs text-green-700">
          Correct: {String(q.correctAnswer)}
        </p>
      )}
      {submitted && !isCorrect && q.type === "Fill in the Blank" && (
        <p className="mt-2 text-xs text-green-700">
          Accepted: {q.possibleAnswers.join(", ")}
        </p>
      )}
    </div>
  );
}

export default function QuizPreviewPage({
  params,
}: {
  params: Promise<{ cid: string; qid: string }>;
}) {
  const { cid, qid } = use(params);
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    axiosWithCredentials.get<Quiz>(`/api/quizzes/${qid}`).then((r) => setQuiz(r.data));
  }, [qid]);

  if (!quiz) return <p className="p-4 text-sm text-neutral-500">Loading…</p>;

  const totalPoints = quiz.questions.reduce((s, q) => s + (q.points || 0), 0);

  const handleSubmit = () => {
    let s = 0;
    for (const q of quiz.questions) {
      const ans = answers[q._id];
      if (q.type === "Multiple Choice") {
        const correct = q.choices.find((c) => c.isCorrect);
        if (correct && String(correct._id) === String(ans)) s += q.points;
      } else if (q.type === "True/False") {
        if (String(ans) === String(q.correctAnswer)) s += q.points;
      } else if (q.type === "Fill in the Blank") {
        if (q.possibleAnswers.some((pa) => pa.trim().toLowerCase() === String(ans || "").trim().toLowerCase())) s += q.points;
      }
    }
    setScore(s);
    setSubmitted(true);
  };

  return (
    <div id="wd-quiz-preview" className="max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{quiz.title} — Preview</h2>
        <div className="flex gap-2">
          <button
            id="wd-edit-quiz-btn"
            onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/edit?tab=Questions`)}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          >
            Edit Quiz
          </button>
          <button
            onClick={() => router.push(`/courses/${cid}/quizzes/${qid}`)}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          >
            ← Back
          </button>
        </div>
      </div>

      <p className="mb-4 rounded bg-yellow-50 border border-yellow-300 px-3 py-2 text-sm text-yellow-800">
        This is a preview. Answers are not saved to the database.
      </p>

      {submitted && (
        <div className="mb-4 rounded bg-blue-50 border border-blue-300 p-4 text-sm font-semibold text-blue-800">
          Score: {score} / {totalPoints}
        </div>
      )}

      {quiz.questions.map((q) => (
        <QuestionView
          key={q._id}
          q={q}
          answer={answers[q._id]}
          submitted={submitted}
          onChange={(val) => setAnswers((prev) => ({ ...prev, [q._id]: val }))}
        />
      ))}

      {quiz.questions.length === 0 && (
        <p className="text-sm text-neutral-500">No questions. Add some in the editor first.</p>
      )}

      {!submitted && quiz.questions.length > 0 && (
        <button onClick={handleSubmit} className="rounded bg-red-600 px-6 py-2 text-sm font-medium text-white">
          Submit Preview
        </button>
      )}
    </div>
  );
}

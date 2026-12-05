"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { axiosWithCredentials } from "../../../../store/api";
import { type Quiz, type QuizAttempt, useQuizStore } from "../../../../store/useQuizStore";
import { useAccount } from "../../../../account/useAccountStore";

export default function QuizDetailsPage({
  params,
}: {
  params: Promise<{ cid: string; qid: string }>;
}) {
  const { cid, qid } = use(params);
  const router = useRouter();
  const { publishQuiz } = useQuizStore();
  const { currentUser } = useAccount();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);

  useEffect(() => {
    axiosWithCredentials.get<Quiz>(`/api/quizzes/${qid}`).then((r) => setQuiz(r.data));
    if (currentUser) {
      axiosWithCredentials
        .get<QuizAttempt | null>(`/api/quizzes/${qid}/attempts/last`)
        .then((r) => setLastAttempt(r.data))
        .catch(() => {});
      axiosWithCredentials
        .get<{ count: number }>(`/api/quizzes/${qid}/attempts/count`)
        .then((r) => setAttemptCount(r.data.count))
        .catch(() => {});
    }
  }, [qid, currentUser]);

  if (!quiz) return <p className="p-4 text-sm text-neutral-500">Loading…</p>;

  const totalPoints = quiz.questions.reduce((s, q) => s + (q.points || 0), 0);
  const attemptsLeft = quiz.multipleAttempts ? quiz.howManyAttempts - attemptCount : 1 - attemptCount;
  const canRetake = attemptsLeft > 0;

  return (
    <div id="wd-quiz-details" className="max-w-2xl">
      <div className="mb-4 flex flex-wrap gap-2">
        {isFaculty && (
          <>
            <button
              onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/edit`)}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm font-medium"
            >
              Edit
            </button>
            <button
              onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/preview`)}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm font-medium"
            >
              Preview
            </button>
            <button
              onClick={() => { publishQuiz(qid, !quiz.published); setQuiz({ ...quiz, published: !quiz.published }); }}
              className={`rounded px-4 py-2 text-sm font-medium ${quiz.published ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-700"}`}
            >
              {quiz.published ? "✅ Published" : "🚫 Unpublished"}
            </button>
          </>
        )}
        {!isFaculty && canRetake && (
          <button
            id="wd-take-quiz-btn"
            onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/take`)}
            className="rounded bg-red-600 px-6 py-2 text-sm font-medium text-white"
          >
            {lastAttempt ? "Retake Quiz" : "Take Quiz"}
          </button>
        )}
        {!isFaculty && !canRetake && (
          <p className="text-sm text-neutral-500">No attempts remaining.</p>
        )}
        <button
          onClick={() => router.push(`/courses/${cid}/quizzes`)}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
        >
          ← Back
        </button>
      </div>

      <h2 className="mb-4 text-2xl font-bold">{quiz.title}</h2>

      {/* Faculty summary */}
      {isFaculty && (
        <table className="mb-6 w-full border-collapse text-sm">
          <tbody>
            {[
              ["Quiz Type", quiz.quizType],
              ["Points", String(totalPoints)],
              ["Assignment Group", quiz.assignmentGroup],
              ["Shuffle Answers", quiz.shuffleAnswers ? "Yes" : "No"],
              ["Time Limit", `${quiz.timeLimit} Minutes`],
              ["Multiple Attempts", quiz.multipleAttempts ? "Yes" : "No"],
              ["How Many Attempts", String(quiz.howManyAttempts)],
              ["Show Correct Answers", quiz.showCorrectAnswers || "Never"],
              ["Access Code", quiz.accessCode || "(none)"],
              ["One Question at a Time", quiz.oneQuestionAtATime ? "Yes" : "No"],
              ["Webcam Required", quiz.webcamRequired ? "Yes" : "No"],
              ["Lock Questions After Answering", quiz.lockQuestionsAfterAnswering ? "Yes" : "No"],
              ["Due Date", quiz.dueDate || "—"],
              ["Available Date", quiz.availableDate || "—"],
              ["Until Date", quiz.untilDate || "—"],
            ].map(([label, value]) => (
              <tr key={label} className="border-b border-neutral-200">
                <th className="p-2 text-left font-semibold text-neutral-700 w-48">{label}</th>
                <td className="p-2">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Student last attempt */}
      {!isFaculty && lastAttempt && (
        <div className="rounded border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <p className="font-semibold">Your last attempt</p>
          <p>Score: {lastAttempt.score} / {lastAttempt.totalPoints}</p>
          <p>Taken: {new Date(lastAttempt.dateTaken).toLocaleString()}</p>
          <p>Attempt #{lastAttempt.attemptNumber}</p>
        </div>
      )}
    </div>
  );
}

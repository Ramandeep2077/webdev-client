"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { FaPlus, FaEllipsisV, FaBan, FaCheckCircle, FaSort } from "react-icons/fa";
import { useQuizStore, type Quiz } from "../../../store/useQuizStore";
import { useAccount } from "../../../account/useAccountStore";
import { axiosWithCredentials } from "../../../store/api";

function getAvailability(quiz: Quiz): string {
  const now = new Date();
  const avail = quiz.availableDate ? new Date(quiz.availableDate) : null;
  const until = quiz.untilDate ? new Date(quiz.untilDate) : null;
  if (avail && now < avail) return `Not available until ${quiz.availableDate}`;
  if (until && now > until) return "Closed";
  if (avail && now >= avail) return "Available";
  return "Available";
}

export default function QuizzesPage({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = use(params);
  const router = useRouter();
  const { quizzes, fetchQuizzes, createQuiz, deleteQuiz, publishQuiz } = useQuizStore();
  const { currentUser } = useAccount();
  const isFaculty = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"title" | "dueDate" | "availableDate">("title");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [studentScores, setStudentScores] = useState<Record<string, number | null>>({});

  useEffect(() => {
    fetchQuizzes(cid);
  }, [cid, fetchQuizzes]);

  // Fetch last-attempt scores for student view
  useEffect(() => {
    if (isFaculty || !currentUser) return;
    const courseQuizzes = quizzes.filter((q) => q.course === cid);
    courseQuizzes.forEach((quiz) => {
      axiosWithCredentials
        .get<{ score: number } | null>(`/api/quizzes/${quiz._id}/attempts/last`)
        .then((r) => {
          setStudentScores((prev) => ({ ...prev, [quiz._id]: r.data?.score ?? null }));
        })
        .catch(() => {});
    });
  }, [quizzes, cid, isFaculty, currentUser]);

  const courseQuizzes = quizzes.filter((q) => q.course === cid && (isFaculty || q.published));

  const sorted = [...courseQuizzes].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "dueDate") return (a.dueDate || "").localeCompare(b.dueDate || "");
    return (a.availableDate || "").localeCompare(b.availableDate || "");
  });

  const handleAddQuiz = async () => {
    const quiz = await createQuiz(cid);
    router.push(`/courses/${cid}/quizzes/${quiz._id}/edit`);
  };

  const handleDelete = async (quizId: string) => {
    await deleteQuiz(quizId);
    setConfirmDelete(null);
  };

  const totalPoints = (quiz: Quiz) => quiz.questions.reduce((s, q) => s + (q.points || 0), 0);

  return (
    <div id="wd-quizzes" onClick={() => setOpenMenu(null)}>
      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FaSort className="text-neutral-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded border border-neutral-300 px-2 py-1 text-sm"
          >
            <option value="title">Sort by Name</option>
            <option value="dueDate">Sort by Due Date</option>
            <option value="availableDate">Sort by Available Date</option>
          </select>
        </div>
        {isFaculty && (
          <button
            id="wd-add-quiz-btn"
            onClick={handleAddQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      {/* Quiz list */}
      <h3 className="mb-3 flex items-center rounded bg-neutral-200 p-3 text-lg font-semibold">
        Assignment Quizzes
      </h3>

      {sorted.length === 0 && (
        <p className="text-sm text-neutral-500">
          No quizzes yet.{isFaculty ? " Click + Quiz to add one." : ""}
        </p>
      )}

      <ul className="list-none p-0">
        {sorted.map((quiz) => (
          <li
            key={quiz._id}
            className="relative flex items-start gap-3 border-b border-neutral-200 p-3 odd:bg-neutral-50"
          >
            {/* Publish icon */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (isFaculty) publishQuiz(quiz._id, !quiz.published);
              }}
              title={quiz.published ? "Unpublish" : "Publish"}
              className="mt-0.5 flex-shrink-0 text-xl"
            >
              {quiz.published ? (
                <FaCheckCircle className="text-green-600" />
              ) : (
                <FaBan className="text-red-500" />
              )}
            </button>

            {/* Quiz info */}
            <div className="flex-1">
              <button
                className="font-semibold text-black hover:underline"
                onClick={() => router.push(`/courses/${cid}/quizzes/${quiz._id}`)}
              >
                {quiz.title}
              </button>
              <div className="mt-1 flex flex-wrap gap-3 text-xs text-neutral-500">
                <span>
                  <strong>Availability:</strong> {getAvailability(quiz)}
                </span>
                {quiz.dueDate && (
                  <span>
                    <strong>Due:</strong> {quiz.dueDate}
                  </span>
                )}
                <span>
                  <strong>Points:</strong> {totalPoints(quiz)}
                </span>
                <span>
                  <strong>Questions:</strong> {quiz.questions.length}
                </span>
                {!isFaculty && studentScores[quiz._id] !== undefined && studentScores[quiz._id] !== null && (
                  <span>
                    <strong>Score:</strong> {studentScores[quiz._id]} / {totalPoints(quiz)}
                  </span>
                )}
              </div>
            </div>

            {/* Context menu (faculty only) */}
            {isFaculty && (
              <div className="relative">
                <button
                  id={`wd-quiz-menu-${quiz._id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenu(openMenu === quiz._id ? null : quiz._id);
                  }}
                  className="rounded p-1 hover:bg-neutral-200"
                >
                  <FaEllipsisV />
                </button>
                {openMenu === quiz._id && (
                  <div className="absolute right-0 top-7 z-10 min-w-[160px] rounded border border-neutral-200 bg-white shadow-lg">
                    <button
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100"
                      onClick={(e) => { e.stopPropagation(); router.push(`/courses/${cid}/quizzes/${quiz._id}`); setOpenMenu(null); }}
                    >
                      Edit
                    </button>
                    <button
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100"
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete(quiz._id); setOpenMenu(null); }}
                    >
                      Delete
                    </button>
                    <button
                      className="block w-full px-4 py-2 text-left text-sm hover:bg-neutral-100"
                      onClick={(e) => { e.stopPropagation(); publishQuiz(quiz._id, !quiz.published); setOpenMenu(null); }}
                    >
                      {quiz.published ? "Unpublish" : "Publish"}
                    </button>
                    <div className="border-t border-neutral-100 px-4 py-2 text-xs font-medium text-neutral-500">Sort by</div>
                    {(["title", "dueDate", "availableDate"] as const).map((key) => (
                      <button
                        key={key}
                        className={`block w-full px-4 py-1.5 text-left text-sm hover:bg-neutral-100 ${sortBy === key ? "font-semibold text-red-600" : ""}`}
                        onClick={(e) => { e.stopPropagation(); setSortBy(key); setOpenMenu(null); }}
                      >
                        {key === "title" ? "Name" : key === "dueDate" ? "Due Date" : "Available Date"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* Delete confirm dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="rounded bg-white p-6 shadow-xl">
            <p className="mb-4 font-semibold">Delete this quiz?</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(confirmDelete)} className="rounded bg-red-600 px-4 py-2 text-sm text-white">Delete</button>
              <button onClick={() => setConfirmDelete(null)} className="rounded border border-neutral-300 px-4 py-2 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

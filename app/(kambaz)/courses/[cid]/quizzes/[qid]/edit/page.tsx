"use client";

import { useEffect, useRef, useState, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { axiosWithCredentials } from "../../../../../store/api";
import { useQuizStore, type Quiz, type QuizQuestion, type QuizChoice } from "../../../../../store/useQuizStore";

type Tab = "Details" | "Questions";

function DetailsTab({ quiz, onChange }: { quiz: Quiz; onChange: (q: Quiz) => void }) {
  const set = (key: keyof Quiz, val: unknown) => onChange({ ...quiz, [key]: val });
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input value={quiz.title} onChange={(e) => set("title", e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea value={quiz.description} onChange={(e) => set("description", e.target.value)}
          rows={3} className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Quiz Type</label>
          <select value={quiz.quizType} onChange={(e) => set("quizType", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm">
            {["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Assignment Group</label>
          <select value={quiz.assignmentGroup} onChange={(e) => set("assignmentGroup", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm">
            {["Quizzes", "Exams", "Assignments", "Project"].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Time Limit (minutes)</label>
          <input type="number" value={quiz.timeLimit} onChange={(e) => set("timeLimit", Number(e.target.value))}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-col justify-end gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.shuffleAnswers} onChange={(e) => set("shuffleAnswers", e.target.checked)} />
            Shuffle Answers
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={quiz.multipleAttempts} onChange={(e) => set("multipleAttempts", e.target.checked)} />
            Multiple Attempts
          </label>
        </div>
        {quiz.multipleAttempts && (
          <div>
            <label className="block text-sm font-medium">How Many Attempts</label>
            <input type="number" min={1} value={quiz.howManyAttempts} onChange={(e) => set("howManyAttempts", Number(e.target.value))}
              className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium">Show Correct Answers</label>
          <select value={quiz.showCorrectAnswers} onChange={(e) => set("showCorrectAnswers", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm">
            <option value="Never">Never</option>
            <option value="After submission">After submission</option>
            <option value="Always">Always</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Access Code</label>
          <input value={quiz.accessCode} onChange={(e) => set("accessCode", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={quiz.oneQuestionAtATime} onChange={(e) => set("oneQuestionAtATime", e.target.checked)} />
          One Question at a Time
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={quiz.webcamRequired} onChange={(e) => set("webcamRequired", e.target.checked)} />
          Webcam Required
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={quiz.lockQuestionsAfterAnswering} onChange={(e) => set("lockQuestionsAfterAnswering", e.target.checked)} />
          Lock Questions After Answering
        </label>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium">Due Date</label>
          <input type="date" value={quiz.dueDate} onChange={(e) => set("dueDate", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium">Available Date</label>
          <input type="date" value={quiz.availableDate} onChange={(e) => set("availableDate", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium">Until Date</label>
          <input type="date" value={quiz.untilDate} onChange={(e) => set("untilDate", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm" />
        </div>
      </div>
    </div>
  );
}

function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: QuizQuestion;
  onSave: (q: QuizQuestion) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<QuizQuestion>({ ...question });

  const setField = (key: keyof QuizQuestion, val: unknown) => setQ((prev) => ({ ...prev, [key]: val }));

  const addChoice = () =>
    setField("choices", [...q.choices, { _id: crypto.randomUUID(), text: "", isCorrect: false }]);

  const removeChoice = (id: string) =>
    setField("choices", q.choices.filter((c) => c._id !== id));

  const updateChoice = (id: string, patch: Partial<QuizChoice>) =>
    setField("choices", q.choices.map((c) => (c._id === id ? { ...c, ...patch } : c)));

  const setCorrectChoice = (id: string) =>
    setField("choices", q.choices.map((c) => ({ ...c, isCorrect: c._id === id })));

  const addPossibleAnswer = () => setField("possibleAnswers", [...q.possibleAnswers, ""]);
  const removePossibleAnswer = (i: number) =>
    setField("possibleAnswers", q.possibleAnswers.filter((_, idx) => idx !== i));
  const updatePossibleAnswer = (i: number, val: string) =>
    setField("possibleAnswers", q.possibleAnswers.map((pa, idx) => (idx === i ? val : pa)));

  return (
    <div className="rounded border border-blue-200 bg-blue-50 p-4 space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-medium">Type</label>
          <select value={q.type} onChange={(e) => setField("type", e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm">
            <option>Multiple Choice</option>
            <option>True/False</option>
            <option>Fill in the Blank</option>
          </select>
        </div>
        <div>
          <label className="block font-medium">Points</label>
          <input type="number" min={0} value={q.points} onChange={(e) => setField("points", Number(e.target.value))}
            className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm" />
        </div>
      </div>
      <div>
        <label className="block font-medium">Title</label>
        <input value={q.title} onChange={(e) => setField("title", e.target.value)}
          className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm" />
      </div>
      <div>
        <label className="block font-medium">Question</label>
        <textarea value={q.question} onChange={(e) => setField("question", e.target.value)}
          rows={3} className="mt-1 w-full rounded border border-neutral-300 px-2 py-1 text-sm" />
      </div>

      {q.type === "Multiple Choice" && (
        <div>
          <p className="font-medium mb-1">Choices (select correct answer):</p>
          {q.choices.map((c) => (
            <div key={c._id} className="mb-1 flex items-center gap-2">
              <input type="radio" name={`correct-${q._id}`} checked={c.isCorrect} onChange={() => setCorrectChoice(c._id)} />
              <input value={c.text} onChange={(e) => updateChoice(c._id, { text: e.target.value })}
                className="flex-1 rounded border border-neutral-300 px-2 py-1 text-sm" placeholder="Choice text" />
              <button onClick={() => removeChoice(c._id)} className="text-red-500 text-xs">✕</button>
            </div>
          ))}
          <button onClick={addChoice} className="mt-1 text-xs text-blue-600 hover:underline">+ Add Choice</button>
        </div>
      )}

      {q.type === "True/False" && (
        <div>
          <p className="font-medium mb-1">Correct Answer:</p>
          <label className="me-4"><input type="radio" checked={q.correctAnswer === true} onChange={() => setField("correctAnswer", true)} /> True</label>
          <label><input type="radio" checked={q.correctAnswer === false} onChange={() => setField("correctAnswer", false)} /> False</label>
        </div>
      )}

      {q.type === "Fill in the Blank" && (
        <div>
          <p className="font-medium mb-1">Possible Answers (case insensitive):</p>
          {q.possibleAnswers.map((pa, i) => (
            <div key={i} className="mb-1 flex items-center gap-2">
              <input value={pa} onChange={(e) => updatePossibleAnswer(i, e.target.value)}
                className="flex-1 rounded border border-neutral-300 px-2 py-1 text-sm" />
              <button onClick={() => removePossibleAnswer(i)} className="text-red-500 text-xs">✕</button>
            </div>
          ))}
          <button onClick={addPossibleAnswer} className="mt-1 text-xs text-blue-600 hover:underline">+ Add Answer</button>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <button onClick={() => onSave(q)} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">Save/Update Question</button>
        <button onClick={onCancel} className="rounded border border-neutral-300 px-3 py-1.5 text-sm">Cancel</button>
      </div>
    </div>
  );
}

function QuestionsTab({ quiz, onChange }: { quiz: Quiz; onChange: (q: Quiz) => void }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const newQuestionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (lastAddedId && newQuestionRef.current) {
      newQuestionRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [lastAddedId]);

  const addQuestion = () => {
    const newQ: QuizQuestion = {
      _id: crypto.randomUUID(),
      type: "Multiple Choice",
      title: "New Question",
      points: 1,
      question: "",
      choices: [
        { _id: crypto.randomUUID(), text: "Option A", isCorrect: true },
        { _id: crypto.randomUUID(), text: "Option B", isCorrect: false },
      ],
      correctAnswer: true,
      possibleAnswers: [],
    };
    const updated = { ...quiz, questions: [...quiz.questions, newQ] };
    onChange(updated);
    setLastAddedId(newQ._id);
    setEditingId(newQ._id);
  };

  const saveQuestion = (q: QuizQuestion) => {
    onChange({ ...quiz, questions: quiz.questions.map((old) => (old._id === q._id ? q : old)) });
    setEditingId(null);
  };

  const deleteQuestion = (id: string) => {
    onChange({ ...quiz, questions: quiz.questions.filter((q) => q._id !== id) });
  };

  const totalPoints = quiz.questions.reduce((s, q) => s + (q.points || 0), 0);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium">Total Points: {totalPoints}</span>
        <button onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded bg-neutral-200 px-3 py-1.5 text-sm font-medium hover:bg-neutral-300">
          + New Question
        </button>
      </div>

      {quiz.questions.length === 0 && (
        <p className="text-sm text-neutral-500">No questions yet. Click + New Question.</p>
      )}

      <div className="space-y-3">
        {quiz.questions.map((q, i) => (
          <div key={q._id} ref={q._id === lastAddedId ? newQuestionRef : null}>
            {editingId === q._id ? (
              <QuestionEditor
                question={q}
                onSave={saveQuestion}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="flex items-center justify-between rounded border border-neutral-200 bg-white p-3 text-sm">
                <span>
                  <span className="me-2 font-semibold text-neutral-500">Q{i + 1}.</span>
                  {q.title} <span className="text-neutral-400">({q.type}, {q.points} pts)</span>
                </span>
                <div className="flex gap-2">
                  <button onClick={() => setEditingId(q._id)} className="text-blue-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => deleteQuestion(q._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function QuizEditorPage({
  params,
}: {
  params: Promise<{ cid: string; qid: string }>;
}) {
  const { cid, qid } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateQuiz } = useQuizStore();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [tab, setTab] = useState<Tab>((searchParams.get("tab") as Tab) || "Details");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axiosWithCredentials.get<Quiz>(`/api/quizzes/${qid}`).then((r) => setQuiz(r.data));
  }, [qid]);

  if (!quiz) return <p className="p-4 text-sm text-neutral-500">Loading…</p>;

  const handleSave = async (publish?: boolean) => {
    setSaving(true);
    const payload = publish !== undefined ? { ...quiz, published: publish } : quiz;
    await updateQuiz(qid, payload);
    setSaving(false);
    if (publish) router.push(`/courses/${cid}/quizzes`);
    else router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <h2 className="mb-4 text-xl font-bold">{quiz.title}</h2>

      {/* Tabs */}
      <div className="mb-4 flex border-b border-neutral-300">
        {(["Details", "Questions"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2 text-sm font-medium ${tab === t ? "border-b-2 border-red-600 text-red-600" : "text-neutral-600 hover:text-neutral-900"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Details" && <DetailsTab quiz={quiz} onChange={setQuiz} />}
      {tab === "Questions" && <QuestionsTab quiz={quiz} onChange={setQuiz} />}

      {/* Action buttons */}
      <div className="mt-6 flex gap-3 border-t border-neutral-200 pt-4">
        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="rounded bg-neutral-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Save
        </button>
        <button
          id="wd-save-and-publish-quiz"
          onClick={() => handleSave(true)}
          disabled={saving}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Save &amp; Publish
        </button>
        <button
          onClick={() => router.push(`/courses/${cid}/quizzes`)}
          className="rounded border border-neutral-300 px-4 py-2 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

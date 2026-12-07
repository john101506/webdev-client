"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaEllipsisV, FaPlus } from "react-icons/fa";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "../../client";
import {
  availability,
  formatDate,
  quizPoints,
  type Quiz,
  type QuizAttempt,
} from "./types";

type SortBy = "name" | "due" | "available";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showSortFor, setShowSortFor] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortBy | null>(null);

  useEffect(() => {
    const load = async () => {
      setQuizzes(await client.findQuizzesForCourse(cid));
      if (currentUser && currentUser.role !== "FACULTY") {
        setAttempts(await client.findLatestQuizAttemptsForCourse(cid));
      }
    };
    load();
  }, [cid, currentUser]);

  const onAddQuiz = async () => {
    const created = await client.createQuizForCourse(cid, {});
    router.push(`/courses/${cid}/quizzes/${created._id}/edit`);
  };

  const onDeleteQuiz = async (quizId: string) => {
    await client.deleteQuiz(quizId);
    setQuizzes(quizzes.filter((q) => q._id !== quizId));
    setOpenMenu(null);
  };

  const onSetPublished = async (quiz: Quiz, published: boolean) => {
    const updated = { ...quiz, published };
    await client.updateQuiz(updated);
    setQuizzes(quizzes.map((q) => (q._id === quiz._id ? updated : q)));
    setOpenMenu(null);
  };

  const onSort = (by: SortBy) => {
    setSortBy(by);
    setOpenMenu(null);
    setShowSortFor(null);
  };

  const visible = isFaculty ? quizzes : quizzes.filter((q) => q.published);
  const sorted = [...visible].sort((a, b) => {
    if (sortBy === "name") {
      return a.title.localeCompare(b.title, undefined, { numeric: true });
    }
    if (sortBy === "due" || sortBy === "available") {
      const x = a[sortBy] || "";
      const y = b[sortBy] || "";
      if (!x) return 1;
      if (!y) return -1;
      return x.localeCompare(y);
    }
    return 0;
  });

  return (
    <div id="wd-quizzes">
      {isFaculty && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            id="wd-add-quiz"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        </div>
      )}
      <h3
        id="wd-quizzes-title"
        className="mb-3 rounded bg-neutral-200 p-3 text-lg"
      >
        Assignment Quizzes
      </h3>
      {sorted.length === 0 ? (
        <p id="wd-quizzes-empty" className="text-neutral-600">
          {isFaculty
            ? "No quizzes yet. Click the + Quiz button to add a quiz."
            : "No quizzes available."}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none p-0">
          {sorted.map((quiz) => {
            const attempt = attempts.find((a) => a.quiz === quiz._id);
            const points = quizPoints(quiz);
            return (
              <li
                key={quiz._id}
                className="wd-quiz-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/courses/${cid}/quizzes/${quiz._id}`}
                    className="wd-quiz-link font-semibold text-neutral-900 no-underline"
                  >
                    {quiz.title}
                  </Link>
                  <div className="mt-1 text-sm text-neutral-600">
                    <b>{availability(quiz)}</b>
                    {quiz.due && <> | <b>Due</b> {formatDate(quiz.due)}</>}
                    {" | "}
                    {points} pts | {quiz.questions.length} Questions
                    {attempt && (
                      <> | <b>Score</b> {attempt.score}/{points}</>
                    )}
                  </div>
                </div>
                {isFaculty && (
                  <div className="relative flex shrink-0 items-start gap-3">
                    {quiz.published ? (
                      <span title="Published">✅</span>
                    ) : (
                      <button
                        type="button"
                        title="Unpublished: click to publish"
                        onClick={() => onSetPublished(quiz, true)}
                      >
                        🚫
                      </button>
                    )}
                    <button
                      type="button"
                      title="Quiz menu"
                      className="mt-1"
                      onClick={() => {
                        setOpenMenu(openMenu === quiz._id ? null : quiz._id);
                        setShowSortFor(null);
                      }}
                    >
                      <FaEllipsisV />
                    </button>
                    {openMenu === quiz._id && (
                      <div className="absolute top-7 right-0 z-10 w-44 rounded border border-neutral-300 bg-white py-1 text-sm shadow">
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                          onClick={() =>
                            router.push(`/courses/${cid}/quizzes/${quiz._id}`)
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                          onClick={() => onDeleteQuiz(quiz._id)}
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                          onClick={() => onSetPublished(quiz, !quiz.published)}
                        >
                          {quiz.published ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                          onClick={() =>
                            setShowSortFor(showSortFor === quiz._id ? null : quiz._id)
                          }
                        >
                          Sort
                        </button>
                        {showSortFor === quiz._id && (
                          <div className="border-t border-neutral-200">
                            <button
                              type="button"
                              className="block w-full px-6 py-1.5 text-left hover:bg-neutral-100"
                              onClick={() => onSort("name")}
                            >
                              By name
                            </button>
                            <button
                              type="button"
                              className="block w-full px-6 py-1.5 text-left hover:bg-neutral-100"
                              onClick={() => onSort("due")}
                            >
                              By due date
                            </button>
                            <button
                              type="button"
                              className="block w-full px-6 py-1.5 text-left hover:bg-neutral-100"
                              onClick={() => onSort("available")}
                            >
                              By available date
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

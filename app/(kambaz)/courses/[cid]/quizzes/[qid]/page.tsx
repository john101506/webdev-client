"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../../../client";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  availability,
  formatDate,
  quizPoints,
  type Quiz,
  type QuizAttempt,
} from "../types";
import QuizResults from "./QuizResults";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    const load = async () => {
      setQuiz(await client.findQuizById(qid));
      if (currentUser && currentUser.role !== "FACULTY") {
        setLatest(await client.findLatestQuizAttempt(qid));
      }
    };
    load();
  }, [qid, currentUser]);

  if (!quiz) return null;

  if (!isFaculty) {
    const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
    const used = latest?.attemptNumber ?? 0;
    const canTake =
      quiz.published && availability(quiz) === "Available" && used < allowed;
    return (
      <div id="wd-quiz-details" className="max-w-3xl">
        <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
        {canTake ? (
          <button
            type="button"
            id="wd-quiz-start"
            onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/take`)}
            className="mb-4 rounded bg-red-600 px-4 py-2 text-white"
          >
            Start Quiz
          </button>
        ) : (
          <p className="mb-4 text-neutral-600">
            {used >= allowed ? "No attempts remaining." : availability(quiz)}
          </p>
        )}
        {latest && (
          <>
            <h3 className="mb-2 text-lg font-semibold">
              Last Attempt (Attempt {latest.attemptNumber} of {allowed})
            </h3>
            <QuizResults quiz={quiz} attempt={latest} />
          </>
        )}
      </div>
    );
  }

  const rows: [string, string | number][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType] ?? quiz.quizType],
    ["Points", quizPoints(quiz)],
    ["Assignment Group", ASSIGNMENT_GROUPS[quiz.assignmentGroup] ?? quiz.assignmentGroup],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", quiz.multipleAttempts ? quiz.howManyAttempts : 1],
    ["Show Correct Answers", quiz.showCorrectAnswers || ""],
    ["Access Code", quiz.accessCode || ""],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ["Due", formatDate(quiz.due)],
    ["Available", formatDate(quiz.available)],
    ["Until", formatDate(quiz.until)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-2xl">
      <div className="mb-4 flex justify-center gap-2">
        <button
          type="button"
          id="wd-quiz-preview"
          onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/preview`)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          Preview
        </button>
        <button
          type="button"
          id="wd-quiz-edit"
          onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/edit`)}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          Edit
        </button>
      </div>
      <hr className="mb-4" />
      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
      <div className="grid grid-cols-[220px_1fr] gap-x-4 gap-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <span className="text-right font-semibold">{label}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

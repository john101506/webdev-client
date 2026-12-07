"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../../client";
import type { Quiz, QuizAttempt } from "../../types";
import QuizTaker, { type Answers } from "../QuizTaker";
import QuizResults from "../QuizResults";

export default function QuizPreview() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    const load = async () => {
      setQuiz(await client.findQuizById(qid));
    };
    load();
  }, [qid]);

  if (!quiz) return null;

  const onSubmit = async (answers: Answers) => {
    const submitted = Object.entries(answers).map(([question, answer]) => ({
      question,
      answer,
    }));
    setResult(await client.submitQuizAttempt(qid, submitted));
  };

  return (
    <div id="wd-quiz-preview" className="max-w-3xl">
      <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
      <div className="mb-4 rounded bg-red-100 px-3 py-2 text-red-700">
        Preview: answers are not saved
      </div>
      {result ? (
        <QuizResults quiz={quiz} attempt={result} />
      ) : (
        <QuizTaker quiz={quiz} onSubmit={onSubmit} />
      )}
      <hr className="my-4" />
      <button
        type="button"
        id="wd-quiz-edit-from-preview"
        className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        onClick={() => router.push(`/courses/${cid}/quizzes/${qid}/edit/questions`)}
      >
        Edit Quiz
      </button>
    </div>
  );
}

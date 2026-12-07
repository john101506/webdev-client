"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../../client";
import { availability, type Quiz, type QuizAttempt } from "../../types";
import QuizTaker, { type Answers } from "../QuizTaker";

export default function TakeQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [latest, setLatest] = useState<QuizAttempt | null>(null);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const loaded: Quiz = await client.findQuizById(qid);
      setQuiz(loaded);
      setLatest(await client.findLatestQuizAttempt(qid));
      setUnlocked(!loaded.accessCode);
    };
    load();
  }, [qid]);

  if (!quiz) return null;

  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const used = latest?.attemptNumber ?? 0;
  const canTake =
    quiz.published && availability(quiz) === "Available" && used < allowed;

  if (!canTake) {
    return (
      <div id="wd-take-quiz">
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title}</h2>
        <p className="text-neutral-600">This quiz can&apos;t be taken right now.</p>
      </div>
    );
  }

  const onSubmit = async (answers: Answers) => {
    const submitted = Object.entries(answers).map(([question, answer]) => ({
      question,
      answer,
    }));
    await client.submitQuizAttempt(qid, submitted);
    router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  if (!unlocked) {
    return (
      <div id="wd-take-quiz" className="max-w-sm">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <label htmlFor="wd-quiz-access-code" className="mb-1 block">
          Access Code
        </label>
        <input
          id="wd-quiz-access-code"
          className="mb-2 w-full rounded border border-neutral-300 px-3 py-1.5"
          placeholder="Enter the access code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {error && <p className="mb-2 text-red-600">{error}</p>}
        <button
          type="button"
          className="rounded bg-red-600 px-4 py-2 text-white"
          onClick={() => {
            if (code === quiz.accessCode) {
              setUnlocked(true);
            } else {
              setError("Incorrect access code. Try again.");
            }
          }}
        >
          Begin Quiz
        </button>
      </div>
    );
  }

  return (
    <div id="wd-take-quiz" className="max-w-3xl">
      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
      <QuizTaker quiz={quiz} onSubmit={onSubmit} />
    </div>
  );
}

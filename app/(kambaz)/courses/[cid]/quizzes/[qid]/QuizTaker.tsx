"use client";

import { useState } from "react";
import type { Question, Quiz } from "../types";

export type Answers = Record<string, string>;

export default function QuizTaker({
  quiz,
  onSubmit,
}: {
  quiz: Quiz;
  onSubmit: (answers: Answers) => void;
}) {
  const [answers, setAnswers] = useState<Answers>({});
  const setAnswer = (questionId: string, answer: string) =>
    setAnswers({ ...answers, [questionId]: answer });

  const renderInput = (q: Question) => {
    const qId = q._id as string;
    if (q.type === "MULTIPLE_CHOICE") {
      return q.choices.map((choice) => (
        <label key={choice._id} className="mb-1 flex items-center gap-2">
          <input
            type="radio"
            name={`answer-${qId}`}
            checked={answers[qId] === choice._id}
            onChange={() => setAnswer(qId, choice._id as string)}
          />
          {choice.text}
        </label>
      ));
    }
    if (q.type === "TRUE_FALSE") {
      return ["true", "false"].map((value) => (
        <label key={value} className="mb-1 flex items-center gap-2">
          <input
            type="radio"
            name={`answer-${qId}`}
            checked={answers[qId] === value}
            onChange={() => setAnswer(qId, value)}
          />
          {value === "true" ? "True" : "False"}
        </label>
      ));
    }
    return (
      <input
        className="w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
        placeholder="Your answer"
        value={answers[qId] ?? ""}
        onChange={(e) => setAnswer(qId, e.target.value)}
      />
    );
  };

  return (
    <div id="wd-quiz-taker">
      {quiz.questions.map((q, index) => (
        <div key={q._id} className="mb-4 rounded border border-neutral-300 bg-white">
          <div className="flex justify-between bg-neutral-100 px-3 py-2 font-semibold">
            <span>Question {index + 1}</span>
            <span>{q.points} pts</span>
          </div>
          <div className="p-3">
            <div className="mb-3" dangerouslySetInnerHTML={{ __html: q.question }} />
            {renderInput(q)}
          </div>
        </div>
      ))}
      <div className="text-right">
        <button
          type="button"
          id="wd-quiz-submit"
          onClick={() => onSubmit(answers)}
          className="rounded bg-red-600 px-4 py-2 text-white"
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}

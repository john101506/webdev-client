"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Editor from "react-simple-wysiwyg";
import * as client from "../../../../client";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  quizPoints,
  type Quiz,
} from "../../types";

const inputClass = "w-full rounded border border-neutral-300 px-3 py-1.5";

export default function QuizDetailsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  useEffect(() => {
    const load = async () => {
      setQuiz(await client.findQuizById(qid));
    };
    load();
  }, [qid]);

  if (!quiz) return null;

  const set = (updates: Partial<Quiz>) => setQuiz({ ...quiz, ...updates });

  const onSave = async () => {
    await client.updateQuiz(quiz);
    router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  const onSaveAndPublish = async () => {
    await client.updateQuiz({ ...quiz, published: true });
    router.push(`/courses/${cid}/quizzes`);
  };

  const onCancel = () => {
    router.push(`/courses/${cid}/quizzes`);
  };

  return (
    <div id="wd-quiz-details-editor" className="max-w-2xl">
      <label htmlFor="wd-quiz-title" className="mb-1 block font-semibold">
        Title
      </label>
      <input
        id="wd-quiz-title"
        className={`${inputClass} mb-4`}
        placeholder="Quiz title"
        value={quiz.title}
        onChange={(e) => set({ title: e.target.value })}
      />

      <label className="mb-1 block font-semibold">Description</label>
      <div className="mb-4">
        <Editor
          value={quiz.description ?? ""}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Quiz description"
        />
      </div>

      <div className="grid grid-cols-[180px_1fr] items-center gap-x-4 gap-y-3">
        <label htmlFor="wd-quiz-type" className="text-right">
          Quiz Type
        </label>
        <select
          id="wd-quiz-type"
          className={inputClass}
          value={quiz.quizType}
          onChange={(e) => set({ quizType: e.target.value })}
        >
          {Object.entries(QUIZ_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span className="text-right">Points</span>
        <span id="wd-quiz-points">{quizPoints(quiz)}</span>

        <label htmlFor="wd-quiz-group" className="text-right">
          Assignment Group
        </label>
        <select
          id="wd-quiz-group"
          className={inputClass}
          value={quiz.assignmentGroup}
          onChange={(e) => set({ assignmentGroup: e.target.value })}
        >
          {Object.entries(ASSIGNMENT_GROUPS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <span />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.shuffleAnswers}
            onChange={(e) => set({ shuffleAnswers: e.target.checked })}
          />
          Shuffle Answers
        </label>

        <label htmlFor="wd-quiz-time-limit" className="text-right">
          Time Limit (Minutes)
        </label>
        <input
          id="wd-quiz-time-limit"
          type="number"
          min={0}
          className={inputClass}
          placeholder="20"
          value={quiz.timeLimit}
          onChange={(e) => set({ timeLimit: Number(e.target.value) })}
        />

        <span />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.multipleAttempts}
            onChange={(e) => set({ multipleAttempts: e.target.checked })}
          />
          Allow Multiple Attempts
        </label>

        {quiz.multipleAttempts && (
          <>
            <label htmlFor="wd-quiz-attempts" className="text-right">
              How Many Attempts
            </label>
            <input
              id="wd-quiz-attempts"
              type="number"
              min={1}
              className={inputClass}
              placeholder="1"
              value={quiz.howManyAttempts}
              onChange={(e) => set({ howManyAttempts: Number(e.target.value) })}
            />
          </>
        )}

        <label htmlFor="wd-quiz-show-correct" className="text-right">
          Show Correct Answers
        </label>
        <input
          id="wd-quiz-show-correct"
          className={inputClass}
          placeholder="e.g. After the due date"
          value={quiz.showCorrectAnswers ?? ""}
          onChange={(e) => set({ showCorrectAnswers: e.target.value })}
        />

        <label htmlFor="wd-quiz-access-code" className="text-right">
          Access Code
        </label>
        <input
          id="wd-quiz-access-code"
          className={inputClass}
          placeholder="Access code"
          value={quiz.accessCode ?? ""}
          onChange={(e) => set({ accessCode: e.target.value })}
        />

        <span />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.oneQuestionAtATime}
            onChange={(e) => set({ oneQuestionAtATime: e.target.checked })}
          />
          One Question at a Time
        </label>

        <span />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.webcamRequired}
            onChange={(e) => set({ webcamRequired: e.target.checked })}
          />
          Webcam Required
        </label>

        <span />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(e) =>
              set({ lockQuestionsAfterAnswering: e.target.checked })
            }
          />
          Lock Questions After Answering
        </label>

        <label htmlFor="wd-quiz-due" className="text-right">
          Due
        </label>
        <input
          id="wd-quiz-due"
          type="date"
          className={inputClass}
          value={quiz.due?.slice(0, 10) ?? ""}
          onChange={(e) => set({ due: e.target.value })}
        />

        <label htmlFor="wd-quiz-available" className="text-right">
          Available from
        </label>
        <input
          id="wd-quiz-available"
          type="date"
          className={inputClass}
          value={quiz.available?.slice(0, 10) ?? ""}
          onChange={(e) => set({ available: e.target.value })}
        />

        <label htmlFor="wd-quiz-until" className="text-right">
          Until
        </label>
        <input
          id="wd-quiz-until"
          type="date"
          className={inputClass}
          value={quiz.until?.slice(0, 10) ?? ""}
          onChange={(e) => set({ until: e.target.value })}
        />
      </div>

      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-quiz-cancel"
          onClick={onCancel}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={onSaveAndPublish}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          Save and Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={onSave}
          className="rounded bg-red-600 px-3 py-1.5 text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}

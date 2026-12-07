"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Editor from "react-simple-wysiwyg";
import { FaPlus, FaTrash } from "react-icons/fa";
import * as client from "../../../../../client";
import {
  quizPoints,
  type Question,
  type QuestionType,
  type Quiz,
} from "../../../types";

const QUESTION_TYPES: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

const inputClass = "rounded border border-neutral-300 px-3 py-1.5";

const newQuestion = (): Question => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "",
  points: 0,
  question: "",
  choices: [],
  correctAnswer: true,
  possibleAnswers: [],
});

export default function QuizQuestionsEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Question>>({});
  const [newIds, setNewIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      const loaded = await client.findQuizById(qid);
      setQuiz(loaded);
      setQuestions(loaded.questions ?? []);
    };
    load();
  }, [qid]);

  if (!quiz) return null;

  const id = (q: Question) => q._id as string;

  const onNewQuestion = () => {
    const q = newQuestion();
    setQuestions([...questions, q]);
    setDrafts({ ...drafts, [id(q)]: q });
    setNewIds([...newIds, id(q)]);
  };

  const onEdit = (q: Question) => {
    setDrafts({ ...drafts, [id(q)]: { ...q } });
  };

  const closeDraft = (questionId: string) => {
    const rest = { ...drafts };
    delete rest[questionId];
    setDrafts(rest);
    setNewIds(newIds.filter((n) => n !== questionId));
  };

  const onUpdateQuestion = (questionId: string) => {
    setQuestions(questions.map((q) => (id(q) === questionId ? drafts[questionId] : q)));
    closeDraft(questionId);
  };

  const onCancelQuestion = (questionId: string) => {
    if (newIds.includes(questionId)) {
      setQuestions(questions.filter((q) => id(q) !== questionId));
    }
    closeDraft(questionId);
  };

  const onDeleteQuestion = (questionId: string) => {
    setQuestions(questions.filter((q) => id(q) !== questionId));
    closeDraft(questionId);
  };

  const setDraft = (questionId: string, updates: Partial<Question>) => {
    setDrafts({ ...drafts, [questionId]: { ...drafts[questionId], ...updates } });
  };

  const onSave = async () => {
    await client.updateQuiz({ ...quiz, questions });
    router.push(`/courses/${cid}/quizzes/${qid}`);
  };

  const onCancel = () => {
    router.push(`/courses/${cid}/quizzes`);
  };

  const renderEditor = (draft: Question) => {
    const qId = id(draft);
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            className={`${inputClass} flex-1`}
            placeholder="Question title"
            value={draft.title}
            onChange={(e) => setDraft(qId, { title: e.target.value })}
          />
          <select
            className={inputClass}
            value={draft.type}
            onChange={(e) => setDraft(qId, { type: e.target.value as QuestionType })}
          >
            {Object.entries(QUESTION_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor={`pts-${qId}`}>pts:</label>
          <input
            id={`pts-${qId}`}
            type="number"
            min={0}
            className={`${inputClass} w-20`}
            placeholder="0"
            value={draft.points}
            onChange={(e) => setDraft(qId, { points: Number(e.target.value) })}
          />
        </div>

        <div>
          <div className="mb-1 font-semibold">Question:</div>
          <Editor
            value={draft.question}
            onChange={(e) => setDraft(qId, { question: e.target.value })}
            placeholder="Enter your question"
          />
        </div>

        {draft.type === "MULTIPLE_CHOICE" && (
          <div>
            <div className="mb-1 font-semibold">Answers:</div>
            {draft.choices.map((choice, index) => (
              <div key={choice._id ?? index} className="mb-2 flex items-start gap-2">
                <input
                  type="radio"
                  className="mt-3"
                  name={`correct-${qId}`}
                  title="Correct answer"
                  checked={choice.correct}
                  onChange={() =>
                    setDraft(qId, {
                      choices: draft.choices.map((c, i) => ({ ...c, correct: i === index })),
                    })
                  }
                />
                <textarea
                  className={`${inputClass} flex-1`}
                  rows={2}
                  placeholder="Possible answer"
                  value={choice.text}
                  onChange={(e) =>
                    setDraft(qId, {
                      choices: draft.choices.map((c, i) =>
                        i === index ? { ...c, text: e.target.value } : c),
                    })
                  }
                />
                <button
                  type="button"
                  title="Remove answer"
                  className="mt-3 text-red-600"
                  onClick={() =>
                    setDraft(qId, { choices: draft.choices.filter((_, i) => i !== index) })
                  }
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="inline-flex items-center gap-1 text-red-600"
              onClick={() =>
                setDraft(qId, {
                  choices: [
                    ...draft.choices,
                    { _id: crypto.randomUUID(), text: "", correct: draft.choices.length === 0 },
                  ],
                })
              }
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        {draft.type === "TRUE_FALSE" && (
          <div>
            <div className="mb-1 font-semibold">Answers:</div>
            <label className="mr-4 inline-flex items-center gap-2">
              <input
                type="radio"
                name={`tf-${qId}`}
                checked={draft.correctAnswer !== false}
                onChange={() => setDraft(qId, { correctAnswer: true })}
              />
              True
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name={`tf-${qId}`}
                checked={draft.correctAnswer === false}
                onChange={() => setDraft(qId, { correctAnswer: false })}
              />
              False
            </label>
          </div>
        )}

        {draft.type === "FILL_IN_BLANK" && (
          <div>
            <div className="mb-1 font-semibold">Possible correct answers:</div>
            {draft.possibleAnswers.map((answer, index) => (
              <div key={index} className="mb-2 flex items-center gap-2">
                <input
                  className={`${inputClass} flex-1`}
                  placeholder="Possible answer"
                  value={answer}
                  onChange={(e) =>
                    setDraft(qId, {
                      possibleAnswers: draft.possibleAnswers.map((a, i) =>
                        i === index ? e.target.value : a),
                    })
                  }
                />
                <button
                  type="button"
                  title="Remove answer"
                  className="text-red-600"
                  onClick={() =>
                    setDraft(qId, {
                      possibleAnswers: draft.possibleAnswers.filter((_, i) => i !== index),
                    })
                  }
                >
                  <FaTrash />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="inline-flex items-center gap-1 text-red-600"
              onClick={() =>
                setDraft(qId, { possibleAnswers: [...draft.possibleAnswers, ""] })
              }
            >
              <FaPlus /> Add Another Answer
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
            onClick={() => onCancelQuestion(qId)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded bg-red-600 px-3 py-1.5 text-white"
            onClick={() => onUpdateQuestion(qId)}
          >
            Update Question
          </button>
        </div>
      </div>
    );
  };

  const renderPreview = (q: Question) => (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold">
          {q.title || "Untitled question"}{" "}
          <span className="font-normal text-neutral-600">
            ({QUESTION_TYPES[q.type]}, {q.points} pts)
          </span>
        </span>
        <span className="flex gap-3">
          <button type="button" className="text-red-600" onClick={() => onEdit(q)}>
            Edit
          </button>
          <button
            type="button"
            title="Delete question"
            className="text-red-600"
            onClick={() => onDeleteQuestion(id(q))}
          >
            <FaTrash />
          </button>
        </span>
      </div>
      <div className="mb-2" dangerouslySetInnerHTML={{ __html: q.question }} />
      {q.type === "MULTIPLE_CHOICE" && (
        <ul className="ml-5 list-disc">
          {q.choices.map((c, i) => (
            <li key={c._id ?? i} className={c.correct ? "font-semibold text-green-700" : ""}>
              {c.text} {c.correct && "(correct)"}
            </li>
          ))}
        </ul>
      )}
      {q.type === "TRUE_FALSE" && (
        <div>Correct answer: {q.correctAnswer === false ? "False" : "True"}</div>
      )}
      {q.type === "FILL_IN_BLANK" && (
        <div>Possible correct answers: {q.possibleAnswers.join(", ")}</div>
      )}
    </div>
  );

  return (
    <div id="wd-quiz-questions-editor" className="max-w-3xl">
      <div className="mb-4 text-right">
        Points: <b>{quizPoints({ ...quiz, questions })}</b>
      </div>
      {questions.length === 0 && (
        <p className="mb-4 text-neutral-600">No questions yet.</p>
      )}
      <ul className="m-0 list-none p-0">
        {questions.map((q) => (
          <li key={id(q)} className="mb-3 rounded border border-neutral-300 bg-white p-3">
            {drafts[id(q)] ? renderEditor(drafts[id(q)]) : renderPreview(q)}
          </li>
        ))}
      </ul>
      <div className="mb-4 text-center">
        <button
          type="button"
          id="wd-new-question"
          onClick={onNewQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          <FaPlus /> New Question
        </button>
      </div>
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-questions-cancel"
          onClick={onCancel}
          className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-questions-save"
          onClick={onSave}
          className="rounded bg-red-600 px-3 py-1.5 text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}

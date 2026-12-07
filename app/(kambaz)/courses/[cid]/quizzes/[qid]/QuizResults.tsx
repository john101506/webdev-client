import { quizPoints, type Question, type Quiz, type QuizAttempt } from "../types";

const answerText = (q: Question, answer: string) => {
  if (!answer) return "(no answer)";
  if (q.type === "MULTIPLE_CHOICE") {
    return q.choices.find((c) => c._id === answer)?.text ?? "(no answer)";
  }
  if (q.type === "TRUE_FALSE") return answer === "true" ? "True" : "False";
  return answer;
};

export default function QuizResults({
  quiz,
  attempt,
}: {
  quiz: Quiz;
  attempt: QuizAttempt;
}) {
  return (
    <div id="wd-quiz-results">
      <div className="mb-4 text-lg">
        Score: <b>{attempt.score} / {quizPoints(quiz)}</b>
        {attempt.submittedAt && (
          <span className="ml-3 text-sm text-neutral-600">
            Submitted {new Date(attempt.submittedAt).toLocaleString("en-US")}
          </span>
        )}
      </div>
      {quiz.questions.map((q, index) => {
        const result = attempt.answers.find((a) => a.question === q._id);
        const correct = !!result?.correct;
        return (
          <div
            key={q._id}
            className={`mb-3 rounded border-l-4 border bg-white p-3 ${
              correct ? "border-green-600" : "border-red-600"
            }`}
          >
            <div className="mb-2 flex justify-between font-semibold">
              <span>
                <span className={correct ? "text-green-700" : "text-red-600"}>
                  {correct ? "✓" : "✗"}
                </span>{" "}
                Question {index + 1}
              </span>
              <span>{correct ? q.points : 0} / {q.points} pts</span>
            </div>
            <div className="mb-2" dangerouslySetInnerHTML={{ __html: q.question }} />
            <div className={correct ? "text-green-700" : "text-red-600"}>
              Your answer: {answerText(q, result?.answer ?? "")}
            </div>
          </div>
        );
      })}
    </div>
  );
}

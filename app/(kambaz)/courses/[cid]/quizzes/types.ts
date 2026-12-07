export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = {
  _id?: string;
  text: string;
  correct: boolean;
};

export type Question = {
  _id?: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description?: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers?: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  due?: string;
  available?: string;
  until?: string;
  published: boolean;
  questions: Question[];
};

export type QuizAttempt = {
  _id?: string;
  quiz: string;
  course?: string;
  user?: string;
  attemptNumber?: number;
  answers: { question: string; answer: string; correct: boolean }[];
  score: number;
  submittedAt: string;
};

export const quizPoints = (quiz: Quiz) =>
  (quiz.questions || []).reduce((total, q) => total + (Number(q.points) || 0), 0);

export const formatDate = (date?: string) => {
  if (!date) return "";
  return new Date(`${date.slice(0, 10)}T00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const todayString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

export const availability = (quiz: Quiz) => {
  const today = todayString();
  if (quiz.available && today < quiz.available.slice(0, 10)) {
    return `Not available until ${formatDate(quiz.available)}`;
  }
  if (quiz.until && today > quiz.until.slice(0, 10)) {
    return "Closed";
  }
  return "Available";
};

export const QUIZ_TYPES: Record<string, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUPS: Record<string, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

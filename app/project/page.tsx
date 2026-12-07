export default function ProjectInfo() {
  return (
    <div id="wd-project-info" className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Kambaz Quizzes Final Project</h1>
      <h3 className="mb-4 text-lg">John Dowd, Section 2</h3>
      <ul className="list-none p-0">
        <li className="mb-2">
          Front end repository:{" "}
          <a
            id="wd-client-repo"
            href="https://github.com/john101506/webdev-client/tree/project-quizzes"
            target="_blank"
            className="text-blue-600 underline"
          >
            https://github.com/john101506/webdev-client/tree/project-quizzes
          </a>
        </li>
        <li className="mb-2">
          Server repository:{" "}
          <a
            id="wd-server-repo"
            href="https://github.com/john101506/webdev-server/tree/project-quizzes"
            target="_blank"
            className="text-blue-600 underline"
          >
            https://github.com/john101506/webdev-server/tree/project-quizzes
          </a>
        </li>
      </ul>
    </div>
  );
}

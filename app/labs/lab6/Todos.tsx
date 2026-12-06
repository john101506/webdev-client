"use client";
import { useState } from "react";
import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
type Todo = { _id: string; title: string; completed: boolean };
export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const findAllTodos = async () => {
    const response = await axios.get(TODOS_API);
    setTodos(response.data);
  };
  const findCompletedTodos = async () => {
    const response = await axios.get(`${TODOS_API}?completed=true`);
    setTodos(response.data);
  };
  const createTodo = async () => {
    await axios.post(TODOS_API, { title });
    await findAllTodos();
  };
  const updateTodo = async (todo: Todo) => {
    await axios.put(`${TODOS_API}/${todo._id}`, todo);
    await findAllTodos();
  };
  const deleteTodo = async (todoId: string) => {
    await axios.delete(`${TODOS_API}/${todoId}`);
    await findAllTodos();
  };
  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <button onClick={findAllTodos}
        className="rounded bg-blue-600 px-3 py-1.5 text-white">
        Find all
      </button>
      <button onClick={findCompletedTodos}
        className="ms-2 rounded bg-blue-600 px-3 py-1.5 text-white">
        Find completed
      </button>
      <button onClick={createTodo}
        className="ms-2 rounded bg-green-600 px-3 py-1.5 text-white">
        Create
      </button>
      <br />
      <input value={title} onChange={(e) => setTitle(e.target.value)}
        className="mt-2 rounded border border-neutral-300 px-2 py-1" />
      <ul>
        {todos.map((todo) => (
          <li key={todo._id}>
            <input type="checkbox" checked={todo.completed}
              onChange={(e) =>
                updateTodo({ ...todo, completed: e.target.checked })} />
            {" "}{todo.title}{" "}
            <button onClick={() => deleteTodo(todo._id)}
              className="ms-2 rounded bg-red-600 px-2 py-0.5 text-white">
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
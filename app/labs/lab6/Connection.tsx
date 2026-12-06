"use client";
import { useState } from "react";
import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export default function ConnectionStatus() {
  const [status, setStatus] = useState("Click to read the connection status.");
  const readStatus = async () => {
    const response = await axios.get(`${HTTP_SERVER}/lab6/status`);
    setStatus(JSON.stringify(response.data, null, 2));
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        Students set <code>DATABASE_CONNECTION_STRING</code> on Express. This
        demo checks the server&apos;s database connection status.
      </p>
      <button onClick={readStatus}
        className="rounded bg-blue-600 px-3 py-1.5 text-white">
        Read connection status
      </button>
      <pre>{status}</pre>
      <hr />
    </div>
  );
}
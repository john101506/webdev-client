"use client";
import { useEffect, useState } from "react";
import * as client from "../../(kambaz)/account/client";
import type { User } from "../../(kambaz)/account/users/page";
import PeopleDetails from "../../(kambaz)/courses/[cid]/people/Details";
export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [showUserId, setShowUserId] = useState<string | null>(null);
  const fetchUsers = async () => {
    setUsers((await client.findAllUsers()) as User[]);
  };
  useEffect(() => {
    void fetchUsers();
  }, []);
  const filterUsersByRole = async (role: string) => {
    setRole(role);
    if (role) {
      setUsers(await client.findUsersByRole(role));
    } else {
      fetchUsers();
    }
  };
  const filterUsersByName = async (name: string) => {
    setName(name);
    if (name) {
      setUsers(await client.findUsersByPartialName(name));
    } else {
      fetchUsers();
    }
  };
  const createUser = async () => {
    const user = (await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
    })) as User;
    setUsers([...users, user]);
  };
  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex gap-2">
        <button onClick={() => void createUser()} type="button"
          className="rounded bg-red-600 px-3 py-1.5 text-white">
          + Users
        </button>
        <input onChange={(e) => filterUsersByName(e.target.value)} value={name}
          placeholder="Search people"
          className="rounded border border-neutral-300 px-2 py-1" />
        <select value={role} onChange={(e) => filterUsersByRole(e.target.value)}
          className="rounded border border-neutral-300 px-2 py-1">
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      {showUserId && (
        <PeopleDetails uid={showUserId} onClose={() => {
          setShowUserId(null);
          void fetchUsers();
        }} />
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="p-2">
                <button type="button" onClick={() => setShowUserId(user._id)}
                  className="rounded border border-neutral-300 px-2 text-blue-700 underline">
                  {user.firstName} {user.lastName}
                </button>
              </td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr />
    </div>
  );
}

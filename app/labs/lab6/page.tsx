"use client";

import { useState, useEffect } from "react";

const SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER ?? "http://localhost:4000").replace(/\/$/, "");

type MongoStatus = {
  mongo: boolean;
  mongoose?: string;
  connectionString?: string;
  database?: string;
  note?: string;
};

type Todo = {
  _id: string;
  title: string;
  completed: boolean;
  description?: string;
};

type User = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
};

export default function Lab6() {
  // --- Connection status ---
  const [status, setStatus] = useState<MongoStatus | null>(null);
  const [statusError, setStatusError] = useState("");

  const checkStatus = async () => {
    setStatusError("");
    try {
      const r = await fetch(`${SERVER}/lab6/status`);
      setStatus(await r.json() as MongoStatus);
    } catch {
      setStatusError("Could not reach server.");
    }
  };

  // --- Todos ---
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");

  const fetchTodos = async (completed?: boolean) => {
    const q = completed !== undefined ? `?completed=${String(completed)}` : "";
    const r = await fetch(`${SERVER}/lab6/todos${q}`);
    setTodos(await r.json() as Todo[]);
  };

  const createTodo = async () => {
    if (!newTitle.trim()) return;
    await fetch(`${SERVER}/lab6/todos`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: newTitle.trim() }),
    });
    setNewTitle("");
    await fetchTodos();
  };

  useEffect(() => { void fetchTodos(); }, []);

  // --- Users ---
  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const ROLES = ["ALL", "STUDENT", "TA", "FACULTY", "ADMIN"];

  const fetchUsers = async (role?: string) => {
    const q = role && role !== "ALL" ? `?role=${role}` : "";
    const r = await fetch(`${SERVER}/api/users${q}`);
    setUsers(await r.json() as User[]);
  };

  useEffect(() => { void fetchUsers(); }, []);

  const selectRole = (role: string) => {
    setRoleFilter(role);
    void fetchUsers(role);
  };

  return (
    <div id="wd-lab6">
      <h2>Lab 6: MongoDB</h2>

      {/* 6.2.1 Connection */}
      <section className="mb-8">
        <h3>6.2.1 MongoDB Connection</h3>
        <button
          onClick={checkStatus}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Read connection status
        </button>
        {statusError && <p className="mt-2 text-sm text-red-700">{statusError}</p>}
        {status && (
          <table className="mt-3 border-collapse text-sm">
            <tbody>
              <tr><th className="border p-2 text-left">Connected</th><td className="border p-2">{status.mongo ? "✅ Yes" : "❌ No"}</td></tr>
              <tr><th className="border p-2 text-left">State</th><td className="border p-2">{status.mongoose}</td></tr>
              <tr><th className="border p-2 text-left">Database</th><td className="border p-2">{status.database}</td></tr>
              <tr><th className="border p-2 text-left">String</th><td className="border p-2">{status.connectionString}</td></tr>
              <tr><th className="border p-2 text-left">Note</th><td className="border p-2">{status.note}</td></tr>
            </tbody>
          </table>
        )}
      </section>

      {/* 6.2.5 Todos */}
      <section className="mb-8">
        <h3>6.2.5 Lab 6 Todos (Mongoose CRUD)</h3>
        <div className="mb-3 flex gap-2">
          <button onClick={() => fetchTodos()} className="rounded border border-neutral-300 px-3 py-1.5 text-sm">Find all</button>
          <button onClick={() => fetchTodos(true)} className="rounded border border-neutral-300 px-3 py-1.5 text-sm">Find completed</button>
          <button onClick={() => fetchTodos(false)} className="rounded border border-neutral-300 px-3 py-1.5 text-sm">Find incomplete</button>
        </div>
        <div className="mb-3 flex gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New todo title"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
          />
          <button onClick={createTodo} className="rounded bg-green-600 px-3 py-1.5 text-sm text-white">Create</button>
        </div>
        <ul className="list-disc pl-5 text-sm">
          {todos.map((t) => (
            <li key={t._id}>
              <span className={t.completed ? "line-through text-neutral-400" : ""}>{t.title}</span>
              {" "}
              <span className="text-xs text-neutral-500">({t.completed ? "done" : "pending"})</span>
            </li>
          ))}
          {todos.length === 0 && <li className="text-neutral-500">No todos found.</li>}
        </ul>
      </section>

      {/* 6.2.6 Users */}
      <section>
        <h3>6.2.6 Users</h3>
        <div className="mb-3 flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => selectRole(r)}
              className={`rounded px-3 py-1.5 text-sm ${roleFilter === r ? "bg-blue-600 text-white" : "border border-neutral-300"}`}
            >
              {r === "ALL" ? "All Roles" : r.charAt(0) + r.slice(1).toLowerCase() + "s"}
            </button>
          ))}
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-300 text-left">
              <th className="p-2">Name</th>
              <th className="p-2">Username</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-neutral-200 odd:bg-neutral-50">
                <td className="p-2">{u.firstName} {u.lastName}</td>
                <td className="p-2">{u.username}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.role}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={4} className="p-2 text-neutral-500">No users found.</td></tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

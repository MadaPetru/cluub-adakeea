"use client";

import { useCallback, useEffect, useState } from "react";

type UserRow = {
  id: string;
  username: string | null;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  points: number;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/users").then((r) => r.json());
    setUsers(res.users ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setRole(userId: string, role: "USER" | "ADMIN") {
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Eroare");
      return;
    }
    setMessage(`Rol actualizat: ${data.user.username || data.user.email} → ${data.user.role}`);
    load();
  }

  return (
    <div>
      <h1 className="display text-4xl">Utilizatori</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">Promovează sau retrogradează admini. Nu poți elimina ultimul admin.</p>
      {message ? <p className="mt-4 text-sm text-[var(--accent)]">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
      <ul className="mt-6 space-y-2">
        {users.map((u) => (
          <li
            key={u.id}
            className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">
                {u.name}{" "}
                <span className="text-sm font-normal text-[#9aaf99]">@{u.username || "—"}</span>
              </p>
              <p className="text-sm text-[#b7c7b6]">
                {u.email} · {u.points} pct · {u.role}
              </p>
            </div>
            <div className="flex gap-2">
              {u.role === "USER" ? (
                <button type="button" className="btn btn-accent px-3 py-2 text-sm" onClick={() => setRole(u.id, "ADMIN")}>
                  Fă admin
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost border-white/20 px-3 py-2 text-sm text-white"
                  onClick={() => setRole(u.id, "USER")}
                >
                  Fă user
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { ROLE_ENTITLEMENTS } from "@/lib/rbac";

type UserRow = {
  id: string;
  username: string | null;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  entitlements?: string[];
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
    setMessage(
      `Rol actualizat: ${data.user.username || data.user.email} → ${data.user.role} (${(data.user.entitlements || []).length} entitlements)`,
    );
    load();
  }

  return (
    <div>
      <h1 className="display text-4xl">Utilizatori</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">
        Atribui roluri. Accesul real vine din entitlements legate de rol (nu din rolul în sine).
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(["USER", "ADMIN"] as const).map((role) => (
          <div key={role} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <p className="font-semibold text-[var(--accent)]">{role}</p>
            <p className="mt-1 text-[#b7c7b6]">{ROLE_ENTITLEMENTS[role].join(", ")}</p>
          </div>
        ))}
      </div>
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
                {u.email} · {u.points} pct · rol {u.role}
              </p>
              <p className="mt-1 text-xs text-[#9aaf99]">
                {(u.entitlements || ROLE_ENTITLEMENTS[u.role]).join(" · ")}
              </p>
            </div>
            <div className="flex gap-2">
              {u.role === "USER" ? (
                <button type="button" className="btn btn-accent px-3 py-2 text-sm" onClick={() => setRole(u.id, "ADMIN")}>
                  Rol ADMIN
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost border-white/20 px-3 py-2 text-sm text-white"
                  onClick={() => setRole(u.id, "USER")}
                >
                  Rol USER
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

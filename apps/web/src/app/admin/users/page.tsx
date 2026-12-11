"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AppRole, Entitlement } from "@/lib/rbac";

type UserRow = {
  id: string;
  username: string | null;
  email: string;
  name: string;
  role: AppRole;
  entitlements?: string[];
  points: number;
  createdAt: string;
};

type CatalogItem = { id: Entitlement; label: string; description: string };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | AppRole>("ALL");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [roles, setRoles] = useState<Record<AppRole, Entitlement[]> | null>(null);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [savingRole, setSavingRole] = useState<AppRole | null>(null);
  const [editingEmailId, setEditingEmailId] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  const loadUsers = useCallback(async (q: string) => {
    const res = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`).then((r) => r.json());
    setUsers(res.users ?? []);
  }, []);

  const loadRoles = useCallback(async () => {
    const res = await fetch("/api/admin/roles").then((r) => r.json());
    setRoles(res.roles ?? null);
    setCatalog(res.catalog ?? []);
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  useEffect(() => {
    const id = window.setTimeout(() => loadUsers(query), 200);
    return () => window.clearTimeout(id);
  }, [query, loadUsers]);

  const filtered = useMemo(
    () => (roleFilter === "ALL" ? users : users.filter((u) => u.role === roleFilter)),
    [users, roleFilter],
  );

  async function setRole(userId: string, role: AppRole) {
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
    loadUsers(query);
  }

  function startEditEmail(u: UserRow) {
    setEditingEmailId(u.id);
    setEmailDraft(u.email);
    setError("");
    setMessage("");
  }

  async function saveEmail(userId: string) {
    setSavingEmail(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, email: emailDraft.trim() }),
    });
    const data = await res.json();
    setSavingEmail(false);
    if (!res.ok) {
      setError(data.error || "Nu am putut salva emailul");
      return;
    }
    setEditingEmailId(null);
    setMessage(`Email actualizat: ${data.user.email}`);
    loadUsers(query);
  }

  function toggleEntitlement(role: AppRole, entitlement: Entitlement) {
    if (!roles) return;
    const current = new Set(roles[role]);
    if (current.has(entitlement)) current.delete(entitlement);
    else current.add(entitlement);
    setRoles({ ...roles, [role]: [...current] as Entitlement[] });
  }

  async function saveRoleEntitlements(role: AppRole) {
    if (!roles) return;
    setSavingRole(role);
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/roles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, entitlements: roles[role] }),
    });
    const data = await res.json();
    setSavingRole(null);
    if (!res.ok) {
      setError(data.error || "Salvare entitlements eșuată");
      loadRoles();
      return;
    }
    setMessage(`Entitlements salvate pentru ${role}.`);
    setRoles((prev) => (prev ? { ...prev, [role]: data.entitlements } : prev));
    loadUsers(query);
  }

  return (
    <div>
      <h1 className="display text-4xl">Utilizatori</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">
        Caută utilizatori, setează email (pentru notificări / login), schimbă roluri și entitlements.
      </p>

      <section className="mt-6 space-y-4">
        <h2 className="display text-2xl">Entitlements pe rol</h2>
        {!roles ? (
          <p className="text-sm text-[#9aaf99]">Se încarcă…</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {(["USER", "ADMIN"] as AppRole[]).map((role) => (
              <div key={role} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[var(--accent)]">{role}</p>
                  <button
                    type="button"
                    className="btn btn-accent px-3 py-1.5 text-sm"
                    disabled={savingRole === role}
                    onClick={() => saveRoleEntitlements(role)}
                  >
                    {savingRole === role ? "…" : "Salvează"}
                  </button>
                </div>
                <ul className="mt-3 space-y-2">
                  {catalog.map((item) => {
                    const checked = roles[role].includes(item.id);
                    const locked = role === "ADMIN" && item.id === "admin.panel";
                    return (
                      <li key={item.id}>
                        <label className="flex cursor-pointer items-start gap-2 text-sm">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={checked || locked}
                            disabled={locked}
                            onChange={() => toggleEntitlement(role, item.id)}
                          />
                          <span>
                            <span className="font-semibold">{item.label}</span>
                            <span className="block text-xs text-[#9aaf99]">
                              {item.id} — {item.description}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="block flex-1 text-sm font-semibold">
          Caută
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            placeholder="Nume, email, username…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold sm:w-40">
          Rol
          <select
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "ALL" | AppRole)}
          >
            <option value="ALL">Toate</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </label>
      </div>

      {message ? <p className="mt-4 text-sm text-[var(--accent)]">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

      <ul className="mt-6 space-y-2">
        {filtered.map((u) => (
          <li
            key={u.id}
            className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {u.name}{" "}
                <span className="text-sm font-normal text-[#9aaf99]">@{u.username || "—"}</span>
              </p>
              {editingEmailId === u.id ? (
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="email"
                    className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="email@example.com"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-accent px-3 py-2 text-sm"
                      disabled={savingEmail}
                      onClick={() => saveEmail(u.id)}
                    >
                      {savingEmail ? "…" : "Salvează"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost border-white/20 px-3 py-2 text-sm text-white"
                      onClick={() => setEditingEmailId(null)}
                    >
                      Anulează
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#b7c7b6]">
                  {u.email} · {u.points} pct · rol {u.role}
                </p>
              )}
              <p className="mt-1 text-xs text-[#9aaf99]">{(u.entitlements || []).join(" · ") || "—"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {editingEmailId !== u.id ? (
                <button
                  type="button"
                  className="btn btn-ghost border-white/20 px-3 py-2 text-sm text-white"
                  onClick={() => startEditEmail(u)}
                >
                  Email
                </button>
              ) : null}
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
        {!filtered.length ? <p className="text-sm text-[#9aaf99]">Niciun utilizator găsit.</p> : null}
      </ul>
    </div>
  );
}

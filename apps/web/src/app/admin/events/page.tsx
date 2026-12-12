"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  published: boolean;
};

function toLocalInput(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toIso(local: string) {
  return new Date(local).toISOString();
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [shareFacebook, setShareFacebook] = useState(false);
  const [notifyUsers, setNotifyUsers] = useState(true);
  const [fbConnected, setFbConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<EventRow | null>(null);

  const load = useCallback(async (q = "") => {
    const res = await fetch(`/api/events?admin=1&q=${encodeURIComponent(q)}`).then((r) => r.json());
    setEvents(res.events ?? []);
  }, []);

  useEffect(() => {
    load();
    fetch("/api/social/status")
      .then((r) => r.json())
      .then((d) => {
        const connected = !!d.providers?.facebook?.connected;
        setFbConnected(connected);
        if (connected) setShareFacebook(true);
      })
      .catch(() => null);
  }, [load]);

  useEffect(() => {
    const id = window.setTimeout(() => load(query), 200);
    return () => window.clearTimeout(id);
  }, [query, load]);

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!title.trim() || !startsAt) {
      setError("Titlu și data de început sunt obligatorii.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          location,
          startsAt: toIso(startsAt),
          endsAt: endsAt ? toIso(endsAt) : null,
          published: true,
          share: { facebook: shareFacebook, notify: notifyUsers },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Creare eșuată");
        return;
      }

      let msg = "Eveniment creat.";
      const fb = data.social?.facebook;
      if (shareFacebook && fb) {
        if (fb.ok) msg += ` Postat pe Facebook (${fb.pageName}).`;
        else if (fb.status === "skipped") msg += ` Facebook: ${fb.detail}`;
        else msg += ` Facebook eșuat: ${fb.detail}`;
      }
      if (notifyUsers && data.notify?.email) {
        const mail = data.notify.email;
        if (!mail.configured) {
          msg +=
            " Email: configurează SMTP (SMTP_HOST/USER/PASS) sau RESEND_API_KEY pe Vercel, apoi Redeploy.";
        } else if (!mail.sent) {
          msg += ` Email: 0/${mail.recipients} — ${mail.detail || "trimitere eșuată"}`;
        } else {
          msg += ` Email: ${mail.sent}/${mail.recipients} trimise (BCC).`;
        }
        if (data.notify.push && !data.notify.push.skipped) {
          msg += ` Push: ${data.notify.push.sent} trimise.`;
        }
      }
      setMessage(msg);
      setTitle("");
      setDescription("");
      setLocation("");
      setStartsAt("");
      setEndsAt("");
      load(query);
    } catch {
      setError("Creare eșuată — reîncearcă.");
    } finally {
      setPublishing(false);
    }
  }

  async function shareToFacebook(id: string) {
    setBusyId(id);
    setError("");
    setMessage("");
    const res = await fetch(`/api/events/${id}/share`, { method: "POST" });
    const data = await res.json();
    setBusyId(null);
    if (!res.ok) {
      setError(data.error || "Share eșuat");
      return;
    }
    const fb = data.facebook;
    if (fb?.ok) setMessage(`Postat pe Facebook (${fb.pageName}).`);
    else setError(fb?.detail || "Share Facebook eșuat");
  }

  async function removeEvent(event: EventRow) {
    setBusyId(event.id);
    const res = await fetch(`/api/events?id=${encodeURIComponent(event.id)}`, { method: "DELETE" });
    setBusyId(null);
    setConfirmDelete(null);
    if (!res.ok) {
      setError("Ștergere eșuată");
      return;
    }
    setMessage("Eveniment șters.");
    await load(query);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <section>
        <h1 className="display text-4xl">Evenimente</h1>
        <p className="mt-2 text-sm text-[#b7c7b6]">
          Meciuri, karaoke, seri speciale. Apar pe Home și pe /events. Opțional pe Facebook.
        </p>

        <form onSubmit={createEvent} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <label className="block text-sm font-semibold">
            Titlu
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex. Seară de meci — România"
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            Descriere
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalii, program, ofertă specială…"
            />
          </label>
          <label className="block text-sm font-semibold">
            Locație (opțional)
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Lasă gol = adresa restaurantului"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Începe
              <input
                type="datetime-local"
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm font-semibold">
              Se termină (opțional)
              <input
                type="datetime-local"
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </label>
          </div>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={notifyUsers}
              disabled={publishing}
              onChange={(e) => setNotifyUsers(e.target.checked)}
            />
            <span>
              <span className="font-semibold">Email + push către utilizatori</span>
              <span className="block text-[#9aaf99]">
                Template din Admin → Email. Push pe dispozitivele înregistrate.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={shareFacebook}
              disabled={publishing || !fbConnected}
              onChange={(e) => setShareFacebook(e.target.checked)}
            />
            <span>
              <span className="font-semibold">Postează pe Facebook</span>
              <span className="block text-[#9aaf99]">
                {fbConnected ? "La creare, evenimentul e partajat pe Page." : "Conectează Facebook din Setări."}
              </span>
            </span>
          </label>

          <button type="submit" className="btn btn-accent" disabled={publishing}>
            {publishing ? "Se creează…" : "Creează eveniment"}
          </button>
          {publishing ? (
            <div
              className="flex items-center gap-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-sm text-[#eef4ea]"
              role="status"
              aria-live="polite"
            >
              <span
                className="inline-block h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
                aria-hidden
              />
              <span>
                Se creează evenimentul
                {notifyUsers ? " și se trimit emailurile / push" : ""}
                {shareFacebook ? " (+ Facebook)" : ""}. Poate dura câteva secunde…
              </span>
            </div>
          ) : null}
          {message ? <p className="text-sm text-[var(--accent)]">{message}</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </form>
      </section>

      <section>
        <h2 className="display text-2xl">Listă</h2>
        <label className="mt-3 block text-sm font-semibold">
          Caută
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Titlu, locație…"
          />
        </label>
        <ul className="mt-4 space-y-3">
          {events.map((event) => (
            <li key={event.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-[#9aaf99]">
                {new Date(event.startsAt).toLocaleString("ro-RO")}
                {event.endsAt ? ` → ${new Date(event.endsAt).toLocaleString("ro-RO")}` : ""}
              </p>
              <p className="mt-1 font-semibold">{event.title}</p>
              {event.location ? <p className="text-sm text-[#b7c7b6]">{event.location}</p> : null}
              {event.description ? <p className="mt-2 text-sm text-[#d7e2d6]">{event.description}</p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/15 disabled:opacity-50"
                  disabled={!fbConnected || busyId === event.id}
                  onClick={() => shareToFacebook(event.id)}
                >
                  {busyId === event.id ? "…" : "Share Facebook"}
                </button>
                <button
                  type="button"
                  className="rounded-full bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
                  disabled={busyId === event.id}
                  onClick={() => setConfirmDelete(event)}
                >
                  Șterge
                </button>
              </div>
            </li>
          ))}
          {!events.length ? <p className="text-sm text-[#9aaf99]">Niciun eveniment.</p> : null}
        </ul>
        {/* keep datetime helper referenced for draft edits later */}
        <span className="hidden">{toLocalInput(null)}</span>
      </section>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Ștergi evenimentul?"
        description={
          confirmDelete
            ? `Evenimentul „${confirmDelete.title}” va fi șters definitiv.`
            : undefined
        }
        confirmLabel="Șterge evenimentul"
        cancelLabel="Anulează"
        danger
        busy={busyId === confirmDelete?.id}
        onCancel={() => (busyId ? null : setConfirmDelete(null))}
        onConfirm={() => {
          if (confirmDelete) void removeEvent(confirmDelete);
        }}
      />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

type Template = {
  id: "MENU_CREATED" | "EVENT_CREATED";
  name: string;
  subject: string;
  htmlBody: string;
};

type Meta = Record<string, { name: string; description: string; placeholders: string[] }>;

export default function AdminEmailTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [meta, setMeta] = useState<Meta>({});
  const [activeId, setActiveId] = useState<"MENU_CREATED" | "EVENT_CREATED">("MENU_CREATED");
  const [subject, setSubject] = useState("");
  const [htmlBody, setHtmlBody] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [mailConfigured, setMailConfigured] = useState(false);
  const [mailFrom, setMailFrom] = useState<string | null>(null);
  const [pushConfigured, setPushConfigured] = useState(false);

  useEffect(() => {
    fetch("/api/admin/email-templates")
      .then((r) => r.json())
      .then((d) => {
        setTemplates(d.templates ?? []);
        setMeta(d.meta ?? {});
        setMailConfigured(!!d.mail?.configured);
        setMailFrom(d.mail?.from ?? null);
        setPushConfigured(!!d.push?.configured);
        const first = (d.templates?.[0]?.id as Template["id"]) || "MENU_CREATED";
        setActiveId(first);
      })
      .catch(() => setError("Nu am putut încărca template-urile"));
  }, []);

  useEffect(() => {
    const current = templates.find((t) => t.id === activeId);
    if (!current) return;
    setSubject(current.subject);
    setHtmlBody(current.htmlBody);
    setMessage("");
    setError("");
  }, [activeId, templates]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    const res = await fetch("/api/admin/email-templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: activeId, subject, htmlBody }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Salvare eșuată");
      return;
    }
    setTemplates((prev) => prev.map((t) => (t.id === data.template.id ? data.template : t)));
    setMessage("Template salvat.");
  }

  const activeMeta = meta[activeId];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl">Email templates</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#b7c7b6]">
          Editează emailurile trimise automat după publicarea unui meniu sau eveniment. Folosește
          placeholder-ele din listă —{" "}
          <code className="text-[var(--accent)]">{"{{menu}}"}</code> /{" "}
          <code className="text-[var(--accent)]">{"{{event}}"}</code> inserează conținutul în body.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Resend</p>
          <p className="mt-2">
            {mailConfigured ? (
              <>
                Configurat{mailFrom ? ` · from: ${mailFrom}` : ""}. Cheia vine din{" "}
                <code>RESEND_API_KEY</code>.
              </>
            ) : (
              <>
                Lipsește <code>RESEND_API_KEY</code> (și opțional <code>EMAIL_FROM</code>). Pentru SMTP
                Resend: <code>RESEND_USE_SMTP=true</code>.
              </>
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Push</p>
          <p className="mt-2">
            {pushConfigured
              ? "VAPID configurat pentru Web Push. App mobil: token FCM/Expo via /api/push/subscribe."
              : "Opțional: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT pentru Web Push."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["MENU_CREATED", "EVENT_CREATED"] as const).map((id) => (
          <button
            key={id}
            type="button"
            className={`btn ${activeId === id ? "btn-accent" : "btn-ghost border-white/20 text-white"}`}
            onClick={() => setActiveId(id)}
          >
            {meta[id]?.name || id}
          </button>
        ))}
      </div>

      {activeMeta ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[#b7c7b6]">
          <p>{activeMeta.description}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Placeholders</p>
          <p className="mt-2 flex flex-wrap gap-2">
            {activeMeta.placeholders.map((p) => (
              <code key={p} className="rounded-lg bg-black/20 px-2 py-1 text-[var(--accent)]">
                {p}
              </code>
            ))}
          </p>
        </div>
      ) : null}

      <form onSubmit={save} className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
        <label className="block text-sm font-semibold">
          Subject
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Body HTML
          <textarea
            className="mt-1 min-h-80 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-mono text-xs leading-relaxed"
            value={htmlBody}
            onChange={(e) => setHtmlBody(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="btn btn-accent">
          Salvează template
        </button>
        {message ? <p className="text-sm text-[var(--accent)]">{message}</p> : null}
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </form>
    </div>
  );
}

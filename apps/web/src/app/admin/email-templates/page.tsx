"use client";

import { useEffect, useMemo, useState } from "react";

type TemplateId = "MENU_CREATED" | "EVENT_CREATED";

type Template = {
  id: TemplateId;
  name: string;
  subject: string;
  htmlBody: string;
};

type PlaceholderMeta = { key: string; label: string };

type Meta = Record<
  string,
  { name: string; shortName: string; description: string; placeholders: PlaceholderMeta[] }
>;

type PreviewSample = {
  source: "latest" | "sample";
  label: string;
  vars: Record<string, string>;
};

function applyPlaceholders(template: string, vars: Record<string, string>) {
  return template.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, key: string) => {
    const value = vars[key.toLowerCase()];
    return value ?? "";
  });
}

export default function AdminEmailTemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [meta, setMeta] = useState<Meta>({});
  const [preview, setPreview] = useState<Partial<Record<TemplateId, PreviewSample>>>({});
  const [activeId, setActiveId] = useState<TemplateId>("MENU_CREATED");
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
        setPreview(d.preview ?? {});
        setMailConfigured(!!d.mail?.configured);
        setMailFrom(d.mail?.from ?? null);
        setPushConfigured(!!d.push?.configured);
        const first = (d.templates?.[0]?.id as TemplateId) || "MENU_CREATED";
        setActiveId(first);
      })
      .catch(() => setError("Nu am putut încărca șabloanele"));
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
    setMessage("Șablon salvat.");
  }

  const activeMeta = meta[activeId];
  const activePreview = preview[activeId];
  const previewVars = activePreview?.vars ?? {};

  const renderedSubject = useMemo(
    () => applyPlaceholders(subject, previewVars),
    [subject, previewVars],
  );
  const renderedHtml = useMemo(
    () => applyPlaceholders(htmlBody, previewVars),
    [htmlBody, previewVars],
  );

  function insertPlaceholder(key: string) {
    setHtmlBody((prev) => `${prev}${prev.endsWith("\n") || !prev ? "" : "\n"}${key}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl">Șabloane email</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#b7c7b6]">
          Două schițe separate: una pentru meniu nou, una pentru eveniment nou. Placeholder-ele
          se completează automat din meniul sau evenimentul creat când se trimite emailul.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Email (Resend)</p>
          <p className="mt-2">
            {mailConfigured ? (
              <>
                Configurat{mailFrom ? ` · expeditor: ${mailFrom}` : ""}. Cheia vine din{" "}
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
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Notificări push</p>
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
            {meta[id]?.shortName || meta[id]?.name || id}
          </button>
        ))}
      </div>

      {activeMeta ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[#b7c7b6]">
          <p className="font-semibold text-white">{activeMeta.name}</p>
          <p className="mt-1">{activeMeta.description}</p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">
            Placeholdere (valori din {activeId === "MENU_CREATED" ? "meniul" : "evenimentul"} creat)
          </p>
          <ul className="mt-3 space-y-2">
            {activeMeta.placeholders.map((p) => (
              <li key={p.key} className="flex flex-wrap items-start gap-2">
                <button
                  type="button"
                  className="rounded-lg bg-black/20 px-2 py-1 font-mono text-[var(--accent)] hover:bg-black/35"
                  onClick={() => insertPlaceholder(p.key)}
                  title="Inserează în corp"
                >
                  {p.key}
                </button>
                <span className="pt-1 text-[#b7c7b6]">{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="display text-2xl">Editare schiță</h2>
          <label className="block text-sm font-semibold">
            Subiect
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            Corp HTML
            <textarea
              className="mt-1 min-h-80 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-mono text-xs leading-relaxed"
              value={htmlBody}
              onChange={(e) => setHtmlBody(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn btn-accent">
            Salvează șablonul
          </button>
          {message ? <p className="text-sm text-[var(--accent)]">{message}</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </form>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div>
            <h2 className="display text-2xl">Cum arată emailul</h2>
            <p className="mt-1 text-sm text-[#b7c7b6]">
              {activePreview?.label ||
                "Preview cu placeholderele înlocuite din meniul / evenimentul selectat."}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#eef2ea] text-[#12241c] shadow-lg">
            <div className="border-b border-black/10 bg-[#dde5d6] px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-[0.12em] text-[#3a4f45]">Subiect</p>
              <p className="mt-1 font-semibold leading-snug">{renderedSubject || "—"}</p>
            </div>
            <iframe
              title="Preview email"
              className="min-h-[420px] w-full bg-white"
              sandbox=""
              srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#fff;}</style></head><body>${renderedHtml}</body></html>`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

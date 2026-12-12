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

const TEMPLATE_TABS: Array<{
  id: TemplateId;
  title: string;
  hint: string;
  badge: string;
}> = [
  {
    id: "MENU_CREATED",
    title: "Meniu nou",
    hint: "Trimis automat când publici un meniu",
    badge: "Meniu",
  },
  {
    id: "EVENT_CREATED",
    title: "Eveniment nou",
    hint: "Trimis automat când creezi un eveniment",
    badge: "Eveniment",
  },
];

function applyPlaceholders(template: string, vars: Record<string, string>) {
  return template.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_, key: string) => {
    const value = vars[key.toLowerCase()];
    return value ?? "";
  });
}

function escapeForSrcDoc(html: string) {
  return html.replace(/<\/(script|iframe)/gi, "<\\/$1");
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
  const [mailTransport, setMailTransport] = useState<string>("none");
  const [mailFrom, setMailFrom] = useState<string | null>(null);
  const [mailReplyTo, setMailReplyTo] = useState<string | null>(null);
  const [pushConfigured, setPushConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/email-templates")
      .then((r) => r.json())
      .then((d) => {
        setTemplates(d.templates ?? []);
        setMeta(d.meta ?? {});
        setPreview(d.preview ?? {});
        setMailConfigured(!!d.mail?.configured);
        setMailTransport(d.mail?.transport || "none");
        setMailFrom(d.mail?.from ?? null);
        setMailReplyTo(d.mail?.replyTo ?? null);
        setPushConfigured(!!d.push?.configured);
        const first = (d.templates?.[0]?.id as TemplateId) || "MENU_CREATED";
        setActiveId(first);
      })
      .catch(() => setError("Nu am putut încărca șabloanele"))
      .finally(() => setLoading(false));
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

  const activeTab = TEMPLATE_TABS.find((t) => t.id === activeId)!;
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

  const previewSrcDoc = useMemo(
    () =>
      `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
        html,body{margin:0;padding:0;background:#fff;color:#12241c;}
        body{padding:20px;font-family:Georgia,serif;line-height:1.5;}
        a{color:#143528;}
        img{max-width:100%;height:auto;}
      </style></head><body>${escapeForSrcDoc(renderedHtml)}</body></html>`,
    [renderedHtml],
  );

  function insertPlaceholder(key: string) {
    setHtmlBody((prev) => `${prev}${prev.endsWith("\n") || !prev ? "" : "\n"}${key}`);
  }

  if (loading) {
    return <p className="text-[#b7c7b6]">Se încarcă șabloanele…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl">Șabloane email</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#b7c7b6]">
          Alege schița, editează subiectul și corpul HTML, apoi vezi imediat cum arată emailul în
          vizualizator.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Email</p>
          <p className="mt-2 text-[#d7e2d6]">
            {mailConfigured ? (
              <>
                Configurat ({mailTransport === "smtp" ? "SMTP personal" : "Resend"})
                {mailFrom ? ` · From: ${mailFrom}` : ""}
                {mailReplyTo ? ` · Reply-To: ${mailReplyTo}` : ""}.
              </>
            ) : (
              <>
                Configurează SMTP (<code>SMTP_HOST</code> / <code>SMTP_USER</code> / <code>SMTP_PASS</code>) pe
                Vercel, sau <code>RESEND_API_KEY</code> cu domeniu verificat.
              </>
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">Notificări push</p>
          <p className="mt-2 text-[#d7e2d6]">
            {pushConfigured
              ? "VAPID configurat pentru Web Push."
              : "Opțional: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT."}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">
          Alege schița
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TEMPLATE_TABS.map((tab) => {
            const active = activeId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                aria-pressed={active}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? "border-[var(--accent)] bg-[#f3f8ec] shadow-[0_0_0_3px_rgba(162,217,76,0.45)]"
                    : "border-[#9bb59a] bg-[#f3f8ec] hover:border-[var(--accent)]"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full bg-[#143528] px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[#eef4ea]">
                    {tab.badge}
                  </span>
                  {active ? (
                    <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                      Selectat
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#9bb59a] px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#3a4f45]">
                      Alege
                    </span>
                  )}
                </span>
                <span className="mt-3 block display text-2xl leading-none text-[#12241c]">{tab.title}</span>
                <span className="mt-2 block text-sm text-[#3a4f45]">{tab.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeMeta ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[#b7c7b6]">
          <p className="font-semibold text-white">{activeMeta.name || activeTab.title}</p>
          <p className="mt-1">{activeMeta.description}</p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[#9aaf99]">
            Placeholdere (din {activeId === "MENU_CREATED" ? "meniul" : "evenimentul"} creat)
          </p>
          <ul className="mt-3 space-y-2">
            {activeMeta.placeholders.map((p) => (
              <li key={p.key} className="flex flex-wrap items-start gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-[var(--accent)]/30 bg-black/25 px-2 py-1 font-mono text-[var(--accent)] hover:bg-black/40"
                  onClick={() => insertPlaceholder(p.key)}
                  title="Inserează în corp"
                >
                  {p.key}
                </button>
                <span className="pt-1 text-[#c9d7c8]">{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-white/15 bg-[#13281e] p-5">
          <h2 className="display text-2xl text-white">Editare — {activeTab.title}</h2>
          <label className="block text-sm font-semibold text-[#eef4ea]">
            Subiect
            <input
              className="mt-1 w-full rounded-xl border border-white/20 bg-[#0f241a] px-3 py-2 text-[#eef4ea] outline-none focus:border-[var(--accent)]"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-semibold text-[#eef4ea]">
            Corp HTML
            <textarea
              className="mt-1 min-h-72 w-full rounded-xl border border-white/20 bg-[#0f241a] px-3 py-2 font-mono text-xs leading-relaxed text-[#d7e2d6] outline-none focus:border-[var(--accent)]"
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

        <div className="space-y-3 xl:sticky xl:top-4">
          <div className="rounded-2xl border border-white/15 bg-[#13281e] p-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="display text-2xl text-white">Vizualizator email</h2>
                <p className="mt-1 text-sm text-[#b7c7b6]">
                  {activePreview?.label ||
                    "Preview live: subiect + corp cu placeholderele înlocuite."}
                </p>
              </div>
              <span className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
                Live
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-black/10 bg-white text-[#12241c] shadow-[0_18px_50px_rgba(0,0,0,0.35)]">
              <div className="border-b border-black/8 bg-[#f3f6f0] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-2 text-xs font-semibold text-[#3a4f45]">Inbox · Adakeea</span>
                </div>
              </div>

              <div className="space-y-2 border-b border-black/8 bg-[#fafcf8] px-4 py-3 text-sm">
                <p>
                  <span className="inline-block w-16 text-[#6a7c70]">De la</span>
                  <span className="font-semibold">{mailFrom || "Adakeea Grill <onboarding@resend.dev>"}</span>
                </p>
                <p>
                  <span className="inline-block w-16 text-[#6a7c70]">Reply</span>
                  <span className="font-semibold">{mailReplyTo || "mada.petru@digitalexplorer.ro"}</span>
                </p>
                <p>
                  <span className="inline-block w-16 text-[#6a7c70]">Către</span>
                  <span className="font-semibold">utilizatori (BCC, ascunși între ei)</span>
                </p>
                <p>
                  <span className="inline-block w-16 text-[#6a7c70]">Subiect</span>
                  <span className="font-semibold leading-snug">{renderedSubject || "—"}</span>
                </p>
              </div>

              <iframe
                title="Vizualizator email"
                className="min-h-[460px] w-full bg-white"
                sandbox=""
                srcDoc={previewSrcDoc}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

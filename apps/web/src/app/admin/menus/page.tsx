"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type MenuItemDraft = { name: string; description: string; price: string };
type CourseDraft = { title: string; items: MenuItemDraft[] };

type MenuItemRow = {
  id?: string;
  name: string;
  description: string | null;
  price: number | null;
  sortOrder: number;
  courseId?: string | null;
};

type MenuCourseRow = {
  id: string;
  title: string;
  sortOrder: number;
  items: MenuItemRow[];
};

type MenuRow = {
  id: string;
  title: string;
  body: string;
  menuPrice: number | null;
  menuDate: string;
  createdAt?: string;
  courses?: MenuCourseRow[];
  items: MenuItemRow[];
};

const emptyItem = (): MenuItemDraft => ({ name: "", description: "", price: "" });
const emptyCourse = (title: string): CourseDraft => ({
  title,
  items: [emptyItem(), emptyItem()],
});

type SocialStatus = {
  facebook: {
    configured: boolean;
    connected: boolean;
    connection: { pageName: string } | null;
  };
};

function parsePrice(raw: string): number | null | typeof NaN {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed.replace(",", "."));
  return Number.isNaN(n) ? NaN : n;
}

export default function AdminMenusPage() {
  const [title, setTitle] = useState("Meniul zilei");
  const [body, setBody] = useState("");
  const [menuPrice, setMenuPrice] = useState("");
  const [courses, setCourses] = useState<CourseDraft[]>([emptyCourse("Felul 1"), emptyCourse("Felul 2")]);
  const [history, setHistory] = useState<MenuRow[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MenuRow | null>(null);
  const [shareFacebook, setShareFacebook] = useState(false);
  const [notifyUsers, setNotifyUsers] = useState(true);
  const [social, setSocial] = useState<SocialStatus | null>(null);
  const [historyQuery, setHistoryQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<MenuRow | null>(null);

  const todayLabel = new Date().toLocaleDateString("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const loadHistory = useCallback(async (q = "") => {
    const res = await fetch(`/api/menu?history=1&q=${encodeURIComponent(q)}`).then((r) => r.json());
    setHistory(res.menus ?? []);
  }, []);

  useEffect(() => {
    loadHistory();
    fetch("/api/social/status")
      .then((r) => r.json())
      .then((d) => {
        setSocial(d.providers ?? null);
        if (d.providers?.facebook?.connected) setShareFacebook(true);
      })
      .catch(() => null);
  }, [loadHistory]);

  useEffect(() => {
    const id = window.setTimeout(() => loadHistory(historyQuery), 200);
    return () => window.clearTimeout(id);
  }, [historyQuery, loadHistory]);

  function updateCourseTitle(courseIndex: number, value: string) {
    setCourses((prev) => prev.map((c, i) => (i === courseIndex ? { ...c, title: value } : c)));
  }

  function updateItem(courseIndex: number, itemIndex: number, patch: Partial<MenuItemDraft>) {
    setCourses((prev) =>
      prev.map((c, i) =>
        i === courseIndex
          ? { ...c, items: c.items.map((it, j) => (j === itemIndex ? { ...it, ...patch } : it)) }
          : c,
      ),
    );
  }

  function addItem(courseIndex: number) {
    setCourses((prev) =>
      prev.map((c, i) => (i === courseIndex ? { ...c, items: [...c.items, emptyItem()] } : c)),
    );
  }

  function removeItem(courseIndex: number, itemIndex: number) {
    setCourses((prev) =>
      prev.map((c, i) =>
        i === courseIndex ? { ...c, items: c.items.filter((_, j) => j !== itemIndex) } : c,
      ),
    );
  }

  function addCourse() {
    setCourses((prev) => [...prev, emptyCourse(`Felul ${prev.length + 1}`)]);
  }

  function removeCourse(courseIndex: number) {
    setCourses((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== courseIndex)));
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const payloadCourses = courses
      .map((course, courseIndex) => {
        const items = course.items
          .filter((it) => it.name.trim())
          .map((it, itemIndex) => {
            const price = parsePrice(it.price);
            return {
              name: it.name.trim(),
              description: it.description.trim() || undefined,
              price,
              sortOrder: itemIndex,
            };
          });
        return {
          title: course.title.trim() || `Felul ${courseIndex + 1}`,
          sortOrder: courseIndex,
          items,
        };
      })
      .filter((c) => c.items.length > 0);

    if (!payloadCourses.length) {
      setError("Adaugă cel puțin un fel cu un produs.");
      return;
    }
    if (payloadCourses.some((c) => c.items.some((it) => it.price != null && Number.isNaN(it.price)))) {
      setError("Prețul pe produs e invalid (lasă gol sau pune un număr).");
      return;
    }

    const parsedMenuPrice = parsePrice(menuPrice);
    if (parsedMenuPrice != null && Number.isNaN(parsedMenuPrice)) {
      setError("Prețul meniului e invalid.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          menuPrice: parsedMenuPrice,
          courses: payloadCourses,
          share: { facebook: shareFacebook, notify: notifyUsers },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Publicare eșuată");
        return;
      }
      let msg = "Meniul a fost publicat.";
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
      setMenuPrice("");
      setCourses([emptyCourse("Felul 1"), emptyCourse("Felul 2")]);
      if (data.menu) {
        setHistory((prev) => [data.menu as MenuRow, ...prev.filter((m) => m.id !== data.menu.id)]);
        setSelected(data.menu as MenuRow);
      }
      await loadHistory(historyQuery);
    } catch {
      setError("Publicare eșuată — reîncearcă.");
    } finally {
      setPublishing(false);
    }
  }

  function coursesFromMenu(menu: MenuRow): { title: string; items: MenuItemRow[] }[] {
    if (menu.courses?.length) {
      return menu.courses.map((c) => ({ title: c.title, items: c.items }));
    }
    return [{ title: "Meniu", items: menu.items }];
  }

  function loadAsDraft(menu: MenuRow) {
    setTitle(menu.title);
    setBody(menu.body || "");
    setMenuPrice(menu.menuPrice != null ? String(menu.menuPrice) : "");
    setCourses(
      coursesFromMenu(menu).map((c) => ({
        title: c.title,
        items: c.items.map((it) => ({
          name: it.name,
          description: it.description ?? "",
          price: it.price != null ? String(it.price) : "",
        })),
      })),
    );
    setSelected(null);
    setMessage("Meniu încărcat ca draft — publică din nou pentru a-l face activ.");
  }

  async function deleteMenu(menu: MenuRow) {
    setDeletingId(menu.id);
    setError("");
    setMessage("");
    const res = await fetch(`/api/menu?id=${encodeURIComponent(menu.id)}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setDeletingId(null);
    setConfirmDelete(null);
    if (!res.ok) {
      setError(data.error || "Ștergere eșuată");
      return;
    }
    if (selected?.id === menu.id) setSelected(null);
    setHistory((prev) => prev.filter((m) => m.id !== menu.id));
    setMessage("Meniul a fost șters.");
    await loadHistory(historyQuery);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section>
        <h1 className="display text-4xl">Meniuri</h1>
        <p className="mt-2 text-sm text-[#b7c7b6]">
          Felul 1 / Felul 2 cu seturi de produse. Preț pe meniu și/sau pe produs (opțional).
        </p>
        <form onSubmit={publish} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <label className="block text-sm font-semibold">
            Titlu
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <span className="mt-1 block text-xs font-normal text-[#9aaf99]">
              La publicare se adaugă automat data: „{title.trim() || "Meniul zilei"} — {todayLabel}”
            </span>
          </label>
          <label className="block text-sm font-semibold">
            Notă (opțional)
            <textarea
              className="mt-1 min-h-20 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          <label className="block text-sm font-semibold">
            Preț meniu (opțional)
            <input
              className="mt-1 w-full max-w-xs rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              placeholder="ex. 45"
              inputMode="decimal"
              value={menuPrice}
              onChange={(e) => setMenuPrice(e.target.value)}
            />
          </label>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Feluri</h2>
              <button type="button" className="text-sm text-[var(--accent)]" onClick={addCourse}>
                + Adaugă fel
              </button>
            </div>

            {courses.map((course, courseIndex) => (
              <div key={courseIndex} className="space-y-3 rounded-2xl border border-white/10 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="min-w-[10rem] flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-semibold"
                    value={course.title}
                    onChange={(e) => updateCourseTitle(courseIndex, e.target.value)}
                    placeholder={`Felul ${courseIndex + 1}`}
                  />
                  <button
                    type="button"
                    className="text-sm text-red-300 disabled:opacity-40"
                    disabled={courses.length <= 1}
                    onClick={() => removeCourse(courseIndex)}
                  >
                    Șterge fel
                  </button>
                </div>

                {course.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-[1fr_1fr_100px_auto]"
                  >
                    <input
                      className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                      placeholder="Nume"
                      value={item.name}
                      onChange={(e) => updateItem(courseIndex, itemIndex, { name: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                      placeholder="Descriere"
                      value={item.description}
                      onChange={(e) => updateItem(courseIndex, itemIndex, { description: e.target.value })}
                    />
                    <input
                      className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                      placeholder="Preț (opț.)"
                      inputMode="decimal"
                      value={item.price}
                      onChange={(e) => updateItem(courseIndex, itemIndex, { price: e.target.value })}
                    />
                    <button
                      type="button"
                      className="text-sm text-red-300"
                      onClick={() => removeItem(courseIndex, itemIndex)}
                    >
                      Șterge
                    </button>
                  </div>
                ))}

                <button type="button" className="text-sm text-[var(--accent)]" onClick={() => addItem(courseIndex)}>
                  + Produs în {course.title || `Felul ${courseIndex + 1}`}
                </button>
              </div>
            ))}
          </div>

          <fieldset className="space-y-3 rounded-xl border border-white/10 p-4" disabled={publishing}>
            <legend className="px-1 text-sm font-semibold text-[#b7c7b6]">Notificări & social</legend>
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
                  Folosește template-ul din Admin → Email. Push dacă au dispozitiv înregistrat.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={shareFacebook}
                disabled={publishing || !social?.facebook?.connected}
                onChange={(e) => setShareFacebook(e.target.checked)}
              />
              <span>
                <span className="font-semibold">Facebook</span>
                {social?.facebook?.connected ? (
                  <span className="block text-[#9aaf99]">Page: {social.facebook.connection?.pageName}</span>
                ) : (
                  <span className="block text-[#9aaf99]">
                    {social?.facebook?.configured === false
                      ? "Configurează FACEBOOK_APP_ID / SECRET pe Vercel."
                      : "Conectează Page-ul din Admin → Setări."}
                  </span>
                )}
              </span>
            </label>
          </fieldset>

          <button className="btn btn-accent" type="submit" disabled={publishing}>
            {publishing ? "Se publică…" : "Publică meniul"}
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
                Se publică meniul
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
        <h2 className="display text-2xl">Istoric</h2>
        <p className="mt-1 text-sm text-[#9aaf99]">Cel mai recent e primul, cu oră de publicare.</p>
        <label className="mt-3 block text-sm font-semibold">
          Caută în istoric
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            placeholder="Titlu, fel, produs…"
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
          />
        </label>
        <ul className="mt-4 space-y-3">
          {history.map((menu, index) => {
            const courseCount = menu.courses?.length || 0;
            const itemCount =
              menu.courses?.reduce((n, c) => n + c.items.length, 0) || menu.items.length;
            const isLatest = index === 0 && !historyQuery.trim();
            const isSelected = selected?.id === menu.id;
            return (
              <li
                key={menu.id}
                className={`rounded-2xl border px-4 py-3 ${
                  isSelected
                    ? "border-[var(--accent)] bg-[var(--accent)]/10"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <button type="button" className="w-full text-left" onClick={() => setSelected(menu)}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-white">{menu.title}</p>
                    {isLatest ? (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                        Cel mai recent
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[#9aaf99]">
                    Publicat {new Date(menu.createdAt || menu.menuDate).toLocaleString("ro-RO")}
                  </p>
                  <p className="mt-1 text-sm text-[#b7c7b6]">
                    {courseCount ? `${courseCount} feluri · ` : ""}
                    {itemCount} produse
                    {menu.menuPrice != null ? ` · meniu ${menu.menuPrice.toFixed(2)} RON` : ""}
                  </p>
                </button>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-ink)] hover:brightness-105"
                    onClick={() => loadAsDraft(menu)}
                  >
                    Editează ca draft
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-400"
                    disabled={deletingId === menu.id}
                    onClick={() => setConfirmDelete(menu)}
                  >
                    Șterge
                  </button>
                </div>
              </li>
            );
          })}
          {!history.length ? <p className="text-sm text-[#9aaf99]">Niciun meniu găsit.</p> : null}
        </ul>

        {selected ? (
          <div className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="display text-xl">{selected.title}</h3>
                <p className="text-xs text-[#9aaf99]">
                  {new Date(selected.createdAt || selected.menuDate).toLocaleString("ro-RO")}
                </p>
                {selected.menuPrice != null ? (
                  <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                    Preț meniu: {selected.menuPrice.toFixed(2)} RON
                  </p>
                ) : null}
              </div>
              <button type="button" className="text-sm text-[#9aaf99]" onClick={() => setSelected(null)}>
                Închide
              </button>
            </div>
            {selected.body ? <p className="mt-2 text-sm text-[#b7c7b6]">{selected.body}</p> : null}

            {coursesFromMenu(selected).map((course, ci) => (
              <div key={ci} className="mt-4">
                <p className="text-sm font-semibold text-[var(--accent)]">{course.title}</p>
                <ul className="mt-2 space-y-2">
                  {course.items.map((it, i) => (
                    <li key={i} className="flex justify-between gap-3 border-b border-white/10 py-2 text-sm">
                      <div>
                        <p className="font-semibold">{it.name}</p>
                        {it.description ? <p className="text-[#9aaf99]">{it.description}</p> : null}
                      </div>
                      <p className="font-bold text-[var(--accent)]">
                        {it.price != null ? `${it.price.toFixed(2)} RON` : "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Ștergi meniul?"
        description={
          confirmDelete
            ? `Meniul „${confirmDelete.title}” va fi șters definitiv din istoric și de pe site.`
            : undefined
        }
        confirmLabel="Șterge meniul"
        cancelLabel="Anulează"
        danger
        busy={!!deletingId}
        onCancel={() => (deletingId ? null : setConfirmDelete(null))}
        onConfirm={() => {
          if (confirmDelete) void deleteMenu(confirmDelete);
        }}
      />
    </div>
  );
}

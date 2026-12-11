"use client";

import { useCallback, useEffect, useState } from "react";

type MenuItemDraft = { name: string; description: string; price: string };
type MenuRow = {
  id: string;
  title: string;
  body: string;
  menuDate: string;
  createdAt: string;
  items: { name: string; description: string | null; price: number; sortOrder: number }[];
};

const emptyItem = (): MenuItemDraft => ({ name: "", description: "", price: "" });

type SocialStatus = {
  facebook: {
    configured: boolean;
    connected: boolean;
    connection: { pageName: string } | null;
  };
};

export default function AdminMenusPage() {
  const [title, setTitle] = useState("Meniul zilei");
  const [body, setBody] = useState("");
  const [items, setItems] = useState<MenuItemDraft[]>([emptyItem(), emptyItem()]);
  const [history, setHistory] = useState<MenuRow[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MenuRow | null>(null);
  const [shareFacebook, setShareFacebook] = useState(false);
  const [social, setSocial] = useState<SocialStatus | null>(null);

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/menu?history=1").then((r) => r.json());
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

  function updateItem(index: number, patch: Partial<MenuItemDraft>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const payloadItems = items
      .filter((it) => it.name.trim())
      .map((it, index) => ({
        name: it.name.trim(),
        description: it.description.trim() || undefined,
        price: Number(it.price),
        sortOrder: index,
      }));

    if (!payloadItems.length || payloadItems.some((it) => Number.isNaN(it.price))) {
      setError("Adaugă cel puțin un produs cu preț valid.");
      return;
    }

    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        body,
        items: payloadItems,
        share: { facebook: shareFacebook },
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
    setMessage(msg);
    setItems([emptyItem(), emptyItem()]);
    loadHistory();
  }

  function loadAsDraft(menu: MenuRow) {
    setTitle(menu.title);
    setBody(menu.body || "");
    setItems(
      menu.items.map((it) => ({
        name: it.name,
        description: it.description ?? "",
        price: String(it.price),
      })),
    );
    setSelected(null);
    setMessage("Meniu încărcat ca draft — publică din nou pentru a-l face activ.");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section>
        <h1 className="display text-4xl">Meniuri</h1>
        <p className="mt-2 text-sm text-[#b7c7b6]">Publică meniul zilei cu prețuri. Istoricul rămâne.</p>
        <form onSubmit={publish} className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <label className="block text-sm font-semibold">
            Titlu
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            Notă (opțional)
            <textarea
              className="mt-1 min-h-20 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Produse</h2>
              <button
                type="button"
                className="text-sm text-[var(--accent)]"
                onClick={() => setItems((prev) => [...prev, emptyItem()])}
              >
                + Adaugă
              </button>
            </div>
            {items.map((item, index) => (
              <div key={index} className="grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-[1fr_1fr_100px_auto]">
                <input
                  className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                  placeholder="Nume"
                  value={item.name}
                  onChange={(e) => updateItem(index, { name: e.target.value })}
                />
                <input
                  className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                  placeholder="Descriere"
                  value={item.description}
                  onChange={(e) => updateItem(index, { description: e.target.value })}
                />
                <input
                  className="rounded-lg border border-white/15 bg-white/10 px-3 py-2"
                  placeholder="Preț"
                  inputMode="decimal"
                  value={item.price}
                  onChange={(e) => updateItem(index, { price: e.target.value })}
                />
                <button
                  type="button"
                  className="text-sm text-red-300"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                >
                  Șterge
                </button>
              </div>
            ))}
          </div>

          <fieldset className="rounded-xl border border-white/10 p-4">
            <legend className="px-1 text-sm font-semibold text-[#b7c7b6]">Postează și pe</legend>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={shareFacebook}
                disabled={!social?.facebook?.connected}
                onChange={(e) => setShareFacebook(e.target.checked)}
              />
              <span>
                <span className="font-semibold">Facebook</span>
                {social?.facebook?.connected ? (
                  <span className="block text-[#9aaf99]">
                    Page: {social.facebook.connection?.pageName}
                  </span>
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

          <button className="btn btn-accent" type="submit">
            Publică meniul
          </button>
          {message ? <p className="text-sm text-[var(--accent)]">{message}</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
        </form>
      </section>

      <section>
        <h2 className="display text-2xl">Istoric</h2>
        <ul className="mt-4 space-y-2">
          {history.map((menu) => (
            <li key={menu.id}>
              <button
                type="button"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left hover:border-[var(--accent)]/40"
                onClick={() => setSelected(menu)}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{menu.title}</p>
                  <p className="text-xs text-[#9aaf99]">
                    {new Date(menu.menuDate).toLocaleDateString("ro-RO")}
                  </p>
                </div>
                <p className="mt-1 text-sm text-[#b7c7b6]">{menu.items.length} produse</p>
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <div className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="display text-xl">{selected.title}</h3>
                <p className="text-xs text-[#9aaf99]">
                  {new Date(selected.menuDate).toLocaleString("ro-RO")}
                </p>
              </div>
              <button type="button" className="text-sm text-[#9aaf99]" onClick={() => setSelected(null)}>
                Închide
              </button>
            </div>
            {selected.body ? <p className="mt-2 text-sm text-[#b7c7b6]">{selected.body}</p> : null}
            <ul className="mt-4 space-y-2">
              {selected.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-3 border-b border-white/10 py-2 text-sm">
                  <div>
                    <p className="font-semibold">{it.name}</p>
                    {it.description ? <p className="text-[#9aaf99]">{it.description}</p> : null}
                  </div>
                  <p className="font-bold text-[var(--accent)]">{it.price.toFixed(2)} RON</p>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-ghost mt-4 border-white/20 text-white" onClick={() => loadAsDraft(selected)}>
              Folosește ca draft
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

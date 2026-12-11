"use client";

import { useCallback, useEffect, useState } from "react";

type Sale = {
  externalId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  closedAt: string;
  label: string | null;
  attached: boolean;
};

type Reward = { id: string; title: string; pointsCost: number; description: string };

export default function AdminPosPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [provider, setProvider] = useState<{ displayName: string; isMock: boolean } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [mode, setMode] = useState<"attach" | "redeem">("attach");
  const [rewardId, setRewardId] = useState("");
  const [simAmount, setSimAmount] = useState("65");

  const refresh = useCallback(async () => {
    const [salesRes, rewardsRes] = await Promise.all([
      fetch("/api/pos/sales").then((r) => r.json()),
      fetch("/api/rewards").then((r) => r.json()),
    ]);
    setSales(salesRes.sales ?? []);
    setProvider(salesRes.provider ?? null);
    setRewards(rewardsRes.rewards ?? []);
    if (!rewardId && rewardsRes.rewards?.[0]) setRewardId(rewardsRes.rewards[0].id);
  }, [rewardId]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [refresh]);

  async function attach() {
    setError("");
    setMessage("");
    if (!selected) {
      setError("Alege o notă din POS");
      return;
    }
    const res = await fetch("/api/loyalty/attach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ posExternalId: selected, qrToken }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Attach failed");
      return;
    }
    setMessage(
      `+${data.pointsAwarded} pct → ${data.guest.name} (sold ${data.guest.points}). ${data.sale.amount} ${data.sale.currency}`,
    );
    setQrToken("");
    setSelected(null);
    refresh();
  }

  async function redeem() {
    setError("");
    setMessage("");
    const res = await fetch("/api/loyalty/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardId, qrToken }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Nu am putut folosi recompensa");
      return;
    }
    setMessage(`Recompensă: ${data.reward.title} pentru ${data.guest.name}. Sold: ${data.guest.points}`);
    setQrToken("");
    refresh();
  }

  async function simulate() {
    setError("");
    const res = await fetch("/api/pos/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(simAmount),
        paymentMethod: Math.random() > 0.5 ? "cash" : "card",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Simulate failed");
      return;
    }
    setMessage(`Mock POS: ${data.sale.amount} RON (${data.sale.label})`);
    refresh();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-4xl">POS / Puncte</h1>
        <p className="mt-2 text-sm text-[#b7c7b6]">
          Atașează puncte la nota POS sau folosește o recompensă (scazi puncte, clientul primește oferta).
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
        POS: <strong>{provider?.displayName ?? "…"}</strong>
        {provider?.isMock ? " · mock" : null}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className={`btn flex-1 ${mode === "attach" ? "btn-accent" : "btn-ghost border-white/20 text-white"}`}
          onClick={() => setMode("attach")}
        >
          Atașează puncte
        </button>
        <button
          type="button"
          className={`btn flex-1 ${mode === "redeem" ? "btn-accent" : "btn-ghost border-white/20 text-white"}`}
          onClick={() => setMode("redeem")}
        >
          Folosește recompensă
        </button>
      </div>

      {mode === "attach" ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Note recente din POS</h2>
          <ul className="space-y-2">
            {sales.map((s) => (
              <li key={s.externalId}>
                <button
                  type="button"
                  disabled={s.attached}
                  onClick={() => setSelected(s.externalId)}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    selected === s.externalId
                      ? "border-[var(--accent)] bg-[var(--accent)]/15"
                      : "border-white/10 bg-white/5"
                  } ${s.attached ? "opacity-40" : ""}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {s.label ?? "Sale"} · {s.paymentMethod}
                      </p>
                      <p className="text-xs text-[#b7c7b6]">
                        {new Date(s.closedAt).toLocaleTimeString("ro-RO")}
                        {s.attached ? " · atașat" : ""}
                      </p>
                    </div>
                    <p className="text-xl font-bold">
                      {s.amount} {s.currency}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {provider?.isMock ? (
            <div className="flex gap-2 pt-2">
              <input
                className="w-28 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-white"
                value={simAmount}
                onChange={(e) => setSimAmount(e.target.value)}
              />
              <button type="button" className="btn btn-ghost border-white/20 text-white" onClick={simulate}>
                Simulează vânzare POS
              </button>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Folosește recompensă</h2>
          <p className="text-sm text-[#b7c7b6]">
            Clientul a strâns puncte pe card — aici le scazi și îi aplici oferta (ex. băutură, desert).
          </p>
          <select
            className="w-full rounded-2xl border border-white/15 bg-[#0f281c] px-3 py-3"
            value={rewardId}
            onChange={(e) => setRewardId(e.target.value)}
          >
            {rewards.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} · {r.pointsCost} pct
              </option>
            ))}
          </select>
        </section>
      )}

      <label className="block text-sm font-semibold">
        QR client (token)
        <textarea
          className="mt-2 min-h-24 w-full rounded-2xl border border-white/15 bg-white/10 px-3 py-3 font-mono text-xs"
          placeholder="Lipește tokenul din /club"
          value={qrToken}
          onChange={(e) => setQrToken(e.target.value)}
        />
      </label>

      <button type="button" className="btn btn-accent w-full" onClick={mode === "attach" ? attach : redeem}>
        {mode === "attach" ? "Confirmă puncte" : "Confirmă recompensa"}
      </button>

      {message ? <p className="rounded-xl bg-[var(--accent)]/20 px-4 py-3 text-[var(--accent)]">{message}</p> : null}
      {error ? <p className="rounded-xl bg-red-500/20 px-4 py-3 text-red-200">{error}</p> : null}
    </div>
  );
}

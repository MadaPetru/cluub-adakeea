"use client";

import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export function EnablePushButton() {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<"idle" | "on" | "error" | "unsupported">("idle");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    const ok = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window;
    setSupported(ok);
    if (!ok) setStatus("unsupported");
  }, []);

  async function enable() {
    setDetail("");
    try {
      const cfg = await fetch("/api/push/subscribe").then((r) => r.json());
      if (!cfg.vapidPublicKey) {
        setStatus("error");
        setDetail("Push nu e configurat pe server (VAPID).");
        return;
      }

      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(cfg.vapidPublicKey),
      });
      const json = sub.toJSON();
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "web",
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });
      if (!res.ok) {
        setStatus("error");
        setDetail("Nu am putut salva abonamentul.");
        return;
      }
      setStatus("on");
    } catch (err) {
      setStatus("error");
      setDetail(err instanceof Error ? err.message : "Push eșuat");
    }
  }

  if (!supported || status === "unsupported") return null;

  return (
    <div style={{ marginTop: "1rem" }}>
      <button type="button" className="btn btn-ghost" onClick={enable} disabled={status === "on"}>
        {status === "on" ? "Notificări activate" : "Activează notificări push"}
      </button>
      {detail ? <p style={{ marginTop: "0.5rem", color: "var(--ink-soft)", fontSize: "0.85rem" }}>{detail}</p> : null}
    </div>
  );
}

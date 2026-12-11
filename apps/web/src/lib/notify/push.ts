import * as webpush from "web-push";
import { prisma } from "@/lib/db";

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

function vapidConfigured() {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY?.trim() &&
      process.env.VAPID_PRIVATE_KEY?.trim() &&
      process.env.VAPID_SUBJECT?.trim(),
  );
}

function configureWebPush() {
  if (!vapidConfigured()) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  return true;
}

export function getVapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY?.trim() || "";
}

export async function sendPushToDevices(payload: PushPayload) {
  const devices = await prisma.pushDevice.findMany({
    where: { user: { pushOptIn: true } },
  });

  if (!devices.length) {
    return { sent: 0, failed: 0, skipped: true as const, detail: "Niciun dispozitiv înregistrat" };
  }

  let sent = 0;
  let failed = 0;
  const details: string[] = [];
  const webReady = configureWebPush();
  const json = JSON.stringify(payload);

  for (const device of devices) {
    try {
      if (device.platform === "web") {
        if (!webReady || !device.endpoint || !device.p256dh || !device.auth) {
          failed += 1;
          details.push("web: VAPID/keys lipsă");
          continue;
        }
        await webpush.sendNotification(
          {
            endpoint: device.endpoint,
            keys: { p256dh: device.p256dh, auth: device.auth },
          },
          json,
        );
        sent += 1;
        continue;
      }

      if (device.platform === "fcm" || device.platform === "expo") {
        // Mobile app hooks: tokens stored now; FCM/Expo wiring when app ships.
        if (!device.token) {
          failed += 1;
          continue;
        }
        if (device.platform === "expo") {
          const res = await fetch("https://exp.host/--/api/v2/push/send", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              to: device.token,
              title: payload.title,
              body: payload.body,
              data: { url: payload.url },
              sound: "default",
            }),
          });
          if (!res.ok) {
            failed += 1;
            details.push(`expo: HTTP ${res.status}`);
            continue;
          }
          sent += 1;
          continue;
        }

        // FCM HTTP v1 would need service account; keep token ready.
        failed += 1;
        details.push("fcm: configurează FCM când există app-ul mobil");
        continue;
      }

      failed += 1;
    } catch (err) {
      failed += 1;
      const message = err instanceof Error ? err.message : "push failed";
      details.push(message);
      if (message.includes("410") || message.includes("404") || message.includes("Gone")) {
        await prisma.pushDevice.delete({ where: { id: device.id } }).catch(() => null);
      }
    }
  }

  return {
    sent,
    failed,
    skipped: false as const,
    detail: details.slice(0, 3).join("; "),
  };
}

import { createHmac, timingSafeEqual } from "crypto";

const QR_TTL_MS = 2 * 60 * 1000;

function appSecret() {
  return process.env.QR_SIGNING_SECRET ?? "club-adakeea-dev-secret-change-me";
}

export function issueGuestQrPayload(userId: string, qrSecret: string) {
  const exp = Date.now() + QR_TTL_MS;
  const body = `v1.${userId}.${exp}`;
  const sig = createHmac("sha256", appSecret())
    .update(`${body}.${qrSecret}`)
    .digest("hex")
    .slice(0, 24);
  return `${body}.${sig}`;
}

export function verifyGuestQrPayload(
  token: string,
  lookup: (userId: string) => Promise<{ id: string; qrSecret: string } | null>,
): Promise<{ userId: string } | null> {
  return (async () => {
    const parts = token.split(".");
    if (parts.length !== 4 || parts[0] !== "v1") return null;
    const [, userId, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!userId || !sig || !Number.isFinite(exp) || Date.now() > exp) return null;

    const user = await lookup(userId);
    if (!user) return null;

    const body = `v1.${userId}.${exp}`;
    const expected = createHmac("sha256", appSecret())
      .update(`${body}.${user.qrSecret}`)
      .digest("hex")
      .slice(0, 24);

    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return { userId };
  })();
}

export { QR_TTL_MS };

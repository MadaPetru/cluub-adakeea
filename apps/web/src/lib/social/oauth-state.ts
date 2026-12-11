import { createHmac, timingSafeEqual } from "crypto";

function secret() {
  return process.env.AUTH_SECRET || process.env.QR_SIGNING_SECRET || "dev-social-state";
}

export function signOAuthState(payload: string) {
  const body = Buffer.from(payload).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url").slice(0, 24);
  return `${body}.${sig}`;
}

export function verifyOAuthState(state: string) {
  const [body, sig] = state.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url").slice(0, 24);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return Buffer.from(body, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

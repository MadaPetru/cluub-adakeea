import { prisma } from "@/lib/db";
import { formatEventSocialPost } from "./format-event-post";
import { formatMenuSocialPost } from "./format-menu-post";

const GRAPH = "https://graph.facebook.com/v21.0";

export function isFacebookConfigured() {
  return Boolean(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET);
}

export function facebookRedirectUri() {
  const base = (process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (!base) throw new Error("AUTH_URL lipsește — setează URL-ul site-ului pe Vercel.");
  return `${base}/api/social/facebook/callback`;
}

export function getFacebookAuthUrl(state: string) {
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    redirect_uri: facebookRedirectUri(),
    state,
    scope: ["pages_show_list", "pages_manage_posts", "pages_read_engagement"].join(","),
    response_type: "code",
  });
  return `https://www.facebook.com/v21.0/dialog/oauth?${params}`;
}

async function exchangeCode(code: string) {
  const url = new URL(`${GRAPH}/oauth/access_token`);
  url.searchParams.set("client_id", process.env.FACEBOOK_APP_ID!);
  url.searchParams.set("client_secret", process.env.FACEBOOK_APP_SECRET!);
  url.searchParams.set("redirect_uri", facebookRedirectUri());
  url.searchParams.set("code", code);
  const res = await fetch(url);
  const data = (await res.json()) as { access_token?: string; error?: { message: string } };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error?.message || "Nu am putut schimba codul Facebook.");
  }
  return data.access_token;
}

async function longLivedUserToken(shortToken: string) {
  const url = new URL(`${GRAPH}/oauth/access_token`);
  url.searchParams.set("grant_type", "fb_exchange_token");
  url.searchParams.set("client_id", process.env.FACEBOOK_APP_ID!);
  url.searchParams.set("client_secret", process.env.FACEBOOK_APP_SECRET!);
  url.searchParams.set("fb_exchange_token", shortToken);
  const res = await fetch(url);
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: { message: string };
  };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error?.message || "Nu am putut prelungi token-ul Facebook.");
  }
  return {
    accessToken: data.access_token,
    expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null,
  };
}

type FbPage = { id: string; name: string; access_token: string };

async function listPages(userToken: string): Promise<FbPage[]> {
  const url = new URL(`${GRAPH}/me/accounts`);
  url.searchParams.set("access_token", userToken);
  url.searchParams.set("fields", "id,name,access_token");
  url.searchParams.set("limit", "50");
  const res = await fetch(url);
  const data = (await res.json()) as { data?: FbPage[]; error?: { message: string } };
  if (!res.ok) throw new Error(data.error?.message || "Nu am putut lista Page-urile.");
  return data.data ?? [];
}

export async function completeFacebookConnect(code: string, pageId?: string) {
  const short = await exchangeCode(code);
  const longLived = await longLivedUserToken(short);
  const pages = await listPages(longLived.accessToken);
  if (!pages.length) {
    throw new Error("Nu există Facebook Page asociat contului. Creează o Page pentru restaurant.");
  }

  const page = pageId ? pages.find((p) => p.id === pageId) : pages[0];
  if (!page) throw new Error("Page-ul selectat nu a fost găsit.");

  await prisma.socialConnection.upsert({
    where: { provider: "facebook" },
    create: {
      provider: "facebook",
      pageId: page.id,
      pageName: page.name,
      accessToken: page.access_token,
      tokenExpires: null,
      meta: JSON.stringify({ userTokenExpires: longLived.expiresAt?.toISOString() ?? null }),
    },
    update: {
      pageId: page.id,
      pageName: page.name,
      accessToken: page.access_token,
      tokenExpires: null,
      meta: JSON.stringify({ userTokenExpires: longLived.expiresAt?.toISOString() ?? null }),
    },
  });

  return { pageId: page.id, pageName: page.name, pages: pages.map((p) => ({ id: p.id, name: p.name })) };
}

export async function getFacebookConnection() {
  return prisma.socialConnection.findUnique({ where: { provider: "facebook" } });
}

export async function disconnectFacebook() {
  await prisma.socialConnection.deleteMany({ where: { provider: "facebook" } });
}

export async function postMenuToFacebook(menu: {
  id: string;
  title: string;
  body: string;
  menuPrice?: number | null;
  courses?: {
    title: string;
    items: { name: string; description: string | null; price: number | null }[];
  }[];
  items?: { name: string; description: string | null; price: number | null }[];
}) {
  const conn = await getFacebookConnection();
  if (!conn) {
    const log = await prisma.socialShareLog.create({
      data: {
        provider: "facebook",
        menuId: menu.id,
        status: "skipped",
        detail: "Facebook nu este conectat",
      },
    });
    return { ok: false as const, status: "skipped" as const, detail: log.detail };
  }

  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const base = (process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const message = formatMenuSocialPost(menu, {
    restaurantName: restaurant?.name || "Adakeea Grill",
    menuUrl: `${base}/menu`,
  });

  const url = new URL(`${GRAPH}/${conn.pageId}/feed`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      access_token: conn.accessToken,
    }),
  });
  const data = (await res.json()) as { id?: string; error?: { message: string } };

  if (!res.ok || !data.id) {
    const detail = data.error?.message || "Postare Facebook eșuată";
    await prisma.socialShareLog.create({
      data: {
        provider: "facebook",
        menuId: menu.id,
        status: "error",
        detail,
      },
    });
    return { ok: false as const, status: "error" as const, detail };
  }

  await prisma.socialShareLog.create({
    data: {
      provider: "facebook",
      menuId: menu.id,
      externalId: data.id,
      status: "ok",
      detail: `Posted as ${conn.pageName}`,
    },
  });

  return { ok: true as const, status: "ok" as const, externalId: data.id, pageName: conn.pageName };
}

export async function postEventToFacebook(event: {
  id: string;
  title: string;
  description: string;
  location: string;
  startsAt: Date;
  endsAt: Date | null;
}) {
  const conn = await getFacebookConnection();
  if (!conn) {
    const log = await prisma.socialShareLog.create({
      data: {
        provider: "facebook",
        eventId: event.id,
        status: "skipped",
        detail: "Facebook nu este conectat",
      },
    });
    return { ok: false as const, status: "skipped" as const, detail: log.detail };
  }

  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const base = (process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const message = formatEventSocialPost(event, {
    restaurantName: restaurant?.name || "Adakeea Grill",
    eventUrl: `${base}/events`,
    fallbackLocation: restaurant?.address || undefined,
  });

  const url = new URL(`${GRAPH}/${conn.pageId}/feed`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      access_token: conn.accessToken,
    }),
  });
  const data = (await res.json()) as { id?: string; error?: { message: string } };

  if (!res.ok || !data.id) {
    const detail = data.error?.message || "Postare Facebook eșuată";
    await prisma.socialShareLog.create({
      data: {
        provider: "facebook",
        eventId: event.id,
        status: "error",
        detail,
      },
    });
    return { ok: false as const, status: "error" as const, detail };
  }

  await prisma.socialShareLog.create({
    data: {
      provider: "facebook",
      eventId: event.id,
      externalId: data.id,
      status: "ok",
      detail: `Posted as ${conn.pageName}`,
    },
  });

  return { ok: true as const, status: "ok" as const, externalId: data.id, pageName: conn.pageName };
}

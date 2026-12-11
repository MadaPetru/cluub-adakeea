import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_PREFIXES = [
  "/",
  "/menu",
  "/events",
  "/contact",
  "/cookies",
  "/privacy",
  "/terms",
  "/login",
  "/register",
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/site.webmanifest",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PREFIXES.some((p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)));
}

function hasSupabaseAuthCookie(request: NextRequest) {
  return request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth"));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Anonymous visitors on public pages: skip Supabase round-trip (helps TTFB / Lighthouse).
  if (isPublicPath(pathname) && !hasSupabaseAuthCookie(request) && !pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const { supabaseResponse, user } = await updateSession(request);

  if ((pathname.startsWith("/admin") || pathname.startsWith("/club")) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Refresh Supabase session on most routes; skip static assets.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

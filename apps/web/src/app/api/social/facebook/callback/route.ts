import { NextResponse } from "next/server";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { completeFacebookConnect } from "@/lib/social/facebook";
import { verifyOAuthState } from "@/lib/social/oauth-state";

export async function GET(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.SOCIAL_MANAGE);
  if (!admin) {
    return NextResponse.redirect(new URL("/login?next=/admin/settings", req.url));
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error_description") || searchParams.get("error");
  const pageId = searchParams.get("page_id") || undefined;

  const base = new URL("/admin/settings", req.url);

  if (error) {
    base.searchParams.set("social", "facebook");
    base.searchParams.set("err", error);
    return NextResponse.redirect(base);
  }

  if (!code || !state || !verifyOAuthState(state)) {
    base.searchParams.set("social", "facebook");
    base.searchParams.set("err", "State OAuth invalid");
    return NextResponse.redirect(base);
  }

  try {
    const result = await completeFacebookConnect(code, pageId);
    base.searchParams.set("social", "facebook");
    base.searchParams.set("ok", "1");
    base.searchParams.set("page", result.pageName);
    return NextResponse.redirect(base);
  } catch (e) {
    base.searchParams.set("social", "facebook");
    base.searchParams.set("err", e instanceof Error ? e.message : "Conectare eșuată");
    return NextResponse.redirect(base);
  }
}

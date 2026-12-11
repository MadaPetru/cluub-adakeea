import { NextResponse } from "next/server";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { getFacebookAuthUrl, isFacebookConfigured } from "@/lib/social/facebook";
import { signOAuthState } from "@/lib/social/oauth-state";

export async function GET(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.SOCIAL_MANAGE);
  if (!admin) {
    return NextResponse.redirect(new URL("/login?next=/admin/settings", req.url));
  }

  if (!isFacebookConfigured()) {
    const back = new URL("/admin/settings", req.url);
    back.searchParams.set("social", "facebook");
    back.searchParams.set(
      "err",
      "Facebook App nu e configurat. Setează FACEBOOK_APP_ID și FACEBOOK_APP_SECRET pe Vercel.",
    );
    return NextResponse.redirect(back);
  }

  const state = signOAuthState(`fb:${admin.id}:${Date.now()}`);
  const url = getFacebookAuthUrl(state);
  return NextResponse.redirect(url);
}

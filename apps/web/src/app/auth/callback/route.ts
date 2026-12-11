import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/profile";
import { ENTITLEMENTS } from "@/lib/rbac";
import { entitlementsForRole } from "@/lib/rbac/resolve";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/menu";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user?.email) {
      const profile = await ensureUserProfile({
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || null,
        image: data.user.user_metadata?.avatar_url || null,
        username: data.user.user_metadata?.username || null,
      });
      const canAdmin = (await entitlementsForRole(profile.role)).includes(ENTITLEMENTS.ADMIN_PANEL);
      const dest = canAdmin && (next === "/club" || next === "/menu") ? "/admin" : next;
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}

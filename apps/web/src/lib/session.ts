import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/profile";
import type { AppRole, Entitlement } from "@/lib/rbac/catalog";
import { entitlementsForRole } from "@/lib/rbac/resolve";
import { prisma } from "./db";

export type { AppRole, Entitlement };
export type Role = AppRole;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  username: string;
  /** Assigned role — grants entitlements; do not authorize on this field. */
  role: Role;
  /** Effective entitlements resolved from role. Authorize against these. */
  entitlements: Entitlement[];
  points: number;
  image?: string | null;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const profile = await ensureUserProfile({
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.user_metadata?.name || null,
    image: user.user_metadata?.avatar_url || null,
    username: user.user_metadata?.username || null,
  });

  const role = profile.role as Role;
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    username: profile.username ?? "",
    role,
    entitlements: await entitlementsForRole(role),
    points: profile.points,
    image: profile.image,
  };
}

export async function getProfileByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username: username.toLowerCase() },
  });
}

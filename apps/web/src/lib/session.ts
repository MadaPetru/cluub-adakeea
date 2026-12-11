import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/profile";
import { prisma } from "./db";

export type AppRole = "USER" | "ADMIN";
export type Role = AppRole;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  username: string;
  role: Role;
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

  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    username: profile.username ?? "",
    role: profile.role as Role,
    points: profile.points,
    image: profile.image,
  };
}

export async function requireRole(roles: Role[]) {
  const user = await getSessionUser();
  if (!user || !roles.includes(user.role)) {
    return null;
  }
  return user;
}

export async function requireAdmin() {
  return requireRole(["ADMIN"]);
}

export async function getProfileByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username: username.toLowerCase() },
  });
}

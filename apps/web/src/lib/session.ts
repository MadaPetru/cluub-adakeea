import { auth } from "./auth";
import type { AppRole } from "@/types/next-auth";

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
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name ?? "",
    username: session.user.username,
    role: session.user.role,
    points: session.user.points,
    image: session.user.image,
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

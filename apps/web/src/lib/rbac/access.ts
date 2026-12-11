import { getSessionUser, type SessionUser } from "@/lib/session";
import {
  ENTITLEMENTS,
  hasAllEntitlements,
  hasAnyEntitlement,
  type Entitlement,
} from "./catalog";

export { ENTITLEMENTS, type Entitlement };

export function userHasEntitlement(user: SessionUser | null | undefined, entitlement: Entitlement): boolean {
  return !!user && user.entitlements.includes(entitlement);
}

export function userHasAllEntitlements(
  user: SessionUser | null | undefined,
  needed: readonly Entitlement[],
): boolean {
  return !!user && hasAllEntitlements(user.entitlements, needed);
}

export function userHasAnyEntitlement(
  user: SessionUser | null | undefined,
  needed: readonly Entitlement[],
): boolean {
  return !!user && hasAnyEntitlement(user.entitlements, needed);
}

/** Require every listed entitlement. Returns null if unauthorized. */
export async function requireEntitlement(
  entitlement: Entitlement | readonly Entitlement[],
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  const needed = (Array.isArray(entitlement) ? entitlement : [entitlement]) as Entitlement[];
  if (!userHasAllEntitlements(user, needed)) return null;
  return user;
}

/** Require at least one of the listed entitlements. */
export async function requireAnyEntitlement(
  entitlements: readonly Entitlement[],
): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!userHasAnyEntitlement(user, entitlements)) return null;
  return user;
}

/** @deprecated Prefer requireEntitlement(ENTITLEMENTS.ADMIN_PANEL) */
export async function requireAdmin() {
  return requireEntitlement(ENTITLEMENTS.ADMIN_PANEL);
}

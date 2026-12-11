import { prisma } from "@/lib/db";
import {
  APP_ROLES,
  DEFAULT_ROLE_ENTITLEMENTS,
  ENTITLEMENTS,
  defaultEntitlementsForRole,
  isEntitlement,
  type AppRole,
  type Entitlement,
} from "./catalog";

let cache: Map<string, Entitlement[]> | null = null;
let seedPromise: Promise<void> | null = null;

export function invalidateRoleEntitlementCache() {
  cache = null;
}

async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const count = await prisma.roleEntitlement.count();
    if (count === 0) {
      const rows = APP_ROLES.flatMap((role) =>
        DEFAULT_ROLE_ENTITLEMENTS[role].map((entitlementId) => ({
          roleId: role,
          entitlementId,
        })),
      );
      await prisma.roleEntitlement.createMany({ data: rows, skipDuplicates: true });
      return;
    }
    // Soft-add new catalog entitlements for ADMIN (does not restore removed ones except new keys).
    await prisma.roleEntitlement.createMany({
      data: [{ roleId: "ADMIN", entitlementId: ENTITLEMENTS.EVENTS_MANAGE }],
      skipDuplicates: true,
    });
  })().finally(() => {
    seedPromise = null;
  });
  return seedPromise;
}

async function loadCache() {
  await ensureSeeded();
  const rows = await prisma.roleEntitlement.findMany();
  const next = new Map<string, Entitlement[]>();
  for (const role of APP_ROLES) next.set(role, []);
  for (const row of rows) {
    if (!isEntitlement(row.entitlementId)) continue;
    const list = next.get(row.roleId) ?? [];
    list.push(row.entitlementId);
    next.set(row.roleId, list);
  }
  for (const role of APP_ROLES) {
    if (!(next.get(role)?.length)) {
      next.set(role, defaultEntitlementsForRole(role));
    }
  }
  cache = next;
  return next;
}

export async function entitlementsForRole(role: string): Promise<Entitlement[]> {
  const map = cache ?? (await loadCache());
  return [...(map.get(role) ?? defaultEntitlementsForRole(role))];
}

export async function roleHasEntitlement(role: string, entitlement: Entitlement): Promise<boolean> {
  const ents = await entitlementsForRole(role);
  return ents.includes(entitlement);
}

export async function getRoleEntitlementMap(): Promise<Record<AppRole, Entitlement[]>> {
  const map = cache ?? (await loadCache());
  return {
    USER: [...(map.get("USER") ?? defaultEntitlementsForRole("USER"))],
    ADMIN: [...(map.get("ADMIN") ?? defaultEntitlementsForRole("ADMIN"))],
  };
}

export async function setRoleEntitlements(role: AppRole, entitlements: Entitlement[]) {
  const unique = [...new Set(entitlements.filter(isEntitlement))];
  if (role === "ADMIN" && !unique.includes(ENTITLEMENTS.ADMIN_PANEL)) {
    throw new Error("ADMIN trebuie să păstreze entitlement-ul admin.panel");
  }
  await prisma.$transaction(async (tx) => {
    await tx.roleEntitlement.deleteMany({ where: { roleId: role } });
    if (unique.length) {
      await tx.roleEntitlement.createMany({
        data: unique.map((entitlementId) => ({ roleId: role, entitlementId })),
      });
    }
  });
  invalidateRoleEntitlementCache();
  return entitlementsForRole(role);
}

/**
 * Entitlement-based access. Roles only grant entitlements;
 * authorization checks entitlements, never roles.
 */

export const ENTITLEMENTS = {
  LOYALTY_CARD: "loyalty.card",
  ADMIN_PANEL: "admin.panel",
  MENU_MANAGE: "menu.manage",
  USERS_MANAGE: "users.manage",
  MESSAGES_MANAGE: "messages.manage",
  SETTINGS_MANAGE: "settings.manage",
  POS_OPERATE: "pos.operate",
  LOYALTY_STAFF: "loyalty.staff",
  SOCIAL_MANAGE: "social.manage",
  STATS_VIEW: "stats.view",
} as const;

export type Entitlement = (typeof ENTITLEMENTS)[keyof typeof ENTITLEMENTS];

export const ENTITLEMENT_META: Record<
  Entitlement,
  { label: string; description: string }
> = {
  [ENTITLEMENTS.LOYALTY_CARD]: {
    label: "Loyalty card",
    description: "View and show personal QR / points card",
  },
  [ENTITLEMENTS.ADMIN_PANEL]: {
    label: "Admin panel",
    description: "Access the admin shell and navigation",
  },
  [ENTITLEMENTS.MENU_MANAGE]: {
    label: "Manage menus",
    description: "Create, edit, publish daily menus",
  },
  [ENTITLEMENTS.USERS_MANAGE]: {
    label: "Manage users",
    description: "Assign roles to users",
  },
  [ENTITLEMENTS.MESSAGES_MANAGE]: {
    label: "Manage messages",
    description: "Read and manage contact messages",
  },
  [ENTITLEMENTS.SETTINGS_MANAGE]: {
    label: "Manage settings",
    description: "Edit restaurant settings",
  },
  [ENTITLEMENTS.POS_OPERATE]: {
    label: "Operate POS",
    description: "View sales and simulate POS actions",
  },
  [ENTITLEMENTS.LOYALTY_STAFF]: {
    label: "Loyalty staff",
    description: "Attach sales and redeem rewards for guests",
  },
  [ENTITLEMENTS.SOCIAL_MANAGE]: {
    label: "Manage social",
    description: "Connect and post to social pages",
  },
  [ENTITLEMENTS.STATS_VIEW]: {
    label: "View stats",
    description: "View admin dashboard statistics",
  },
};

export type AppRole = "USER" | "ADMIN";

/** Role → entitlements (the only place roles map to access). */
export const ROLE_ENTITLEMENTS: Record<AppRole, readonly Entitlement[]> = {
  USER: [ENTITLEMENTS.LOYALTY_CARD],
  ADMIN: [
    ENTITLEMENTS.LOYALTY_CARD,
    ENTITLEMENTS.ADMIN_PANEL,
    ENTITLEMENTS.MENU_MANAGE,
    ENTITLEMENTS.USERS_MANAGE,
    ENTITLEMENTS.MESSAGES_MANAGE,
    ENTITLEMENTS.SETTINGS_MANAGE,
    ENTITLEMENTS.POS_OPERATE,
    ENTITLEMENTS.LOYALTY_STAFF,
    ENTITLEMENTS.SOCIAL_MANAGE,
    ENTITLEMENTS.STATS_VIEW,
  ],
};

export function isAppRole(value: string): value is AppRole {
  return value === "USER" || value === "ADMIN";
}

export function entitlementsForRole(role: string): Entitlement[] {
  if (!isAppRole(role)) return [...ROLE_ENTITLEMENTS.USER];
  return [...ROLE_ENTITLEMENTS[role]];
}

export function roleHasEntitlement(role: string, entitlement: Entitlement): boolean {
  return entitlementsForRole(role).includes(entitlement);
}

export function hasAllEntitlements(owned: readonly string[], needed: readonly Entitlement[]): boolean {
  return needed.every((e) => owned.includes(e));
}

export function hasAnyEntitlement(owned: readonly string[], needed: readonly Entitlement[]): boolean {
  return needed.some((e) => owned.includes(e));
}

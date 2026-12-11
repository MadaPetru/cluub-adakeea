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
  EVENTS_MANAGE: "events.manage",
} as const;

export type Entitlement = (typeof ENTITLEMENTS)[keyof typeof ENTITLEMENTS];

export const ALL_ENTITLEMENTS = Object.values(ENTITLEMENTS) as Entitlement[];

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
    description: "Assign roles and edit role entitlements",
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
    description: "Attach sales and apply guest rewards (spend points)",
  },
  [ENTITLEMENTS.SOCIAL_MANAGE]: {
    label: "Manage social",
    description: "Connect and post to social pages",
  },
  [ENTITLEMENTS.STATS_VIEW]: {
    label: "View stats",
    description: "View admin dashboard statistics",
  },
  [ENTITLEMENTS.EVENTS_MANAGE]: {
    label: "Manage events",
    description: "Create and publish restaurant events",
  },
};

export type AppRole = "USER" | "ADMIN";

export const APP_ROLES: AppRole[] = ["USER", "ADMIN"];

/** Default role → entitlements (seeded / fallback when DB empty). */
export const DEFAULT_ROLE_ENTITLEMENTS: Record<AppRole, readonly Entitlement[]> = {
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
    ENTITLEMENTS.EVENTS_MANAGE,
  ],
};

/** @deprecated use DEFAULT_ROLE_ENTITLEMENTS — kept for UI fallbacks */
export const ROLE_ENTITLEMENTS = DEFAULT_ROLE_ENTITLEMENTS;

export function isAppRole(value: string): value is AppRole {
  return value === "USER" || value === "ADMIN";
}

export function isEntitlement(value: string): value is Entitlement {
  return (ALL_ENTITLEMENTS as string[]).includes(value);
}

export function defaultEntitlementsForRole(role: string): Entitlement[] {
  if (!isAppRole(role)) return [...DEFAULT_ROLE_ENTITLEMENTS.USER];
  return [...DEFAULT_ROLE_ENTITLEMENTS[role]];
}

export function hasAllEntitlements(owned: readonly string[], needed: readonly Entitlement[]): boolean {
  return needed.every((e) => owned.includes(e));
}

export function hasAnyEntitlement(owned: readonly string[], needed: readonly Entitlement[]): boolean {
  return needed.some((e) => owned.includes(e));
}

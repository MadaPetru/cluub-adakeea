/** Client-safe RBAC catalog. Server resolve/guards: `@/lib/rbac/resolve`, `@/lib/rbac/access`. */
export {
  ALL_ENTITLEMENTS,
  APP_ROLES,
  DEFAULT_ROLE_ENTITLEMENTS,
  ENTITLEMENTS,
  ENTITLEMENT_META,
  ROLE_ENTITLEMENTS,
  defaultEntitlementsForRole,
  hasAllEntitlements,
  hasAnyEntitlement,
  isAppRole,
  isEntitlement,
  type AppRole,
  type Entitlement,
} from "./catalog";

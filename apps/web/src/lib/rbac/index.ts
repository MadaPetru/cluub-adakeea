/** Client-safe RBAC catalog. Server guards: `@/lib/rbac/access`. */
export {
  ENTITLEMENTS,
  ENTITLEMENT_META,
  ROLE_ENTITLEMENTS,
  entitlementsForRole,
  hasAllEntitlements,
  hasAnyEntitlement,
  isAppRole,
  roleHasEntitlement,
  type AppRole,
  type Entitlement,
} from "./catalog";

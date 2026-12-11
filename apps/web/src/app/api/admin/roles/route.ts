import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ALL_ENTITLEMENTS,
  APP_ROLES,
  ENTITLEMENTS,
  ENTITLEMENT_META,
  isAppRole,
  isEntitlement,
} from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { getRoleEntitlementMap, setRoleEntitlements } from "@/lib/rbac/resolve";

export async function GET() {
  const admin = await requireEntitlement(ENTITLEMENTS.USERS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const roles = await getRoleEntitlementMap();
  return NextResponse.json({
    roles,
    catalog: ALL_ENTITLEMENTS.map((id) => ({ id, ...ENTITLEMENT_META[id] })),
    roleIds: APP_ROLES,
  });
}

const patchSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
  entitlements: z.array(z.string()).min(0),
});

export async function PUT(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.USERS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success || !isAppRole(parsed.data.role)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const entitlements = parsed.data.entitlements.filter(isEntitlement);
  try {
    const updated = await setRoleEntitlements(parsed.data.role, entitlements);
    return NextResponse.json({ role: parsed.data.role, entitlements: updated });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Nu am putut salva entitlements" },
      { status: 400 },
    );
  }
}

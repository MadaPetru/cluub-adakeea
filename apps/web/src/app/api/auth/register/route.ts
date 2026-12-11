import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensureUserProfile } from "@/lib/profile";
import { prisma } from "@/lib/db";

const schema = z.object({
  username: z.string().min(3).max(32),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  name: z.string().min(1).max(80),
  termsAccepted: z.literal(true),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Date invalide. Verifică formularul și acceptă termenii." },
      { status: 400 },
    );
  }

  const username = parsed.data.username.toLowerCase().trim();
  const email = parsed.data.email.toLowerCase().trim();

  if (!/^[a-z0-9_]{3,32}$/.test(username)) {
    return NextResponse.json(
      { error: "Username: 3–32 caractere, litere, cifre sau _." },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    return NextResponse.json({ error: "Username sau email deja folosit." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      username,
      full_name: parsed.data.name.trim(),
    },
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || "Înregistrare eșuată" },
      { status: 400 },
    );
  }

  const user = await ensureUserProfile({
    id: data.user.id,
    email,
    name: parsed.data.name.trim(),
    username,
    termsAccepted: true,
  });

  return NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}

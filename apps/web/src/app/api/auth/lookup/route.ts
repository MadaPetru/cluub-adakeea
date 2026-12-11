import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const schema = z.object({
  username: z.string().min(3).max(32),
});

/** Resolve username → email for Supabase password login (no secret leaked beyond email). */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ email: null }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { username: parsed.data.username.toLowerCase() },
    select: { email: true },
  });

  return NextResponse.json({ email: user?.email ?? null });
}

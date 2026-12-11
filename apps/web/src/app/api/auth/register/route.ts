import { NextResponse } from "next/server";
import { z } from "zod";
import { registerUser } from "@/lib/auth";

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

  try {
    const user = await registerUser(parsed.data);
    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Înregistrare eșuată";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

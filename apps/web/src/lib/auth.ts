import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare, hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "./db";
import { authConfig } from "./auth.config";
import type { AppRole } from "@/types/next-auth";

async function uniqueUsername(base: string) {
  const cleaned =
    base
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20) || "user";
  let candidate = cleaned;
  let i = 0;
  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    i += 1;
    candidate = `${cleaned}${i}`;
  }
  return candidate;
}

const credentialsSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
});

const providers: Provider[] = [
  Credentials({
    name: "credentials",
    credentials: {
      username: { label: "Username", type: "text" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (raw) => {
      const parsed = credentialsSchema.safeParse(raw);
      if (!parsed.success) return null;

      const user = await prisma.user.findUnique({
        where: { username: parsed.data.username.toLowerCase() },
      });
      if (!user?.passwordHash) return null;

      const ok = await compare(parsed.data.password, user.passwordHash);
      if (!ok) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        username: user.username!,
        role: user.role as AppRole,
        points: user.points,
      };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers,
  events: {
    async createUser({ user }) {
      if (!user.id) return;
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser) return;
      if (dbUser.username && dbUser.qrSecret) return;

      const username =
        dbUser.username ||
        (await uniqueUsername(
          (dbUser.name || dbUser.email.split("@")[0] || "user").replace(/\s+/g, ""),
        ));

      await prisma.user.update({
        where: { id: user.id },
        data: {
          username,
          qrSecret: dbUser.qrSecret || randomBytes(16).toString("hex"),
          role: dbUser.role || "USER",
          termsAcceptedAt: dbUser.termsAcceptedAt ?? new Date(),
        },
      });
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger, session }) {
      if (user?.id) {
        const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
        if (dbUser) {
          if (!dbUser.username || !dbUser.qrSecret) {
            const username =
              dbUser.username ||
              (await uniqueUsername(
                (dbUser.name || dbUser.email.split("@")[0] || "user").replace(/\s+/g, ""),
              ));
            const patched = await prisma.user.update({
              where: { id: dbUser.id },
              data: {
                username,
                qrSecret: dbUser.qrSecret || randomBytes(16).toString("hex"),
                role: dbUser.role || "USER",
                termsAcceptedAt: dbUser.termsAcceptedAt ?? new Date(),
              },
            });
            token.username = patched.username ?? username;
            token.role = patched.role as AppRole;
            token.points = patched.points;
          } else {
            token.username = dbUser.username;
            token.role = dbUser.role as AppRole;
            token.points = dbUser.points;
          }
        }
      } else if (token.sub) {
        const dbUser = await prisma.user.findUnique({ where: { id: token.sub } });
        if (dbUser) {
          token.username = dbUser.username ?? undefined;
          token.role = dbUser.role as AppRole;
          token.points = dbUser.points;
        }
      }

      if (trigger === "update" && session) {
        if (typeof session.points === "number") token.points = session.points;
        if (session.role) token.role = session.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.username = typeof token.username === "string" ? token.username : "";
        session.user.role = (token.role as AppRole) ?? "USER";
        session.user.points = typeof token.points === "number" ? token.points : 0;
      }
      return session;
    },
  },
});

export async function registerUser(input: {
  username: string;
  email: string;
  password: string;
  name: string;
  termsAccepted: boolean;
}) {
  if (!input.termsAccepted) {
    throw new Error("Trebuie să accepți Termenii și condițiile.");
  }

  const username = input.username.toLowerCase().trim();
  const email = input.email.toLowerCase().trim();

  if (!/^[a-z0-9_]{3,32}$/.test(username)) {
    throw new Error("Username: 3–32 caractere, litere, cifre sau _.");
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    throw new Error("Username sau email deja folosit.");
  }

  const passwordHash = await hash(input.password, 10);

  return prisma.user.create({
    data: {
      username,
      email,
      name: input.name.trim() || username,
      passwordHash,
      role: "USER",
      qrSecret: randomBytes(16).toString("hex"),
      termsAcceptedAt: new Date(),
    },
  });
}

export function isGoogleAuthEnabled() {
  return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
}

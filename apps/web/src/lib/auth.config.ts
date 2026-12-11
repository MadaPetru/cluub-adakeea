import type { NextAuthConfig } from "next-auth";
import type { AppRole } from "@/types/next-auth";

/** Edge-safe Auth.js config (no Prisma). Used by middleware. */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.username = typeof token.username === "string" ? token.username : "";
        session.user.role = ((token.role as AppRole) ?? "USER") as AppRole;
        session.user.points = typeof token.points === "number" ? token.points : 0;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;

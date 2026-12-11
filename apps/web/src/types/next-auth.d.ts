import { DefaultSession } from "next-auth";

export type AppRole = "USER" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      role: AppRole;
      points: number;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    role: AppRole;
    points: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username?: string;
    role?: AppRole;
    points?: number;
  }
}

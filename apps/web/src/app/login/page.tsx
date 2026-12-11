import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  const googleEnabled = process.env.NEXT_PUBLIC_SUPABASE_GOOGLE !== "false";

  return (
    <AuthShell mode="login" googleEnabled={googleEnabled}>
      <Suspense fallback={<p style={{ textAlign: "center", color: "var(--ink-soft)" }}>…</p>}>
        <LoginForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}

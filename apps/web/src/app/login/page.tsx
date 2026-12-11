import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { isGoogleAuthEnabled } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  const googleEnabled = isGoogleAuthEnabled();

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-10">
      <Link href="/" className="mb-8 flex items-center justify-center gap-3">
        <Image
          src="/brand/adakeea-logo.jpg"
          alt="Adakeea Grill"
          width={64}
          height={64}
          className="h-16 w-16 rounded-full border border-[var(--accent)]/50 object-cover"
        />
      </Link>
      <h1 className="display text-center text-4xl text-[var(--brand)]">Autentificare</h1>
      <p className="mt-2 text-center text-sm text-[var(--ink-soft)]">
        Intră cu username și parolă{googleEnabled ? " sau Google" : ""}.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p className="text-center text-sm">Se încarcă…</p>}>
          <LoginForm googleEnabled={googleEnabled} />
        </Suspense>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { isGoogleAuthEnabled } from "@/lib/auth";
import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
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
      <h1 className="display text-center text-4xl text-[var(--brand)]">Înregistrare</h1>
      <p className="mt-2 text-center text-sm text-[var(--ink-soft)]">
        Creează cont Club Adakeea cu username și parolă.
      </p>
      <div className="mt-8">
        <RegisterForm googleEnabled={isGoogleAuthEnabled()} />
      </div>
    </div>
  );
}

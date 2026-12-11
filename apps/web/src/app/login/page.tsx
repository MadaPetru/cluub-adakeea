import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  const googleEnabled = process.env.NEXT_PUBLIC_SUPABASE_GOOGLE !== "false";

  return (
    <div className="page">
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "26rem" }}>
          <Link href="/" style={{ display: "flex", justifyContent: "center", marginBottom: "1.75rem" }}>
            <Image
              src="/brand/adakeea-logo.jpg"
              alt="Adakeea Grill"
              width={72}
              height={72}
              className="site-header__logo"
              style={{ width: "4.5rem", height: "4.5rem" }}
              priority
            />
          </Link>
          <h1 className="display section__title" style={{ textAlign: "center" }}>
            Autentificare
          </h1>
          <p className="section__lead" style={{ textAlign: "center", marginInline: "auto" }}>
            Intră cu username și parolă{googleEnabled ? " sau Google" : ""}.
          </p>
          <div style={{ marginTop: "2rem" }}>
            <Suspense fallback={<p style={{ textAlign: "center", color: "var(--ink-soft)" }}>Se încarcă…</p>}>
              <LoginForm googleEnabled={googleEnabled} />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}

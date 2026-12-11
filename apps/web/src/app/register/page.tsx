import Image from "next/image";
import Link from "next/link";
import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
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
            Înregistrare
          </h1>
          <p className="section__lead" style={{ textAlign: "center", marginInline: "auto" }}>
            Creează cont Club Adakeea cu username și parolă.
          </p>
          <div style={{ marginTop: "2rem" }}>
            <RegisterForm googleEnabled={googleEnabled} />
          </div>
        </div>
      </main>
    </div>
  );
}

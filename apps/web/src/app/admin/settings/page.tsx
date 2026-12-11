import { Suspense } from "react";
import { SettingsClient } from "./SettingsClient";

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<p className="text-[#b7c7b6]">Se încarcă…</p>}>
      <SettingsClient />
    </Suspense>
  );
}

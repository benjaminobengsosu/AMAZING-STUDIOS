"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      className="cursor-pointer rounded-full border border-[#DFD6C9] bg-white px-4 py-2 text-sm font-medium text-[#231C18] transition hover:bg-[#F5EFE6] disabled:opacity-60"
    >
      Sign out
    </button>
  );
}

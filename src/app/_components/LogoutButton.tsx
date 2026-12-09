"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    // header 在 layout 裡，要 refresh 才會重新讀取登入狀態
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      disabled={pending}
      className="shrink-0 rounded-full border border-line px-4 py-2 text-ink-soft transition hover:border-ink hover:text-ink disabled:opacity-50"
    >
      {pending ? "登出中…" : "登出"}
    </button>
  );
}

import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      {/* 印章造型的標誌 */}
      <span className="flex h-8 w-8 rotate-[-6deg] items-center justify-center rounded-[6px] border-[1.5px] border-seal font-serif text-[13px] font-bold text-seal transition group-hover:rotate-0">
        審
      </span>
      <span className="font-serif text-[17px] font-bold tracking-wide">AI 合約審查器</span>
    </Link>
  );
}

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line-soft bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        {/* 讀 cookie 的部分在請求時才渲染，其餘可以先送出 */}
        <Suspense fallback={<div className="h-9 w-32" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}

async function UserNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <nav className="flex items-center gap-1 text-sm">
        <Link href="/#how" className="hidden rounded-full px-3.5 py-2 text-ink-soft transition hover:text-ink sm:block">
          運作方式
        </Link>
        <Link href="/#features" className="hidden rounded-full px-3.5 py-2 text-ink-soft transition hover:text-ink sm:block">
          功能
        </Link>
        <Link href="/login" className="rounded-full px-3.5 py-2 text-ink-soft transition hover:text-ink">
          登入
        </Link>
        <Link
          href="/register"
          className="ml-1 rounded-full bg-ink px-4 py-2 font-medium text-paper transition hover:bg-seal"
        >
          免費開始
        </Link>
      </nav>
    );
  }
  return (
    <nav className="flex min-w-0 items-center gap-2 text-sm">
      <Link
        href="/dashboard"
        className="shrink-0 rounded-full bg-ink px-4 py-2 font-medium text-paper transition hover:bg-seal"
      >
        工作台
      </Link>
      <span className="hidden truncate px-2 text-muted md:block" title={user.email}>
        {user.email}
      </span>
      <LogoutButton />
    </nav>
  );
}

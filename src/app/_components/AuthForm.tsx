"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Mode = "login" | "register";

const TEXT = {
  login: {
    eyebrow: "Welcome back",
    title: "歡迎回來",
    desc: "登入後即可上傳合約，審查紀錄只有你自己看得到。",
    submit: "登入",
    switchText: "還沒有帳號？",
    switchLink: "免費註冊",
    switchHref: "/register",
  },
  register: {
    eyebrow: "Get started",
    title: "建立你的帳號",
    desc: "只需要 Email 與密碼，馬上開始審查第一份合約。",
    submit: "建立帳號",
    switchText: "已經有帳號？",
    switchLink: "登入",
    switchHref: "/login",
  },
} as const;

const INPUT =
  "mt-2 w-full rounded-lg border border-line bg-paper/60 px-4 py-3 text-[15px] outline-none transition placeholder:text-muted/70 focus:border-ink focus:bg-card focus:ring-4 focus:ring-ink/5";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const t = TEXT[mode];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "register" && password.length < 8) return setError("密碼至少需要 8 個字");
    setPending(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.replace("/dashboard");
      // header 在 layout 裡，要 refresh 才會顯示登入後的狀態
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setPending(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="rise relative w-full max-w-[420px]">
        {/* 後方疊紙 */}
        <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-xl border border-line bg-paper-deep" />
        <form
          onSubmit={handleSubmit}
          className="relative rounded-xl border border-line bg-card p-8 shadow-[0_30px_60px_-35px_rgba(23,21,15,0.4)] sm:p-10"
        >
          <p className="flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-seal uppercase">
            <span className="h-px w-6 bg-seal" />
            {t.eyebrow}
          </p>
          <h1 className="mt-4 font-serif text-[28px] font-bold">{t.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.desc}</p>

          <label className="mt-8 block text-[13px] font-medium text-ink-soft" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT}
          />

          <label className="mt-5 block text-[13px] font-medium text-ink-soft" htmlFor="password">
            密碼
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "register" ? "至少 8 個字" : "••••••••"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={INPUT}
          />

          {error && (
            <p className="mt-5 rounded-lg border border-seal/20 bg-seal-tint px-4 py-2.5 text-sm text-seal-deep">{error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-8 w-full rounded-full bg-ink px-4 py-3.5 text-[15px] font-medium text-paper transition hover:bg-seal disabled:cursor-not-allowed disabled:bg-muted"
          >
            {pending ? "處理中…" : t.submit}
          </button>

          <p className="mt-6 text-center text-sm text-muted">
            {t.switchText}
            <Link
              href={t.switchHref}
              replace
              className="ml-1 font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-seal"
            >
              {t.switchLink}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

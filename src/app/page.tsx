import Link from "next/link";

// 產品介紹頁（不需登入，整頁可預先產生）

const CONTRACT_TYPES = ["租賃契約", "勞動契約", "委任契約", "保密協議", "買賣契約", "承攬契約", "合作備忘錄", "授權合約"];

const STEPS = [
  { no: "01", title: "上傳 PDF", body: "拖曳合約檔案到工作台。支援 4MB 以內的 PDF，檔案只綁定在你的帳號下。" },
  { no: "02", title: "AI 逐條閱讀", body: "模型通讀全文，辨識合約類型與當事人，逐條比對常見的不利與模糊條款。" },
  { no: "03", title: "拿到審查報告", body: "風險分級、重點條款、缺漏條款與修改建議，一頁看完，隨時回頭查閱。" },
];

const FEATURES = [
  {
    title: "三段式風險分級",
    body: "每一則風險條款都標上低、中、高，並附上原文出處，讓你先處理真正要緊的地方。",
    wide: true,
  },
  { title: "重點條款萃取", body: "金額、期限、違約金、管轄法院——關鍵數字自動整理成一張表。" },
  { title: "缺漏條款提醒", body: "不只看寫了什麼，也告訴你少了什麼，例如保密、解約或爭議處理。" },
  { title: "具體修改建議", body: "每個風險都附上可以直接拿去談的修改方向，不只是一句「請注意」。" },
  {
    title: "審查紀錄只屬於你",
    body: "每份報告都存在你的帳號裡，隨時回來比對版本；其他使用者看不到你的任何檔案。",
    wide: true,
  },
];

export default function Landing() {
  return (
    <div className="overflow-hidden">
      <Hero />
      <TypeStrip />
      <HowItWorks />
      <Features />
      <ReportPreview />
      <FinalCta />
    </div>
  );
}

/* ───────────── Hero ───────────── */

function Hero() {
  return (
    <section className="relative">
      {/* 背景的淡淡格線，像稿紙 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--color-line-soft)_1px,transparent_1px)] [background-size:120px_100%] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] opacity-60"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pt-20 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-28 lg:pb-32">
        <div>
          <p className="rise flex items-center gap-3 font-mono text-[11px] tracking-[0.25em] text-seal uppercase">
            <span className="h-px w-8 bg-seal" />
            AI Contract Review
          </p>
          <h1
            className="rise mt-7 font-serif text-[44px] leading-[1.18] font-bold tracking-tight sm:text-6xl sm:leading-[1.15]"
            style={{ animationDelay: "80ms" }}
          >
            簽名之前，
            <br />
            先讀懂<span className="relative whitespace-nowrap text-seal">每一條<Underline /></span>。
          </h1>
          <p
            className="rise mt-7 max-w-md text-[17px] leading-relaxed text-ink-soft"
            style={{ animationDelay: "160ms" }}
          >
            上傳合約 PDF，AI 逐條閱讀，標出對你不利的條款、提醒缺漏的保障，並給出可以直接拿去協商的修改建議。
          </p>
          <div className="rise mt-10 flex flex-wrap items-center gap-3" style={{ animationDelay: "240ms" }}>
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-paper transition hover:bg-seal"
            >
              免費審查第一份合約
              <span className="transition group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              href="#report"
              className="rounded-full border border-line px-6 py-3.5 text-[15px] text-ink-soft transition hover:border-ink hover:text-ink"
            >
              看報告範例
            </Link>
          </div>
          <dl
            className="rise mt-14 grid max-w-md grid-cols-3 divide-x divide-line border-y border-line py-5"
            style={{ animationDelay: "320ms" }}
          >
            <Stat k="PDF" v="直接上傳" />
            <Stat k="4 項" v="分析維度" />
            <Stat k="私人" v="審查紀錄" />
          </dl>
        </div>

        <DocumentMock />
      </div>
    </section>
  );
}

function Underline() {
  return (
    <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full">
      <path d="M2 8 C 50 2, 120 2, 198 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="px-4 first:pl-0">
      <dt className="font-serif text-xl font-bold">{k}</dt>
      <dd className="mt-0.5 text-xs text-muted">{v}</dd>
    </div>
  );
}

// 右側的合約示意圖：紙張 + 螢光標記 + 旁註 + 印章
function DocumentMock() {
  return (
    <div className="rise relative mx-auto w-full max-w-md lg:max-w-none" style={{ animationDelay: "200ms" }}>
      {/* 後方疊紙 */}
      <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-[2.5deg] rounded-sm border border-line bg-paper-deep" />
      <div className="relative overflow-hidden rounded-sm border border-line bg-card px-8 pt-9 pb-10 shadow-[0_30px_60px_-30px_rgba(23,21,15,0.35)] sm:px-10">
        {/* 掃描光 */}
        <div aria-hidden className="scan-line pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-seal/10 to-transparent" />

        <div className="flex items-baseline justify-between border-b border-ink pb-3">
          <span className="font-serif text-lg font-bold">房屋租賃契約書</span>
          <span className="font-mono text-[10px] tracking-widest text-muted">P.02 / 06</span>
        </div>

        <div className="mt-6 space-y-5 font-serif text-[13px] leading-7 text-ink-soft">
          <Clause no="第五條" title="押金">
            承租人應於簽約時交付押金新臺幣<Mark tone="ochre">三個月租金</Mark>，租期屆滿返還。
          </Clause>
          <Clause no="第八條" title="提前終止">
            承租人如欲提前終止租約，<Mark tone="seal">應賠償出租人六個月租金</Mark>
            ，出租人得隨時終止本契約。
          </Clause>
          <Clause no="第十二條" title="修繕">
            房屋之一切修繕費用，<Mark tone="seal">概由承租人負擔</Mark>。
          </Clause>
          <div className="space-y-2 pt-1">
            <div className="h-1.5 w-full rounded-full bg-line-soft" />
            <div className="h-1.5 w-11/12 rounded-full bg-line-soft" />
            <div className="h-1.5 w-3/5 rounded-full bg-line-soft" />
          </div>
        </div>

        {/* 印章 */}
        <div className="stamp-in absolute right-6 bottom-7 flex h-24 w-24 flex-col items-center justify-center rounded-full border-[2.5px] border-seal text-seal opacity-90 mix-blend-multiply">
          <span className="font-mono text-[9px] tracking-[0.2em]">RISK</span>
          <span className="font-serif text-2xl leading-tight font-bold">高</span>
          <span className="font-mono text-[9px] tracking-[0.2em]">3 ITEMS</span>
        </div>
      </div>

      {/* 旁註卡片 */}
      <aside className="absolute top-[38%] -left-4 hidden w-60 rounded-md border border-line bg-card p-4 shadow-[0_20px_40px_-20px_rgba(23,21,15,0.4)] sm:block lg:-left-16">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-widest text-muted">第八條</span>
          <span className="rounded-full bg-seal-tint px-2 py-0.5 text-[11px] font-medium text-seal">高風險</span>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-ink">違約金高達六個月租金，且只有出租人可任意終止，權利義務不對等。</p>
        <p className="mt-2 border-t border-line-soft pt-2 text-[12px] leading-relaxed text-ink-soft">
          <span className="font-medium text-seal">建議 </span>違約金降為一個月，並改為雙方皆須提前 30 日通知。
        </p>
      </aside>
    </div>
  );
}

function Clause({ no, title, children }: { no: string; title: string; children: React.ReactNode }) {
  return (
    <p>
      <span className="mr-2 font-bold text-ink">
        {no}　{title}
      </span>
      {children}
    </p>
  );
}

function Mark({ tone, children }: { tone: "seal" | "ochre"; children: React.ReactNode }) {
  const style = tone === "seal" ? "bg-seal-tint text-seal-deep decoration-seal" : "bg-ochre-tint text-ochre decoration-ochre";
  return <mark className={`rounded-[2px] px-0.5 underline decoration-[1.5px] underline-offset-4 ${style}`}>{children}</mark>;
}

/* ───────────── 合約類型 ───────────── */

function TypeStrip() {
  return (
    <section className="border-y border-line bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-6">
        <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">適用合約</span>
        {CONTRACT_TYPES.map((t) => (
          <span key={t} className="font-serif text-[15px] text-ink-soft">
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ───────────── 運作方式 ───────────── */

function SectionHead({ eyebrow, title, body }: { eyebrow: string; title: React.ReactNode; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.25em] text-seal uppercase">
        <span className="h-px w-8 bg-seal" />
        {eyebrow}
      </p>
      <h2 className="mt-5 font-serif text-3xl leading-snug font-bold sm:text-[42px] sm:leading-[1.25]">{title}</h2>
      {body && <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">{body}</p>}
    </div>
  );
}

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16">
      <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
        <SectionHead eyebrow="How it works" title="三個步驟，把幾十頁的合約變成一頁重點。" />
        <ol className="mt-16 grid border-t border-ink md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.no} className="border-b border-line py-8 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0">
              <span className="font-serif text-5xl font-bold text-seal/90">{s.no}</span>
              <h3 className="mt-6 text-lg font-semibold">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── 功能 ───────────── */

function Features() {
  return (
    <section id="features" className="scroll-mt-16 bg-paper-deep/60">
      <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
        <SectionHead
          eyebrow="Features"
          title={
            <>
              不是幫你摘要，
              <br className="hidden sm:block" />
              是幫你<span className="text-seal">找出問題</span>。
            </>
          }
          body="一般的 AI 摘要只告訴你合約寫了什麼；審查器站在你的立場，告訴你哪裡吃虧、哪裡沒寫清楚、該怎麼改。"
        />
        <div className="mt-16 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`group bg-card p-8 transition hover:bg-paper ${f.wide ? "md:col-span-2" : ""}`}>
              <span className="font-mono text-[11px] tracking-widest text-muted">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-8 font-serif text-xl font-bold">{f.title}</h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft">{f.body}</p>
              {f.wide && i === 0 && <RiskScale />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RiskScale() {
  const levels = [
    { label: "低風險", cls: "bg-moss-tint text-moss", bar: "bg-moss", w: "w-1/3" },
    { label: "中風險", cls: "bg-ochre-tint text-ochre", bar: "bg-ochre", w: "w-2/3" },
    { label: "高風險", cls: "bg-seal-tint text-seal", bar: "bg-seal", w: "w-full" },
  ];
  return (
    <div className="mt-8 max-w-md space-y-3">
      {levels.map((l) => (
        <div key={l.label} className="flex items-center gap-4">
          <span className={`w-16 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-medium ${l.cls}`}>{l.label}</span>
          <span className="h-1 flex-1 rounded-full bg-line-soft">
            <span className={`block h-full rounded-full ${l.bar} ${l.w}`} />
          </span>
        </div>
      ))}
    </div>
  );
}

/* ───────────── 報告範例 ───────────── */

function ReportPreview() {
  return (
    <section id="report" className="scroll-mt-16">
      <div className="mx-auto grid max-w-6xl gap-16 px-5 py-24 lg:grid-cols-[1fr_1.15fr] lg:py-32">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead
            eyebrow="Sample report"
            title="一份報告，看完就知道該不該簽。"
            body="每份審查報告都有固定的結構：先給你整體結論，再逐條說明風險與建議。不用懂法律術語，也能抓到重點。"
          />
          <Link
            href="/register"
            className="group mt-10 inline-flex items-center gap-2 border-b border-ink pb-1 text-[15px] font-medium transition hover:border-seal hover:text-seal"
          >
            建立帳號，審查你的合約
            <span className="transition group-hover:translate-x-0.5">→</span>
          </Link>
        </div>

        <article className="rounded-lg border border-line bg-card p-8 shadow-[0_30px_60px_-40px_rgba(23,21,15,0.4)] sm:p-10">
          <header className="flex items-start justify-between gap-4 border-b border-line-soft pb-6">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-muted">範例報告</p>
              <h3 className="mt-2 font-serif text-2xl font-bold">軟體委外開發合約</h3>
              <p className="mt-1 text-sm text-muted">甲方：委託公司　乙方：開發工作室</p>
            </div>
            <span className="rounded-full bg-ochre-tint px-3 py-1 text-xs font-medium text-ochre">中風險</span>
          </header>

          <ReportBlock label="摘要">
            乙方為甲方開發網站系統，分三期付款。整體架構完整，但驗收標準與智慧財產權歸屬的描述模糊，容易在交付時產生爭議。
          </ReportBlock>

          <ReportBlock label="重點條款">
            <dl className="grid grid-cols-[96px_1fr] gap-y-2 text-sm">
              <dt className="text-muted">總金額</dt>
              <dd>新臺幣 480,000 元</dd>
              <dt className="text-muted">交付期限</dt>
              <dd>簽約後 90 日</dd>
              <dt className="text-muted">保固</dt>
              <dd>驗收後 6 個月</dd>
            </dl>
          </ReportBlock>

          <ReportBlock label="風險條款">
            <div className="rounded-md border border-line-soft p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">第七條・驗收</span>
                <span className="rounded-full bg-seal-tint px-2 py-0.5 text-[11px] font-medium text-seal">高風險</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed">「以甲方滿意為準」沒有客觀標準，甲方可無限期拒絕驗收與付款。</p>
              <p className="mt-2 rounded bg-paper px-3 py-2 text-[13px] text-ink-soft">
                <span className="font-medium text-ink">建議：</span>改為依附件規格書逐項驗收，逾 10 日未提出意見視為通過。
              </p>
            </div>
          </ReportBlock>

          <ReportBlock label="缺少的條款" last>
            <ul className="space-y-1.5 text-sm">
              {["原始碼與智慧財產權歸屬", "需求變更的追加費用計算方式"].map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-seal" />
                  {s}
                </li>
              ))}
            </ul>
          </ReportBlock>
        </article>
      </div>
    </section>
  );
}

function ReportBlock({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <section className={`grid gap-3 py-6 sm:grid-cols-[88px_1fr] ${last ? "pb-0" : "border-b border-line-soft"}`}>
      <h4 className="font-mono text-[11px] tracking-widest text-muted">{label}</h4>
      <div className="text-[15px] leading-relaxed text-ink">{children}</div>
    </section>
  );
}

/* ───────────── 結尾 CTA ───────────── */

function FinalCta() {
  return (
    <section className="px-5 pb-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-ink px-8 py-20 text-paper sm:px-16">
        {/* 背景大字 */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 -bottom-16 font-serif text-[260px] leading-none font-bold text-paper/[0.04] select-none"
        >
          契約
        </span>
        <div className="relative max-w-xl">
          <h2 className="font-serif text-3xl leading-snug font-bold sm:text-[44px] sm:leading-[1.25]">
            下一份合約，
            <br />
            讓 AI 先幫你讀一遍。
          </h2>
          <p className="mt-6 text-[16px] leading-relaxed text-paper/65">註冊只需要 Email，幾秒鐘就能開始上傳第一份合約。</p>
          <Link
            href="/register"
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3.5 text-[15px] font-medium text-ink transition hover:bg-seal hover:text-paper"
          >
            免費開始使用
            <span className="transition group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

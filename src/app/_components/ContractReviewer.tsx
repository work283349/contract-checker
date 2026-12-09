"use client";

import { useEffect, useRef, useState } from "react";

type RiskLevel = "low" | "medium" | "high";

type Analysis = {
  contractType: string;
  parties: string[];
  summary: string;
  riskLevel: RiskLevel;
  keyTerms: { name: string; value: string }[];
  risks: { clause: string; issue: string; severity: RiskLevel; suggestion: string }[];
  missingClauses: string[];
  recommendations: string[];
};

type ContractListItem = {
  _id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  createdAt: string;
  analysis: Pick<Analysis, "contractType" | "riskLevel">;
};

type Contract = Omit<ContractListItem, "analysis"> & { analysis: Analysis };

const RISK_LABEL: Record<RiskLevel, string> = { low: "低風險", medium: "中風險", high: "高風險" };
const RISK_STYLE: Record<RiskLevel, string> = {
  low: "bg-moss-tint text-moss",
  medium: "bg-ochre-tint text-ochre",
  high: "bg-seal-tint text-seal",
};
const RISK_DOT: Record<RiskLevel, string> = { low: "bg-moss", medium: "bg-ochre", high: "bg-seal" };
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${RISK_STYLE[level]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${RISK_DOT[level]}`} />
      {RISK_LABEL[level]}
    </span>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("zh-TW", { dateStyle: "medium", timeStyle: "short" });
}

async function fetchList(): Promise<ContractListItem[]> {
  const res = await fetch("/api/contracts");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.contracts;
}

export default function ContractReviewer() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [list, setList] = useState<ContractListItem[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [selected, setSelected] = useState<Contract | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function loadList() {
    return fetchList()
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : "讀取審查紀錄失敗"))
      .finally(() => setListLoading(false));
  }

  useEffect(() => {
    loadList();
  }, []);

  function pickFile(f: File | undefined) {
    setError("");
    if (!f) return;
    if (f.type !== "application/pdf") return setError("目前只支援 PDF 檔案");
    if (f.size > MAX_FILE_SIZE) return setError("檔案不可超過 4MB");
    setFile(f);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/contracts", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSelected(data.contract);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      loadList();
    } catch (e) {
      setError(e instanceof Error ? e.message : "上傳失敗");
    } finally {
      setUploading(false);
    }
  }

  async function openDetail(id: string) {
    setDetailLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/contracts/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSelected(data.contract);
    } catch (e) {
      setError(e instanceof Error ? e.message : "讀取失敗");
    } finally {
      setDetailLoading(false);
    }
  }


  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 lg:py-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-seal uppercase">
            <span className="h-px w-6 bg-seal" />
            Workspace
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold">合約審查工作台</h1>
        </div>
        <p className="font-mono text-xs text-muted">{listLoading ? "—" : `${list.length} 份審查紀錄`}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* 左側：上傳 + 紀錄 */}
        <aside className="flex flex-col gap-6">
          <section className="rounded-xl border border-line bg-card p-5">
            <PanelTitle>上傳合約</PanelTitle>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickFile(e.dataTransfer.files[0]);
              }}
              className={`group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-9 text-center text-sm transition ${
                file ? "border-ink bg-paper" : "border-line text-muted hover:border-ink hover:bg-paper"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
              <span
                className={`mb-2 flex h-10 w-8 items-end justify-center rounded-[3px] border pb-1 font-mono text-[8px] tracking-wider transition ${
                  file ? "border-seal text-seal" : "border-line text-muted group-hover:border-ink group-hover:text-ink"
                }`}
              >
                PDF
              </span>
              {file ? (
                <>
                  <span className="font-medium break-all text-ink">{file.name}</span>
                  <span className="font-mono text-xs text-muted">{formatSize(file.size)}</span>
                </>
              ) : (
                <>
                  <span className="font-medium text-ink-soft">點擊或拖曳檔案到這裡</span>
                  <span className="text-xs">PDF，最大 4MB</span>
                </>
              )}
            </label>
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-paper transition hover:bg-seal disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
            >
              {uploading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />}
              {uploading ? "AI 審查中，請稍候…" : "開始審查"}
            </button>
            {error && (
              <p className="mt-4 rounded-lg border border-seal/20 bg-seal-tint px-3 py-2 text-sm text-seal-deep">{error}</p>
            )}
          </section>

          <section className="rounded-xl border border-line bg-card p-5">
            <PanelTitle>審查紀錄</PanelTitle>
            {listLoading ? (
              <p className="text-sm text-muted">載入中…</p>
            ) : list.length === 0 ? (
              <p className="text-sm text-muted">還沒有紀錄</p>
            ) : (
              <ul className="-mx-2 flex flex-col gap-0.5">
                {list.map((c) => {
                  const active = selected?._id === c._id;
                  return (
                    <li key={c._id}>
                      <button
                        onClick={() => openDetail(c._id)}
                        className={`relative w-full rounded-lg px-3 py-2.5 text-left transition ${
                          active ? "bg-paper-deep" : "hover:bg-paper"
                        }`}
                      >
                        {active && <span className="absolute top-3 bottom-3 left-0 w-0.5 rounded-full bg-seal" />}
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-medium break-all">{c.fileName}</span>
                          <RiskBadge level={c.analysis.riskLevel} />
                        </div>
                        <div className="mt-1 text-xs text-muted">
                          {c.analysis.contractType || "未知類型"} · {formatDate(c.createdAt)}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>

        {/* 右側：審查結果 */}
        <section className="min-w-0">
          {detailLoading ? (
            <div className="rounded-xl border border-line bg-card p-16 text-center text-sm text-muted">載入中…</div>
          ) : selected ? (
            <Result contract={selected} />
          ) : (
            <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-line p-10 text-center">
              <span className="flex h-14 w-14 rotate-[-8deg] items-center justify-center rounded-full border-2 border-line font-serif text-lg font-bold text-muted">
                審
              </span>
              <p className="mt-5 font-serif text-lg font-bold text-ink-soft">尚未選擇合約</p>
              <p className="mt-1.5 text-sm text-muted">上傳合約或點選左側紀錄，查看 AI 審查結果</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">{children}</h2>;
}

function Result({ contract }: { contract: Contract }) {
  const a = contract.analysis;
  return (
    <article className="rise rounded-xl border border-line bg-card shadow-[0_30px_60px_-45px_rgba(23,21,15,0.45)]">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-6 py-7 sm:px-9">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl font-bold">{a.contractType || "合約"}</h2>
            <RiskBadge level={a.riskLevel} />
          </div>
          <p className="mt-2 font-mono text-xs break-all text-muted">
            {contract.fileName} · {formatSize(contract.fileSize)} · {formatDate(contract.createdAt)}
          </p>
        </div>
        <a
          href={contract.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full border border-line px-4 py-2 text-sm text-ink-soft transition hover:border-ink hover:text-ink"
        >
          開啟原始檔案 ↗
        </a>
      </header>

      <div className="px-6 sm:px-9">
        <Section title="摘要">
          <p className="leading-relaxed text-ink">{a.summary}</p>
          {a.parties.length > 0 && (
            <p className="mt-3 text-sm text-ink-soft">
              <span className="text-muted">當事人　</span>
              {a.parties.join("、")}
            </p>
          )}
        </Section>

        {a.keyTerms.length > 0 && (
          <Section title="重要條款">
            <dl className="grid gap-x-6 text-sm sm:grid-cols-[140px_1fr]">
              {a.keyTerms.map((t, i) => (
                <div key={i} className="contents">
                  <dt className="pt-2.5 text-muted sm:border-b sm:border-line-soft sm:pb-2.5">{t.name}</dt>
                  <dd className="border-b border-line-soft pt-0.5 pb-2.5 text-ink sm:pt-2.5">{t.value}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        {a.risks.length > 0 && (
          <Section title={`風險條款 · ${a.risks.length}`}>
            <ul className="flex flex-col gap-3">
              {a.risks.map((r, i) => (
                <li key={i} className="relative overflow-hidden rounded-lg border border-line-soft bg-paper/40 p-5">
                  <span className={`absolute top-0 bottom-0 left-0 w-[3px] ${RISK_DOT[r.severity]}`} />
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs text-muted">{r.clause || "一般"}</span>
                    <RiskBadge level={r.severity} />
                  </div>
                  <p className="mt-2 leading-relaxed text-ink">{r.issue}</p>
                  {r.suggestion && (
                    <p className="mt-3 rounded-md border border-line-soft bg-card px-4 py-2.5 text-sm leading-relaxed text-ink-soft">
                      <span className="font-medium text-seal">建議　</span>
                      {r.suggestion}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {a.missingClauses.length > 0 && (
          <Section title="缺少的條款">
            <BulletList items={a.missingClauses} />
          </Section>
        )}

        {a.recommendations.length > 0 && (
          <Section title="簽約建議">
            <BulletList items={a.recommendations} />
          </Section>
        )}
      </div>

      <p className="border-t border-line-soft px-6 py-5 text-xs text-muted sm:px-9">
        AI 審查結果僅供參考，不構成法律意見。重要合約請諮詢專業律師。
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-line-soft py-7 last:border-b-0 md:grid-cols-[120px_1fr] md:gap-8">
      <h3 className="pt-0.5 font-mono text-[11px] tracking-[0.15em] text-muted">{title}</h3>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-ink">
      {items.map((s, i) => (
        <li key={i} className="flex gap-3 leading-relaxed">
          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-seal" />
          {s}
        </li>
      ))}
    </ul>
  );
}

export default function SiteFooter() {
  return (
    <footer className="border-t border-line-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2">
          <span className="font-serif font-bold text-ink">AI 合約審查器</span>
          <span className="text-line">/</span>
          <span>簽名之前，先讀懂每一條。</span>
        </span>
        <span className="text-xs">AI 審查結果僅供參考，不構成法律意見。重要合約請諮詢專業律師。</span>
      </div>
    </footer>
  );
}

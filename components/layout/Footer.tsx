import Link from "next/link";

/**
 * QuickMark 全域頁尾元件 (Footer)
 *
 * 【設計說明】：
 * - 永久穩定釘在 app/layout.tsx 最底部 (Pinned Footer)。
 * - 透過 mt-auto shrink-0 確保在任何頁面高度下皆不擠壓、不遮蔽內容。
 * - 採用 Webflow 極簡單行排版與細灰分隔點，符合 docs/DESIGN.md 規範。
 */
export function Footer() {
  return (
    <footer className="border-border bg-background/95 mt-auto flex w-full shrink-0 flex-col items-center justify-center border-t py-6 backdrop-blur-xs transition-colors">
      <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-1.5 px-4 text-center text-xs sm:gap-2">
        <span className="text-foreground font-medium">
          © 2026 QuickMark 快標
        </span>
        <span className="text-border">•</span>
        <Link
          href="/privacy"
          className="hover:text-foreground underline underline-offset-2 transition-colors"
        >
          隱私權承諾
        </Link>
        <span className="text-border">•</span>
        <span className="font-mono text-[11px] opacity-80">
          本地離線儲存 (Local-first)
        </span>
        <span className="text-border">•</span>
        <a
          href="https://github.com/ben0588"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground group inline-flex items-center gap-1 transition-colors"
          title="造訪作者 GitHub 個人主頁"
        >
          <span>Crafted by</span>
          <span className="text-foreground group-hover:text-primary font-medium underline underline-offset-2 transition-colors">
            @ben0588
          </span>
        </a>
      </div>
    </footer>
  );
}

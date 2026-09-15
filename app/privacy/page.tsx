import type { Metadata } from "next";
import {
  Database,
  Globe,
  ShieldCheck,
  BarChart3,
  ExternalLink,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { createAlternates } from "@/lib/alternatesMetadata";

export const metadata: Metadata = {
  title: "隱私權承諾 - QuickMark 快標",
  description:
    "QuickMark 快標的隱私權承諾：100% 本機離線優先儲存、無 Cookie 追蹤、OpenGraph 即時代理與 Vercel 匿名造訪人次統計說明。",
  alternates: createAlternates("/privacy"),
};

/**
 * QuickMark 隱私權承諾頁面 (PrivacyPage)
 *
 * 【設計規範】：
 * - 嚴格遵守 docs/DESIGN.md Webflow 曜石黑與極簡畫布設計語言。
 * - 4px 按鈕圓角 (rounded-sm)、8px 卡片圓角 (rounded-md)、1px 細邊框。
 * - 清楚透明交代 IndexedDB、OpenGraph 代理、零 Cookie 追蹤，以及 Vercel Web Analytics 匿名人次統計機制。
 */
export default function PrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div>
        {/* 頂部 Hero 區塊 */}
        <div className="mb-10 text-center sm:mb-12 sm:text-left">
          <div className="bg-muted text-muted-foreground border-border mb-3 inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-xs font-medium">
            <Lock className="h-3.5 w-3.5 stroke-[2]" />
            <span>PRIVACY PROMISE</span>
          </div>
          <h1 className="text-foreground mb-3 text-2xl font-bold tracking-tight sm:text-4xl">
            隱私權承諾與數據自主
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
            QuickMark 快標是一套為高效率而生的
            <strong>本機優先 (Local-first)</strong>{" "}
            個人書籤工具。我們堅信您的網路足跡與書籤收藏屬於您的私有財產，因此從架構層面即徹底杜絕任何無謂的隱私蒐集。
          </p>
        </div>

        {/* 4 大核心承諾卡片網格 */}
        <div className="mb-12 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          {/* 卡片 1：100% 本地儲存 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <Database className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>100% 本地優先儲存</span>
                <span className="rounded-xs border border-[var(--color-accent-purple)]/20 bg-[var(--color-accent-purple)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-purple)]">
                  IndexedDB
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                所有新增的書籤網址、自訂標籤、網頁摘要與點擊頻率，完全存放在您瀏覽器的{" "}
                <strong>IndexedDB (idb-keyval)</strong>{" "}
                之中。本專案沒有後端雲端資料庫，任何資料皆不會外洩或同步至第三方伺服器。
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>離線可用・零延遲本機讀寫</span>
            </div>
          </div>

          {/* 卡片 2：OpenGraph 代理抓取不留痕 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <Globe className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>OpenGraph 代理抓取不留痕</span>
                <span className="rounded-xs border border-[var(--color-accent-blue)]/20 bg-[var(--color-accent-blue)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-blue)]">
                  API Proxy
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                當您在彈窗輸入網址時，Next.js API 伺服器端僅作為
                <strong>即時無狀態代理 (Stateless Proxy)</strong>
                ，向目標網站索取公開的 OpenGraph
                標題、描述與封面圖片。伺服器記憶體不留存、不持久化任何您所查詢的網址記錄。
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>無快取保留・即時轉發解析</span>
            </div>
          </div>

          {/* 卡片 3：零追蹤 Cookie 與數據自主 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <ShieldCheck className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>零追蹤 Cookie 與完全數據自主</span>
                <span className="rounded-xs border border-[var(--color-accent-green)]/20 bg-[var(--color-accent-green)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-green)]">
                  No Cookies
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                本網站不寫入任何用於廣告投放或跨網站追蹤的
                Cookie。您隨時可以透過介面上的「備份」功能，以標準 JSON
                格式將全部資料下載至您的電腦，或在需要時一鍵清空本地儲存庫，掌控權
                100% 在您手中。
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>支援 JSON 完整匯出・無廠商鎖定</span>
            </div>
          </div>

          {/* 卡片 4：Vercel Web Analytics 官方合規說明 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <BarChart3 className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>匿名造訪人次統計</span>
                <span className="rounded-xs border border-[var(--color-accent-orange)]/20 bg-[var(--color-accent-orange)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-orange)]">
                  Vercel Analytics
                </span>
              </h2>
              <div className="text-muted-foreground space-y-1.5 text-xs leading-relaxed sm:text-sm">
                <p>
                  為了瞭解網站的總造訪人數與瀏覽量，我們導入了{" "}
                  <strong>Vercel Web Analytics</strong>
                  。依據官方隱私與合規設計：
                </p>
                <ul className="text-foreground/80 list-disc space-y-1 pl-4 text-xs">
                  <li>
                    <strong>完全無第三方 Cookie</strong>
                    ：僅依據請求特徵生成單向雜湊值 (Hash) 辨識流量。
                  </li>
                  <li>
                    <strong>不記錄 IP 或個人身份</strong>
                    ：所有數據點皆為聚合統計，不與任何個人或 IP 關聯。
                  </li>
                  <li>
                    <strong>24 小時自動捨棄</strong>：訪客工作階段最長僅暫存 24
                    小時即自動銷毀，不永久儲存。
                  </li>
                  <li>
                    <strong>遵循國際隱私標準</strong>：嚴格符合 GDPR
                    等全球資料保護規範。
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-border/60 mt-4 flex items-center justify-between border-t pt-3">
              <a
                href="https://vercel.com/docs/analytics/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2 transition-colors"
              >
                <span>查閱 Vercel 隱私權官方政策</span>
                <ExternalLink className="h-3 w-3 stroke-[2]" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 底部行動導引 */}
      <div className="border-border flex flex-col items-center justify-end gap-4 border-t pt-6 sm:flex-row">
        <div className="text-muted-foreground text-xs">
          最後修訂日期：2026 年 9 月 &bull; QuickMark 快標團隊
        </div>
      </div>
    </div>
  );
}

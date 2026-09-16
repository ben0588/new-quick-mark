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
import { getTranslations } from "next-intl/server";
import { Locale, routing } from "@/i18n/routing";
import { notFound } from "next/navigation";

/**
 * 動態生成隱私權頁面專屬之多語系 SEO 標題、描述與 Canonical/hreflang 交錯連結
 * @param {{ params: Promise<{ locale: string }> }} props 包含語系參數之 Promise
 * @returns {Promise<Metadata>} Next.js 標準中繼資料物件
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) {
    return {};
  }
  const tMeta = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: tMeta("privacyTitle"),
    description: tMeta("privacyDescription"),
    alternates: createAlternates("privacy", locale),
  };
}

/**
 * QuickMark 隱私權承諾頁面 (PrivacyPage)
 */
export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Privacy" });

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div>
        {/* 頂部 Hero 區塊 */}
        <div className="mb-10 text-center sm:mb-12 sm:text-left">
          <div className="bg-muted text-muted-foreground border-border mb-3 inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-xs font-medium">
            <Lock className="h-3.5 w-3.5 stroke-[2]" />
            <span>{t("badge")}</span>
          </div>
          <h1 className="text-foreground mb-3 text-2xl font-bold tracking-tight sm:text-4xl">
            {t("title")}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
            {t("subtitle")}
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
                <span>{t("cards.storage.title")}</span>
                <span className="rounded-xs border border-[var(--color-accent-purple)]/20 bg-[var(--color-accent-purple)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-purple)]">
                  {t("cards.storage.badge")}
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                {t("cards.storage.description")}
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>{t("cards.storage.footer")}</span>
            </div>
          </div>

          {/* 卡片 2：OpenGraph 代理抓取不留痕 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <Globe className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>{t("cards.proxy.title")}</span>
                <span className="rounded-xs border border-[var(--color-accent-blue)]/20 bg-[var(--color-accent-blue)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-blue)]">
                  {t("cards.proxy.badge")}
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                {t("cards.proxy.description")}
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>{t("cards.proxy.footer")}</span>
            </div>
          </div>

          {/* 卡片 3：零追蹤 Cookie 與數據自主 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <ShieldCheck className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>{t("cards.cookies.title")}</span>
                <span className="rounded-xs border border-[var(--color-accent-green)]/20 bg-[var(--color-accent-green)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-green)]">
                  {t("cards.cookies.badge")}
                </span>
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                {t("cards.cookies.description")}
              </p>
            </div>
            <div className="border-border/60 text-foreground/80 mt-4 flex items-center gap-1.5 border-t pt-3 text-xs font-medium">
              <CheckCircle2 className="text-primary h-3.5 w-3.5 stroke-[2]" />
              <span>{t("cards.cookies.footer")}</span>
            </div>
          </div>

          {/* 卡片 4：Vercel Web Analytics 官方合規說明 */}
          <div className="bg-card text-card-foreground border-border hover:border-foreground/30 flex flex-col justify-between rounded-md border p-5 shadow-xs transition-all sm:p-6">
            <div>
              <div className="bg-muted text-foreground border-border mb-4 flex h-10 w-10 items-center justify-center rounded-sm border">
                <BarChart3 className="h-5 w-5 stroke-[1.8]" />
              </div>
              <h2 className="text-foreground mb-2 flex items-center gap-1.5 text-base font-semibold tracking-tight">
                <span>{t("cards.analytics.title")}</span>
                <span className="rounded-xs border border-[var(--color-accent-orange)]/20 bg-[var(--color-accent-orange)]/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-accent-orange)]">
                  {t("cards.analytics.badge")}
                </span>
              </h2>
              <div className="text-muted-foreground space-y-1.5 text-xs leading-relaxed sm:text-sm">
                <p>{t("cards.analytics.description")}</p>
                <ul className="text-foreground/80 list-disc space-y-1 pl-4 text-xs">
                  <li>{t("cards.analytics.items.0")}</li>
                  <li>{t("cards.analytics.items.1")}</li>
                  <li>{t("cards.analytics.items.2")}</li>
                  <li>{t("cards.analytics.items.3")}</li>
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
                <span>{t("cards.analytics.footerLink")}</span>
                <ExternalLink className="h-3 w-3 stroke-[2]" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 底部行動導引 */}
      <div className="border-border flex flex-col items-center justify-end gap-4 border-t pt-6 sm:flex-row">
        <div className="text-muted-foreground text-xs">
          {t("lastUpdated")}
        </div>
      </div>
    </div>
  );
}

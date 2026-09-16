import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { createAlternates, getSiteUrl } from "@/lib/alternatesMetadata";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, Locale } from "@/i18n/routing";

import { ThemeProvider } from "@/components/ThemeProvider";
import { BookmarkProvider } from "@/contexts/BookmarkContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * 預先生成支援的多語系靜態路由參數 (zh-tw, en)
 * @returns {{ locale: string }[]} 路由參數陣列
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/**
 * 動態生成全域根佈局多語系 SEO 中繼資料 (Metadata)、標準網址 (Canonical) 與 OpenGraph 卡片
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

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    alternates: createAlternates("", locale),
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/logo.svg", type: "image/svg+xml" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    authors: [
      {
        name: "ben0588",
        url: "https://github.com/ben0588",
      },
    ],
    creator: "ben0588",
    robots: {
      index: true, // false=不要開啟瀏覽器爬蟲索引
      follow: true, // false=不要追蹤連結
      nocache: false, // true=禁止搜尋引擎在搜尋結果頁面中保存並顯示此網頁的快取版本（Cached Snapshot），也不儲存網頁快照作為摘要依據
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${siteUrl}/${locale}/`,
      siteName: "QuickMark",
      locale: locale === "zh-tw" ? "zh_TW" : "en_US",
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: t("title"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og-image.png"],
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        }
      : undefined,
  };
}

/**
 * 多語系根佈局元件 (LocaleLayout)
 *
 * 【功能說明】：
 * - 驗證語系有效性（非支援語系則導向 404）。
 * - 提供 NextIntlClientProvider、ThemeProvider、BookmarkProvider 與結構化資料 (JSON-LD)。
 * - 永久駐留 Header 與 Footer，確保頁面路由切換時外框與狀態平滑無閃爍。
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "QuickMark",
    description:
      locale === "zh-tw"
        ? "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。"
        : "High-efficiency personal bookmark and tag manager with instant local-first IndexedDB storage, smart OpenGraph previews, and versatile view modes.",
    url: `${siteUrl}/${locale}/`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList:
      locale === "zh-tw"
        ? [
            "IndexedDB 本地零延遲離線儲存",
            "OpenGraph 封面縮圖與 Favicon 智慧抓取",
            "Webflow 曜石黑與極簡畫布雙主題切換",
            "3 種檢視模式（大卡、小卡、條列清單）",
            "JSON 格式本機完整備份與匯入",
          ]
        : [
            "IndexedDB local-first zero-latency offline storage",
            "OpenGraph smart previews and favicon scraping",
            "Webflow obsidian dark and minimal light dual themes",
            "3 view modes (rich grid, compact grid, list view)",
            "Standard JSON full backup and import",
          ],
  };

  return (
    <html
      lang={locale === "zh-tw" ? "zh-TW" : "en"}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>
      <body className="bg-background text-foreground flex min-h-screen flex-col">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <BookmarkProvider>
              <Header />
              <div className="flex flex-1 flex-col">{children}</div>
              <Footer />
              <Analytics />
            </BookmarkProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

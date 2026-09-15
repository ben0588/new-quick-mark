import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { createAlternates, getSiteUrl } from "@/lib/alternatesMetadata";
import { Analytics } from "@vercel/analytics/next";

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

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "QuickMark 快標 - 現代化個人書籤管理工具",
  description:
    "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。",
  alternates: createAlternates("/"),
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
  // 當前模式：內部工具，預先配置禁止搜尋引擎爬蟲索引
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  openGraph: {
    title: "QuickMark 快標 - 現代化個人書籤管理工具",
    description:
      "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。",
    url: siteUrl,
    siteName: "QuickMark 快標",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "QuickMark 快標 現代化個人書籤管理工具",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QuickMark 快標 - 現代化個人書籤管理工具",
    description:
      "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。",
    images: ["/og-image.png"],
  },
};

/**
 * 結構化資料 (Schema.org WebApplication JSON-LD)
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "QuickMark 快標",
  description:
    "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。",
  url: siteUrl,
  applicationCategory: "UtilityApplication",
  operatingSystem: "All",
  browserRequirements: "Requires JavaScript. Requires HTML5.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "IndexedDB 本地零延遲離線儲存",
    "OpenGraph 封面縮圖與 Favicon 智慧抓取",
    "Webflow 曜石黑與極簡畫布雙主題切換",
    "3 種檢視模式（大卡、小卡、條列清單）",
    "JSON 格式本機完整備份與匯入",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-TW"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Schema.org 結構化資料 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>
      <body className="bg-background text-foreground flex min-h-screen flex-col">
        <ThemeProvider>
          <BookmarkProvider>
            <Header />
            <div className="flex flex-1 flex-col">{children}</div>
            <Footer />
            <Analytics />
          </BookmarkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";

// 預設站點網址（支援環境變數覆寫）
const DEFAULT_SITE_URL = "ttps://next-quick-mark.vercel.app";

/**
 * 取得當前應用程式的標準基礎網址 (Base URL)
 */
export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl && envUrl.trim() !== "") {
    return envUrl.endsWith("/") ? envUrl.slice(0, -1) : envUrl;
  }
  return DEFAULT_SITE_URL;
}

/**
 * 建立標準規範網址 (Canonical URL) 與多語系交錯連結 (hreflang alternates)
 * 符合 trailingSlash: true 與 localePrefix: 'always'
 * @param path 頁面相對路徑，例如 ""、"/privacy"
 * @param currentLocale 當前語系，例如 "zh-tw" 或 "en"
 */
export function createAlternates(
  path: string = "",
  currentLocale: string = "zh-tw",
): Metadata["alternates"] {
  const baseUrl = getSiteUrl();
  // 移除前後多餘的斜線，取得乾淨子路徑
  const cleanPath = path.replace(/^\/+|\/+$/g, "");
  const pathSuffix = cleanPath ? `/${cleanPath}/` : "/";

  const canonicalUrl = `${baseUrl}/${currentLocale}${pathSuffix}`;

  return {
    canonical: canonicalUrl,
    languages: {
      "zh-TW": `${baseUrl}/zh-tw${pathSuffix}`,
      en: `${baseUrl}/en${pathSuffix}`,
      "x-default": `${baseUrl}/zh-tw${pathSuffix}`,
    },
  };
}

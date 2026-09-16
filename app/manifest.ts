import type { MetadataRoute } from "next";

/**
 * Next.js 16 Web App Manifest (PWA 規範清單) 動態路由生成器
 * 存取路徑：/manifest.webmanifest
 * @returns {MetadataRoute.Manifest} PWA 應用程式設定物件
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QuickMark 快標 - 現代化個人書籤管理工具",
    short_name: "QuickMark",
    description:
      "專為高效率打造的個人書籤標籤管理工具，支援 IndexedDB 本機極速儲存、OpenGraph 智慧解析、5色標籤與多檢視模式。",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

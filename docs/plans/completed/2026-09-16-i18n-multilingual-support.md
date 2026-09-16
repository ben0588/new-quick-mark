# QuickMark 多語系國際化系統實作規格書 (next-intl Architecture Spec)

> **優先級**：P1 (核心已交付項目)  
> **狀態**：已完成 (Completed & Production Ready)  
> **建立日期**：2026-09-16  
> **完成日期**：2026-09-16  
> **技術選型**：`next-intl` (v3.x / v4.x, App Router Native)  
> **負責團隊**：QuickMark 快標開發團隊  
> **關聯總藍圖**：[docs/plans/ROADMAP.md](../ROADMAP.md)

---

## 🎯 企劃背景與技術選型評估

QuickMark 憑藉純本機優先 (Local-first) IndexedDB 儲存與曜石黑 (Obsidian Black) 高顏值設計，具備向海外開發者與設計師推廣的天然優勢。為打造兼顧極致效能與全球搜尋引擎最佳化 (SEO) 的多語系體驗，團隊針對主流 i18n 方案進行了深度辯證：

### ⚖️ `next-intl` vs `i18next` 深度對比

| 評估維度 | `next-intl`（🏆 最終採用方案） | `i18next` / `react-i18next` |
| :--- | :--- | :--- |
| **App Router 原生性** | 🌟 **專為 Next.js App Router 打造**，支援 RSC、Server/Client 雙端無縫使用。 | 偏向傳統 React SPA，App Router 需額外封裝，且容易出現 Hydration 警告。 |
| **React 19 / Next.js 16 支援** | 🌟 完整適配非同步 `params: Promise<{ locale: string }>` 與 Async Request API。 | 需手動處理非同步 Context 與伺服器端載入器，設定繁瑣。 |
| **URL 路由與中間件** | 🌟 內建 `defineRouting` 與 `createMiddleware`，自動處理多語系路由與轉發。 | 需額外引入 `next-i18n-router` 或自寫大量 Middleware 邏輯。 |
| **型別安全 (Type-safety)** | 🌟 透過 `global.d.ts` 宣告 `IntlMessages`，全站提供 IDE 自動補全與漏翻檢查。 | 需手動撰寫複雜泛型宣告。 |
| **團隊既有經驗** | 🌟 **已有多次 Next.js 實戰專案經驗**，學習與維護成本趨近於零。 | 需重新摸索 App Router 整合模式。 |

---

## 🌐 路由策略與 SEO 規範 (Routing & SEO Policy)

### 1. 為何堅持 `localePrefix: 'always'`？
根據 `next-intl` v3+ 官方標準及 Google 搜尋中心 (Google Search Central) 跨國 SEO 規範：
* **杜絕爬蟲重導向陷阱**：若採用 `as-needed`（預設語系保持 `/`），搜尋爬蟲造訪根目錄時，極易因自動語言偵測觸發 `307 Temporary Redirect`，導致 Google Search Console 出現索引降權或「重新導向錯誤」。
* **絕對的語系路徑對稱**：
  * 繁中版唯一正規 URL：`https://quickmark.site/zh-tw`
  * 英文版唯一正規 URL：`https://quickmark.site/en`
  * 隱私權條款繁中版：`https://quickmark.site/zh-tw/privacy`
  * 隱私權條款英文版：`https://quickmark.site/en/privacy`
  * 根目錄 `https://quickmark.site/`：僅作為自動分流路由器或指向預設語系。

### 2. `hreflang` / `alternates` 雙向自洽配置
在 `app/[locale]/layout.tsx` 或 `generateMetadata` 中，動態產生精準的雙向交錯標籤：
```typescript
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const baseUrl = getSiteUrl();

  return {
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        'zh-TW': `${baseUrl}/zh-tw`,
        'en': `${baseUrl}/en`,
        'x-default': `${baseUrl}/zh-tw`,
      },
    },
  };
}
```

---

## 🏗️ 系統架構與檔案結構 (File Architecture)

```
next-quick-mark/
├── i18n/
│   ├── routing.ts                     # 定義支援語系、預設語系與 localePrefix: 'always'
│   └── request.ts                     # getRequestConfig：非同步載入對應語言 JSON 檔
├── messages/
│   ├── zh-tw.json                     # 繁體中文辭典（基準字典）
│   └── en.json                        # 英文辭典
├── middleware.ts                      # 根目錄 Middleware，掛載 next-intl 路由過濾器
├── types/
│   └── global.d.ts                    # 擴充 IntlMessages 達成型別提示
└── app/
    ├── [locale]/
    │   ├── layout.tsx                 # 語系專屬 Layout，包裝 NextIntlClientProvider
    │   ├── page.tsx                   # 首頁書籤列表
    │   ├── privacy/
    │   │   └── page.tsx               # 隱私權條款（雙語）
    │   └── not-found.tsx              # 曜石黑 404 頁面（雙語）
    ├── api/                           # API 端點保持不受 locale 影響
    ├── favicon.ico
    └── globals.css
```

---

## ⚙️ 核心模組實作規範

### 1. `i18n/routing.ts`
```typescript
import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['zh-tw', 'en'],
  defaultLocale: 'zh-tw',
  localePrefix: 'always', // 強制路徑前綴，確保 SEO 與爬蟲穩定
});

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
```

### 2. `i18n/request.ts`
```typescript
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
```

### 3. `middleware.ts`
```typescript
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // 排除靜態檔案、favicon、API 路由與 OpenGraph 圖片
  matcher: ['/', '/(zh-tw|en)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
```

### 4. `types/global.d.ts` (型別保護)
```typescript
import zhTw from '../messages/zh-tw.json';

type Messages = typeof zhTw;

declare global {
  interface IntlMessages extends Messages {}
}
```

---

## 🎨 UI 互動與組件整合清單

### 1. 導覽列語系切換器 (`Header.tsx`)
* 在深色/淺色主題切換器旁，放置極簡曜石黑風格的語系切換按鈕。
* 切換時使用 `usePathname()` 與 `useRouter()`，直接在目前頁面替換語系前綴（例如 `/zh-tw/privacy` 切換為 `/en/privacy`），無需整頁 Hard Reload。

### 2. 辭典劃分架構 (`messages/zh-tw.json` & `en.json`)
```json
{
  "Common": {
    "title": "QuickMark 快標",
    "tagline": "現代化個人書籤管理工具",
    "searchPlaceholder": "搜尋書籤名稱、網址、說明或標籤...",
    "addBookmark": "新增書籤",
    "manageTags": "管理標籤",
    "backupRestore": "備份 / 還原"
  },
  "ViewModes": {
    "rich": "大卡片",
    "compact": "精簡卡片",
    "list": "清單條列"
  },
  "CardActions": {
    "copyLink": "複製連結",
    "copied": "已複製！",
    "edit": "編輯",
    "delete": "刪除",
    "pin": "釘選置頂",
    "unpin": "取消釘選",
    "visit": "開啟網站"
  },
  "Modals": {
    "bookmark": { ... },
    "tagManager": { ... },
    "backup": { ... }
  },
  "SweetAlert": { ... },
  "Privacy": { ... }
}
```

---

## 📅 驗收標準 (Acceptance Criteria)

1. **路由切換順暢度**：
   - 造訪 `/zh-tw` 呈現道地繁體中文；造訪 `/en` 呈現道地英文。
   - 點擊 Header 語言切換按鈕，路徑無縫切換，所有介面（含卡片、搜尋列、彈窗）即時變更語系。
2. **SEO 與 Meta 標籤**：
   - 查看檢視原始碼，`<link rel="canonical">` 正確指向當前語系路徑。
   - `<link rel="alternate" hreflang="zh-TW">`、`<link rel="alternate" hreflang="en">` 與 `<link rel="alternate" hreflang="x-default">` 完整正確輸出。
3. **無閃爍與本地偏好保存**：
   - 使用者切換語言後，cookie 與路徑同步更新，重新造訪時記憶偏好。
4. **TypeScript 編譯保證**：
   - `npm run build` 成功通過，型別無任何 Missing Key 報錯。

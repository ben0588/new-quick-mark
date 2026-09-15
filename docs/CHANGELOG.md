# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **品牌識別圖示補齊與全站整合 (`public/`, `app/`, `components/layout/Header.tsx`, `app/layout.tsx`)**：
  - **全套品牌與 PWA 圖標上線**：補齊並啟用正式品牌圖標，包含 `public/logo.svg`（現代向量圖標）、`app/favicon.ico`（多尺寸瀏覽器分頁圖標）、`public/apple-touch-icon.png`（iOS 180x180 主畫面圖示）、`public/icon-192.png` / `public/icon-512.png`（PWA 應用標準與啟動畫面圖標），以及 `public/og-image.png`（1200x630 OpenGraph 社群分享封面大卡）。
  - **Header 品牌標誌連動**：將頂部導覽列原先的 Lucide 預設圖標升級為原生 `next/image` 載入 `/logo.svg`，保持分頁圖標與前台品牌視覺完全統一。
  - **Metadata 與 Manifest 配置強化**：於 `app/layout.tsx` 明確配置包含 `.ico` 與 `.svg` 的陣列式 `icons` 宣告，並連結 `manifest.webmanifest`，提升各平台相容性。

### Changed
- **卡片圖片即時刷新與防盜鏈 (Hotlink) 防護優化 (`components/cards/`, `components/BookmarkModal.tsx`, `app/page.tsx`)**：
  - **錯誤狀態自動重置 (Error State Reset)**：在 `RichGridCard`、`CompactGridCard` 與 `ListViewRow` 增加 `useEffect` 監聽 `bookmark.image`、`bookmark.favicon` 與 `bookmark.updatedAt`，當書籤資料更新時立即重置 `imgError` 與 `faviconError`，徹底解決編輯更換圖片後卡片未立即刷新、停留在 Globe 保底圖標的延後更新問題。
  - **防盜鏈標頭加入 (`referrerPolicy="no-referrer"`)**：為所有卡片封面圖、Favicon 及彈窗預覽圖加上 `referrerPolicy="no-referrer"` 與 `loading="lazy"`，防止外部網站因 Referer 阻擋而回傳 403 Forbidden 導致破圖。
  - **精準更新渲染 Key**：在 `app/page.tsx` 三種視圖迴圈中將 Key 升級為 `${bookmark.id}-${bookmark.updatedAt || 0}`，確保資料儲存後即刻觸發局部 DOM 重新繪製。
  - **未分類檢索膠囊**：於水平滑動標籤列提供「無標籤」狀態膠囊（附帶 `TagX` 圖示與動態未標記計數），點擊即過濾無 `tags` 屬性或標籤為空之書籤。
  - **智慧互斥與專注補標體驗**：選取「無標籤」時自動清空其他標籤篩選，使使用者在整理書籤庫時能集中檢視未分類項目並逐一補標；一旦編輯書籤加上標籤並儲存，該書籤即時移出無標籤視圖，未標記計數同步遞減。
  - **查無結果友善描述 (`components/EmptyState.tsx`)**：微調空狀態說明，在無搜尋關鍵字但篩選查無資料時，顯示相應的引導提示。
- **QuickMark 全域 Layout 重構、永遠釘底 Footer 與 /privacy 隱私權承諾頁面**：
  - **全域 App Shell (`app/layout.tsx`)**：將 `Header` 與 `Footer` 統一整合至最外層版面，透過 `flex min-h-screen flex-col` 與 `main (flex-1)`，確保不論頁面內容多寡，`Footer` 永遠穩定釘在畫面底部，不擠壓內容。
  - **雙段式純粹主題切換 (`components/ThemeProvider.tsx`, `Header.tsx`)**：改以純粹 React Context 提供極簡「淺色 ☀️ <-> 曜石黑深色 🌙」雙段直接切換，預設淺色，捨棄舊式 HTML IIFE 字串注入，並將切換鈕移至檢視模式左側。
  - **全域書籤狀態共享 (`contexts/BookmarkContext.tsx`)**：將搜尋關鍵字、視圖切換、排序規則及彈窗委派函式抽取至全域 Context，使 Header 擺脫與首頁的硬編碼依賴。
  - **子頁面 Header 自動簡約適配**：透過 `usePathname()` 偵測路由，在 `/privacy` 時自動隱藏搜尋列與操作按鈕，轉換為「Logo + 主題切換 + 返回書籤庫」輕量導航。
  - **隱私權承諾頁面 (`app/privacy/page.tsx`)**：嚴格遵循 `docs/DESIGN.md` Webflow 曜石黑美學，展示 100% 本地儲存 (IndexedDB)、OpenGraph 即時代理、零 Cookie 追蹤，以及 **Vercel Web Analytics 匿名流量統計（無 Cookie、不記錄 IP、24 小時自動捨棄，附官方政策鏈結）**。
  - **極簡單行頁尾 (`components/Footer.tsx`)**：更新為 QuickMark 快標品牌標註、隱私權頁面捷徑、本地離線儲存標記與安全邊界相容。
  - **Sitemap 同步 (`app/sitemap.ts`)**：加入 `/privacy` 路由索引宣告。
- **QuickMark Phase 2 功能擴充與體驗優化完整上線**：
  - **精準卡片點擊模式 (`CompactGridCard`, `RichGridCard`, `ListViewRow`)**：解除全卡片/全行強制跳轉，點擊卡片空白處不觸發任何跳轉，僅點擊「標題」或「外部連結圖示 (↗)」才另開分頁，避免誤觸。
  - **SweetAlert2 曜石黑二次確認彈窗 (`lib/swal.ts`)**：全面替換瀏覽器原生 `window.confirm`，客製化 Webflow 曜石黑（`#080808` / `#141416`）與危險紅警告色對話框，應用於書籤刪除與標籤刪除。
  - **SEO 標籤修復、WebApplication JSON-LD 與 Sitemap 精簡**：修復 `layout.tsx` 中殘留的模板文字，配置 `WebApplication` 結構化資料，精簡 `sitemap.ts` 為純粹根路徑，並保持 `robots.ts` 私有工具防爬蟲設定。
  - **極簡錯誤處理頁面 (`app/not-found.tsx`, `app/global-error.tsx`)**：建立專屬 Webflow 曜石黑美學的 404 找不到頁面與系統崩潰全局防護頁面。
- **QuickMark (快標) 現代化書籤管理網站完整實作上線**：
  - **IndexedDB 儲存層 (`lib/storage.ts`)**：使用 `idb-keyval` 實現零延遲本機書籤與標籤存取，提供備份 JSON 匯出與「增量合併 / 清空覆蓋」還原。
  - **Webflow 曜石黑與五色色票 (`app/globals.css`)**：全面套用 Canvas 純白畫布、曜石黑主色 (`#080808`)、細邊框與紫/粉/藍/橘/綠 5 種語意色票。
  - **OpenGraph 爬蟲端點 (`app/api/metadata/route.ts`)**：即時解析 URL 的 OpenGraph 封面、標題與描述，並提供 Google Favicon API 備援視覺。
  - **三重視圖切換系統**：提供大卡網格 (`RichGridCard`)、緊湊小卡 (`CompactGridCard`) 與條列清單 (`ListViewRow`) 自由切換。
  - **5 色標籤管理與即時過濾**：提供水平滑動標籤列 (`TagFilterBar`) 與獨立標籤管理彈窗 (`TagManagerModal`)。
  - **書籤彈窗與即時預覽 (`BookmarkModal`)**：貼上網址自動解析並支援自訂標題、描述、自選標籤與釘選置頂。
  - **備份與還原 (`BackupModal`)**：支援一鍵下載 JSON 備份檔與選擇合併或覆蓋還原。
  - **空狀態引導 (`EmptyState`)**：首次無資料時提供一鍵載入精選示範資料（GitHub, Next.js, Figma, Tailwind, Vercel）。

### Planned
- **下階段演進藍圖 (Phase 3 Roadmap)**：
  - **書籤階層資料夾/分組 (Folders / Collections)**：除標籤外，支援樹狀樹狀資料夾分類。
  - **批次選取操作 (Batch Actions)**：多選書籤批次指派標籤、置頂或刪除。
  - **Chrome / Edge 瀏覽器擴充套件連動 (Browser Extension)**：一鍵保存當前瀏覽頁面至本機 QuickMark。
  - **多語系國際化 (i18n)**：日後使用者有跨國分享或多語言需求時再行導入繁體中文、英文切換。
- **QuickMark (快標)**: 現代化個人書籤管理網站實作計畫定稿 ([docs/plans/2026-09-14-quickmark-implementation-plan.md](./plans/2026-09-14-quickmark-implementation-plan.md))
  - **資料儲存**：基於 IndexedDB (`idb-keyval`) 的本機高隱私、零延遲儲存架構，支援 JSON 備份檔「增量合併」與「清空覆蓋」還原機制。
  - **視覺系統**：全面對齊 `docs/DESIGN.md` 之 Webflow 曜石黑（`#080808`）、純白畫布、4px/8px 精準幾何圓角與五色色票系統（紫/粉/藍/橘/綠）。
  - **Metadata 解析端點**：建立 Next.js API Route (`/api/metadata`) 即時爬取 OpenGraph (og:title, og:description, og:image)，並以 Google Favicon API 作為視覺備援。
  - **三種檢視視圖**：支援大卡網格 (Rich Grid)、緊湊小卡 (Compact Grid) 與條列清單 (List View) 自由切換。
  - **多維檢索與標籤管理**：即時文字搜尋、5 色標籤多選組合過濾、書籤置頂釘選、最常點擊計數排序，以及獨立標籤色票指派與管理抽屜。

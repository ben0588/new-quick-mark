# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **QuickMark Phase 2 功能擴充與體驗優化完整上線**：
  - **精準卡片點擊模式 (`CompactGridCard`, `RichGridCard`, `ListViewRow`)**：解除全卡片/全行強制跳轉，點擊卡片空白處不觸發任何跳轉，僅點擊「標題」或「外部連結圖示 (↗)」才另開分頁，避免誤觸。
  - **三段式深淺主題切換 (`Header`, `layout.tsx`)**：支援「跟隨系統 (System) / 淺色 (Light) / 深色 (Dark)」三段式切換，並於 `<head>` 注入防閃爍行內腳本，解決深淺主題切換時的白色閃爍。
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

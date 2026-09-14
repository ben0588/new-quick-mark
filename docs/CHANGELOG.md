# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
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
- **QuickMark (快標)**: 現代化個人書籤管理網站實作計畫定稿 ([docs/plans/2026-09-14-quickmark-implementation-plan.md](./plans/2026-09-14-quickmark-implementation-plan.md))
  - **資料儲存**：基於 IndexedDB (`idb-keyval`) 的本機高隱私、零延遲儲存架構，支援 JSON 備份檔「增量合併」與「清空覆蓋」還原機制。
  - **視覺系統**：全面對齊 `docs/DESIGN.md` 之 Webflow 曜石黑（`#080808`）、純白畫布、4px/8px 精準幾何圓角與五色色票系統（紫/粉/藍/橘/綠）。
  - **Metadata 解析端點**：建立 Next.js API Route (`/api/metadata`) 即時爬取 OpenGraph (og:title, og:description, og:image)，並以 Google Favicon API 作為視覺備援。
  - **三種檢視視圖**：支援大卡網格 (Rich Grid)、緊湊小卡 (Compact Grid) 與條列清單 (List View) 自由切換。
  - **多維檢索與標籤管理**：即時文字搜尋、5 色標籤多選組合過濾、書籤置頂釘選、最常點擊計數排序，以及獨立標籤色票指派與管理抽屜。

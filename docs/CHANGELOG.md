# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **標籤列滑鼠拖曳滑動與智慧滾動優化 (`components/TagFilterBar.tsx`)**：
  - **滑鼠左鍵拖曳滑動 (Drag-to-Scroll)**：支援滑鼠左鍵按住直接左右拖曳標籤列，鼠標呈現 `cursor-grab` 與 `cursor-grabbing` 動態手勢反饋，並支援 `select-none` 消除文字反白干擾。
  - **防誤觸點擊捕獲層 (`onClickCapture`)**：設定 4px 位移門檻，當進行拖曳操作時，在放開滑鼠瞬間自動攔截並阻止觸發內部標籤按鈕的點擊與過濾回調，避免拖拉時意外選取/取消標籤。
  - **智慧水平滑鼠滾輪轉換 (`onWheel`)**：滑鼠滾輪在標籤列滾動時，若水平方向尚有未顯示標籤，智慧將垂直 deltaY 轉換為水平滾動；若已滑到底或無溢出時則自然維持頁面垂直滾動，避免滾動劫持。
  - **邊緣溢出漸層遮罩指示**：自動偵測左右溢出邊界（`canScrollLeft`、`canScrollRight`），於左右兩端呈現柔和淡出的非阻礙性漸層遮罩（`pointer-events-none`），直觀提示兩側延伸內容。
- **回到頂部浮動按鈕 (`components/layout/ScrollToTop.tsx`, `app/[locale]/layout.tsx`, `messages/`)**：
  - **Webflow 極簡美學與深淺色模式自適應**：採用 1px 細邊框（`border-border`）、毛玻璃半透明底色（`bg-card/90 backdrop-blur-md`）、曜石黑/白字色與微陰影，完全契合全站視覺風格。
  - **智慧平滑淡入/滑出動畫**：駐留於畫面右下角（`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40`），頁面滾動超過 300px 時平滑向上滑入淡出（`duration-300`），回到頂部時自動隱藏，避免干擾主要瀏覽體驗。
  - **平滑捲動與無障礙多語系適配**：點擊後以 `window.scrollTo({ top: 0, behavior: 'smooth' })` 平滑回頂；支援中英雙語系 tooltip 與 `aria-label`（`Common.scrollToTop`）。
- **標籤管理員自訂拖曳排序與一鍵依數量重排 (`components/TagManagerModal.tsx`, `app/[locale]/page.tsx`, `messages/`)**：
  - **拖曳握柄與上下拖曳排序 (Drag-and-Drop Reordering)**：每個標籤左前方提供 `GripVertical` 六點抓握圖示，支援滑鼠左鍵長按上下拖曳排序。拖曳中項目呈半透明虛線高亮，目標位置即時呈現高對比插入指示線（`border-t-2` / `border-b-2`）。
  - **一鍵依數量排序按鈕 (`handleSortByCount`, `ArrowDownWideNarrow`)**：在現有標籤清單頂端提供「依數量排序 (多→少)」功能，自動將關聯書籤最多的熱門標籤排在最前面，兼顧一鍵快速整理與後續自由拖曳微調彈性。
  - **首頁即時連動與 IndexedDB 持久化**：標籤順序變更即時連動更新首頁 `TagFilterBar` 與新增書籤彈窗，並自動寫入 IndexedDB（`saveTagsList`），頁面重整後順序完美保留。
  - **多語系支援**：新增 `dragToReorder` 與 `sortByCount` 雙語字典（繁體中文與英文）。

## [2.1.0] - 2026-09-30

### Added
- **偏好設定與資料備份整合中心 (`components/SettingsModal.tsx`, `components/layout/Header.tsx`)**：
  - **齒輪按鈕整合**：將原導覽列獨立的「資料庫備份」按鈕與新增之「偏好設定」整合成單一極簡齒輪圖示按鈕 (`Settings` icon)，精簡頂部工具列寬度。
  - **雙分頁設定面板**：
    - **偏好設定 (Preferences)**：自動翻譯開關切換、本地偏好設定即時儲存至 IndexedDB。
    - **資料備份 (Backup & Restore)**：保留原有的 JSON 備份檔匯出、增量合併/清空覆蓋還原、示範資料載入與危險區重置清除功能。
  - **中英雙語系深度整合**：所有設定文字、提示訊息與狀態回饋完整適配 `messages/zh-tw.json` 與 `messages/en.json`。
- **網站描述自動繁中翻譯與手動一鍵翻譯 (`app/api/translate/route.ts`, `components/BookmarkModal.tsx`)**：
  - **免金鑰翻譯代理端點**：建立 Next.js API 端點 (`/api/translate`)，代理 Google 翻譯 API（繁體中文 `zh-TW`），無需申請第三方 API Key 或綁定信用卡。
  - **智慧自動翻譯**：在「偏好設定」開啟自動翻譯時，貼上外文網址抓取 Metadata 完成後自動將英文等外文描述翻譯為流暢繁體中文。
  - **彈窗手動一鍵翻譯**：在 `BookmarkModal` 描述欄位右上方常駐提供「翻譯成繁中 / Translate to TC」快速按鈕，方便隨時手動轉換。
- **全色域標籤自訂調色盤系統 (`components/TagManagerModal.tsx`, `lib/metadata.ts`, `types/bookmark.ts`)**：
  - **向後相容色彩型別**：型別定義擴充為 `TagColor = PresetTagColor | string`，完美承接舊版 5 種預設顏色與任意 Hex 自訂色碼。
  - **11 種精選色票 + 原生吸管調色盤**：精選 11 種高質感調色盤（曜石黑、皇家藍、森林綠、珊瑚橘、琥珀金、深石青、玫瑰粉、天藍、紫羅蘭、沉穩灰、酒紅），並內建原生 `<input type="color">` 全色域調色盤與螢幕取色吸管工具。
  - **動態色彩引擎 (`getTagColorMeta`)**：自訂 Hex 色彩純前端演算法自動生成 10% 透明度背景（`#rrggbbaa`）與 25% 透明度邊框，在首頁標籤列、大卡、小卡、清單及編輯器中皆維持高對比與曜石黑美學。
- **GitHub Repository 星星數抓取與 Hover 平滑替換微互動 (`app/api/metadata/route.ts`, `components/cards/`, `lib/metadata.ts`)**：
  - **Star 星星數自動提取**：在 `/api/metadata` 自動偵測 GitHub 網址，優先透過 GitHub API（HTML 正則備援）擷取 `stargazers_count`，支援 `bookmark.githubStars` 欄位儲存。
  - **數值視覺格式化 (`formatNumberK`)**：將大型星數智能格式化為易讀形式（如 `★ 232k`、`★ 1.2k`）。
  - **右上角微互動切換**：在 `RichGridCard` 與 `CompactGridCard` 右上角常駐半透明金色星星標章，游標 Hover 時星星標章平滑淡出、操作按鈕組平滑淡入，達到美觀與功能的完美平衡。
  - **示範資料更新**：更新 `SAMPLE_BOOKMARKS`，預先內建 Next.js、Tailwind CSS、Figma 等熱門開源專案之 GitHub 星星數。

### Changed
- **備份與偏好設定狀態整合 (`lib/storage.ts`)**：JSON 備份檔匯出及還原機制擴充納入使用者偏好設定 (`preferences`)，實現跨裝置無縫同步體驗。
- **標籤管理彈窗互動優化**：新增與編輯標籤時即時顯示當前選取之顏色膠囊與 Hex 色碼標籤。
- **`next-intl` 多語系國際化系統 (Traditional Chinese `zh-tw` & English `en`)**：
  - **App Router 架構遷移與原生配置**：引入 `next-intl` (v4/v3 App Router Native)，採用對稱式路由 `localePrefix: 'always'`（`/zh-tw/`、`/en/`），完美適應 Next.js `trailingSlash: true`，杜絕 Googlebot 307 重導向陷阱。
  - **Next.js 16 `proxy.ts` 整合**：於 Next.js 16 全新中繼代理機制 `proxy.ts` 內嵌 `createMiddleware(routing)`，保留全站靜態資源與 `/api/metadata` 最佳效能轉發，並對多語系頁面自動分流。
  - **全域型別安全字典與元件全繁/全英切換**：新增 `messages/zh-tw.json` 與 `messages/en.json`，透過 `types/global.d.ts` 註冊 `IntlMessages`，全站頂部導覽列（Header）、頁尾（Footer）、搜尋列、三重視圖、排序、書籤/標籤/備份管理彈窗、SweetAlert2 對話框及首頁空狀態皆支援無縫語系切換。
  - **跨國 SEO 與多語系 Sitemap**：升級 `lib/alternatesMetadata.ts` 與 `app/sitemap.ts`，自動生成標準雙向交錯標籤（`zh-TW`、`en`、`x-default`），符合 Google 搜尋中心國際化規範。
  - **無 Cookie 隱私權條款多語系適配 (`/privacy`)**：隱私權頁面支援完整的繁中與英文雙語切換，嚴格聲明本地 IndexedDB 儲存特性、無 Cookie 追蹤及 Vercel Analytics 匿名統計。
- **品牌識別圖示補齊與全站整合 (`public/`, `app/`, `components/layout/Header.tsx`, `app/layout.tsx`)**：
  - **全套品牌與 PWA 圖標上線**：補齊並啟用正式品牌圖標，包含 `public/logo.svg`（現代向量圖標）、`app/favicon.ico`（多尺寸瀏覽器分頁圖標）、`public/apple-touch-icon.png`（iOS 180x180 主畫面圖示）、`public/icon-192.png` / `public/icon-512.png`（PWA 應用標準與啟動畫面圖標），以及 `public/og-image.png`（1200x630 OpenGraph 社群分享封面大卡）。
  - **Header 品牌標誌連動**：將頂部導覽列原先的 Lucide 預設圖標升級為原生 `next/image` 載入 `/logo.svg`，保持分頁圖標與前台品牌視覺完全統一。
  - **Metadata 與 Manifest 配置強化**：於 `app/layout.tsx` 明確配置包含 `.ico` 與 `.svg` 的陣列式 `icons` 宣告，並連結 `manifest.webmanifest`，提升各平台相容性。

### Changed
- **多語系介面穩定性與 i18n-ally 解析優化 (`components/layout/Header.tsx`, `app/globals.css`, `.vscode/settings.json`)**：
  - **i18n-ally Scope 污染修復**：遷移至單一根層級 `useTranslations()` 與點號命名法（Dot-notation），解決多個 namespace 宣告導致的 `Sort.zhTw` 誤判與預設語系無法回顯問題。
  - **切換按鈕文字垂直折行修復**：為語系切換鈕設定 `w-16`、`whitespace-nowrap` 與 `shrink-0`，徹底解決英文語系下「繁中」垂直堆疊折行的排版瑕疵。
  - **頂部 Header 零跳動 (Zero Layout Shift) 鏡像等寬設計**：為排序選單（`w-[132px]`）、標籤管理鈕（`w-[94px]`）、備份還原鈕（`w-[94px]`）、主題切換鈕（`w-[68px]`）及 Logo 徽章（`w-10`）施加像素級固定約束，消除切換語系時右側工具列高達 60~70px 的水平推擠與搜尋框縮放。
  - **Windows 客戶端路由切換滾動條閃爍防護**：全域導入 `html { scrollbar-gutter: stable; }` 恆定保留滾動條軌道，並於語系切換時以 React `startTransition` 包裹 `router.replace`，徹底根除 Windows 系統在 CSR 切換瞬間 Header 向右平移 8.5px 的版面抖動。詳見技術文件 [docs/plans/completed/2026-09-16-i18n-layout-stability-and-ally-optimization.md](./plans/completed/2026-09-16-i18n-layout-stability-and-ally-optimization.md)。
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

# QuickMark 快標 - 現代化個人書籤管理網站實作計畫

> **建立日期**：2026-09-14  
> **狀態**：規劃完成，待執行 (Planned)  
> **關聯設計規範**：[`docs/DESIGN.md`](../DESIGN.md)

本專案旨在打造一個專注於極速保存、即時預覽、標籤篩選與跨視圖檢視的高質感個人書籤管理網站（**QuickMark 快標**）。所有書籤與標籤設定均儲存於本機 IndexedDB（使用 `idb-keyval`），保障使用者隱私且秒開無延遲，並具備完整 JSON 匯出/匯入備份機制。

---

## 視覺與設計系統規範 (依據 docs/DESIGN.md)

1. **色彩系統 (Webflow 曜石黑 + 五色語意色票)**：
   - **Primary / Ink**: `#080808`（高對比近黑品牌主色，用於主要按鈕與標題）
   - **Canvas**: `#ffffff`（純白背景，深色模式切換至 `#101010`）
   - **Hairline Border**: `#d8d8d8`（1px 邊框，深色模式 `#262626`）
   - **Body / Muted**: `#363636` / `#898989`
   - **五色標籤光譜 (Five-stop Chromatic Accents)**：
     - 紫色 (Purple): `#7a3dff`
     - 粉色 (Pink): `#ed52cb`
     - 藍色 (Blue): `#3b89ff`
     - 橘色 (Orange): `#ff6b00`
     - 綠色 (Green): `#00d722`
2. **形狀與間距系統 (Shape & Spacing)**：
   - 按鈕 / Badge / 膠囊：`rounded-sm` (4px)，微型觸控高度 28~36px
   - 卡片 / 彈窗 / 容器：`rounded-md` (8px)
   - 圖示容器：`rounded-full` (9999px)
   - 圖示庫：嚴格統一使用 `lucide-react`，禁止 Emoji 或原生特殊字元
3. **字體與文字排版**：
   - 標題採 `font-semibold tracking-tight`，區塊頂部採用大寫微型眉標 (Eyebrow Uppercase)

---

## 系統架構與功能亮點

```mermaid
graph TD
    A[使用者輸入網址] --> B[呼叫 /api/metadata]
    B --> C[解析 OpenGraph & Title & Favicon]
    C --> D[即時預覽彈窗 AddBookmarkModal]
    D --> E[編輯標題/描述/勾選5色標籤]
    E --> F[寫入 IndexedDB idb-keyval]
    F --> G[首頁即時響應]
    G --> H[三種檢視模式: 大卡網格 / 緊湊小卡 / 條列清單]
    G --> I[即時搜尋 + 5色標籤篩選 + 置頂排序]
    G --> J[JSON 備份匯出 / 合併或覆蓋匯入]
    G --> K[標籤管理抽屜: 顏色指派/重新命名/刪除]
```

---

## 核心模組與資料結構

### 1. 資料型別定義 (`types/bookmark.ts`)
```typescript
export type TagColor = 'purple' | 'pink' | 'blue' | 'orange' | 'green' | 'default';

export interface TagItem {
  name: string;
  color: TagColor;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  url: string;
  title: string;
  description: string;
  image?: string;
  favicon?: string;
  domain: string;
  tags: string[];
  isPinned: boolean;
  clickCount: number;
  createdAt: number;
  updatedAt: number;
}

export type ViewMode = 'rich-grid' | 'compact-grid' | 'list';
export type SortOption = 'newest' | 'oldest' | 'most-clicked' | 'title-az';
```

### 2. 儲存層 (`lib/storage.ts`)
- 基於 `idb-keyval` 封裝：
  - `getBookmarks(): Promise<BookmarkItem[]>`
  - `saveBookmark(item: BookmarkItem): Promise<void>`
  - `deleteBookmark(id: string): Promise<void>`
  - `togglePinBookmark(id: string): Promise<void>`
  - `incrementClickCount(id: string): Promise<void>`
  - `getTags(): Promise<TagItem[]>`
  - `saveTag(tag: TagItem): Promise<void>`
  - `deleteTag(tagName: string): Promise<void>`
  - `exportBackupJson(): Promise<string>`
  - `importBackupJson(jsonString: string, mode: 'merge' | 'overwrite'): Promise<{ success: boolean; count: number }>`
  - `seedSampleData(): Promise<void>`

### 3. OpenGraph 擷取端點 (`app/api/metadata/route.ts`)
- 支援任意合規 URL。
- 自動補齊 `https://` 前綴。
- 階層保底擷取：
  1. `og:title` -> `<title>` -> URL hostname
  2. `og:description` -> `<meta name="description">` -> 空字串
  3. `og:image` -> `<link rel="image_src">`
  4. Favicon: `<link rel="icon">` -> `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
- 逾時（5秒）與網路阻擋防呆，失敗時回傳 domain 與 fallback 結構，前端不報錯阻擋。

### 4. 介面元件規劃 (`components/`)
1. **導覽列 (`Header.tsx`)**：
   - 品牌「QuickMark 快標」字標與 Logo
   - 搜尋框（即時過濾文字）
   - 「+ 新增書籤」曜石黑高對比主按鈕
   - 檢視切換按鈕組 (大卡 / 小卡 / 清單)
   - 排序下拉選單 (最新 / 釘選優先 / 點擊次數 / 標題 A-Z)
   - 標籤管理、匯出/匯入備份功能按鈕
2. **標籤篩選列 (`TagFilterBar.tsx`)**：
   - 「全部 (All)」徽章 + 動態標籤膠囊列表
   - 依據標籤設定的 5 種色系渲染微型指示點或底色
   - 支援快速點擊切換篩選，未選中/選中狀態對比鮮明
3. **新增 / 編輯書籤預覽彈窗 (`BookmarkModal.tsx`)**：
   - 輸入網址後自動或手動點擊「解析」按鈕
   - 載入骨架動畫 (Skeleton Loader)
   - 即時預覽卡片（封面圖、Favicon、標題、描述）
   - 可編輯標題與簡介
   - 快速標籤選擇器（點選既有標籤或輸入新標籤按 Enter 自動建立）
4. **卡片呈現系統**：
   - **`RichGridCard.tsx`**：16:9 封面圖、Favicon 與網域、標題、摘要、標籤列、釘選/編輯/刪除浮動按鈕、點擊統計
   - **`CompactGridCard.tsx`**：高密度卡片、Favicon + 標題、網域、標籤、操作按鈕
   - **`ListViewRow.tsx`**：水平單行排版、適合快速滾動瀏覽大量項目
5. **標籤管理抽屜/彈窗 (`TagManagerModal.tsx`)**：
   - 清單展示所有自訂 Tag、關聯書籤數
   - 提供 5 色色票切換（紫、粉、藍、橘、綠）
   - 重新命名與刪除標籤（自動同步更新關聯書籤）
6. **備份與還原彈窗 (`BackupModal.tsx`)**：
   - 一鍵匯出 JSON 備份檔
   - 拖曳或選取 JSON 檔案，提示選擇「增量合併」或「清空覆蓋」
7. **空狀態與範例載入 (`EmptyState.tsx`)**：
   - 高質感幾何圖示與說明
   - 「新增第一筆書籤」與「載入精選示範資料」按鈕

---

## 依賴套件與檔案變更

### 1. 安裝套件
- `idb-keyval`: 用於瀏覽器端高效、Promise-based 的 IndexedDB 存取。

### 2. 檔案異動計畫
- **[MODIFY]** `package.json`：新增 `idb-keyval`
- **[MODIFY]** `app/globals.css`：依據 `docs/DESIGN.md` 定義 Webflow 曜石黑、細框線與 5 色標籤變數
- **[NEW]** `types/bookmark.ts`：書籤、標籤、視圖相關型別定義
- **[NEW]** `lib/storage.ts`：IndexedDB 讀寫、備份還原、示範資料管理
- **[NEW]** `lib/metadata.ts`：網址正規化與 domain 工具
- **[NEW]** `app/api/metadata/route.ts`：伺服器端 OpenGraph 爬取與 Favicon 保底
- **[NEW]** `components/Header.tsx`：頂部導覽列與操作工具
- **[NEW]** `components/TagFilterBar.tsx`：5 色標籤水平滑動篩選列
- **[NEW]** `components/BookmarkModal.tsx`：新增/編輯書籤預覽彈窗
- **[NEW]** `components/cards/RichGridCard.tsx`：大卡模式
- **[NEW]** `components/cards/CompactGridCard.tsx`：緊湊小卡模式
- **[NEW]** `components/cards/ListViewRow.tsx`：清單列表模式
- **[NEW]** `components/TagManagerModal.tsx`：標籤管理抽屜/彈窗
- **[NEW]** `components/BackupModal.tsx`：JSON 匯出/匯入彈窗
- **[NEW]** `components/EmptyState.tsx`：精緻空狀態與引導按鈕
- **[MODIFY]** `app/page.tsx`：整合所有元件的主頁面與客戶端邊界狀態管理
- **[MODIFY]** `app/layout.tsx`：設定網站標題「QuickMark 快標 - 現代化個人書籤管理器」與 Favicon

---

## 驗證計畫

### 1. 自動化測試與建置檢查
- 執行 `npm run lint` 確保代碼無任何語法或 React 19 規則警告
- 執行 `npm run build` 確認 Next.js 16 App Router 與 API Route 編譯通過

### 2. 功能測試清單
1. **網址解析**：輸入如 `https://github.com` 或 `https://nextjs.org`，驗證 OpenGraph 封面圖、標題、描述自動擷取並可手動修改。
2. **標籤系統**：新增新標籤，進入標籤管理指派不同色票（紫/粉/藍/橘/綠），驗證卡片與篩選列顏色同步生效。
3. **視圖切換**：在「大卡網格」、「緊湊小卡」、「清單列表」三種檢視間切換，驗證 RWD 響應流暢度。
4. **搜尋與篩選**：輸入關鍵字搜尋標題/簡介，並切換多個標籤進行交叉過濾。
5. **備份與還原**：點擊匯出下載 JSON 檔；清空資料後測試「增量合併」與「清空覆蓋」匯入，驗證完整還原。
6. **點擊計數與釘選**：測試釘選功能置頂於首位，點擊卡片開啟新分頁並累計點擊次數。

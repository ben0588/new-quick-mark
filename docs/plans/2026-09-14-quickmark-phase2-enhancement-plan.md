# QuickMark 快標 - 第二階段優化實作計畫

> **建立日期**：2026-09-14  
> **狀態**：規劃完成，待執行 (Planned)  
> **關聯文件**：[`docs/WALKTHROUGH.md`](../WALKTHROUGH.md) ｜ [`docs/DESIGN.md`](../DESIGN.md)

本計畫針對使用體驗、視覺細節、SEO 結構與防錯機制進行深化調整。

---

## 使用者回饋與決策摘要

1. **卡片點擊行為精準化**：
   - 取消「點擊整張卡片立即另開新分頁」的強制跳轉行為，也避免點擊卡片彈出編輯視窗。
   - 只有點擊「網站標題」或「外部連結圖示 (↗)」時才在新分頁開啟網站。
   - 編輯、置頂與刪除維持由各專屬按鈕觸發。
2. **三段式主題切換 (系統預設 / 淺色 / 深色)**：
   - 於 `Header` 新增主題切換按鈕，支援系統自動跟隨與手動固定。
   - 持久化儲存於 `localStorage`，並於 `layout.tsx` 注入防白閃 (flash-free) inline script。
3. **SweetAlert2 刪除確認彈窗**：
   - 安裝 `sweetalert2`，並客製化 Webflow 曜石黑與純白畫布樣式，取代原生 `window.confirm`。
4. **SEO 標籤修復、JSON-LD 與 Sitemap**：
   - 修正 `layout.tsx` 殘留的舊專案文字，全面更新為 QuickMark 快標資訊。
   - 注入 `schema.org/WebApplication` JSON-LD 結構化資料。
   - 維持 `robots.ts` 私有不開放爬蟲模式，整理 `sitemap.ts`。
   - 整理並產出必備靜態圖檔清單與規格。
5. **錯誤與 404 頁面**：
   - 建立 `app/not-found.tsx` 與 `app/global-error.tsx`。
6. **次階段擴充功能藍圖**：
   - 多語系 (i18n) 列為後續規劃，現階段專注打磨核心體驗。

---

## 預計調整檔案與元件

```mermaid
graph TD
    A[app/layout.tsx] -->|修復 SEO/OG/JSON-LD/防閃爍 Script| B[全站佈局]
    C[Header.tsx] -->|新增三段式主題切換按鈕| B
    D[lib/swal.ts] -->|Webflow 客製化 SweetAlert2| E[刪除確認]
    F[cards/*] -->|點擊精準化: 標題與圖示才跳轉| G[書籤卡片]
    H[app/not-found.tsx] -->|404 頁面| B
    I[app/global-error.tsx] -->|全域錯誤頁面| B
    J[app/sitemap.ts] -->|清理舊路由| B
```

---

## 詳細變更內容

### 1. 安裝套件
- `sweetalert2`：優雅美觀的自訂彈窗庫。

### 2. 核心檔案變更

#### [NEW] `lib/swal.ts`
- 封裝 `confirmDeleteSwal({ title, text, confirmButtonText })`。
- 注入 Webflow 主題類別（`bg-card`, `text-foreground`, `border-border`, `rounded-sm`）。
- 當前模式深淺色自適應。

#### [MODIFY] `components/Header.tsx`
- 新增主題切換按鈕（Sun / Moon / Monitor 圖示）。
- 支援 `system` | `light` | `dark` 循環切換或下拉，即時設定 `document.documentElement.setAttribute('data-theme', theme)`。

#### [MODIFY] `components/cards/RichGridCard.tsx`
#### [MODIFY] `components/cards/CompactGridCard.tsx`
#### [MODIFY] `components/cards/ListViewRow.tsx`
- 移除卡片外層 `onClick={handleCardClick}` 的自動開新分頁邏輯。
- 改為點擊卡片內的「網站標題」或「外部圖示 (↗)」觸發 `onOpenUrl(bookmark)`。
- 卡片空白處可自由選取文字或拖曳，不再誤開分頁。

#### [MODIFY] `app/page.tsx`
- 將 `handleDeleteBookmark` 與 `handleDeleteTag` 的原生 `window.confirm` 改用 `confirmDeleteSwal`。
- 串接主題切換回調。

#### [MODIFY] `app/layout.tsx`
- 修正 OpenGraph 與 Twitter 標籤（標題改為「QuickMark 快標 - 現代化個人書籤管理工具」）。
- 增加 JSON-LD `SoftwareApplication` 結構化資料。
- 注入防止主題切換白閃 (Flash-free) 的輕量行內 Script。

#### [MODIFY] `app/sitemap.ts`
- 清理舊專案之 `/trend`、`/privacy` 路由，保留根目錄 `/`。

#### [NEW] `app/not-found.tsx`
- Webflow 風格的 404 頁面，顯示「404 - 找不到此頁面」並提供「返回 QuickMark 首頁」黑底高對比按鈕。

#### [NEW] `app/global-error.tsx`
- Next.js 全域錯誤邊界，提供優雅的例外提示與「重新載入」按鈕。

---

## 需增加之圖片清單與規格說明

| 圖片檔名 | 建議尺寸 | 放置路徑 | 作用說明 |
| :--- | :--- | :--- | :--- |
| **`logo.svg`** | 向量可縮放 (或 512x512) | `/public/logo.svg` | 網站品牌 Logo、Favicon 替代檔、PWA 基礎圖示 |
| **`apple-touch-icon.png`** | 180x180 px | `/public/apple-touch-icon.png` | 供 iOS Safari「加入主畫面」使用的 App 圖示 |
| **`og-image.png`** | 1200x630 px (1.91:1) | `/public/og-image.png` | 社群平台 (Facebook, Twitter/X, LINE, Slack) 分享時的預覽大圖卡片 |
| **`favicon.ico`** | 32x32 / 48x48 px | `/public/favicon.ico` | 瀏覽器分頁標籤經典圖示（已存在，可依品牌替換） |

---

## 次階段擴充功能藍圖 (Feature Roadmap)

1. **瀏覽器外掛擴充 (Chrome / Edge Extension)**：
   - 在任意網頁點擊擴充圖示或右鍵選單「保存至 QuickMark」，直接呼叫本機 API 存入 IndexedDB。
2. **常用與歷史分析 (Analytics / Insights)**：
   - 統計每週最常造訪書籤、長期未點擊書籤（清理建議）。
3. **匯出相容標準 HTML 書籤檔 (Netscape Bookmark Format)**：
   - 支援將資料匯出成 Chrome/Safari/Firefox 能直接「匯入書籤」的標準 `.html` 檔案。
4. **多語系 (i18n)**：
   - 提供繁中、英文 (en) 與簡中切換。

---

## 驗證計畫

1. **建置與語法檢查**：
   - 執行 `npm run lint` 與 `npm run build` 確認編譯無誤。
2. **功能與介面測試**：
   - 點擊卡片空白處：確認不再自動開新分頁。
   - 點擊卡片外部圖示 (↗) 或標題：確認正常開新分頁並累加計數。
   - 點擊主題切換按鈕：確認 Light / Dark / System 切換流暢且重新整理不閃爍。
   - 點擊刪除按鈕：確認彈出 SweetAlert2 高質感確認對話框。
   - 檢查 View Source：確認 JSON-LD 結構化資料與 OpenGraph 內容完全正確。
   - 訪問不存在的網址（如 `/test-404`）：確認渲染 `not-found.tsx`。

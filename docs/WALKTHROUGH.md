# QuickMark 產品功能成果與驗收演練導覽 (Walkthrough)

本文件彙整 QuickMark 快標在各階段核心功能發布（包含 **Phase 2 基礎優化** 與 **v2.1 偏好設定、繁中翻譯、調色盤與 GitHub 星星數**）之完成項目與驗收演練指引。

---

## 1. v2.1 新增功能驗收總覽 (2026-09-30)

| 功能模組 | 實作檔案 | 驗收核心與演練方式 |
| :--- | :--- | :--- |
| **設定中心與齒輪整併** | `components/SettingsModal.tsx`<br>`components/layout/Header.tsx` | 頂部導覽列原「備份」按鈕整併為「齒輪圖示」，點擊開啟雙分頁 Modal。可在「偏好設定」分頁切換自動翻譯；「資料備份」分頁匯出/匯入/覆蓋還原 JSON 資料。 |
| **網站描述繁中翻譯** | `app/api/translate/route.ts`<br>`components/BookmarkModal.tsx` | 1. 開啟自動翻譯後，於新增書籤貼上外文網址，爬取後自動轉為流暢繁中描述。<br>2. 書籤編輯視窗描述欄右上方常駐「翻譯成繁中」按鈕，支援隨時一鍵翻譯。 |
| **標籤自訂調色盤** | `components/TagManagerModal.tsx`<br>`lib/metadata.ts`<br>`types/bookmark.ts` | 進入「標籤管理」，支援 11 種精選高質感色票，或點擊「自訂色彩」使用原生調色盤與吸管自由選取全色域 Hex 色碼。所有卡片與篩選列自動以 10% 背景與 25% 邊框動態著色。 |
| **GitHub 星星數與 Hover 動效** | `app/api/metadata/route.ts`<br>`components/cards/` | 貼上 GitHub Repo 網址（如 Next.js、Tailwind），卡片右上角常駐半透明金色星星標章（如 `★ 232k`）；游標 Hover 時星星平滑淡出，無縫替換為編輯/刪除/跳轉按鈕組。 |

---

## 2. Phase 2 基礎優化回顧

| 功能模組 | 實作檔案 | 說明 |
| :--- | :--- | :--- |
| **卡片精準點擊** | `RichGridCard.tsx`<br>`CompactGridCard.tsx`<br>`ListViewRow.tsx` | 解除全卡片點擊觸發開新分頁。點擊卡片空白處無任何干擾；點擊標題 (`h3`/`h4`) 或右上角外部連結按鈕 (`↗`) 才會在新分頁開啟網站。 |
| **三段式主題切換** | `Header.tsx`<br>`app/layout.tsx`<br>`globals.css` | 支援「跟隨系統 (🖥️) / 淺色 (☀️) / 深色 (🌙)」切換，`localStorage` 持久化，並於 `<head>` 注入 Flash-free 防白閃行內腳本。 |
| **SweetAlert2 刪除二次確認** | `lib/swal.ts`<br>`app/page.tsx`<br>`TagManagerModal.tsx` | 替換原生 `window.confirm`，客製化 Webflow 曜石黑背景 (`#141416`)、危險紅警告圖示與 `rounded-sm` 按鈕。 |
| **SEO、JSON-LD 與 Sitemap** | `app/layout.tsx`<br>`app/sitemap.ts`<br>`app/robots.ts` | 修正 OpenGraph / Twitter 標籤為 QuickMark，注入 `WebApplication` JSON-LD 結構化資料，精簡 sitemap 為純根路徑，維持內部工具私有爬蟲保護 (`disallow: /`)。 |
| **404 與全域錯誤防護頁** | `app/not-found.tsx`<br>`app/global-error.tsx` | 符合 Webflow 極簡畫布與曜石黑線條設計，具備返回首頁與重新載入保護機制。 |

---

## 2. 瀏覽器功能實測截圖

### 2.1 深色主題切換 (Dark Mode & Theme Switcher)
Header 右上方提供主題切換按鈕，可於系統預設、淺色畫布與曜石黑深色模式間無縫切換，並自動同步 `html[data-theme="dark"]`：

![QuickMark 曜石黑深色主題](/C:/Users/user/.gemini/antigravity-ide/brain/ebdad31d-a064-4bfe-b2e7-61a0d52b6073/theme_dark_mode_1789365449175.png)

---

### 2.2 SweetAlert2 曜石黑二次防誤刪對話框
點擊書籤或標籤刪除時，觸發專屬定制的極簡對話框：

![SweetAlert2 刪除二次確認對話框](/C:/Users/user/.gemini/antigravity-ide/brain/ebdad31d-a064-4bfe-b2e7-61a0d52b6073/delete_confirm_modal_1789365461035.png)

---

### 2.3 客製化 404 找不到頁面 (NotFound Page)
存取不存在路徑時，優雅呈現幾何線條 404 頁面並提供「返回 QuickMark 首頁」捷徑：

![QuickMark 404 Not Found 頁面](/C:/Users/user/.gemini/antigravity-ide/brain/ebdad31d-a064-4bfe-b2e7-61a0d52b6073/not_found_404_page_1789365514058.png)

---

## 3. SEO 與靜態資源清單規範 (Asset Specifications)

未來若需公開至網際網路，建議補齊以下三個靜態圖檔置於 `public/` 目錄：

1. **`/public/og-image.png`**:
   - **尺寸**：1200 x 630 px (1.91:1)
   - **用途**：社交平台 (Facebook, Twitter/X, LINE, Discord) 分享預覽圖。
   - **建議設計**：深色曜石黑背景、中央放置 QuickMark Logo、主標題「QuickMark 快標」與副標「現代化個人書籤管理工具」。
2. **`/public/apple-touch-icon.png`**:
   - **尺寸**：180 x 180 px (正方形 PNG，無透明背景)
   - **用途**：iOS / iPadOS「加入主畫面」專用桌面 App 圖示。
3. **`/public/logo.svg`**:
   - **格式**：向量 SVG（已存在）
   - **用途**：網站 Favicon 與 Header 品牌識別。

---

## 4. 驗證結論

- `npm run lint`：通過（0 errors, 0 warnings）。
- `npm run build`：通過（靜態路由生成與型別檢查全數成功）。
- 瀏覽器自動化驗證：卡片點擊精準無誤跳轉、主題切換無閃爍、SweetAlert2 交互正常、404 渲染無誤。

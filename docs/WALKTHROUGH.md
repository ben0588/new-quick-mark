# QuickMark 快標 - 功能導覽與畫面紀錄 (Walkthrough)

> **建立日期**：2026-09-14  
> **關聯文件**：[`docs/plans/2026-09-14-quickmark-implementation-plan.md`](./plans/2026-09-14-quickmark-implementation-plan.md) ｜ [`docs/DESIGN.md`](./DESIGN.md)

本文件紀錄 **QuickMark (快標)** 的核心功能架構、畫面截圖與各項互動操作流程。

---

## 1. 首次造訪：極簡空狀態與一鍵範例引導

當使用者首次進入網站且本機 IndexedDB 尚無資料時，介面會呈現 Webflow 幾何美學風格的空狀態，避免空白介面的生硬感，並提供兩個清晰的引導動作：
- **「建立第一筆書籤」**：開啟新增書籤彈窗。
- **「載入精選示範資料」**：一鍵載入 5 筆精選網站（GitHub、Next.js、Figma、Tailwind CSS、Vercel）與 5 色標籤庫。

![初始空狀態](./assets/screenshots/initial_empty_state_1789358112665.png)

---

## 2. 三種卡片檢視模式 (View Modes)

使用者可透過頂部導覽列右側的檢視切換按鈕，隨時切換以下三種模式：

### (1) 大卡網格 (Rich Grid View)
- **視覺亮點**：包含 16:9 封面圖（具備載入錯誤優雅降級）、Favicon、網域名稱、標題與描述摘要。
- **操作反饋**：釘選標籤徽章、右上角浮動捷徑列（置頂、編輯、刪除），以及點擊次數累計統計。

![大卡網格檢視](./assets/screenshots/rich_grid_view_1789358123017.png)

### (2) 緊湊小卡 (Compact Grid View)
- **視覺亮點**：隱藏大型封面圖，聚焦於 32x32 Favicon、網站標題與標籤膠囊，能在單一螢幕中展示多達 3~5 倍的書籤項目。

![緊湊小卡檢視](./assets/screenshots/compact_grid_view_1789358133844.png)

### (3) 條列清單 (List View)
- **視覺亮點**：表格化單行水平排版，提供高度緊湊的排版結構，適合快速向下滾動查閱或大量管理。

![清單列表檢視](./assets/screenshots/list_view_1789358141848.png)

---

## 3. 5 色標籤篩選系統 (Five-Stop Chromatic Tags)

- 頂部水平標籤列依據 `docs/DESIGN.md` 定義的紫 (`#7a3dff`)、粉 (`#ed52cb`)、藍 (`#3b89ff`)、橘 (`#ff6b00`)、綠 (`#00d722`) 渲染對應指示圓點。
- 點擊特定標籤膠囊（如「開發」）立即進行過濾篩選，再次點擊或點選「全部」即可取消過濾。

![標籤篩選：開發](./assets/screenshots/tag_filter_dev_1789358160881.png)

---

## 4. 即時關鍵字搜尋 (Instant Search)

- 頂部搜尋框支援即時過濾，打字的同時即時比對 **書籤標題**、**備註描述**、**目標網址 (URL)**、**網域名稱 (Domain)** 以及 **所屬標籤**。
- 提供一鍵清除按鈕（X），無延遲瞬間復原清單。

![搜尋 Figma 即時過濾](./assets/screenshots/search_figma_results_1789358183915.png)

---

## 5. 新增 / 編輯書籤與 OpenGraph 即時解析彈窗

點擊頂部「+ 新增書籤」開啟彈窗：
1. **即時解析**：輸入網址後離開輸入框或點擊「自動解析」，後端 `/api/metadata` 自動爬取目標網站的 OpenGraph 圖片、Favicon、Title 與 Description。
2. **視覺預覽**：在彈窗內提供卡片預覽區塊，讓使用者第一時間確認封面與文字呈現。
3. **靈活標籤**：可直接勾選已建立的標籤，或在輸入框輸入新標籤按 Enter 即時指派。
4. **置頂核取**：勾選「釘選至清單最頂部」，保存後該書籤將永遠置頂顯示。

![新增書籤彈窗](./assets/screenshots/add_bookmark_modal_1789358215952.png)

---

## 6. 資料安全與備份還原 (Backup & Restore)

- **匯出**：點擊「備份」按鈕，一鍵匯出完整的 JSON 格式備份檔案（包含所有書籤資料、標籤顏色設定與建立時間）。
- **還原**：支援檔案上傳，提供兩種還原模式：
  - **增量合併 (Merge)**：相同網址更新內容，新網址自動追加，不遺失現有書籤。
  - **清空覆蓋 (Overwrite)**：完全以備份檔案取代現有本機資料庫。

# QuickMark 快標 ⚡

> **極簡、極速、本地優先的現代化個人書籤管理工具**  
> 靈感源自 Webflow 曜石黑設計語言，提供零延遲檢索、智慧元資料解析與 100% 隱私掌控。

---

## 核心理念 (Core Philosophy)

QuickMark 旨在打破傳統瀏覽器書籤列雜亂無章、雲端書籤工具隱私疑慮與笨重的痛點：

- **本地優先（Local-First）**：所有書籤與標籤資料 100% 儲存在您裝置的瀏覽器 IndexedDB 中，不依賴任何外部資料庫，無個資外洩風險。
- **Webflow 曜石黑美學**：依據 [`docs/DESIGN.md`](./docs/DESIGN.md) 打造，以曜石黑（`#080808`）極簡畫布、細緻 1px 邊框、4px/8px 精準幾何圓角，搭配紫/粉/藍/橘/綠 5 種專屬語意色票。
- **零延遲即時檢索**：全量資料本機內存過濾，支援即時關鍵字搜尋、多標籤聯集篩選、熱度計數與置頂釘選。
- **精準操作防誤觸**：卡片空白處不觸發任何跳轉，僅點擊標題或外部連結圖示（↗）另開分頁；重要刪除操作搭配客製化 Webflow 曜石黑 SweetAlert2 防誤刪彈窗。

---

## 功能亮點 (Key Features)

| 功能模組                | 特性描述                                                                                                                                 |
| :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **三重視圖切換**        | 支援**大卡網格 (Rich Grid)**（展示高畫質封面與描述）、**緊湊小卡 (Compact Grid)** 與**條列清單 (List View)**，隨心切換最適工作流。       |
| **智慧元資料爬蟲**      | 貼上網址即透過 `/api/metadata` 自動爬取 OpenGraph 封面圖、網頁標題與描述，並以 Google Favicon 作為視覺備援。                             |
| **5 色標籤管理**        | 支援紫、粉、藍、橘、綠語意色票，提供水平滑動標籤列即時過濾與獨立標籤管理抽屜。                                                           |
| **雙段純粹主題**        | 支援「純白天光 ☀️」與「曜石黑夜 🌙」雙段直接切換，無冗餘中間狀態，記憶偏好設定。                                                         |
| **完整備份與還原**      | 支援一鍵匯出標準 JSON 備份檔，還原時提供「**增量合併（保留現有）**」或「**清空覆蓋（完全取代）**」彈性選擇。                             |
| **隱私權透明承諾**      | 內建 [`/privacy`](./app/privacy/page.tsx) 承諾頁面，透明揭露零 Cookie 追蹤、IndexedDB 運作及 Vercel Web Analytics 匿名人次統計合規說明。 |
| **全域永遠釘底 Layout** | 採用現代 Flexbox App Shell 架構，無論書籤數量多寡，Footer 始終平貼畫面最底端，不擠壓版面。                                               |
| **防護與錯誤頁面**      | 配備 Webflow 極簡風格的 `not-found.tsx`（404）與 `global-error.tsx`（系統崩潰防護）。                                                    |

---

## 技術架構 (Tech Stack)

- **框架核心**：[Next.js 16 (App Router + Turbopack)](https://nextjs.org/) + [React 19](https://react.dev/)
- **樣式系統**：[Tailwind CSS v4](https://tailwindcss.com/)（自定義曜石黑與 5 色色票變數）
- **本地儲存庫**：[`idb-keyval`](https://github.com/jakearchibald/idb-keyval)（輕量 Promise-based IndexedDB 封裝）
- **圖示庫**：[`lucide-react`](https://lucide.dev/)
- **彈窗互動**：[`sweetalert2`](https://sweetalert2.github.io/)（Webflow 曜石黑色系深淺客製化）
- **靜態分析**：TypeScript 5 + ESLint 9

---

## 快速開始 (Getting Started)

### 前置需求

- [Node.js](https://nodejs.org/) v18.18.0 或以上版本
- npm / yarn / pnpm

### 安裝與啟動

1. **複製專案庫**

   ```bash
   git clone https://github.com/your-username/next-quick-mark.git
   cd next-quick-mark
   ```

2. **安裝相依套件**

   ```bash
   npm install
   ```

3. **啟動開發伺服器**

   ```bash
   npm run dev
   ```

   在瀏覽器開啟 [http://localhost:3000](http://localhost:3000) 即可開始體驗。

4. **建置生產環境版本**

   ```bash
   npm run build
   npm run start
   ```

5. **程式碼檢查**
   ```bash
   npm run lint
   ```

---

## 專案架構導覽 (Project Structure)

```text
next-quick-mark/
├── app/
│   ├── api/metadata/          # OpenGraph 網頁元資料解析端點
│   ├── privacy/               # 隱私權承諾頁面 (/privacy)
│   ├── global-error.tsx       # 全局崩潰防護邊界
│   ├── layout.tsx             # 全域 App Shell (Header + Footer + ThemeProvider)
│   ├── not-found.tsx          # 404 找不到頁面
│   ├── page.tsx               # 書籤庫主頁面
│   ├── robots.ts              # 搜尋引擎爬蟲設定
│   └── sitemap.ts             # 網站地圖生成
├── components/
│   ├── cards/                 # 書籤檢視卡片元件
│   │   ├── CompactGridCard.tsx # 緊湊小卡視圖
│   │   ├── ListViewRow.tsx    # 條列清單視圖
│   │   └── RichGridCard.tsx   # 大卡網格視圖
│   ├── layout/                # 版面導航與頁尾
│   │   ├── Footer.tsx         # 永遠釘底頁尾元件
│   │   └── Header.tsx         # 頂部導航列（支援主頁工具列與子頁面輕量模式）
│   ├── BackupModal.tsx        # JSON 匯出/匯入（增量合併/覆蓋）彈窗
│   ├── BookmarkModal.tsx      # 新增/編輯書籤彈窗（含 OpenGraph 即時預覽）
│   ├── EmptyState.tsx         # 首次無資料引導（含一鍵載入示範資料）
│   ├── TagFilterBar.tsx       # 水平滑動標籤篩選列（含「全部」、「無標籤」與 5 色標籤）
│   ├── TagManagerModal.tsx    # 標籤色票指派與管理抽屜
│   └── ThemeProvider.tsx      # 雙段式極簡淺色/曜石黑主題 Context
├── contexts/
│   └── BookmarkContext.tsx    # 全域書籤狀態共享 (搜尋、視圖、排序、彈窗委派)
├── docs/
│   ├── CHANGELOG.md           # 完整版本發布與變更紀錄
│   ├── DESIGN.md              # Webflow 曜石黑設計系統規範指南
│   └── plans/                 # 專案實作與演進計畫庫
│       ├── completed/         # 已實現計畫 (Phase 1, Phase 2, Phase 3)
│       ├── future/            # 未實現藍圖 (大量書籤效能、虛擬化列表、擴充功能)
│       └── README.md          # 計畫庫索引導覽
└── lib/
    ├── alternatesMetadata.ts  # 規範網址 (Canonical URL) 工具
    ├── storage.ts             # IndexedDB 資料讀寫與備份邏輯
    ├── swal.ts                # SweetAlert2 曜石黑客製化對話框
    └── types.ts               # 書籤與標籤型別定義
```

---

## 文件與未來計畫 (Documentation & Roadmap)

詳細設計規範與階段計畫請參閱 `docs/` 目錄：

- [**設計系統規範 (docs/DESIGN.md)**](./docs/DESIGN.md)：色彩變數、排版層級、間距比例與邊框規範。
- [**版本變更紀錄 (docs/CHANGELOG.md)**](./docs/CHANGELOG.md)：記錄從 Phase 1 至 Phase 3 的所有新增與優化功能。
- [**專案計畫庫 (docs/plans/README.md)**](./docs/plans/README.md)：
- **已實現**：[Phase 1 基礎核心](./docs/plans/completed/2026-09-14-quickmark-implementation-plan.md) ｜ [Phase 2 體驗優化](./docs/plans/completed/2026-09-14-quickmark-phase2-enhancement-plan.md) ｜ [Phase 3 全域釘底與隱私](./docs/plans/completed/2026-09-14-layout-and-privacy-enhancement-plan.md)
- **未實現藍圖**：[大量書籤效能優化、虛擬化滾動與擴充功能 (Phase 4)](./docs/plans/future/2026-09-14-performance-virtualization-and-roadmap.md)

---

## 授權 (License)

本專案採用 [MIT License](./LICENSE) 授權開放。

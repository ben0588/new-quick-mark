# QuickMark 快標 - 專案規劃與計畫庫 (Project Plans Index)

本目錄彙整 QuickMark 快標在各階段的產品需求規劃、技術架構評估與實作計畫。為保持架構清晰，計畫分為**「已實現 (Completed)」**與**「未實現 / 未來擴充 (Future)」**兩大分類管理。

---

## 📂 目錄結構

```
docs/plans/
├── completed/                           # 【已實現】已完成驗收並發布之實作計畫
│   ├── 2026-09-14-quickmark-implementation-plan.md      # Phase 1: 基礎架構與核心功能
│   ├── 2026-09-14-quickmark-phase2-enhancement-plan.md  # Phase 2: 精準點擊、SweetAlert2、404/Error
│   └── 2026-09-14-layout-and-privacy-enhancement-plan.md # Phase 3: 全域 Layout 釘底、雙段主題、/privacy
├── future/                              # 【未實現 / 待開發】未來擴充藍圖與技術預研
│   └── 2026-09-14-performance-virtualization-and-roadmap.md # 大量書籤虛擬列表優化、瀏覽器插件、HTML匯出
└── README.md                            # 本索引導覽文件
```

---

## 1. 已實現計畫 (Completed Plans)

| 計畫文件 | 完成階段 | 核心成果概述 |
| :--- | :---: | :--- |
| [**Phase 1: 核心功能實作計畫**](./completed/2026-09-14-quickmark-implementation-plan.md) | **Phase 1** | 本地優先 IndexedDB (`idb-keyval`)、Webflow 曜石黑視覺規範、OpenGraph 爬蟲端點、大卡/小卡/條列三重視圖、5 色標籤系統、JSON 匯入匯出備份。 |
| [**Phase 2: 體驗優化與錯誤防護**](./completed/2026-09-14-quickmark-phase2-enhancement-plan.md) | **Phase 2** | 精準卡片點擊（防止背景誤跳轉）、SweetAlert2 曜石黑防誤刪彈窗、WebApplication JSON-LD 結構化資料、Sitemap/Robots 配置、Webflow 風格 404 與 Global Error 邊界。 |
| [**Phase 3: 全域 Layout 釘底與隱私權頁面**](./completed/2026-09-14-layout-and-privacy-enhancement-plan.md) | **Phase 3** | 全域 App Shell（Header + 永遠釘底 Footer）、BookmarkContext 全域狀態解耦、雙段極簡主題切換器 (`ThemeProvider`)、以及 `/privacy` 隱私權承諾頁面（含 Vercel Web Analytics 匿名合規說明）。 |

---

## 2. 未實現 / 未來擴充計畫 (Future Roadmaps)

| 計畫文件 | 規劃主題 | 核心規劃重點 |
| :--- | :---: | :--- |
| [**大量書籤效能與擴充藍圖**](./future/2026-09-14-performance-virtualization-and-roadmap.md) | **架構評估 / Phase 4** | 1. **大量書籤高效渲染分析**：評估為何「傳統分頁」不適合工具型網站，並提出超過 300 筆時之純前端漸進切片 (Infinite Slice) 與虛擬列表 (`@tanstack/react-virtual`) 方案。<br>2. **Chrome / Edge 瀏覽器擴充套件**：一鍵右鍵存入本機。<br>3. **Netscape 標準 HTML 書籤匯出**：相容瀏覽器通用書籤格式。<br>4. **書籤使用熱度分析**：Top 5 常用與清理建議。<br>5. **多語系 (i18n)**：繁中與英文雙語切換。 |

---

## 3. 計畫維護規範
- **新功能提案**：新需求應先於 `future/` 建立詳細規劃或在 Roadmap 中增修。
- **計畫驗收歸檔**：一旦功能經過實作、Lint/Build 驗證並通過驗收，將計畫移動至 `completed/`，並同步更新 [docs/CHANGELOG.md](../CHANGELOG.md)。

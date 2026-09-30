# QuickMark 快標 - 專案規劃與計畫庫 (Project Plans Index)

本目錄彙整 QuickMark 快標在各階段的產品演進藍圖、架構設計評估與具體實作計畫。為保持架構清晰與單一職責，文件分為**「總藍圖 (Roadmap)」**、**「已實現 (Completed)」**與**「待開發企劃 (Future)」**三大部分管理。

---

## 🧭 全域產品藍圖 (Global Roadmap)

* 📖 [**QuickMark 產品演進與需求池總藍圖 (ROADMAP.md)**](./ROADMAP.md)  
  收錄專案核心定位、需求優先級矩陣 (P1~P2)、條件觸發里程碑（瀏覽器擴充套件）、以及經架構辯證後「正式捨棄之項目（HTML 匯出、熱度清理、批次操作）」的深度決策紀錄。

---

## 📂 目錄結構

```
docs/plans/
├── ROADMAP.md                           # 【全域藍圖】產品演進策略、需求矩陣與決策紀錄
├── completed/                           # 【已實現】已完成驗收並發布之實作計畫
│   ├── 2026-09-14-quickmark-implementation-plan.md      # Phase 1: 基礎架構與核心功能
│   ├── 2026-09-14-quickmark-phase2-enhancement-plan.md  # Phase 2: 精準點擊、SweetAlert2、404/Error
│   ├── 2026-09-14-layout-and-privacy-enhancement-plan.md # Phase 3: 全域 Layout 釘底、雙段主題、/privacy
│   ├── 2026-09-16-i18n-multilingual-support.md          # P1: 多語系國際化系統 (繁中/英文切換)
│   ├── 2026-09-16-custom-tag-color-palette.md           # P2: 標籤自訂調色盤系統 (Hex 選色)
│   └── 2026-09-30-settings-preferences-palette-github-stars-plan.md # v2.1: 設定中心、自動翻譯、調色盤與 GitHub 星星
├── future/                              # 【待開發】各獨立功能的技術實作企劃 (Feature Specs)
│   └── 2026-09-14-performance-virtualization.md         # 架構預研: 大量書籤虛擬化與切片渲染
└── README.md                            # 本索引導覽文件
```

---

## 1. 已實現計畫 (Completed Plans)

| 計畫文件 | 完成階段 | 核心成果概述 |
| :--- | :---: | :--- |
| [**Phase 1: 核心功能實作計畫**](./completed/2026-09-14-quickmark-implementation-plan.md) | **Phase 1** | 本地優先 IndexedDB (`idb-keyval`)、Webflow 曜石黑視覺規範、OpenGraph 爬蟲端點、大卡/小卡/條列三重視圖、5 色標籤系統、JSON 匯入匯出備份。 |
| [**Phase 2: 體驗優化與錯誤防護**](./completed/2026-09-14-quickmark-phase2-enhancement-plan.md) | **Phase 2** | 精準卡片點擊（防止背景誤跳轉）、SweetAlert2 曜石黑防誤刪彈窗、WebApplication JSON-LD 結構化資料、Sitemap/Robots 配置、Webflow 風格 404 與 Global Error 邊界。 |
| [**Phase 3: 全域 Layout 釘底與隱私權頁面**](./completed/2026-09-14-layout-and-privacy-enhancement-plan.md) | **Phase 3** | 全域 App Shell（Header + 永遠釘底 Footer）、BookmarkContext 全域狀態解耦、雙段極簡主題切換器 (`ThemeProvider`)、以及 `/privacy` 隱私權承諾頁面（含 Vercel Web Analytics 匿名合規說明）。 |
| [**Phase 4: 多語系國際化系統**](./completed/2026-09-16-i18n-multilingual-support.md) | **Phase 4** | 繁中/英文雙語系切換、本地偏好持久化、無閃爍輕量級 Dictionary 架構、多語系 SEO Meta、Header 像素級防抖。 |
| [**v2.1 升級: 設定中心、自動翻譯、調色盤與 GitHub 星星**](./completed/2026-09-30-settings-preferences-palette-github-stars-plan.md) | **v2.1** | 導覽列齒輪按鈕設定中心雙分頁、Google 免金鑰繁中翻譯服務端代理與一鍵翻譯、原生全色域標籤自訂調色盤、GitHub Repo 星星數抓取與卡片右上角 Hover 平滑替換微互動。 |
| [**標籤自訂調色盤系統**](./completed/2026-09-16-custom-tag-color-palette.md) | **v2.1** | 突破預設 5 色限制、支援 11 色精選高質感色票與原生 `<input type="color">` 全色域選色、動態半透明徽章計算、向下完全相容。 |

---

## 2. 待開發功能企劃 (Future Feature Specs)

| 優先序 | 企劃文件 | 規劃主題 | 核心規劃重點 |
| :---: | :--- | :---: | :--- |
| **預研** | [**大量書籤效能與虛擬渲染**](./future/2026-09-14-performance-virtualization.md) | **架構預研** | 超過 300 筆時之純前端漸進切片 (Infinite Slice) 與虛擬列表 (`@tanstack/react-virtual`) 技術儲備。 |

---

## 3. 計畫維護規範
- **宏觀藍圖 vs 單一企劃**：宏觀方向、決策紀錄與優先級維護於 [ROADMAP.md](./ROADMAP.md)；具體功能的技術細節與驗收標準獨立記錄於 `future/`。
- **計畫驗收歸檔**：一旦功能經過實作、Lint/Build 驗證並通過驗收，將計畫移動至 `completed/`，並同步更新 [docs/CHANGELOG.md](../CHANGELOG.md)。

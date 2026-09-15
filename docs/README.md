# QuickMark 快標 - 專案文件庫導覽 (Documentation Hub)

歡迎查閱 QuickMark 快標的專案文件庫。本目錄保存專案的所有核心規範、架構決策、實作計畫與歷史執行軌跡。

---

## 📂 文件結構一覽 (Documentation Map)

```text
docs/
├── README.md                  # 【當前文件】文件庫總導覽與分工說明
├── DESIGN.md                  # Webflow 曜石黑設計系統規範指南（色彩、排版、圓角、陰影）
├── CHANGELOG.md               # 遵循 Keep a Changelog 格式之版本功能發布歷史
├── WALKTHROUGH.md             # 階段性成果演練、驗收步驟與視覺展示
├── assets/                    # 文件與展示用截圖、錄影與靜態資源
│
├── plans/                     # 產品功能規劃與實作計畫庫
│   ├── completed/             # 【已實現】已完成驗收並上線之各階段詳細實作計畫
│   ├── future/                # 【未實現 / 待開發】未來擴充藍圖、效能預研與規格草案
│   └── README.md              # 計畫庫索引導覽
│
└── execution-records/         # 實際工程執行歷程與架構決策紀錄 (ADR)
    ├── records/               # 每次日常開發/重構的實際變更日誌與踩坑紀錄
    ├── decisions/             # 架構決策紀錄 (Architecture Decision Records, ADR)
    ├── _template.md           # 執行紀錄標準範本
    └── guide.md               # 執行紀錄撰寫規範指引
```

---

## 🧭 各模組定位與使用指引

### 1. 規範與歷史 (Specifications & History)
- [**DESIGN.md**](./DESIGN.md)：QuickMark 的視覺靈魂。定義 Webflow 曜石黑（`#080808`）、純白畫布、4px/8px 精準幾何圓角與五色語意色票。**任何 UI/UX 元件開發皆須以此為依歸**。
- [**CHANGELOG.md**](./CHANGELOG.md)：對外與對內的版本變更摘要，條列各階段新增 (Added)、變更 (Changed) 與修復 (Fixed) 之項目。
- [**WALKTHROUGH.md**](./WALKTHROUGH.md)：彙整功能完成後的驗收演練、核心情境測試與成果截圖。

---

### 2. 計畫庫：`plans/` (How we plan it)
本目錄專注於**「怎麼做（How to implement）」**與**「做什麼（What to build）」**的逐步計畫（Task list & File changes）：
- [**plans/completed/**](./plans/completed/)：
  - 保存已經實作完成並經過驗收的計畫（如 Phase 1 核心功能、Phase 2 點擊優化與 404、Phase 3 全域釘底與隱私權）。
  - **功用**：提供日後檢視某項功能當初是依照何種步驟、涉及哪些檔案被建構出來的歷史脈絡。
- [**plans/future/**](./plans/future/)：
  - 放置即將進行或評估中的大型擴充藍圖（如大量書籤虛擬化列表、瀏覽器外掛、HTML 書籤匯出、i18n 多語系等）。
- [**plans/README.md**](./plans/README.md)：統整所有已實現與未實現計畫的清單索引。

---

### 3. 工程紀錄庫：`execution-records/` (How we built it & Why)
本目錄記錄**「開發時發生了什麼（What actually happened）」**與**「為什麼這樣選（Why this architecture）」**：
- [**execution-records/records/**](./execution-records/records/)：
  - 日常開發的落實紀錄。紀錄每次開發「實際修改了哪些檔案」、「遇到什麼意外問題與如何解決（踩坑紀錄）」、「與原始規格的微調差異」。
- [**execution-records/decisions/**](./execution-records/decisions/) (ADR)：
  - **架構決策紀錄（Architecture Decision Records）**。
  - **重要定位**：**只有涉及「重大架構抉擇與技術取捨」時才新增 ADR**。例如：
    - *ADR-001: 為什麼選擇 Local-First IndexedDB 而非後端資料庫？*
    - *ADR-002: 為什麼大量書籤採用純前端 Slicing / Virtualization 而非傳統伺服器分頁？*
    - *ADR-003: 為什麼捨棄 HTML IIFE 字串注入，改用 React Context 雙段純粹主題管理？*

---

## 💡 文件維護心法 (Best Practices)

1. **先計畫後動手**：新功能先於 `plans/future/` 或提案中思考清楚。
2. **開發留軌跡**：每次重要變更於 `execution-records/records/` 記錄修改檔案與踩坑經驗。
3. **關鍵取捨留決策**：凡是遇到「二選一或技術架構重大轉折」時，於 `execution-records/decisions/` 留下 ADR 說明原因。
4. **驗收結案歸檔**：功能上線後，將該計畫自 `plans/` 移動至 `plans/completed/`，並同步更新 [CHANGELOG.md](./CHANGELOG.md)。

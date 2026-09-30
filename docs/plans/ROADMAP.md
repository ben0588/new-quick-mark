# QuickMark 快標 - 產品演進與需求池總藍圖 (Product Roadmap)

> **版本**：v2.1  
> **最後更新**：2026-09-30  
> **負責團隊**：QuickMark 快標開發團隊  
> **關聯規範**：[docs/DESIGN.md](../DESIGN.md) ｜ [docs/plans/README.md](./README.md)

---

## 🎯 產品核心定位與設計哲學

QuickMark 快標的核心精神是**「極致純粹、高美感、零層級的本機優先書籤工作台」**：
1. **本機優先 (Local-first)**：零伺服器依賴、零網路延遲，IndexedDB 本機極速存取。
2. **扁平標籤與即時搜尋**：徹底屏除傳統瀏覽器「一層包一層」的樹狀目錄泥淖，藉由「精準標籤 + 打字即時模糊搜尋 + 關鍵釘選置頂」打造無負擔的直覺尋找心流。
3. **曜石黑設計美學**：告別平庸的工具介面，以高對比曜石黑（Obsidian Black）、毛玻璃（Glassmorphism）與極致微互動營造沉浸式體驗。

---

## 🧭 需求優先級矩陣 (Priority Matrix)

```
                       高價值 / 核心突破
                             ▲
                             │   [P1] 多語系國際化 (i18n)
                             │   [P2] 標籤自訂調色盤
    [技術儲備] 大量書籤虛擬渲染   │
  ───────────────────────────┼───────────────────────────► 實作成本 / 外部依賴
    [捨棄] 批次操作           │   [條件觸發] 瀏覽器擴充套件
    [捨棄] 熱度清理機制       │   [捨棄] 傳統 HTML 書籤匯出
                             │
                             ▼
                       低價值 / 偽需求
```

---

## 📌 進行中與近期計畫 (Active & Near-term)

### 🥇 P1：多語系國際化系統 (i18n - Traditional Chinese & English)
* **狀態**：已完成 (Completed & Production Ready - 2026-09-16)
* **對應企劃**：[docs/plans/completed/2026-09-16-i18n-multilingual-support.md](./completed/2026-09-16-i18n-multilingual-support.md)
* **核心價值**：
  * QuickMark 本地優先與高顏值特性具備全球傳播潛力。
  * 導入繁體中文與英文（English）一鍵無縫切換，擴大海外開發者與設計師使用受眾。
  * 支援 Next.js 16 `proxy.ts` 攔截轉發、標準雙向 `hreflang` / `alternates` 與多語系 `sitemap.xml`，建立國際化流量入口。

### 🥈 P1：v2.1 體驗升級（設定中心、自動翻譯、標籤調色盤、GitHub 星星數）
* **狀態**：已完成 (Completed & Production Ready - 2026-09-30)
* **對應企劃**：[docs/plans/completed/2026-09-30-settings-preferences-palette-github-stars-plan.md](./completed/2026-09-30-settings-preferences-palette-github-stars-plan.md)
* **核心價值**：
  * **設定中心整合**：將備份還原與偏好設定收納至導覽列齒輪圖示，提供清晰雙分頁。
  * **繁中自動翻譯**：爬取外文網站中繼資料時免去手動翻譯繁瑣，兼具手動一鍵翻譯。
  * **標籤自訂調色盤**：突破預設 5 色限制，支援高質感色票與原生 `<input type="color">` 全色域自訂。
  * **GitHub Repo 星星熱度**：自動抓取並在卡片右上角常駐展示，Hover 平滑淡出替換為操作按鈕。

---

## 🚦 條件式與里程碑觸發計畫 (Milestone & Trigger-based)

### ⚡ 瀏覽器擴充套件連動 (Chrome / Edge Extension)
* **觸發條件**：透過 **Vercel Web Analytics** 監控使用者規模與長期留存率；待活躍使用者達到顯著成長時正式啟動。
* **原因評估**：
  * 瀏覽器擴充套件涉及雙平台商店審核（Chrome Web Store / Edge Add-ons）、Manifest V3 背景機制與跨 Context 通訊維護成本。
  * 現階段先集中打造完美的 Web 端單一體驗，由數據指標驅動進一步生態擴展。

### ⚡ 大量書籤漸進切片與虛擬化渲染 (DOM Virtualization)
* **觸發條件**：單一使用者本地書籤庫超過 **300 筆** 時導入。
* **對應企劃**：[docs/plans/future/2026-09-14-performance-virtualization.md](./future/2026-09-14-performance-virtualization.md)
* **核心方針**：
  * 200 筆以內維持全量極速渲染，保持即時模糊搜尋毫秒級響應。
  * 超過閾值時啟動純前端「漸進式切片 (Client-side Infinite Slice)」或 `@tanstack/react-virtual` 虛擬滾動。

---

## 🚫 評估後正式捨棄項目與決策紀錄 (Discarded Proposals & Rationale)

在需求訪談與架構辯證（Grill-me）過程中，以下項目經深度分析確認為**不符合產品定位之「偽需求」**，正式自藍圖中剔除：

| 提議功能 | 原先預想 | 決策結果 | 深度捨棄原因 (Rationale) |
| :--- | :--- | :---: | :--- |
| **傳統 HTML 書籤檔匯出**<br>*(Netscape Bookmark)* | 支援匯出給 Chrome / Safari 原生匯入 | ❌ **捨棄** | 1. **違背專案初心**：使用者當初正是受困於瀏覽器傳統樹狀資料夾過深、搜尋不易才打造 QuickMark，匯出回傳統架構本末倒置。<br>2. **已有完整替代方案**：QuickMark 已具備完整的 JSON 匯出與匯入功能，資料完全由使用者自主掌握，無廠商鎖定問題。 |
| **書籤使用熱度與清理建議**<br>*(Analytics & Cleanup)* | 依點擊次數提示「長期未點清理」與熱度排序 | ❌ **捨棄** | 1. **倉鼠式書籤本質**：書籤很大比例是知識儲備與長尾備用，長期未點擊不代表該刪除，主動發送「清理建議」只會造成使用者的整理焦慮。<br>2. **已有更優解法**：高頻核心工作站可直接利用「釘選置頂 (Pinned)」；長尾書籤透過「即時模糊搜尋」1 秒即可定位，點擊熱度排序欠缺不可替代性。 |
| **批次操作模式**<br>*(Batch Actions)* | 提供多選方塊進行批次上標籤、批次刪除 | ❌ **捨棄** | 1. **使用場景極低**：單人個人書籤庫極少需要連續勾選十幾筆一起刪除或改標籤。<br>2. **破壞介面簡潔**：加入多選框與批次操作浮動列會增加大量 DOM 與狀態維護負擔，降低卡片點擊直覺性。 |

---

## 🔄 藍圖演進原則
- **保持專注**：拒絕功能堆疊，每一個進入藍圖的功能必須解決使用者的真實痛點。
- **單一功能獨立立項**：未來若有新功能提案，先於 `docs/plans/future/` 建立單一功能的「技術實作企劃 (Feature Spec)」，驗收通過後移至 `completed/`。

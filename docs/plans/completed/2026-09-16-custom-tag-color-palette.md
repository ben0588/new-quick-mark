# QuickMark 標籤自訂調色盤系統實作企劃 (Custom Tag Color Palette Spec)

> **優先級**：P2 (近期核心體驗優化)  
> **狀態**：已完成 (Completed in v2.1 - 2026-09-30)  
> **建立日期**：2026-09-16  
> **完成日期**：2026-09-30  
> **負責團隊**：QuickMark 快標開發團隊  
> **關聯總藍圖**：[docs/plans/ROADMAP.md](../ROADMAP.md) ｜ [v2.1 實作計畫](./2026-09-30-settings-preferences-palette-github-stars-plan.md)

---

## 🎯 企劃背景與痛點分析

目前 QuickMark 的標籤顏色系統採用靜態預設 5 色（紫色、粉色、藍色、橘色、綠色 + 預設灰）：
- **核心痛點**：當使用者的分類標籤超過 6 個以上時，後續建立的標籤將被迫重複使用既有顏色。這在首頁卡片清單與過濾標籤列中會導致「顏色重複、視覺識別度大幅下降」的問題，使用者無法一眼透過色彩直覺分辨類別（例如：前端框架、設計資源、AI 工具若都顯示藍色或橘色，大腦需要額外讀取文字）。
- **目標解法**：保留原本高效率的「預設 5 色快捷點選」，同時開放「原生調色盤 / Hex 自訂選色器」，兼顧極速操作與高自由度識別。

---

## 🧩 技術與架構設計

### 1. 資料型別升級與向下相容 (`types/bookmark.ts`)
```typescript
// 既有預設色碼 key 加上支援任意 Hex 色碼字串
export type PresetTagColor = 'purple' | 'pink' | 'blue' | 'orange' | 'green' | 'default';
export type TagColor = PresetTagColor | string; // e.g. '#6366F1'
```
* **向下相容性**：現有儲存於 IndexedDB 的 `'purple'`, `'blue'` 等值完全不需資料庫遷移，無縫相容。

### 2. 動態樣式生成引擎 (`lib/metadata.ts`)
對自訂 Hex 色碼或預設色碼，提供 `getTagColorMeta(color, isActive)` 動態生成合規的樣式物件與顏色資訊，確保在深色（曜石黑）與淺色主題下均保有高對比度：
```typescript
export function getTagColorMeta(color?: TagColor | string, isActive?: boolean): TagColorMetaResult
```

### 3. UI / UX 互動設計 (`components/TagManagerModal.tsx`)
1. **顏色挑選區塊**：
   - 包含 Webflow 經典 5 色、預設灰色與精選高質感色票（共 11 色）。
   - 新增原生調色盤按鈕（彩虹吸管圖示 + 隱藏式原生 `<input type="color">`），支援全色域自訂與吸管取色。
   - 選中自訂色彩時，以專屬色圓打勾高亮呈現。
2. **全站元件連動**：
   - 卡片徽章（大卡、小卡、清單）與頂部標籤過濾列全面套用動態半透明背景與邊框。

---

## 📅 驗收標準 (Acceptance Criteria)
- [x] 在標籤管理員中，能透過調色盤選取任意顏色（如翡翠綠 `#10B981`、天藍 `#0EA5E9` 等）並成功儲存。
- [x] 新自訂色標籤能在「大卡」、「小卡」、「條列」三重視圖以及首頁頂部標籤過濾列中正確套用，文字與背景具備優良對比度。
- [x] 舊有的 5 色標籤外觀完全不受影響，資料庫讀寫正常。
- [x] JSON 匯出與匯入能完整保存與還原自訂 Hex 顏色。

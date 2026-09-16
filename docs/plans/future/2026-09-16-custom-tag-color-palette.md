# QuickMark 標籤自訂調色盤系統實作企劃 (Custom Tag Color Palette Spec)

> **優先級**：P2 (近期核心體驗優化)  
> **狀態**：規劃中 (Feature Spec)  
> **建立日期**：2026-09-16  
> **負責團隊**：QuickMark 快標開發團隊  
> **關聯總藍圖**：[docs/plans/ROADMAP.md](../ROADMAP.md)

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
對於自訂 Hex 色碼（以 `#` 開頭），透過輔助函式動態生成合規的樣式物件，確保在深色（曜石黑）與淺色主題下均保有高對比度：
```typescript
export function getTagStyle(colorKeyOrHex: string, isDark: boolean = true) {
  // 若為預設色，返回既有 Tailwind 類名組合
  if (TAG_COLORS[colorKeyOrHex as PresetTagColor]) {
    return { className: ... };
  }
  // 若為 Hex 自訂色，動態生成半透明膠囊背景與對比文字邊框
  const hex = colorKeyOrHex.startsWith('#') ? colorKeyOrHex : '#6B7280';
  return {
    style: {
      backgroundColor: `${hex}1F`, // ~12% 透明度
      color: hex,
      borderColor: `${hex}3D`,     // ~24% 透明度
    }
  };
}
```

### 3. UI / UX 互動設計 (`components/TagManagerModal.tsx`)
1. **顏色挑選區塊**：
   - 保留左側 6 個質感的圓形快捷色票（紫、粉、藍、橘、綠、灰）。
   - 右側新增「自訂調色盤按鈕（彩虹漸層圖示 + 隱藏式原生 `<input type="color">`）」。
   - 當使用者點擊自訂調色盤或直接輸入 Hex 色碼時，色票游標高亮顯示於自訂項。
2. **即時預覽 (Live Tag Badge)**：
   - 編輯或新增標籤時，上方即時渲染出該標籤在卡片上的真實徽章樣式，所見即所得。

### 4. 影響組件範圍
- `types/bookmark.ts`：擴充 `TagColor` 型別。
- `lib/metadata.ts`：提供 `getTagStyle` 動態解析器。
- `components/TagManagerModal.tsx`：擴充調色盤選色介面與 Hex 輸入。
- `components/cards/RichGridCard.tsx`：套用 `getTagStyle`。
- `components/cards/CompactGridCard.tsx`：套用 `getTagStyle`。
- `components/cards/ListViewRow.tsx`：套用 `getTagStyle`。
- `components/BookmarkModal.tsx`：標籤選擇器的標籤呈現。

---

## 📅 驗收標準 (Acceptance Criteria)
1. 在標籤管理員中，能透過調色盤選取任意顏色（如翡翠綠 `#10B981`、天藍 `#0EA5E9` 等）並成功儲存。
2. 新自訂色標籤能在「大卡」、「小卡」、「條列」三重視圖以及首頁頂部標籤過濾列中正確套用，文字與背景具備優良對比度。
3. 舊有的 5 色標籤外觀完全不受影響，資料庫讀寫正常。
4. JSON 匯出與匯入能完整保存與還原自訂 Hex 顏色。

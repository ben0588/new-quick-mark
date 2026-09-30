---
name: ui-ux
description: 當需要建立、審查或修改前端 UI/UX 元件、版面配置、微互動手感或深淺色主題調色時載入此規範。
globs: ["components/**/*.jsx", "app/**/*.jsx", "app/globals.css"]
---

# 技能：UI/UX 權威設計與可用性規範

## 一、核心設計原則
- **Jakob's Law**：遵循業界主流互動慣例，非必要不發明生僻的互動模式。
- **漸進式揭露**：次要設定與進階操作預設折疊，減少初次認知的認知負載。
- **狀態完整性**：所有互動元件必須明確定義 6 種狀態（Default, Hover, Active, Focus-visible, Disabled, Loading）。

## 二、視覺層級與色彩規範（Tailwind CSS 4）
- 採用專案定義之 Design Tokens，避免隨意在元件內硬編碼 Hex 色值。
- 專案主色調以紫色 (`#B713FF`) 與漸層主調為核心，支援深色模式 (Dark Mode) 與淺色模式 (Light Mode)。
- 建立明確的視覺階層：優先以字重（Font Weight）與色彩對比度區分主次，避免隨意混用超過 3 種字級。
- 間距必須嚴格對齊 4px/8px 比例尺網格。

## 三、微互動手感 (Micro-interactions)
- 點擊互動元素需具備適當縮放回饋（如 `active:scale-95` 或 `active:scale-[0.98]`）。
- 結合專案現有之動畫庫（Framer Motion、GSAP）呈現流暢過渡，但須尊重使用者之無障礙減少動畫設定 (`prefers-reduced-motion`)。

## 四、無障礙底線（WCAG 2.2 AA）
- 互動目標尺寸在行動裝置上不得小於 44x44px。
- 純文字與背景對比度不得低於 4.5:1。
- 不得單純使用顏色傳達狀態（如紅色錯誤提示必須同時附帶文字訊息或警告圖示）。

## 五、自我審查清單
1. [ ] 是否支援鍵盤完整操作（Tab, Enter, Escape）？
2. [ ] 是否具備合適的加載骨架屏或即時操作回饋？
3. [ ] 響應式佈局是否在狹窄視窗（Mobile 360px）下仍無破版或水平溢出？

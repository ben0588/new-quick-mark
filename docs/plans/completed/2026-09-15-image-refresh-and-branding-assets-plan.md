# 品牌圖示補齊與卡片圖片即時刷新優化計畫 (Branding Assets & Image Refresh Plan)

## 📌 概述與背景
本計畫旨在解決 QuickMark 快標在卡片編輯過程中「重新解析/手動替換圖片後，卡片未即時刷新」的問題，並同步完成專案正式品牌識別圖標（PWA、Favicon、Apple Touch Icon、OG Image 及 Header 標誌）的替換與全站設定連動。

---

## 🔍 問題診斷與架構分析

### 1. 圖片保存後未即時刷新之根因
* **元兇**：卡片組件 (`RichGridCard`、`CompactGridCard`、`ListViewRow`) 內部定義了 `const [imgError, setImgError] = useState(false)`。若舊圖曾因不存在或失效觸發過 `onError`，`imgError` 便被鎖定在 `true`。
* **無重置機制**：當使用者於彈窗中解析新圖並保存至 IndexedDB 後，React 僅透過 props 更新傳入新的 `bookmark` 物件，但組件並未重新 mount，因此 `imgError` 依然為 `true`，持續顯示保底的 `<Globe />` 圖標，造成使用者感覺「延後更新或無效」。
* **防盜鏈問題 (Hotlinking)**：部分網站（如 Medium、Substack、各大新聞網）針對圖片設定了 Referrer 防盜鏈。若前端未加 `referrerPolicy="no-referrer"`，載入時會收到 403 Forbidden 再次觸發 `onError`。
* **DOM Key 快取**：原本列表迴圈僅使用 `key={bookmark.id}`，當項目內容更新時，React 可能復用 DOM 節點導致圖片載入事件未重新觸發。

### 2. 工具類網站的 SSR 架構考量
* **確認免 SSR 原則**：QuickMark 採 **Local-First（本機離線優先）** 設計，所有書籤資料均存於使用者瀏覽器的 IndexedDB。
* **無伺服器資料庫**：伺服器於 SSR 階段無從取得使用者的本機書籤，且個人書籤為私密資產（robots 已設為 `index: false, follow: false`），因此「保存的書籤內容」維持 CSR (Client-Side Rendering) 處理是最安全且架構最正確的做法。

---

## 🛠️ 執行成果與變更明細

### 1. 卡片圖片即時刷新與防盜鏈優化
* **自動狀態重置 (`useEffect`)**：
  在 [RichGridCard.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/components/cards/RichGridCard.tsx)、[CompactGridCard.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/components/cards/CompactGridCard.tsx) 與 [ListViewRow.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/components/cards/ListViewRow.tsx) 中加入 `useEffect`，監聽 `[bookmark.image, bookmark.updatedAt]` 與 `[bookmark.favicon, bookmark.updatedAt]`，只要資料變更即自動重置 `imgError` 與 `faviconError`。
* **加入防盜鏈標頭**：
  為所有卡片及 [BookmarkModal.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/components/BookmarkModal.tsx) 的 `<img>` 補上 `referrerPolicy="no-referrer"` 與 `loading="lazy"`。
* **精準列表 Key**：
  在 [app/page.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/app/page.tsx) 將三重視圖的 `key` 改為 `${bookmark.id}-${bookmark.updatedAt || 0}`，保證編輯存檔後立即重新渲染節點。

### 2. 全套品牌圖示資源補齊與驗證
* **靜態檔案清單**：
  - `app/favicon.ico` (1.06 KB)：多尺寸分頁圖示，覆蓋原先 Next.js 預設檔案。
  - `public/logo.svg` (737 B)：曜石黑背景與現代書籤打勾向量圖標。
  - `public/apple-touch-icon.png` (4.65 KB)：iOS 180x180 滿版圖示。
  - `public/icon-192.png` (5.15 KB)：PWA 標準捷徑圖示。
  - `public/icon-512.png` (12.7 KB)：PWA 高解析度與 Splash 啟動圖示。
  - `public/og-image.png` (1.2 MB)：社群分享卡片預覽封面大圖 (1200x630)。
* **程式碼連動**：
  - [app/layout.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/app/layout.tsx)：完善陣列式 `icons` 與 `manifest: "/manifest.webmanifest"` 宣告。
  - [components/layout/Header.tsx](file:///c:/Users/user/Desktop/各式資料保存/個人筆記/功能作品區/next-quick-mark/components/layout/Header.tsx)：品牌 Logo 正式切換為原生 `next/image` 載入 `/logo.svg`。

---

## 🎯 驗證結論
- 實測卡片重新解析或更換圖片後，點擊保存**即時呈現新圖片**，不再有延後或停留在 Globe 圖標的情況。
- 所有靜態圖片連結路徑正確，無 404 或壞鏈。
- 專案架構符合 Local-First 與零 Cookie 隱私原則。

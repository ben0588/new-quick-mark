# Layout 重構（Header + 永遠釘底 Footer）與 /privacy 隱私權頁面實作計畫

本計畫依據 `/grill-me` 訪談結果，規劃將 `Header` 與 `Footer` 統一整合至全域 `app/layout.tsx`，透過 `BookmarkContext` 進行全域狀態解耦，實現無論頁面內容多寡，底部 `Footer` 永遠穩定釘底；同時依照 `docs/DESIGN.md` 規範打造 `/privacy` 隱私權承諾頁面。

---

## 一、 核心需求與架構設計

### 1. 永遠釘底版面架構 (Sticky / Pinned Layout Shell)
- 在 `app/layout.tsx` 中建立標準 Flex Column 容器：
  ```tsx
  <body className="bg-background text-foreground flex min-h-screen flex-col">
    <ThemeProvider>
      <BookmarkProvider>
        <Header />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <Analytics />
      </BookmarkProvider>
    </ThemeProvider>
  </body>
  ```
- `main` 設定 `flex-1 flex flex-col`，當內容較少（如空狀態或短頁面）時自動撐滿剩餘空間；`Footer` 設定 `mt-auto shrink-0`，保證永遠位於視窗最下方，且長內容時隨滾動正常排列在最底部，不遮擋、不擠壓內容。

### 2. 狀態共享與子頁面 Header 適配 (`BookmarkContext`)
- 建立 `contexts/BookmarkContext.tsx`：
  - 管理全域搜尋關鍵字 (`searchQuery`, `setSearchQuery`)
  - 管理檢視模式 (`viewMode`, `setViewMode`)
  - 管理排序選項 (`sortOption`, `setSortOption`)
  - 管理彈窗觸發事件（新增書籤、標籤管理、備份還原）
  - 管理書籤總數 (`totalBookmarks`, `setTotalBookmarks`)
- `Header.tsx` 適配不同路徑：
  - 透過 `usePathname()` 偵測路徑：
    - **首頁 (`/`)**：渲染完整的 Logo、搜尋輸入框、主題切換 (☀️/🌙)、三重視圖切換、排序下拉、標籤管理、備份與新增書籤按鈕。
    - **隱私權頁面 (`/privacy`)**：自動簡化為 Logo、快標徽章、主題切換 (☀️/🌙) 與「返回首頁」按鈕，避免無關的搜尋與彈窗操作。

### 3. Footer 元件文案更新 (`components/Footer.tsx`)
- 採極簡單行風格：
  - `© 2026 QuickMark 快標`
  - `•`
  - `<Link href="/privacy">隱私權承諾</Link>`
  - `•`
  - `本地離線儲存 (Local-first)`
  - `•`
  - `Crafted by @ben0588` (連結至作者 GitHub)
- 支援行動裝置安全邊界 `pb-[env(safe-area-inset-bottom,0.75rem)]`。

### 4. 隱私權承諾頁面 (`app/privacy/page.tsx`)
- 遵循 `docs/DESIGN.md` Webflow 曜石黑與極簡畫布規範：
  - 頂部 Hero：Uppercase Eyebrow `PRIVACY PROMISE` + Display Title `隱私權承諾` + 說明。
  - 4 大核心承諾卡片（採用 `rounded-md` (8px)、1px 邊框、極簡 Icon）：
    1. **100% 本地優先儲存 (IndexedDB)**：所有書籤與標籤完整保存於用戶裝置，絕不上傳至外部伺服器。
    2. **OpenGraph 即時代理不留痕**：解析網址 meta 資訊時僅為轉發代理，伺服器不儲存、不記錄任何網址歷程。
    3. **零追蹤 Cookie 與完全數據主權**：不使用廣告或追蹤 Cookie，支援隨時以 JSON 完整匯出與本機清空。
    4. **匿名流量與造訪人次統計 (Vercel Web Analytics)**：
       - **無第三方 Cookie**：不使用任何 Cookie，僅透過請求雜湊 (Request Hash) 計算匿名造訪。
       - **不綁定 IP 與個人身份**：數據點完全匿名，不與任何個人或原始 IP 關聯。
       - **24 小時自動銷毀**：訪客工作階段生命週期最多保留 24 小時即自動捨棄，絕不永久儲存。
       - **完全透明與合規**：僅收集瀏覽量、引薦來源、裝置與粗略地理區域（國家/城市），遵循全球資料隱私權規範。
       - 附帶官方文件參照：[Vercel Web Analytics Privacy and Compliance 官方政策](https://vercel.com/docs/analytics/privacy-policy)。
  - 底部提供顯眼的「返回書籤庫」CTA 按鈕。

### 5. Sitemap 同步 (`app/sitemap.ts`)
- 將 `/privacy` 加入 sitemap 陣列（priority: 0.5）。

---

## 二、 檔案變更清單 (Proposed Changes)

| 類型 | 檔案路徑 | 說明 |
| :--- | :--- | :--- |
| **[NEW]** | `contexts/BookmarkContext.tsx` | 提供全域書籤介面狀態共享與彈窗事件派發 |
| **[MODIFY]** | `components/Header.tsx` | 連結 `BookmarkContext`，並支援 `/privacy` 簡約返回模式 |
| **[MODIFY]** | `components/Footer.tsx` | 更新為 QuickMark 文案，保持永遠釘底樣式 |
| **[MODIFY]** | `app/layout.tsx` | 引入 `BookmarkProvider`、`Header`、`Footer`，構成全域 App Shell |
| **[MODIFY]** | `app/page.tsx` | 移除重疊的 `<Header>`，改自 `BookmarkContext` 讀取/同步狀態 |
| **[NEW]** | `app/privacy/page.tsx` | 依據 `docs/DESIGN.md` 打造之隱私權承諾頁面 |
| **[MODIFY]** | `app/sitemap.ts` | 增加 `/privacy` 路徑宣告 |
| **[MODIFY]** | `docs/CHANGELOG.md` | 記錄本次版面結構重構與隱私權頁面實作 |

---

## 三、 驗證計畫 (Verification Plan)

1. **靜態與型別檢查**：
   - 執行 `C:\nvm4w\nodejs\npm.cmd run lint` 確保 0 錯誤、0 警告。
   - 執行 `C:\nvm4w\nodejs\npm.cmd run build` 驗證路由 `/` 與 `/privacy` 成功編譯為靜態頁面。
2. **瀏覽器實測驗證**：
   - 驗證首頁空狀態與多書籤狀態下，`Footer` 均保持在視窗最下方，不被擠壓、不遮擋。
   - 點擊 Footer 的「隱私權承諾」連結，平滑跳轉至 `/privacy`。
   - 驗證 `/privacy` 頁面之 Header 自動簡化為「Logo + 主題切換 + 返回首頁按鈕」。
   - 測試 `/privacy` 頁面在深淺主題下樣式皆完美符合 `docs/DESIGN.md`。
   - 點擊返回首頁按鈕，確認回到 `/` 且書籤狀態完整如初。

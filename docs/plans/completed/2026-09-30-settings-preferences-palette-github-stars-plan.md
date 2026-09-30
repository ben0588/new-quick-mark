# QuickMark 設定中心、描述自動翻譯、標籤調色盤與 GitHub 星星數功能實作計畫書

> **專案版本**：v2.1  
> **建立日期**：2026-09-30  
> **狀態**：已完成 (Completed & Production Ready - 2026-09-30)  
> **優先級**：P1 (核心體驗升級與視覺微互動)  
> **負責團隊**：QuickMark 開發團隊  
> **關聯總藍圖**：[docs/plans/ROADMAP.md](../ROADMAP.md) ｜ [docs/DESIGN.md](../../DESIGN.md)

---

## 📌 企劃背景與核心痛點

QuickMark 在完成 v2.0 多語系（i18n）與全域版面優化後，使用者在日常高頻書籤管理中浮現出以下四個核心體驗痛點：

1. **手動翻譯負擔**：當加入外文（英文、日文等）網站時，抓取到的描述均為外語，使用者每次都需額外手動翻譯成繁體中文，流程中斷繁瑣。
2. **頂部導覽列按鈕分散**：備份與還原功能獨立為單一按鈕，隨未來偏好設定擴充，按鈕會過於擁擠，缺乏統一的「設定管理中心」。
3. **標籤顏色受限於 5 色**：當標籤數量超過 5~6 個時，色彩重複導致視覺分類敏銳度驟降，亟需支援自訂全色域與高質感色票。
4. **GitHub 專案缺乏熱度識別**：收錄 GitHub 開源專案時，無法直觀看到該專案的受歡迎程度（Star 星星數），且卡片右上角缺乏更具層次的資訊與微互動。

---

## 🏛️ 架構決策與訪談定案（Grill-me 結論）

經過架構審查與需求對齊訪談，確認以下架構方案：

### 1. 齒輪設定中心 (`SettingsModal`)
- **入口整併**：頂部 Header 的「備份與還原 (Database 圖示)」按鈕替換為現代齒輪圖示 (`Settings` from lucide-react) 的「設定」按鈕。
- **雙分頁架構**：
  - **分頁 1【偏好設定 (Preferences)】**：
    - 「自動翻譯描述為繁體中文」開關（附帶詳細說明與即時儲存提示）。
    - 預留未來偏好擴充項目（如預設檢視模式、開啟新分頁行為等）。
  - **分頁 2【資料備份與還原 (Backup & Restore)】**：
    - 完整收納現有 JSON 備份匯出、JSON 增量/清空覆蓋匯入、精選示範資料重設、以及本地儲存容量/書籤總數統計。
- **標籤管理**：維持獨立按鈕（`Tags` 圖示），確保標籤的高頻管理效率不被深藏。

### 2. 描述自動翻譯成繁體中文
- **後端端點**：新增 `/api/translate`，利用免金鑰 Google 翻譯服務端代理（`client=gtx`, `sl=auto`, `tl=zh-TW`），包含 5 秒 Timeout 防呆與錯誤保底降級。
- **持久化儲存**：在 IndexedDB (`lib/storage.ts`) 增加 `quickmark_preferences`，預設 `{ autoTranslateDescription: false }`。
- **連動體驗**：
  - 當設定開啟時，在 `BookmarkModal` 爬取中繼資料成功後，若描述包含非繁中文字，自動背景呼叫翻譯並填入描述欄。
  - 在 `BookmarkModal` 描述輸入欄右上方增加「一鍵翻譯」按鈕（帶旋轉載入動畫），供使用者手動重試或在手動輸入時一鍵翻為繁體中文。

### 3. 標籤自訂顏色調色盤（零相依套件 + 原生自訂調色盤）
- **型別定義**：`TagColor = 'purple' | 'pink' | 'blue' | 'orange' | 'green' | 'default' | string`，完全向下相容既有 5 色與預設灰色，並支援任意 Hex 色碼（如 `#10b981`）。
- **樣式引擎 (`lib/metadata.ts`)**：
  - 提供 `getTagColorStyle(color: string)` 動態計算：
    - 預設 5 色維持 Webflow 曜石黑色彩規範與 CSS 變數。
    - 自訂 Hex 色碼自動生成符合對比度的半透明背景（`12%`）、邊框（`25%`）與文字顏色，選中狀態支援高對比白字。
- **調色盤 UI**：
  - 保留 Webflow 經典 5 色 + 預設灰色。
  - 擴充常用高質感色票（如翡翠綠 `#10b981`、天藍 `#0ea5e9`、靛藍 `#6366f1`、玫瑰紅 `#f43f5e`、琥珀黃 `#f59e0b`）。
  - 附帶原生「自訂色彩」按鈕（彩虹環形或吸管圖示，觸發 `<input type="color">`），讓使用者直接選取全色域或以吸管取色。

### 4. GitHub Repo 星星數抓取與右上角流暢切換
- **資料爬取端點**：
  - `/api/metadata` 在接收到網址時，若為 `github.com/:owner/:repo`，自動透過 GitHub 公開 API / 頁面中繼資料解析出該 Repository 的 `stargazers_count`（星星數）。
  - 回傳結構中增加 `githubStars?: number`。
- **資料儲存**：`BookmarkItem` 擴充 `githubStars?: number` 欄位，寫入本地儲存庫。
- **視覺與微互動**：
  - 格式化數字：例如 `1,250` -> `1.3k`、`24,800` -> `24.8k`。
  - **大卡與小卡右上角**：平時常駐呈現精美的金黃星星徽章（`★ 24.8k`，暗底半透明膠囊）。
  - **Hover 動態替換**：使用者滑鼠懸浮卡片時，星星徽章流暢淡出（`opacity-0`），由操作按鈕組（置頂、編輯、刪除）就位顯示，達到完全不遮擋、不擁擠的高級感。

---

## 📂 模組影響範圍與檔案清單

| 檔案路徑 | 修改性質 | 變更說明 |
| :--- | :---: | :--- |
| `types/bookmark.ts` | 修改 | `TagColor` 擴充支援字串色碼；`BookmarkItem` 與 `MetadataResponse` 增加 `githubStars`；新增 `UserPreferences` 介面。 |
| `lib/storage.ts` | 修改 | 新增 `STORAGE_KEYS.PREFERENCES`；提供 `getPreferences` / `savePreferences` 讀寫函式；備份資料格式相容擴充。 |
| `lib/metadata.ts` | 修改 | 新增 `getTagColorStyle` / `getTagColorMeta` 動態解析自訂色；新增 `formatNumberK` 數值簡化函式；新增精選擴充色票清單。 |
| `app/api/translate/route.ts` | 新增 | 提供免金鑰 Google 翻譯代理端點，接收 `{ text: string }` 回傳 `{ translated: string }`。 |
| `app/api/metadata/route.ts` | 修改 | 支援偵測 GitHub Repository 網址並獲取星星數。 |
| `components/SettingsModal.tsx` | 新增 | 現代化雙分頁設定彈窗（整合「偏好設定」與「資料備份與還原」）。 |
| `components/BackupModal.tsx` | 重構/淘汰 | 功能完整融入 `SettingsModal`，保持代碼簡潔不冗餘。 |
| `components/layout/Header.tsx` | 修改 | 將備份按鈕替換為齒輪設定按鈕，綁定開啟 `SettingsModal`。 |
| `contexts/BookmarkContext.tsx` | 修改 | 支援全域設定彈窗控制與偏好設定狀態共享。 |
| `components/BookmarkModal.tsx` | 修改 | 支援自動/手動翻譯描述為繁體中文；支援標籤自訂調色盤選色。 |
| `components/TagManagerModal.tsx` | 修改 | 標籤新增與編輯介面導入擴充色票與自訂原生選色器。 |
| `components/TagFilterBar.tsx` | 修改 | 套用 `getTagColorMeta`，確保自訂色彩標籤在過濾列正常渲染與高亮。 |
| `components/cards/RichGridCard.tsx` | 修改 | 右上角星星徽章常駐，Hover 時流暢淡出替換為操作按鈕組；標籤套用自訂樣式。 |
| `components/cards/CompactGridCard.tsx` | 修改 | 右上角支援星星數展示與 Hover 替換；標籤套用自訂樣式。 |
| `components/cards/ListViewRow.tsx` | 修改 | 標題旁呈現星星數徽章；標籤套用自訂樣式。 |
| `messages/zh-tw.json` & `en.json` | 修改 | 擴充設定中心、自動翻譯、GitHub 星星與調色盤之雙語翻譯字典。 |

---

## 🛠️ 分步實作時序 (Implementation Phases)

### 階段一：底層資料模型與 API 服務建立
1. 在 `types/bookmark.ts` 擴充 `TagColor`、`BookmarkItem.githubStars`、`UserPreferences`。
2. 在 `lib/storage.ts` 實作偏好設定讀寫邏輯（`getPreferences`、`savePreferences`）。
3. 建立 `app/api/translate/route.ts` 翻譯端點，具備超時控制與錯誤回退。
4. 更新 `app/api/metadata/route.ts`，偵測 `github.com/:owner/:repo` 並取得 star 數量。

### 階段二：標籤自訂調色盤與動態樣式引擎
1. 在 `lib/metadata.ts` 實作 `getTagColorMeta`，處理 Hex 轉半透明背景與邊框。
2. 擴充 `components/TagManagerModal.tsx`，加入高質感預設色票與隱藏式 `<input type="color">` 原生調色按鈕。
3. 同步支援在 `components/BookmarkModal.tsx` 建立新標籤時的調色功能。
4. 驗證 `TagFilterBar` 與三重視圖（`RichGridCard`, `CompactGridCard`, `ListViewRow`）對自訂色標籤之渲染效果。

### 階段三：齒輪設定中心 (`SettingsModal`) 與偏好持久化
1. 建立 `components/SettingsModal.tsx`，具備流暢切換之雙分頁（偏好設定、資料備份）。
2. 在「偏好設定」分頁實作「自動翻譯描述為繁體中文」Toggle 開關。
3. 將原本 `BackupModal` 內之 JSON 匯出、匯入、清除資料、示範資料等完整移植至備份分頁。
4. 更新 `contexts/BookmarkContext.tsx` 與 `components/layout/Header.tsx`，替換為齒輪按鈕並綁定彈窗。
5. 更新多語系字串字典檔（`messages/zh-tw.json` 與 `messages/en.json`）。

### 階段四：自動翻譯與 GitHub 星星卡片微互動
1. 在 `BookmarkModal` 串接偏好設定：若開啟自動翻譯，在抓取 Metadata 後若有英文/外文描述則自動翻譯；並提供描述框旁的「一鍵翻譯」按鈕。
2. 在 `RichGridCard`、`CompactGridCard` 與 `ListViewRow` 實作 GitHub 星星數徽章展示。
3. 實作大卡與小卡右上角之 Hover 動畫：平時常駐星星徽章，滑鼠懸浮時平滑淡出並展現操作按鈕組。

### 階段五：建置驗證與品質保證
1. 執行 `npm run lint` 與型別檢查，確保 TypeScript 型別與語法無錯誤。
2. 驗證深色（曜石黑）與淺色主題下的色盤對比度、按鈕位置與無跑版。
3. 測試無網路或翻譯 API 異常時之保底體驗。

---

## 🎯 驗收標準 (Acceptance Criteria)

- [x] **設定中心**：點擊導覽列齒輪圖示能開啟彈窗，在「偏好設定」與「資料備份」兩大分頁間順暢切換，備份功能完整可用。
- [x] **偏好設定**：開關「自動翻譯」後重新整理頁面，偏好狀態正確自 IndexedDB 恢復。
- [x] **自動翻譯**：
  - 輸入如 `https://github.com/facebook/react`，開啟自動翻譯時，描述自動轉換為繁體中文。
  - 描述輸入框旁的「一鍵翻譯」按鈕可手動觸發，翻譯期間有載入指示，完成後替換為繁體中文。
- [x] **標籤調色盤**：
  - 在標籤管理彈窗中，可點擊預設色票或利用原生調色盤挑選自訂顏色（如 `#06B6D4`）。
  - 新顏色在所有卡片模式與過濾列中皆能正確顯示，文字與背景保持高對比度。
  - 原有 5 色標籤外觀完全不受影響，向下相容。
- [x] **GitHub 星星數**：
  - 輸入 GitHub 專案網址時，卡片右上角正常顯示格式化星星數（如 `★ 24.5k`）。
  - 卡片 Hover 時星星徽章平滑淡出，操作按鈕組（置頂/編輯/刪除）正常顯示並可點擊。

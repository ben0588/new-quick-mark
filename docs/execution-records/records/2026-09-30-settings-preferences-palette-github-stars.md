# v2.1 設定中心、自動翻譯、自訂調色盤與 GitHub 星星數實作紀錄

> Last updated：2026-09-30 ｜ Status: done ｜ Type: code-change
> Author：ben0588

## Summary

1. **設定中心整合**：將原頂部導覽列獨立的「資料庫備份」按鈕與「偏好設定」整合成單一齒輪圖示按鈕 (`Settings` icon)，以雙分頁 Modal (`SettingsModal.tsx`) 同步管理偏好與備份。
2. **網站描述自動/手動繁中翻譯**：
   - 建立免金鑰後端翻譯代理端點 `/api/translate`，利用 Google 翻譯端點將描述翻譯為台灣常用繁體中文 (`zh-TW`)。
   - 偏好設定中可啟用「貼上網址自動翻譯描述」；`BookmarkModal` 亦提供一鍵手動翻譯按鈕。
3. **標籤自訂調色盤**：
   - 打破原先 5 種預設顏色限制，提供 11 種高質感精選色票與原生 `<input type="color">` 全色域調色盤（含吸管工具）。
   - 純前端動態色彩引擎計算 10% 背景透明度與 25% 邊框透明度，所有視圖及篩選膠囊自動適配，零外部肥大套件依賴。
4. **GitHub Repo 星星數與 Hover 微互動**：
   - `/api/metadata` 自動解析 GitHub 網址，優先透過 GitHub API（HTML 正則備援）抓取即時星數並格式化（如 `★ 232k`）。
   - 卡片右上角平時常駐金黃色半透明星數標章，游標 Hover 時星星平滑淡出、操作按鈕組平滑淡入。

## Changes

| Type | Path | Note |
| ---- | ---- | ---- |
| modify | `types/bookmark.ts` | 擴充 `TagColor` 支援任意 hex 字串；新增 `githubStars` 欄位；定義 `UserPreferences` 與備份型別 |
| modify | `lib/storage.ts` | 新增偏好設定本機儲存 (`quickmark_preferences`)，整合備份 JSON 匯入/匯出與示範資料星數 |
| modify | `lib/metadata.ts` | 導入 11 種精選調色盤、`getTagColorMeta` 動態色彩計算引擎與 `formatNumberK` 星數格式化 |
| new | `app/api/translate/route.ts` | Google 免金鑰繁中翻譯端點代理 |
| modify | `app/api/metadata/route.ts` | 偵測 GitHub 網址並擷取 `stargazers_count` |
| new | `components/SettingsModal.tsx` | 雙分頁（偏好設定 / 資料備份）設定中心元件 |
| modify | `components/layout/Header.tsx` | 將原 Database 按鈕替換為齒輪 Settings 按鈕 |
| modify | `app/[locale]/page.tsx` | 引入 `SettingsModal` 替換舊 `BackupModal` |
| modify | `components/BookmarkModal.tsx` | 整合自動翻譯、手動「翻譯成繁中」按鈕與動態標籤顏色 |
| modify | `components/TagManagerModal.tsx` | 整合 11 色色票 + 原生吸管調色盤，即時預覽自訂色彩 |
| modify | `components/TagFilterBar.tsx` | 套用 `getTagColorMeta` 呈現自訂色彩膠囊 |
| modify | `components/cards/RichGridCard.tsx` | 右上角常駐星星標章，Hover 平滑替換為操作按鈕；套用動態標籤色 |
| modify | `components/cards/CompactGridCard.tsx` | 右上角常駐星星標章，Hover 平滑替換為操作按鈕；套用動態標籤色 |
| modify | `components/cards/ListViewRow.tsx` | 顯示星數標章與動態標籤色 |
| modify | `messages/zh-tw.json` | 增補偏好設定、翻譯、調色盤與危險區多語系字典 |
| modify | `messages/en.json` | 增補英文多語系字典 |
| modify | `docs/CHANGELOG.md` | 新增 v2.1.0 版本發布說明 |
| new | `docs/plans/completed/2026-09-30-settings-preferences-palette-github-stars-plan.md` | 完成驗收並歸檔之實作計畫 |
| new | `docs/plans/completed/2026-09-16-custom-tag-color-palette.md` | 調色盤歷史提案歸檔 |

## Deviation from Spec

1. **調色盤套件選擇**：經評估 `react-color`、`colord` 等外部套件體積較大且與 React 19 / Next.js 16 可能有 SSR  hydration 相容問題，最終採「11 種精選預設色票 + 原生 `<input type="color">` 隱藏觸發全色域吸管」，達成零相依套件、效能極致、體驗流暢的最佳解。
2. **翻譯代理端點**：為避免瀏覽器端跨域 CORS 阻擋與直接暴露 Google 請求，採用 Next.js 伺服端 Route Handler (`/api/translate`) 進行中繼代理。

## Follow-up

- [x] ESLint 檢查通過（無任何 unused 變數與 hook 錯誤）
- [x] 雙語系切換正常無漏譯
- [x] 功能驗收通過

# 品牌圖示補齊與卡片圖片即時刷新優化

> Last updated：2026-09-15 ｜ Status: done ｜ Type: code-change
> Author：ben0588

## Summary

1. 解決卡片在編輯重新解析或手動更換圖片後，因 `imgError` 未重置導致畫面未即時刷新、停留在 Globe 圖標的延後更新問題。
2. 加入 `referrerPolicy="no-referrer"` 杜絕第三方外部網站防盜鏈（403 破圖）。
3. 全面替換並補齊品牌靜態圖示（Favicon, Logo SVG, Apple Touch Icon, PWA 192/512, OG Image），並將頂部導覽列 Header 品牌標誌切換為正式 `logo.svg`。

## Changes

| Type | Path | Note |
| ---- | ---- | ---- |
| modify | `components/cards/RichGridCard.tsx` | 新增 `useEffect` 監聽重置 `imgError`/`faviconError`，加 `referrerPolicy="no-referrer"` |
| modify | `components/cards/CompactGridCard.tsx` | 新增 `useEffect` 監聽重置 `faviconError`，加 `referrerPolicy="no-referrer"` |
| modify | `components/cards/ListViewRow.tsx` | 新增 `useEffect` 監聽重置 `faviconError`，加 `referrerPolicy="no-referrer"` |
| modify | `components/BookmarkModal.tsx` | 預覽圖片加入 `referrerPolicy="no-referrer"` |
| modify | `app/page.tsx` | 列表渲染 Key 加上 `bookmark.updatedAt` 確保即時觸發 DOM 重新繪製 |
| modify | `app/layout.tsx` | 強化陣列式 `icons` 與 `manifest.webmanifest` 宣告 |
| modify | `components/layout/Header.tsx` | 品牌 Logo 改用 `next/image` 載入正式 `/logo.svg` |
| modify | `docs/CHANGELOG.md` | 記錄本次新增與變更內容 |
| new | `docs/plans/completed/2026-09-15-image-refresh-and-branding-assets-plan.md` | 完整計畫與技術細節記錄 |

## Follow-up

-   [x] 驗證卡片圖片更換後立即刷新
-   [x] 驗證全站圖片路徑與連結無損壞

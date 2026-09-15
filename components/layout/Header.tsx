"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Search,
  X,
  LayoutGrid,
  Grid3X3,
  List,
  Tags,
  Database,
  Plus,
  ArrowUpDown,
  Sun,
  Moon,
  ArrowLeft,
} from "lucide-react";
import { SortOption } from "@/types/bookmark";
import { useTheme } from "@/components/ThemeProvider";
import { useBookmarkContext } from "@/contexts/BookmarkContext";

/**
 * QuickMark 全域頂部導覽列 (Header)
 *
 * 【設計說明】：
 * - 永久駐留於 app/layout.tsx 最頂端 (Sticky)，支援毛玻璃半透明背景與 1px 細邊框。
 * - 透過 usePathname() 自動判斷當前路由：
 *   - 首頁 (/)：展現完整全功能列（關鍵字搜尋、主題切換、三重視圖、排序規則、標籤/備份/新增按鈕）。
 *   - 子頁面 (/privacy 等)：自動簡化為「Logo + 主題切換 + 返回書籤庫」捷徑，避免無效操作干擾。
 */
export function Header() {
  const pathname = usePathname();
  // 透過正規化去除結尾斜線，完美相容 next.config.ts 中的 trailingSlash: true 配置
  const cleanPath = pathname ? pathname.replace(/\/+$/, "") : "";
  const isSubPage = cleanPath !== "" && cleanPath !== "/";

  // 主題切換狀態
  const { theme, toggleTheme } = useTheme();

  // 書籤共享狀態
  const {
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    sortOption,
    setSortOption,
    totalBookmarks,
    openAddModal,
    openTagModal,
    openBackupModal,
  } = useBookmarkContext();

  function handleClearSearch() {
    setSearchQuery("");
  }

  function handleSearchInput(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
  }

  function handleSortSelect(e: React.ChangeEvent<HTMLSelectElement>) {
    setSortOption(e.target.value as SortOption);
  }

  return (
    <header className="bg-background/95 border-border sticky top-0 z-30 w-full border-b backdrop-blur-md transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* 品牌標誌與名稱 */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-sm shadow-xs transition-opacity group-hover:opacity-90">
              <Image
                src="/logo.svg"
                alt="QuickMark"
                width={36}
                height={36}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-foreground text-lg font-semibold tracking-tight">
                  QuickMark
                </span>
                <span className="bg-muted text-muted-foreground border-border rounded-sm border px-1.5 py-0.5 text-xs font-medium">
                  快標
                </span>
                {!isSubPage && (
                  <span className="text-muted-foreground hidden font-mono text-[11px] lg:inline">
                    {totalBookmarks} 個保存
                  </span>
                )}
              </div>
            </div>
          </Link>

          {/* 子頁面（例如 /privacy）：簡潔版右側導覽 */}
          {isSubPage ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* 主題切換 */}
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === "dark"
                    ? "切換為淺色模式 (Light)"
                    : "切換為深色模式 (Dark)"
                }
                className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs font-medium transition-all active:scale-95 sm:px-2.5"
              >
                {theme === "dark" ? (
                  <Moon className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-purple)]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-orange)]" />
                )}
                <span className="hidden text-[11px] sm:inline">
                  {theme === "dark" ? "深色" : "淺色"}
                </span>
              </button>

              {/* 返回首頁按鈕 */}
              <Link
                href="/"
                className="bg-primary text-primary-foreground flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium shadow-xs transition-all hover:opacity-90 active:scale-95 sm:px-4 sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 stroke-[2]" />
                <span>返回首頁</span>
              </Link>
            </div>
          ) : (
            /* 首頁 (/)：完整操作功能列 */
            <>
              {/* 全域即時關鍵字搜尋框 */}
              <div className="mx-2 max-w-md flex-1">
                <div className="relative flex w-full items-center">
                  <Search className="text-muted-foreground pointer-events-none absolute left-3 h-4 w-4 stroke-[1.8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchInput}
                    placeholder="搜尋書籤標題、描述或網址..."
                    className="bg-muted text-foreground placeholder:text-muted-foreground border-border focus:ring-foreground focus:border-foreground h-9 w-full rounded-sm border pr-8 pl-9 text-sm transition-all focus:ring-1 focus:outline-hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="text-muted-foreground hover:text-foreground absolute right-2.5 cursor-pointer rounded-sm p-1 transition-all active:scale-95"
                      aria-label="清除搜尋"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2]" />
                    </button>
                  )}
                </div>
              </div>

              {/* 右側操作控制區 */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* 雙段式深淺主題切換按鈕（位於檢視模式左側） */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={
                    theme === "dark"
                      ? "切換為淺色模式 (Light)"
                      : "切換為深色模式 (Dark)"
                  }
                  className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs font-medium transition-all active:scale-95 sm:px-2.5"
                >
                  {theme === "dark" ? (
                    <Moon className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-purple)]" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-orange)]" />
                  )}
                  <span className="hidden text-[11px] xl:inline">
                    {theme === "dark" ? "深色" : "淺色"}
                  </span>
                </button>

                {/* 三重視圖切換組 (大卡 / 緊湊小卡 / 清單列表) */}
                <div className="bg-muted border-border hidden items-center rounded-sm border p-0.5 md:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("rich-grid")}
                    title="大卡網格檢視"
                    className={`cursor-pointer rounded-sm p-1.5 transition-all active:scale-95 ${
                      viewMode === "rich-grid"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4 stroke-[1.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("compact-grid")}
                    title="緊湊小卡檢視"
                    className={`cursor-pointer rounded-sm p-1.5 transition-all active:scale-95 ${
                      viewMode === "compact-grid"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Grid3X3 className="h-4 w-4 stroke-[1.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    title="清單列表檢視"
                    className={`cursor-pointer rounded-sm p-1.5 transition-all active:scale-95 ${
                      viewMode === "list"
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <List className="h-4 w-4 stroke-[1.8]" />
                  </button>
                </div>

                {/* 排序規則下拉選單 */}
                <div className="relative hidden items-center lg:flex">
                  <ArrowUpDown className="text-muted-foreground pointer-events-none absolute left-2.5 h-3.5 w-3.5 stroke-[1.8]" />
                  <select
                    value={sortOption}
                    onChange={handleSortSelect}
                    className="bg-muted text-foreground border-border focus:border-foreground h-9 cursor-pointer appearance-none rounded-sm border pr-7 pl-8 text-xs font-medium focus:outline-hidden"
                  >
                    <option value="newest">最新建立</option>
                    <option value="oldest">最早建立</option>
                    <option value="most-clicked">最多點擊</option>
                    <option value="title-az">標題 A-Z</option>
                  </select>
                </div>

                {/* 標籤管理抽屜觸發按鈕 */}
                <button
                  type="button"
                  onClick={openTagModal}
                  title="標籤管理"
                  className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-all active:scale-95 sm:px-3"
                >
                  <Tags className="text-muted-foreground h-3.5 w-3.5 stroke-[1.8]" />
                  <span className="hidden sm:inline">標籤</span>
                </button>

                {/* 備份與還原彈窗觸發按鈕 */}
                <button
                  type="button"
                  onClick={openBackupModal}
                  title="備份與還原"
                  className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-all active:scale-95 sm:px-3"
                >
                  <Database className="text-muted-foreground h-3.5 w-3.5 stroke-[1.8]" />
                  <span className="hidden sm:inline">備份</span>
                </button>

                {/* 主要行動 CTA：「+ 新增書籤」 */}
                <button
                  type="button"
                  onClick={openAddModal}
                  className="bg-primary text-primary-foreground flex h-9 cursor-pointer items-center gap-1.5 rounded-sm px-3 text-xs font-medium shadow-xs transition-all hover:opacity-90 active:scale-95 sm:px-4 sm:text-sm"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span className="xs:inline hidden">新增書籤</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

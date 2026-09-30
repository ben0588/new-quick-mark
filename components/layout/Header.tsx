"use client";

import React, { useTransition } from "react";
import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import {
  Search,
  X,
  LayoutGrid,
  Grid3X3,
  List,
  Tags,
  Settings,
  Plus,
  ArrowUpDown,
  Sun,
  Moon,
  ArrowLeft,
  Globe,
} from "lucide-react";
import { SortOption } from "@/types/bookmark";
import { useTheme } from "@/components/ThemeProvider";
import { useBookmarkContext } from "@/contexts/BookmarkContext";

/**
 * QuickMark 全域頂部導覽列 (Header)
 *
 * 【設計說明】：
 * - 永久駐留於頂端 (Sticky)，支援毛玻璃半透明背景與 1px 細邊框。
 * - 透過 next-intl 的 usePathname() 自動判斷當前路由：
 *   - 首頁 (/)：展現完整全功能列（關鍵字搜尋、主題切換、語系切換、三重視圖、排序規則、標籤/備份/新增按鈕）。
 *   - 子頁面 (/privacy 等)：自動簡化為「Logo + 主題切換 + 語系切換 + 返回書籤庫」捷徑。
 */
export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const isSubPage = pathname !== "/" && pathname !== "";
  const [, startTransition] = useTransition();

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
    openSettingsModal,
  } = useBookmarkContext();

  /**
   * 清除搜尋輸入框內容並重設全域搜尋關鍵字
   */
  function handleClearSearch() {
    setSearchQuery("");
  }

  /**
   * 監聽搜尋輸入框變更並同步更新全域搜尋關鍵字
   * @param {React.ChangeEvent<HTMLInputElement>} e 輸入事件物件
   */
  function handleSearchInput(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
  }

  /**
   * 處理排序下拉選單切換，更新全域排序偏好
   * @param {React.ChangeEvent<HTMLSelectElement>} e 選擇變更事件物件
   */
  function handleSortSelect(e: React.ChangeEvent<HTMLSelectElement>) {
    setSortOption(e.target.value as SortOption);
  }

  /**
   * 雙向切換語系 (zh-tw <-> en)，並無刷新更新當前路由
   */
  function handleToggleLanguage() {
    const nextLocale = locale === "zh-tw" ? "en" : "zh-tw";
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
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
                  {t("Common.title")}
                </span>
                <span className="bg-muted text-muted-foreground border-border inline-flex w-10 items-center justify-center rounded-sm border py-0.5 text-xs font-medium">
                  {t("Common.badge")}
                </span>
                {!isSubPage && (
                  <span className="text-muted-foreground hidden font-mono text-[11px] lg:inline">
                    {totalBookmarks}
                  </span>
                )}
              </div>
            </div>
          </Link>

          {/* 子頁面（例如 /privacy）：簡潔版右側導覽 */}
          {isSubPage ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* 語系切換 */}
              <button
                type="button"
                onClick={handleToggleLanguage}
                title={t("Common.language")}
                className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 w-16 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 text-xs font-medium transition-all active:scale-95"
              >
                <Globe className="text-primary h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
                <span className="font-mono text-[11px] font-semibold whitespace-nowrap">
                  {locale === "zh-tw"
                    ? t("Common.enShort")
                    : t("Common.zhTwShort")}
                </span>
              </button>

              {/* 主題切換 */}
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === "dark"
                    ? t("Common.themeLight")
                    : t("Common.themeDark")
                }
                className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 w-[68px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border text-xs font-medium transition-all active:scale-95"
              >
                {theme === "dark" ? (
                  <Moon className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-purple)]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-orange)]" />
                )}
                <span className="w-7 text-center text-[11px]">
                  {theme === "dark"
                    ? t("Common.themeDark")
                    : t("Common.themeLight")}
                </span>
              </button>

              {/* 返回首頁按鈕 */}
              <Link
                href="/"
                className="bg-primary text-primary-foreground flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium shadow-xs transition-all hover:opacity-90 active:scale-95 sm:px-4 sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 stroke-[2]" />
                <span>{locale === "zh-tw" ? "返回首頁" : "Back to Home"}</span>
              </Link>
            </div>
          ) : (
            /* 首頁 (/)：完整操作功能列 */
            <>
              {/* 全域即時關鍵字搜尋框 */}
              <div className="mx-2 max-w-md min-w-[160px] flex-1">
                <div className="relative flex w-full items-center">
                  <Search className="text-muted-foreground pointer-events-none absolute left-3 h-4 w-4 stroke-[1.8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchInput}
                    placeholder={t("Common.searchPlaceholder")}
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
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {/* 語系切換器 */}
                <button
                  type="button"
                  onClick={handleToggleLanguage}
                  title={t("Common.language")}
                  className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 w-16 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 text-xs font-medium transition-all active:scale-95"
                >
                  <Globe className="text-primary h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
                  <span className="font-mono text-[11px] font-semibold whitespace-nowrap">
                    {locale === "zh-tw"
                      ? t("Common.enShort")
                      : t("Common.zhTwShort")}
                  </span>
                </button>

                {/* 雙段式深淺主題切換按鈕 */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={
                    theme === "dark"
                      ? t("Common.themeLight")
                      : t("Common.themeDark")
                  }
                  className="bg-muted hover:bg-card text-card-foreground border-border flex h-9 w-[68px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border text-xs font-medium transition-all active:scale-95"
                >
                  {theme === "dark" ? (
                    <Moon className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-purple)]" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 stroke-[1.8] text-[var(--color-accent-orange)]" />
                  )}
                  <span className="w-7 text-center text-[11px]">
                    {theme === "dark"
                      ? t("Common.themeDark")
                      : t("Common.themeLight")}
                  </span>
                </button>

                {/* 三重視圖切換組 (大卡 / 緊湊小卡 / 清單列表) */}
                <div className="bg-muted border-border hidden items-center rounded-sm border p-0.5 md:flex">
                  <button
                    type="button"
                    onClick={() => setViewMode("rich-grid")}
                    title={t("ViewModes.rich")}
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
                    title={t("ViewModes.compact")}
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
                    title={t("ViewModes.list")}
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
                    className="bg-muted text-foreground border-border focus:border-foreground h-9 w-[132px] cursor-pointer appearance-none rounded-sm border pr-7 pl-8 text-xs font-medium focus:outline-hidden"
                  >
                    <option value="newest">{t("Sort.newest")}</option>
                    <option value="oldest">{t("Sort.oldest")}</option>
                    <option value="most-clicked">
                      {t("Sort.mostClicked")}
                    </option>
                    <option value="title-az">{t("Sort.titleAz")}</option>
                  </select>
                </div>

                {/* 標籤管理抽屜觸發按鈕 */}
                <button
                  type="button"
                  onClick={openTagModal}
                  title={t("Common.manageTags")}
                  className="bg-muted hover:bg-card text-card-foreground border-border hidden h-9 w-[94px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border text-xs font-medium transition-all active:scale-95 sm:flex"
                >
                  <Tags className="text-muted-foreground h-3.5 w-3.5 stroke-[1.8]" />
                  <span>{t("Common.manageTags")}</span>
                </button>

                {/* 設定中心（偏好與備份）彈窗觸發按鈕 */}
                <button
                  type="button"
                  onClick={() => openSettingsModal()}
                  title={t("Common.settings")}
                  className="bg-muted hover:bg-card text-card-foreground border-border hidden h-9 w-[80px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border text-xs font-medium transition-all active:scale-95 sm:flex"
                >
                  <Settings className="text-muted-foreground h-3.5 w-3.5 stroke-[1.8]" />
                  <span>{t("Common.settings")}</span>
                </button>

                {/* 主要行動 CTA：「+ 新增書籤」 */}
                <button
                  type="button"
                  onClick={openAddModal}
                  className="bg-primary text-primary-foreground flex h-9 cursor-pointer items-center gap-1.5 rounded-sm px-3 text-xs font-medium shadow-xs transition-all hover:opacity-90 active:scale-95 sm:px-4 sm:text-sm"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span className="xs:inline hidden">
                    {t("Common.addBookmark")}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

'use client';

import React from 'react';
import {
  BookmarkCheck,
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
} from 'lucide-react';
import { ViewMode, SortOption } from '@/types/bookmark';
import { useTheme } from '@/components/ThemeProvider';

interface HeaderProps {
  /** 搜尋輸入框當前文字 */
  searchQuery: string;
  /** 搜尋文字變更時的回調函式 */
  onSearchChange: (query: string) => void;
  /** 目前選用的檢視模式 ('rich-grid' | 'compact-grid' | 'list') */
  viewMode: ViewMode;
  /** 切換檢視模式時的回調函式 */
  onViewModeChange: (mode: ViewMode) => void;
  /** 目前選用的排序規則 ('newest' | 'oldest' | 'most-clicked' | 'title-az') */
  sortOption: SortOption;
  /** 切換排序規則時的回調函式 */
  onSortOptionChange: (sort: SortOption) => void;
  /** 開啟「新增書籤」彈窗的回調函式 */
  onOpenAddModal: () => void;
  /** 開啟「標籤管理」彈窗的回調函式 */
  onOpenTagModal: () => void;
  /** 開啟「備份與還原」彈窗的回調函式 */
  onOpenBackupModal: () => void;
  /** 系統中現存的書籤總數 */
  totalBookmarks: number;
}

/**
 * 頂部全域導覽列元件 (Header)
 *
 * 【功能說明】：
 * - 固定於畫面頂端 (Sticky)，支援毛玻璃磨砂半透明效果與微光細線。
 * - 整合 Logo 字標、即時關鍵字搜尋框、三種檢視視圖切換按鈕、排序下拉選單。
 * - 提供三段式主題切換（系統 / 淺色 / 深色）。
 * - 提供快速前往「標籤管理」、「備份還原」與主 CTA「+ 新增書籤」。
 */
export function Header({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  sortOption,
  onSortOptionChange,
  onOpenAddModal,
  onOpenTagModal,
  onOpenBackupModal,
  totalBookmarks,
}: HeaderProps) {
  // 自 ThemeProvider 取得雙向主題狀態與切換函式 (預設 light，點擊切換 dark)
  const { theme, toggleTheme } = useTheme();

  /**
   * 清除目前搜尋關鍵字
   */
  function handleClearSearch() {
    onSearchChange('');
  }

  /**
   * 監聽搜尋輸入框輸入變更
   */
  function handleSearchInput(e: React.ChangeEvent<HTMLInputElement>) {
    onSearchChange(e.target.value);
  }

  /**
   * 處理排序選項變更
   */
  function handleSortSelect(e: React.ChangeEvent<HTMLSelectElement>) {
    onSortOptionChange(e.target.value as SortOption);
  }

  return (
    <header className="sticky top-0 z-30 w-full bg-background/95 backdrop-blur-md border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* 品牌標誌與名稱 */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-sm bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
              <BookmarkCheck className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground text-lg tracking-tight">QuickMark</span>
                <span className="text-xs px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground font-medium border border-border">
                  快標
                </span>
                <span className="text-[11px] font-mono text-muted-foreground hidden lg:inline">
                  {totalBookmarks} 個保存
                </span>
              </div>
            </div>
          </div>

          {/* 全域即時關鍵字搜尋框 */}
          <div className="flex-1 max-w-md mx-2">
            <div className="relative flex items-center w-full">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none stroke-[1.8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInput}
                placeholder="搜尋書籤標題、描述或網址..."
                className="w-full h-9 pl-9 pr-8 bg-muted text-foreground placeholder:text-muted-foreground rounded-sm border border-border text-sm focus:outline-hidden focus:ring-1 focus:ring-foreground focus:border-foreground transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-2.5 p-1 rounded-sm text-muted-foreground hover:text-foreground active:scale-95 transition-all"
                  aria-label="清除搜尋"
                >
                  <X className="w-3.5 h-3.5 stroke-[2]" />
                </button>
              )}
            </div>
          </div>

          {/* 右側操作控制區 */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 雙段式深淺主題切換按鈕（預設淺色，點擊直接切換深色，位於檢視模式左側） */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? '切換為淺色模式 (Light)' : '切換為深色模式 (Dark)'}
              className="h-9 px-2 sm:px-2.5 bg-muted hover:bg-card text-card-foreground border border-border rounded-sm text-xs font-medium flex items-center gap-1.5 active:scale-95 transition-all"
            >
              {theme === 'dark' ? (
                <Moon className="w-3.5 h-3.5 stroke-[1.8] text-[var(--color-accent-purple)]" />
              ) : (
                <Sun className="w-3.5 h-3.5 stroke-[1.8] text-[var(--color-accent-orange)]" />
              )}
              <span className="hidden xl:inline text-[11px]">
                {theme === 'dark' ? '深色' : '淺色'}
              </span>
            </button>

            {/* 三重視圖切換組 (大卡 / 緊湊小卡 / 清單列表) */}
            <div className="hidden md:flex items-center p-0.5 bg-muted rounded-sm border border-border">
              <button
                type="button"
                onClick={() => onViewModeChange('rich-grid')}
                title="大卡網格檢視"
                className={`p-1.5 rounded-sm transition-all active:scale-95 ${
                  viewMode === 'rich-grid'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LayoutGrid className="w-4 h-4 stroke-[1.8]" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('compact-grid')}
                title="緊湊小卡檢視"
                className={`p-1.5 rounded-sm transition-all active:scale-95 ${
                  viewMode === 'compact-grid'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Grid3X3 className="w-4 h-4 stroke-[1.8]" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                title="清單列表檢視"
                className={`p-1.5 rounded-sm transition-all active:scale-95 ${
                  viewMode === 'list'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="w-4 h-4 stroke-[1.8]" />
              </button>
            </div>

            {/* 排序規則下拉選單 */}
            <div className="relative hidden lg:flex items-center">
              <ArrowUpDown className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none stroke-[1.8]" />
              <select
                value={sortOption}
                onChange={handleSortSelect}
                className="h-9 pl-8 pr-7 bg-muted text-foreground rounded-sm border border-border text-xs font-medium appearance-none focus:outline-hidden focus:border-foreground cursor-pointer"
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
              onClick={onOpenTagModal}
              title="標籤管理"
              className="h-9 px-2.5 sm:px-3 bg-muted hover:bg-card text-card-foreground border border-border rounded-sm text-xs font-medium flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Tags className="w-3.5 h-3.5 stroke-[1.8] text-muted-foreground" />
              <span className="hidden sm:inline">標籤</span>
            </button>

            {/* 備份與還原彈窗觸發按鈕 */}
            <button
              type="button"
              onClick={onOpenBackupModal}
              title="備份與還原"
              className="h-9 px-2.5 sm:px-3 bg-muted hover:bg-card text-card-foreground border border-border rounded-sm text-xs font-medium flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Database className="w-3.5 h-3.5 stroke-[1.8] text-muted-foreground" />
              <span className="hidden sm:inline">備份</span>
            </button>

            {/* 主要行動 CTA：「+ 新增書籤」 */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="h-9 px-3 sm:px-4 bg-primary text-primary-foreground rounded-sm text-xs sm:text-sm font-medium flex items-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[2]" />
              <span>新增書籤</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

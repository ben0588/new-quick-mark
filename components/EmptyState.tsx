'use client';

import React from 'react';
import { Bookmark, Sparkles, Plus, SearchX } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface EmptyStateProps {
  /** 是否為搜尋過濾後查無資料的狀態（true 代表搜尋無結果，false 代表資料庫整體為空） */
  isSearchEmpty: boolean;
  /** 使用者目前鍵入的搜尋關鍵字 */
  searchQuery?: string;
  /** 清除搜尋關鍵字與標籤過濾的回調函式 */
  onClearSearch?: () => void;
  /** 開啟新增書籤彈窗的回調函式 */
  onOpenAddModal: () => void;
  /** 載入精選示範資料（GitHub、Next.js、Figma 等）的回調函式 */
  onSeedSampleData: () => void;
}

/**
 * 空狀態引導元件 (EmptyState)
 */
export function EmptyState({
  isSearchEmpty,
  searchQuery,
  onClearSearch,
  onOpenAddModal,
  onSeedSampleData,
}: EmptyStateProps) {
  const t = useTranslations('Empty');

  // 場景 A：搜尋查無結果
  if (isSearchEmpty) {
    return (
      <div className="w-full py-16 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center mb-3 text-muted-foreground">
          <SearchX className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h3 className="font-semibold text-base text-foreground mb-1">
          {t('noResultsTitle')}
        </h3>
        <p className="text-xs text-muted-foreground max-w-sm mb-4">
          {searchQuery ? (
            <span>
              {t('noResultsDesc')}
            </span>
          ) : (
            t('noResultsDesc')
          )}
        </p>
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="h-8 px-3.5 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all"
          >
            {t('clearFilter')}
          </button>
        )}
      </div>
    );
  }

  // 場景 B：初次啟動無資料狀態
  return (
    <div className="w-full max-w-xl mx-auto my-12 p-8 border border-border/80 rounded-md bg-card text-card-foreground text-center shadow-xs">
      <div className="w-14 h-14 rounded-full bg-primary/5 text-primary border border-primary/20 flex items-center justify-center mx-auto mb-4">
        <Bookmark className="w-7 h-7 stroke-[1.8]" />
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-1">
        {t('noBookmarksTitle')}
      </h3>
      <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
        {t('noBookmarksDesc')}
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="w-full sm:w-auto h-9 px-4 bg-primary text-primary-foreground text-xs sm:text-sm font-medium rounded-sm flex items-center justify-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>{t('createFirstBookmark')}</span>
        </button>

        <button
          type="button"
          onClick={onSeedSampleData}
          className="w-full sm:w-auto h-9 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs sm:text-sm font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 stroke-[1.8] text-[var(--color-accent-purple)]" />
          <span>{t('loadSample')}</span>
        </button>
      </div>
    </div>
  );
}

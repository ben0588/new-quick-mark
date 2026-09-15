'use client';

import React from 'react';
import { Bookmark, Sparkles, Plus, SearchX } from 'lucide-react';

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
 *
 * 【功能說明】：
 * - 場景 A（搜尋無結果）：提示使用者找不到相符內容，並提供「重設搜尋與標籤」按鈕。
 * - 場景 B（資料庫為空）：初次開啟網站時提供 Webflow 風格視覺卡片，引導使用者「建立第一筆書籤」或「載入精選示範資料」。
 */
export function EmptyState({
  isSearchEmpty,
  searchQuery,
  onClearSearch,
  onOpenAddModal,
  onSeedSampleData,
}: EmptyStateProps) {
  // 場景 A：搜尋查無結果
  if (isSearchEmpty) {
    return (
      <div className="w-full py-16 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-muted border border-border flex items-center justify-center mb-3 text-muted-foreground">
          <SearchX className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h3 className="font-semibold text-base text-foreground mb-1">找不到相關書籤</h3>
        <p className="text-xs text-muted-foreground max-w-sm mb-4">
          {searchQuery ? (
            <>
              找不到包含「<span className="font-medium text-foreground">{searchQuery}</span>」的書籤，請嘗試更換關鍵字或清除標籤篩選。
            </>
          ) : (
            '當前篩選條件下查無符合的書籤，請嘗試切換其他標籤或重設篩選。'
          )}
        </p>
        {onClearSearch && (
          <button
            type="button"
            onClick={onClearSearch}
            className="h-8 px-3.5 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all"
          >
            重設搜尋與標籤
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

      <h3 className="text-lg font-semibold text-foreground mb-1">歡迎使用 QuickMark 快標</h3>
      <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
        專為高效率網頁保存打造的快節奏標籤工具。所有書籤皆安全保存於您的瀏覽器 IndexedDB 本機中，秒開無延遲。
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="w-full sm:w-auto h-9 px-4 bg-primary text-primary-foreground text-xs sm:text-sm font-medium rounded-sm flex items-center justify-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>建立第一筆書籤</span>
        </button>

        <button
          type="button"
          onClick={onSeedSampleData}
          className="w-full sm:w-auto h-9 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs sm:text-sm font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 stroke-[1.8] text-[var(--color-accent-purple)]" />
          <span>載入精選示範資料</span>
        </button>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { TagX } from 'lucide-react';
import { TagItem } from '@/types/bookmark';
import { getTagColorMeta } from '@/lib/metadata';
import { useTranslations } from 'next-intl';

interface TagFilterBarProps {
  /** 系統中已建立的所有標籤清單 */
  tags: TagItem[];
  /** 目前使用者已選中進行過濾的標籤名稱陣列 */
  selectedTags: string[];
  /** 是否開啟「無標籤」篩選 */
  filterUntagged: boolean;
  /** 切換「無標籤」篩選狀態之回調函式 */
  onToggleUntagged: () => void;
  /** 點擊標籤時的切換篩選回調函式（已選中則取消，未選中則加入） */
  onToggleTag: (tagName: string) => void;
  /** 清除所有已選標籤並還原為顯示全體書籤的回調函式 */
  onClearTags: () => void;
  /** 每個標籤名稱對應的現存書籤計數字典（例如 { "開發": 3 }） */
  tagCounts: Record<string, number>;
  /** 無標籤之書籤計數 */
  untaggedCount: number;
  /** 目前書籤總數 */
  totalCount: number;
}

/**
 * 頂部 5 色標籤水平滑動篩選列 (TagFilterBar)
 *
 * 【功能說明】：
 * - 提供橫向滑動列（使用 `no-scrollbar` 隱藏原生滾動條維持極簡視覺）。
 * - 狀態膠囊包含「全部 (All)」與「無標籤 (Untagged)」，便於快速檢索未分類項目進行編輯。
 * - 後續膠囊代表各個自訂標籤，附帶該標籤的 5 色光譜圓點指示器與使用次數。
 * - 選中時呈現高對比色票反饋。
 */
export function TagFilterBar({
  tags,
  selectedTags,
  filterUntagged,
  onToggleUntagged,
  onToggleTag,
  onClearTags,
  tagCounts,
  untaggedCount,
  totalCount,
}: TagFilterBarProps) {
  const tFilter = useTranslations('Filter');
  const tCard = useTranslations('Card');

  /**
   * 點選「全部」按鈕：清除所有目前選取的篩選標籤與無標籤過濾
   */
  function handleSelectAll() {
    onClearTags();
  }

  const isAllSelected = selectedTags.length === 0 && !filterUntagged;

  return (
    <div className="w-full border-b border-border bg-background/50 py-2.5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {/* 「全部」書籤膠囊按鈕 */}
          <button
            type="button"
            onClick={handleSelectAll}
            className={`h-7 px-3 rounded-full text-xs font-medium shrink-0 flex items-center gap-1.5 transition-all active:scale-95 border ${
              isAllSelected
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-muted/60 text-card-foreground border-border hover:bg-muted'
            }`}
          >
            <span>{tFilter('all')}</span>
            <span
              className={`text-[10px] px-1 py-0.2 rounded-full font-mono ${
                isAllSelected
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-border text-muted-foreground'
              }`}
            >
              {totalCount}
            </span>
          </button>

          {/* 「無標籤」膠囊按鈕 */}
          <button
            type="button"
            onClick={onToggleUntagged}
            className={`h-7 px-2.5 rounded-full text-xs font-medium shrink-0 flex items-center gap-1.5 transition-all active:scale-95 border ${
              filterUntagged
                ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                : 'bg-muted/60 text-card-foreground border-border hover:bg-muted'
            }`}
          >
            <TagX className="w-3 h-3 stroke-[2] shrink-0" />
            <span>{tCard('noTags')}</span>
            <span
              className={`text-[10px] px-1 py-0.2 rounded-full font-mono ${
                filterUntagged
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-border text-muted-foreground'
              }`}
            >
              {untaggedCount}
            </span>
          </button>

          {/* 分隔線 (區隔狀態篩選與自訂標籤) */}
          {tags.length > 0 && (
            <div className="h-4 w-px bg-border shrink-0 mx-0.5" />
          )}

          {/* 各個自訂色彩標籤膠囊 */}
          {tags.map((tag) => {
            const isSelected = selectedTags.includes(tag.name);
            const count = tagCounts[tag.name] || 0;
            const colorMeta = getTagColorMeta(tag.color, isSelected);

            return (
              <button
                key={tag.name}
                type="button"
                onClick={function () {
                  onToggleTag(tag.name);
                }}
                style={isSelected ? colorMeta.style : undefined}
                className={`h-7 px-2.5 rounded-full text-xs font-medium shrink-0 flex items-center gap-1.5 transition-all active:scale-95 border ${
                  isSelected
                    ? colorMeta.className
                    : 'bg-muted/60 text-card-foreground border-border hover:bg-muted'
                }`}
              >
                {/* 色彩指示圓點 */}
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: colorMeta.hex }}
                />
                <span>{tag.name}</span>
                {count > 0 && (
                  <span
                    className={`text-[10px] px-1 py-0.2 rounded-full font-mono ${
                      isSelected
                        ? 'bg-black/20 text-white'
                        : 'bg-border text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

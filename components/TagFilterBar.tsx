'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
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
 * - 支援滑鼠左鍵壓著拖曳滑動 (Drag-to-Scroll) 與滾輪水平捲動，標籤過多時輕鬆瀏覽後面標籤。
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

  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);

  // 左右兩側邊界滾動漸層遮罩狀態
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    checkScrollability();
    const handleResize = () => checkScrollability();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [tags, checkScrollability]);

  /**
   * 滑鼠按下事件：記錄起點與當前捲動偏移量
   */
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // 僅允許滑鼠左鍵 (button === 0)
    if (e.button !== 0 || !scrollRef.current) return;
    isMouseDownRef.current = true;
    hasMovedRef.current = false;
    startXRef.current = e.pageX;
    scrollLeftRef.current = scrollRef.current.scrollLeft;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current || !scrollRef.current) return;
      const deltaX = e.pageX - startXRef.current;

      // 移動超過 4px 判定為拖曳滑動，避免手震誤判為拖曳
      if (!hasMovedRef.current && Math.abs(deltaX) > 4) {
        hasMovedRef.current = true;
        setIsDragging(true);
      }

      if (hasMovedRef.current) {
        e.preventDefault();
        scrollRef.current.scrollLeft = scrollLeftRef.current - deltaX;
        checkScrollability();
      }
    };

    const handleMouseUp = () => {
      if (isMouseDownRef.current) {
        isMouseDownRef.current = false;
        setIsDragging(false);
        // 延遲清除 hasMovedRef，確保 handleClickCapture 能成功攔截拖曳結束時產生的 click
        setTimeout(() => {
          hasMovedRef.current = false;
        }, 50);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [checkScrollability]);

  /**
   * 點擊捕獲事件：若剛進行過拖曳滾動，攔截並阻止觸發內部標籤按鈕的點擊回調
   */
  const handleClickCapture = (e: React.MouseEvent) => {
    if (hasMovedRef.current) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  /**
   * 滑鼠滾輪橫向捲動支援：當橫向有可滾動空間時，轉化滾輪垂直 deltaY 為水平位移
   */
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const maxScrollLeft = scrollWidth - clientWidth;
    if (maxScrollLeft <= 0) return;

    if ((e.deltaY > 0 && scrollLeft < maxScrollLeft) || (e.deltaY < 0 && scrollLeft > 0)) {
      scrollRef.current.scrollLeft += e.deltaY;
      checkScrollability();
    }
  };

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
        <div className="relative">
          {/* 左側溢出漸層遮罩 */}
          {canScrollLeft && (
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10 transition-opacity duration-200" />
          )}

          {/* 右側溢出漸層遮罩 */}
          {canScrollRight && (
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10 transition-opacity duration-200" />
          )}

          <div
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onClickCapture={handleClickCapture}
            onWheel={handleWheel}
            onScroll={checkScrollability}
            onDragStart={(e) => e.preventDefault()}
            className={`flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 cursor-grab active:cursor-grabbing select-none ${
              isDragging ? 'cursor-grabbing' : ''
            }`}
          >
            {/* 「全部」書籤膠囊按鈕 */}
            <button
              type="button"
              onClick={handleSelectAll}
              className={`h-7 px-3 rounded-full text-xs font-medium shrink-0 flex items-center gap-1.5 transition-all active:scale-95 border ${
                isDragging ? 'pointer-events-none' : ''
              } ${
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
                isDragging ? 'pointer-events-none' : ''
              } ${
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
                    isDragging ? 'pointer-events-none' : ''
                  } ${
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
    </div>
  );
}

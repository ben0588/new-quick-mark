'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import {
  Pin,
  PinOff,
  Pencil,
  Trash2,
  ExternalLink,
  Globe,
  MousePointerClick,
  Star,
} from 'lucide-react';
import { BookmarkItem, TagItem } from '@/types/bookmark';
import { getTagColorMeta, formatNumberK } from '@/lib/metadata';
import { useTranslations } from 'next-intl';

interface CompactGridCardProps {
  /** 書籤本體資料（包含標題、網址、描述、標籤、點擊次數等） */
  bookmark: BookmarkItem;
  /** 全站所有可用標籤清單，用於對照標籤顏色色票 */
  allTags: TagItem[];
  /** 點擊卡片本體時的回調函式（累計點擊次數並另開新分頁） */
  onOpenUrl: (bookmark: BookmarkItem) => void;
  /** 切換置頂釘選狀態的回調函式 */
  onTogglePin: (id: string) => void;
  /** 開啟編輯彈窗的回調函式 */
  onEdit: (bookmark: BookmarkItem) => void;
  /** 刪除書籤的回調函式 */
  onDelete: (id: string) => void;
}

/**
 * 緊湊小卡檢視模式中的卡片元件 (CompactGridCard)
 *
 * 【功能說明】：
 * - 隱藏大型封面縮圖，聚焦於 32x32 Favicon 網站圖示、標題與標籤。
 * - 資訊密度極高，適合桌面端大量書籤的快速預覽與導航。
 * - 支援右上角置頂狀態、編輯與刪除捷徑按鈕。
 */
export function CompactGridCard({
  bookmark,
  allTags,
  onOpenUrl,
  onTogglePin,
  onEdit,
  onDelete,
}: CompactGridCardProps) {
  // Favicon 載入失敗標記
  const [faviconError, setFaviconError] = useState(false);
  const [prevFavicon, setPrevFavicon] = useState(bookmark.favicon);
  if (prevFavicon !== bookmark.favicon) {
    setPrevFavicon(bookmark.favicon);
    setFaviconError(false);
  }

  /**
   * 處理釘選/取消釘選
   */
  function handlePinClick(e: React.MouseEvent) {
    e.stopPropagation();
    onTogglePin(bookmark.id);
  }

  /**
   * 處理編輯
   */
  function handleEditClick(e: React.MouseEvent) {
    e.stopPropagation();
    onEdit(bookmark);
  }

  /**
   * 處理刪除
   */
  function handleDeleteClick(e: React.MouseEvent) {
    e.stopPropagation();
    onDelete(bookmark.id);
  }

  const t = useTranslations('Card');
  const tagColorMap = new Map(allTags.map((t) => [t.name, t.color]));

  return (
    <div
      className={`group relative flex flex-col justify-between p-3.5 bg-card text-card-foreground border rounded-md transition-all duration-200 hover:shadow-sm hover:border-foreground/40 ${
        bookmark.isPinned ? 'border-foreground/30 ring-1 ring-foreground/20' : 'border-border'
      }`}
    >
      <div>
        {/* 頂部標頭：Favicon + 網域 + 操作捷徑列 */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-sm bg-muted flex items-center justify-center shrink-0 border border-border overflow-hidden">
              {bookmark.favicon && !faviconError ? (
                <img
                  src={bookmark.favicon}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={function () {
                    setFaviconError(true);
                  }}
                  className="w-5 h-5 object-contain"
                />
              ) : (
                <Globe className="w-4 h-4 text-muted-foreground stroke-[1.8]" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-mono text-muted-foreground truncate block">
                {bookmark.domain}
              </span>
              {bookmark.isPinned && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-primary font-medium">
                  <Pin className="w-2.5 h-2.5 stroke-[2] fill-current" />
                  {t('pin')}
                </span>
              )}
            </div>
          </div>

          {/* 操作與星星容器 */}
          <div className="relative flex items-center justify-end shrink-0">
            {/* 右上角 GitHub 星星數徽章（平時常駐，Hover 時淡出） */}
            {bookmark.githubStars !== undefined && bookmark.githubStars > 0 && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-muted/80 text-[10px] font-mono text-[var(--color-accent-yellow)] border border-border/60 transition-opacity duration-200 group-hover:opacity-0 group-hover:pointer-events-none">
                <Star className="w-2.5 h-2.5 fill-current stroke-[1.5]" />
                <span>{formatNumberK(bookmark.githubStars)}</span>
              </div>
            )}

            {/* 懸浮捷徑操作按鈕 */}
            <div
              className={`flex items-center gap-1 ${
                bookmark.githubStars && bookmark.githubStars > 0
                  ? 'absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-card shadow-xs rounded-sm p-0.5 border border-border'
                  : 'opacity-60 group-hover:opacity-100 transition-opacity'
              }`}
            >
              <button
                type="button"
                onClick={handlePinClick}
                title={bookmark.isPinned ? t('unpin') : t('pin')}
                className="p-1 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all cursor-pointer"
              >
                {bookmark.isPinned ? (
                  <PinOff className="w-3.5 h-3.5 stroke-[2]" />
                ) : (
                  <Pin className="w-3.5 h-3.5 stroke-[2]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleEditClick}
                title={t('edit')}
                className="p-1 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 stroke-[2]" />
              </button>
              <button
                type="button"
                onClick={handleDeleteClick}
                title={t('delete')}
                className="p-1 rounded-xs text-danger hover:text-danger/80 active:scale-90 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>
          </div>
        </div>

        {/* 網站標題（點擊另開新分頁開啟該網站） */}
        <h4
          onClick={() => onOpenUrl(bookmark)}
          title={t('visit')}
          className="font-semibold text-sm leading-snug line-clamp-2 text-foreground hover:text-primary hover:underline cursor-pointer mb-2 transition-colors"
        >
          {bookmark.title}
        </h4>
      </div>

      {/* 底欄：標籤徽章與點擊次數 */}
      <div className="pt-2.5 border-t border-border/50 flex items-center justify-between gap-1.5 mt-1">
        <div className="flex items-center gap-1 flex-wrap overflow-hidden">
          {bookmark.tags && bookmark.tags.length > 0 ? (
            bookmark.tags.slice(0, 2).map((tag) => {
              const colorKey = tagColorMap.get(tag) || 'default';
              const meta = getTagColorMeta(colorKey);
              return (
                <span
                  key={tag}
                  style={meta.style}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-medium border ${meta.className}`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: meta.hex }}
                  />
                  {tag}
                </span>
              );
            })
          ) : (
            <span className="text-[10px] text-muted-foreground/50">{t('noTags')}</span>
          )}
          {bookmark.tags && bookmark.tags.length > 2 && (
            <span className="text-[10px] text-muted-foreground font-mono">
              +{bookmark.tags.length - 2}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-muted-foreground shrink-0">
          {bookmark.clickCount > 0 && (
            <span className="text-[10px] flex items-center gap-0.5 font-mono">
              <MousePointerClick className="w-3 h-3 stroke-[1.8]" />
              {bookmark.clickCount}
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenUrl(bookmark)}
            title={t('visit')}
            className="p-0.5 rounded-xs hover:text-foreground hover:bg-muted active:scale-90 transition-all"
          >
            <ExternalLink className="w-3 h-3 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </div>
  );
}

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
import { useTranslations } from 'next-intl';
import { BookmarkItem, TagItem } from '@/types/bookmark';
import { getTagColorMeta, formatNumberK } from '@/lib/metadata';

interface RichGridCardProps {
  /** 書籤本體資料（包含標題、網址、描述、封面圖、標籤、點擊次數等） */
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
 * 大卡網格檢視模式中的卡片元件 (RichGridCard)
 *
 * 【功能說明】：
 * - 具備 16:9 大型 OpenGraph 封面圖、Favicon 與網域，適合視覺優先的瀏覽體驗。
 * - 封面圖載入失敗時自動切換為漸層背景與網域名稱保底。
 * - 卡片右上角懸浮捷徑列：置頂/取消置頂、編輯、刪除。
 * - 卡片底部展示 5 色標籤徽章與累計點擊計數。
 */
export function RichGridCard({
  bookmark,
  allTags,
  onOpenUrl,
  onTogglePin,
  onEdit,
  onDelete,
}: RichGridCardProps) {
  // 封面圖片載入失敗標記
  const [imgError, setImgError] = useState(false);
  const [prevImage, setPrevImage] = useState(bookmark.image);
  if (prevImage !== bookmark.image) {
    setPrevImage(bookmark.image);
    setImgError(false);
  }

  // Favicon 圖示載入失敗標記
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
      className={`group relative flex flex-col justify-between bg-card text-card-foreground border rounded-md overflow-hidden transition-all duration-200 hover:shadow-md hover:border-foreground/40 ${
        bookmark.isPinned ? 'border-foreground/30 ring-1 ring-foreground/20' : 'border-border'
      }`}
    >
      {/* 頂部橫幅 / 封面縮圖 */}
      <div className="relative w-full h-36 bg-muted overflow-hidden border-b border-border/60">
        {bookmark.image && !imgError ? (
          <img
            src={bookmark.image}
            alt={bookmark.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={function () {
              setImgError(true);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-muted/40 text-muted-foreground">
            <Globe className="w-8 h-8 stroke-[1.2] opacity-40 mb-1" />
            <span className="text-xs font-mono opacity-60 tracking-wider uppercase">
              {bookmark.domain}
            </span>
          </div>
        )}

        {/* 置頂標記徽章 */}
        {bookmark.isPinned && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm bg-primary text-primary-foreground text-[11px] font-medium flex items-center gap-1 shadow-xs">
            <Pin className="w-3 h-3 stroke-[2] fill-current" />
            <span>{t('pin')}</span>
          </div>
        )}

        {/* 右上角 GitHub 星星數徽章（平時常駐，Hover 時淡出讓位給操作按鈕） */}
        {bookmark.githubStars !== undefined && bookmark.githubStars > 0 && (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-sm bg-background/90 backdrop-blur-xs border border-border/80 text-[11px] font-mono text-[var(--color-accent-yellow)] shadow-xs transition-opacity duration-200 group-hover:opacity-0 group-hover:pointer-events-none">
            <Star className="w-3 h-3 fill-current stroke-[1.5]" />
            <span>{formatNumberK(bookmark.githubStars)}</span>
          </div>
        )}

        {/* 懸浮捷徑按鈕列 (Hover 時顯現) */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-background/90 backdrop-blur-xs p-1 rounded-sm border border-border shadow-xs">
          <button
            type="button"
            onClick={handlePinClick}
            title={bookmark.isPinned ? t('unpin') : t('pin')}
            className="p-1 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all"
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
            className="p-1 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all"
          >
            <Pencil className="w-3.5 h-3.5 stroke-[2]" />
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            title={t('delete')}
            className="p-1 rounded-xs text-danger hover:text-danger/80 active:scale-90 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* 卡片內容主體 */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* 網域與 Favicon */}
          <div className="flex items-center gap-1.5 mb-2">
            {bookmark.favicon && !faviconError ? (
              <img
                src={bookmark.favicon}
                alt=""
                referrerPolicy="no-referrer"
                onError={function () {
                  setFaviconError(true);
                }}
                className="w-4 h-4 rounded-xs shrink-0 object-contain"
              />
            ) : (
              <Globe className="w-3.5 h-3.5 text-muted-foreground shrink-0 stroke-[1.8]" />
            )}
            <span className="text-xs text-muted-foreground font-mono truncate">
              {bookmark.domain}
            </span>
          </div>

          {/* 網站標題（點選直接另開分頁開啟該網站） */}
          <h3
            onClick={() => onOpenUrl(bookmark)}
            title={t('visit')}
            className="font-semibold text-sm leading-snug line-clamp-2 text-foreground hover:text-primary hover:underline cursor-pointer mb-1.5 transition-colors"
          >
            {bookmark.title}
          </h3>

          {/* 網站摘要描述 */}
          {bookmark.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3 select-text">
              {bookmark.description}
            </p>
          )}
        </div>

        {/* 卡片底欄：5 色標籤與點擊次數 */}
        <div className="pt-3 mt-2 border-t border-border/60 flex items-center justify-between gap-2">
          {/* 標籤清單 */}
          <div className="flex items-center gap-1 flex-wrap overflow-hidden">
            {bookmark.tags && bookmark.tags.length > 0 ? (
              bookmark.tags.slice(0, 3).map((tag) => {
                const colorKey = tagColorMap.get(tag) || 'default';
                const meta = getTagColorMeta(colorKey);
                return (
                  <span
                    key={tag}
                    style={meta.style}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[11px] font-medium border ${meta.className}`}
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
              <span className="text-[11px] text-muted-foreground/60">{t('noTags')}</span>
            )}
            {bookmark.tags && bookmark.tags.length > 3 && (
              <span className="text-[10px] text-muted-foreground font-mono">
                +{bookmark.tags.length - 3}
              </span>
            )}
          </div>

          {/* 點擊次數與外部開啟圖示按鈕 */}
          <div className="flex items-center gap-2 text-muted-foreground shrink-0">
            {bookmark.clickCount > 0 && (
              <span className="text-[11px] flex items-center gap-1 font-mono">
                <MousePointerClick className="w-3 h-3 stroke-[1.8]" />
                {bookmark.clickCount}
              </span>
            )}
            <button
              type="button"
              onClick={() => onOpenUrl(bookmark)}
              title={t('visit')}
              className="p-1 rounded-xs hover:text-foreground hover:bg-muted active:scale-90 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5 stroke-[1.8]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

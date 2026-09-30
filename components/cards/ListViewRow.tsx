'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import {
  Pin,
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

interface ListViewRowProps {
  /** 書籤本體資料（包含標題、網址、描述、標籤、點擊次數等） */
  bookmark: BookmarkItem;
  /** 全站所有可用標籤清單，用於對照標籤顏色色票 */
  allTags: TagItem[];
  /** 點擊行主體或外部連結按鈕時的回調函式（會記錄點擊並另開新分頁） */
  onOpenUrl: (bookmark: BookmarkItem) => void;
  /** 切換書籤置頂 (Pin) 狀態的回調函式 */
  onTogglePin: (id: string) => void;
  /** 開啟編輯彈窗的回調函式 */
  onEdit: (bookmark: BookmarkItem) => void;
  /** 刪除書籤的回調函式 */
  onDelete: (id: string) => void;
}

/**
 * 條列清單檢視模式中的單行元件 (ListViewRow)
 *
 * 【功能說明】：
 * - 以緊湊的單行水平結構呈現書籤資訊，適合快速向下滾動查閱或高密度資料瀏覽。
 * - 點擊整列任一非按鈕區域即自動開啟該書籤網站並累計點擊次數。
 * - 提供置頂狀態、網站圖示 (Favicon)、標題、網域、標籤徽章與捷徑操作按鈕。
 */
export function ListViewRow({
  bookmark,
  allTags,
  onOpenUrl,
  onTogglePin,
  onEdit,
  onDelete,
}: ListViewRowProps) {
  // 當 Favicon 載入失敗時的降級保護狀態
  const [faviconError, setFaviconError] = useState(false);
  const [prevFaviconKey, setPrevFaviconKey] = useState(
    `${bookmark.favicon}_${bookmark.updatedAt}`
  );
  if (prevFaviconKey !== `${bookmark.favicon}_${bookmark.updatedAt}`) {
    setPrevFaviconKey(`${bookmark.favicon}_${bookmark.updatedAt}`);
    setFaviconError(false);
  }

  /**
   * 處理置頂/取消置頂點擊：
   * 阻止事件冒泡以避免觸發外層開新分頁，並通知父層更新 IndexedDB 釘選狀態。
   */
  function handlePinClick(e: React.MouseEvent) {
    e.stopPropagation();
    onTogglePin(bookmark.id);
  }

  /**
   * 處理編輯按鈕點擊：
   * 阻止事件冒泡，並通知父層開啟帶有該書籤資料的編輯彈窗。
   */
  function handleEditClick(e: React.MouseEvent) {
    e.stopPropagation();
    onEdit(bookmark);
  }

  /**
   * 處理刪除按鈕點擊：
   * 阻止事件冒泡，並調用父層刪除邏輯。
   */
  function handleDeleteClick(e: React.MouseEvent) {
    e.stopPropagation();
    onDelete(bookmark.id);
  }

  const t = useTranslations('Card');
  // 建立標籤名稱 -> 色彩屬性的對照 Map，以利快速查詢渲染對應色票
  const tagColorMap = new Map(allTags.map((t) => [t.name, t.color]));

  return (
    <div
      className={`group relative flex items-center justify-between px-4 py-3 bg-card text-card-foreground border-b border-border/80 hover:bg-muted/50 transition-colors ${
        bookmark.isPinned ? 'bg-muted/20' : ''
      }`}
    >
      {/* 左側區塊：置頂圖示 + Favicon + 網站標題 + 網域名稱 */}
      <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
        {/* 置頂切換按鈕：已置頂時持續顯示，未置頂時在 hover 時顯現 */}
        <button
          type="button"
          onClick={handlePinClick}
          title={bookmark.isPinned ? t('unpin') : t('pin')}
          className={`p-1 rounded-xs transition-colors shrink-0 ${
            bookmark.isPinned
              ? 'text-primary opacity-100'
              : 'text-muted-foreground/40 opacity-0 group-hover:opacity-100 hover:text-foreground'
          }`}
        >
          <Pin
            className={`w-3.5 h-3.5 stroke-[2] ${
              bookmark.isPinned ? 'fill-current' : ''
            }`}
          />
        </button>

        {/* 網站圖示 Favicon（若載入失敗則優雅降級為通用地球圖示） */}
        <div className="w-6 h-6 rounded-xs bg-muted flex items-center justify-center shrink-0 border border-border/60 overflow-hidden">
          {bookmark.favicon && !faviconError ? (
            <img
              src={bookmark.favicon}
              alt=""
              referrerPolicy="no-referrer"
              onError={function () {
                setFaviconError(true);
              }}
              className="w-4 h-4 object-contain"
            />
          ) : (
            <Globe className="w-3.5 h-3.5 text-muted-foreground stroke-[1.8]" />
          )}
        </div>

        {/* 網站標題與網域名稱（點擊標題另開新分頁） */}
        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:gap-3">
          <span
            onClick={() => onOpenUrl(bookmark)}
            title={t('visit')}
            className="font-medium text-sm text-foreground hover:text-primary hover:underline cursor-pointer truncate transition-colors"
          >
            {bookmark.title}
          </span>
          <span className="text-xs text-muted-foreground font-mono truncate">
            {bookmark.domain}
          </span>
          {bookmark.githubStars !== undefined && bookmark.githubStars > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.2 rounded-xs bg-muted text-[10px] font-mono text-[var(--color-accent-yellow)] border border-border/60 shrink-0">
              <Star className="w-2.5 h-2.5 fill-current stroke-[1.5]" />
              {formatNumberK(bookmark.githubStars)}
            </span>
          )}
        </div>
      </div>

      {/* 右側區塊：標籤徽章 + 累計點擊次數 + 捷徑操作按鈕 */}
      <div className="flex items-center gap-3 shrink-0">
        {/* 標籤徽章列（桌面版顯示最多前 3 個標籤） */}
        <div className="hidden md:flex items-center gap-1 max-w-[200px] overflow-hidden">
          {bookmark.tags &&
            bookmark.tags.slice(0, 3).map((tag) => {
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
            })}
        </div>

        {/* 累計點擊計數 */}
        {bookmark.clickCount > 0 && (
          <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground font-mono">
            <MousePointerClick className="w-3 h-3 stroke-[1.8]" />
            {bookmark.clickCount}
          </span>
        )}

        {/* 快捷操作按鈕組：編輯、刪除、另開新分頁 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleEditClick}
            title={t('edit')}
            className="p-1.5 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all opacity-70 group-hover:opacity-100"
          >
            <Pencil className="w-3.5 h-3.5 stroke-[2]" />
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            title={t('delete')}
            className="p-1.5 rounded-xs text-danger hover:text-danger/80 active:scale-90 transition-all opacity-70 group-hover:opacity-100"
          >
            <Trash2 className="w-3.5 h-3.5 stroke-[2]" />
          </button>
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={function (e) {
              e.stopPropagation();
              onOpenUrl(bookmark);
            }}
            title={t('visit')}
            className="p-1.5 rounded-xs text-muted-foreground hover:text-foreground active:scale-90 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 stroke-[2]" />
          </a>
        </div>
      </div>
    </div>
  );
}

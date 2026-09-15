'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  Globe,
  Plus,
  Pin,
  Image as ImageIcon,
} from 'lucide-react';
import { BookmarkItem, TagItem } from '@/types/bookmark';
import { normalizeUrl, extractDomain, TAG_COLORS } from '@/lib/metadata';

interface BookmarkModalProps {
  /** 彈窗是否開啟 */
  isOpen: boolean;
  /** 關閉彈窗回調函式 */
  onClose: () => void;
  /** 儲存書籤回調函式（新增或更新完成後調用） */
  onSave: (item: BookmarkItem) => void;
  /** 若為編輯模式，傳入現存的書籤物件；若為新增模式則為 null/undefined */
  initialData?: BookmarkItem | null;
  /** 目前所有已存在的標籤清單，供使用者快速勾選 */
  existingTags: TagItem[];
  /** 建立新標籤的回調函式 */
  onAddNewTag: (name: string) => Promise<void>;
}

interface FormContentProps {
  initialData?: BookmarkItem | null;
  existingTags: TagItem[];
  onAddNewTag: (name: string) => Promise<void>;
  onSave: (item: BookmarkItem) => void;
  onClose: () => void;
}

/**
 * 書籤表單內部核心元件 (BookmarkFormContent)
 *
 * 【功能說明】：
 * - 負責管理網址輸入、自動抓取 OpenGraph Metadata、卡片即時預覽、標籤指派與儲存。
 * - 藉由在父層賦予 `key` 屬性，在切換編輯目標時自動重新掛載重設狀態，符合 React 19 最佳實踐。
 */
function BookmarkFormContent({
  initialData,
  existingTags,
  onAddNewTag,
  onSave,
  onClose,
}: FormContentProps) {
  // 表單欄位狀態
  const [url, setUrl] = useState(initialData?.url || '');
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [image, setImage] = useState(initialData?.image || '');
  const [favicon, setFavicon] = useState(initialData?.favicon || '');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [isPinned, setIsPinned] = useState(initialData?.isPinned || false);

  // 狀態與錯誤提示
  const [isFetching, setIsFetching] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isEditMode = !!initialData;

  /**
   * 呼叫後端 `/api/metadata` 自動爬取網站資訊：
   * 抓取成功後自動填入 title、description、image 與 favicon。
   * 若抓取超時或失敗，則以 domain 作為 title 降級保底，不阻礙使用者繼續填寫。
   */
  async function handleFetchMetadata(targetUrl?: string) {
    const urlToFetch = (targetUrl || url).trim();
    if (!urlToFetch) {
      setErrorMsg('請輸入有效網址');
      return;
    }

    const normalized = normalizeUrl(urlToFetch);
    setUrl(normalized);
    setErrorMsg('');
    setIsFetching(true);

    try {
      const res = await fetch('/api/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized }),
      });

      if (!res.ok) {
        throw new Error('無法擷取網站資訊');
      }

      const data = await res.json();
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      if (data.image) setImage(data.image);
      if (data.favicon) setFavicon(data.favicon);
    } catch (err) {
      console.warn('Metadata fetch error:', err);
      const domain = extractDomain(normalized);
      if (!title) setTitle(domain);
      setErrorMsg('自動擷取未取得完整資料，您可直接手動填寫標題與描述。');
    } finally {
      setIsFetching(false);
    }
  }

  /**
   * 當 URL 輸入框失去焦點 (onBlur) 且標題尚未填寫時，自動觸發解析
   */
  function handleUrlBlur() {
    if (!isEditMode && url.trim() && !title) {
      handleFetchMetadata(url);
    }
  }

  /**
   * 切換選取指定標籤：已存在則移除，不存在則加入
   */
  function handleToggleTag(tagName: string) {
    if (tags.includes(tagName)) {
      setTags(tags.filter((t) => t !== tagName));
    } else {
      setTags([...tags, tagName]);
    }
  }

  /**
   * 建立並指派自訂新標籤
   */
  async function handleCreateNewTag(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const trimmed = newTagInput.trim();
    if (!trimmed) return;

    if (!tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    await onAddNewTag(trimmed);
    setNewTagInput('');
  }

  /**
   * 送出表單：組裝 BookmarkItem 並回傳給父層儲存至 IndexedDB
   */
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalUrl = normalizeUrl(url);
    if (!finalUrl) {
      setErrorMsg('請填寫書籤網址');
      return;
    }

    const domain = extractDomain(finalUrl);
    const finalTitle = title.trim() || domain;

    const item: BookmarkItem = {
      id: initialData ? initialData.id : `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: finalUrl,
      title: finalTitle,
      description: description.trim(),
      image: image.trim() || undefined,
      favicon: favicon.trim() || undefined,
      domain,
      tags,
      isPinned,
      clickCount: initialData ? initialData.clickCount : 0,
      createdAt: initialData ? initialData.createdAt : Date.now(),
      updatedAt: Date.now(),
    };

    onSave(item);
    onClose();
  }

  return (
    <div className="relative w-full max-w-xl bg-card text-card-foreground rounded-md border border-border shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
      {/* 彈窗頂部標題與關閉按鈕 */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-primary text-primary-foreground flex items-center justify-center">
            <Sparkles className="w-4 h-4 stroke-[2]" />
          </div>
          <h2 className="font-semibold text-base text-foreground">
            {isEditMode ? '編輯書籤' : '新增書籤'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-sm text-muted-foreground hover:text-foreground active:scale-90 transition-all"
        >
          <X className="w-5 h-5 stroke-[2]" />
        </button>
      </div>

      {/* 表單主體 */}
      <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
        {/* 網址輸入區塊與自動解析按鈕 */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            網站網址 (URL) *
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Globe className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground stroke-[1.8]" />
              <input
                type="text"
                required
                value={url}
                onChange={function (e) {
                  setUrl(e.target.value);
                }}
                onBlur={handleUrlBlur}
                placeholder="https://example.com"
                className="w-full h-9 pl-9 pr-3 bg-muted text-foreground placeholder:text-muted-foreground rounded-sm border border-border text-sm focus:outline-hidden focus:border-foreground transition-all"
              />
            </div>
            <button
              type="button"
              disabled={isFetching || !url.trim()}
              onClick={function () {
                handleFetchMetadata();
              }}
              className="h-9 px-3 bg-muted hover:bg-card text-card-foreground border border-border rounded-sm text-xs font-medium flex items-center gap-1.5 active:scale-95 transition-all shrink-0 disabled:opacity-50"
            >
              {isFetching ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>解析中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 stroke-[1.8]" />
                  <span>自動解析</span>
                </>
              )}
            </button>
          </div>
          {errorMsg && <p className="text-xs text-danger mt-1">{errorMsg}</p>}
        </div>

        {/* 即時卡片視覺預覽橫幅 */}
        {(title || image) && (
          <div className="p-3 bg-muted/40 rounded-sm border border-border flex items-start gap-3">
            <div className="w-20 h-14 rounded-xs bg-muted border border-border/80 shrink-0 overflow-hidden flex items-center justify-center">
              {image ? (
                <img
                  src={image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : favicon ? (
                <img
                  src={favicon}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 object-contain"
                />
              ) : (
                <Globe className="w-6 h-6 text-muted-foreground stroke-[1.5]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-muted-foreground font-mono block">預覽預設呈現</span>
              <p className="font-semibold text-xs text-foreground truncate">{title || '（無標題）'}</p>
              <p className="text-[11px] text-muted-foreground line-clamp-1">
                {description || '無描述內容'}
              </p>
            </div>
          </div>
        )}

        {/* 網站標題輸入 */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            網站標題 *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={function (e) {
              setTitle(e.target.value);
            }}
            placeholder="例如：GitHub"
            className="w-full h-9 px-3 bg-muted text-foreground placeholder:text-muted-foreground rounded-sm border border-border text-sm focus:outline-hidden focus:border-foreground transition-all"
          />
        </div>

        {/* 網站描述輸入 */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            描述 / 備註
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={function (e) {
              setDescription(e.target.value);
            }}
            placeholder="簡單描述此網站功用..."
            className="w-full p-2.5 bg-muted text-foreground placeholder:text-muted-foreground rounded-sm border border-border text-sm focus:outline-hidden focus:border-foreground transition-all resize-none"
          />
        </div>

        {/* 封面圖與 Favicon 進階欄位 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
              <ImageIcon className="w-3 h-3 stroke-[1.8]" />
              封面圖網址 (選填)
            </label>
            <input
              type="text"
              value={image}
              onChange={function (e) {
                setImage(e.target.value);
              }}
              placeholder="https://.../og.png"
              className="w-full h-8 px-2.5 bg-muted text-foreground text-xs rounded-sm border border-border focus:outline-hidden focus:border-foreground"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
              <Globe className="w-3 h-3 stroke-[1.8]" />
              Favicon 網址 (選填)
            </label>
            <input
              type="text"
              value={favicon}
              onChange={function (e) {
                setFavicon(e.target.value);
              }}
              placeholder="https://.../favicon.ico"
              className="w-full h-8 px-2.5 bg-muted text-foreground text-xs rounded-sm border border-border focus:outline-hidden focus:border-foreground"
            />
          </div>
        </div>

        {/* 標籤指派與快速新增 */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            標籤分類
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2 max-h-24 overflow-y-auto">
            {existingTags.map((t) => {
              const isSelected = tags.includes(t.name);
              const colorMeta = TAG_COLORS[t.color] || TAG_COLORS.default;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={function () {
                    handleToggleTag(t.name);
                  }}
                  className={`h-6 px-2 rounded-sm text-xs font-medium border flex items-center gap-1 transition-all active:scale-95 ${
                    isSelected
                      ? colorMeta.activeClass
                      : 'bg-muted/50 text-muted-foreground border-border hover:bg-muted'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: colorMeta.hex }}
                  />
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newTagInput}
              onChange={function (e) {
                setNewTagInput(e.target.value);
              }}
              onKeyDown={function (e) {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateNewTag();
                }
              }}
              placeholder="輸入新標籤按 Enter 新增..."
              className="h-8 px-2.5 bg-muted text-foreground placeholder:text-muted-foreground rounded-sm border border-border text-xs flex-1 focus:outline-hidden focus:border-foreground"
            />
            <button
              type="button"
              onClick={function () {
                handleCreateNewTag();
              }}
              disabled={!newTagInput.trim()}
              className="h-8 px-2.5 bg-muted hover:bg-card border border-border text-card-foreground text-xs rounded-sm flex items-center gap-1 active:scale-95 transition-all disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>新增標籤</span>
            </button>
          </div>
        </div>

        {/* 釘選置頂切換 */}
        <div className="pt-2">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={function (e) {
                setIsPinned(e.target.checked);
              }}
              className="w-4 h-4 rounded-xs border-border text-primary focus:ring-0 cursor-pointer"
            />
            <span className="text-xs font-medium text-foreground flex items-center gap-1">
              <Pin className="w-3.5 h-3.5 stroke-[2]" />
              釘選至清單最頂部
            </span>
          </label>
        </div>

        {/* 底部操作按鈕：取消與確認加入 */}
        <div className="pt-4 border-t border-border flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-sm border border-border bg-card hover:bg-muted text-card-foreground text-sm font-medium active:scale-95 transition-all"
          >
            取消
          </button>
          <button
            type="submit"
            className="h-9 px-5 rounded-sm bg-primary text-primary-foreground text-sm font-medium shadow-xs hover:opacity-90 active:scale-95 transition-all"
          >
            {isEditMode ? '儲存變更' : '確定加入'}
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * 書籤彈窗外層容器 (BookmarkModal)
 *
 * 【功能說明】：
 * - 處理全螢幕半透明遮罩背景與居中對齊。
 * - 只有在 `isOpen` 為 true 時渲染內部表單，並透過 `key` 確保每次開啟或更換書籤時狀態皆正確初始化。
 */
export function BookmarkModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  existingTags,
  onAddNewTag,
}: BookmarkModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <BookmarkFormContent
        key={initialData ? initialData.id : 'new'}
        initialData={initialData}
        existingTags={existingTags}
        onAddNewTag={onAddNewTag}
        onSave={onSave}
        onClose={onClose}
      />
    </div>
  );
}

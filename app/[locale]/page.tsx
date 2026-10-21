'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { BookmarkItem, TagItem, TagColor } from '@/types/bookmark';
import {
  getBookmarks,
  saveBookmark,
  deleteBookmark,
  togglePinBookmark,
  incrementClickCount,
  getTags,
  saveTag,
  updateTag,
  deleteTag,
  saveTagsList,
  getViewMode,
  seedSampleData,
} from '@/lib/storage';
import { useBookmarkContext } from '@/contexts/BookmarkContext';
import { TagFilterBar } from '@/components/TagFilterBar';
import { RichGridCard } from '@/components/cards/RichGridCard';
import { CompactGridCard } from '@/components/cards/CompactGridCard';
import { ListViewRow } from '@/components/cards/ListViewRow';
import { BookmarkModal } from '@/components/BookmarkModal';
import { TagManagerModal } from '@/components/TagManagerModal';
import { SettingsModal } from '@/components/SettingsModal';
import { EmptyState } from '@/components/EmptyState';
import { Loader2 } from 'lucide-react';
import { confirmDeleteSwal } from '@/lib/swal';
import { useTranslations } from 'next-intl';

/**
 * QuickMark 快標 - 核心主頁面 (HomePage)
 *
 * 【職責說明】：
 * - 全端客戶端邊界核心容器，管理書籤庫、自訂標籤、三種檢視視圖與彈窗狀態。
 * - 透過 `hasMounted` 實現水合防護 (Mount Guard)，避免 SSR 與瀏覽器端 IndexedDB 讀取產生水合不一致警告。
 * - 支援多語系 (next-intl)。
 */
export default function HomePage() {
  const tStats = useTranslations('Stats');
  const tSwal = useTranslations('SweetAlert');

  // 水合完成標記（確保只有在客戶端掛載後才讀取 IndexedDB）
  const [hasMounted, setHasMounted] = useState(false);

  // 全域共享介面狀態（自 BookmarkContext 讀取，與 Header 雙向同步）
  const {
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    sortOption,
    setTotalBookmarks,
    registerOpenAddModal,
    registerOpenTagModal,
    registerOpenBackupModal,
    registerOpenSettingsModal,
  } = useBookmarkContext();

  // 核心資料狀態
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);

  // 標籤多選過濾狀態與無標籤過濾
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [filterUntagged, setFilterUntagged] = useState(false);

  // 彈窗開關與當前編輯書籤狀態
  const [isBookmarkModalOpen, setIsBookmarkModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<BookmarkItem | null>(null);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsModalTab, setSettingsModalTab] = useState<'preferences' | 'backup'>('preferences');

  useEffect(() => {
    async function initData() {
      try {
        const [loadedBookmarks, loadedTags, loadedViewMode] = await Promise.all([
          getBookmarks(),
          getTags(),
          getViewMode(),
        ]);
        setBookmarks(loadedBookmarks);
        setTags(loadedTags);
        setViewMode(loadedViewMode);
      } catch (err) {
        console.error('Failed to initialize data from IndexedDB:', err);
      } finally {
        setHasMounted(true);
      }
    }
    initData();
  }, [setViewMode]);

  useEffect(() => {
    setTotalBookmarks(bookmarks.length);
  }, [bookmarks.length, setTotalBookmarks]);

  useEffect(() => {
    registerOpenAddModal(() => {
      setEditingBookmark(null);
      setIsBookmarkModalOpen(true);
    });
    registerOpenTagModal(() => {
      setIsTagModalOpen(true);
    });
    registerOpenBackupModal(() => {
      setSettingsModalTab('backup');
      setIsSettingsModalOpen(true);
    });
    registerOpenSettingsModal((tab) => {
      if (tab) setSettingsModalTab(tab);
      setIsSettingsModalOpen(true);
    });
  }, [
    registerOpenAddModal,
    registerOpenTagModal,
    registerOpenBackupModal,
    registerOpenSettingsModal,
  ]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookmarks) {
      if (Array.isArray(b.tags)) {
        for (const t of b.tags) {
          counts[t] = (counts[t] || 0) + 1;
        }
      }
    }
    return counts;
  }, [bookmarks]);

  const untaggedCount = useMemo(() => {
    return bookmarks.filter((b) => !b.tags || b.tags.length === 0).length;
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    let result = [...bookmarks];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          (b.description && b.description.toLowerCase().includes(q)) ||
          b.url.toLowerCase().includes(q) ||
          (b.domain && b.domain.toLowerCase().includes(q)) ||
          (Array.isArray(b.tags) && b.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    if (filterUntagged) {
      result = result.filter((b) => !b.tags || b.tags.length === 0);
    } else if (selectedTags.length > 0) {
      result = result.filter((b) =>
        Array.isArray(b.tags) && selectedTags.every((st) => b.tags.includes(st))
      );
    }

    result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      switch (sortOption) {
        case 'newest':
          return (b.createdAt || 0) - (a.createdAt || 0);
        case 'oldest':
          return (a.createdAt || 0) - (b.createdAt || 0);
        case 'most-clicked':
          return (b.clickCount || 0) - (a.clickCount || 0);
        case 'title-az':
          return a.title.localeCompare(b.title);
        default:
          return (b.createdAt || 0) - (a.createdAt || 0);
      }
    });

    return result;
  }, [bookmarks, searchQuery, filterUntagged, selectedTags, sortOption]);

  /**
   * 切換「無標籤 (Untagged)」篩選狀態
   * 開啟時自動清空已選取的特定標籤
   */
  function handleToggleUntagged() {
    setFilterUntagged((prev) => {
      const next = !prev;
      if (next) {
        setSelectedTags([]);
      }
      return next;
    });
  }

  /**
   * 切換單一自訂標籤的篩選選取狀態（已選中則取消，未選中則追加）
   * @param {string} tagName 欲切換的標籤名稱
   */
  function handleToggleTagFilter(tagName: string) {
    setFilterUntagged(false);
    if (selectedTags.includes(tagName)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagName));
    } else {
      setSelectedTags([...selectedTags, tagName]);
    }
  }

  /**
   * 清除所有目前啟用的標籤篩選條件，還原為檢視全部書籤
   */
  function handleClearTags() {
    setSelectedTags([]);
    setFilterUntagged(false);
  }

  /**
   * 點擊書籤開啟連結：於新分頁開啟目標網址並在 IndexedDB 累計點擊次數
   * @param {BookmarkItem} bookmark 目標書籤物件
   */
  function handleOpenUrl(bookmark: BookmarkItem) {
    incrementClickCount(bookmark.id).then(setBookmarks);
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  }

  /**
   * 切換指定書籤的置頂 (Pinned) 狀態
   * @param {string} id 書籤唯一識別碼
   */
  async function handleTogglePin(id: string) {
    const updated = await togglePinBookmark(id);
    setBookmarks(updated);
  }

  /**
   * 開啟編輯彈窗並載入目標書籤現有資料
   * @param {BookmarkItem} bookmark 欲編輯的書籤物件
   */
  function handleEditBookmark(bookmark: BookmarkItem) {
    setEditingBookmark(bookmark);
    setIsBookmarkModalOpen(true);
  }

  /**
   * 刪除指定書籤：彈出 SweetAlert2 二次確認對話框以防止誤刪
   * @param {string} id 書籤唯一識別碼
   */
  async function handleDeleteBookmark(id: string) {
    const target = bookmarks.find((b) => b.id === id);
    const confirmed = await confirmDeleteSwal({
      title: tSwal('deleteBookmarkTitle'),
      text: tSwal('deleteBookmarkText', { title: target?.title || '' }),
      confirmButtonText: tSwal('confirmDelete'),
      cancelButtonText: tSwal('cancel'),
    });
    if (confirmed) {
      const updated = await deleteBookmark(id);
      setBookmarks(updated);
    }
  }

  /**
   * 儲存書籤（新增或修改）：
   * 寫入 IndexedDB 並自動檢查是否有新標籤需要建立加入系統標籤庫中。
   * @param {BookmarkItem} item 欲儲存的書籤物件
   */
  async function handleSaveBookmark(item: BookmarkItem) {
    const updated = await saveBookmark(item);
    setBookmarks(updated);

    if (item.tags && item.tags.length > 0) {
      const currentTags = await getTags();
      const existingNames = new Set(currentTags.map((t) => t.name.toLowerCase()));
      for (const tName of item.tags) {
        if (!existingNames.has(tName.toLowerCase())) {
          const newTag: TagItem = {
            name: tName,
            color: 'default',
            createdAt: Date.now(),
          };
          const updatedTags = await saveTag(newTag);
          setTags(updatedTags);
          existingNames.add(tName.toLowerCase());
        }
      }
    }
  }

  /**
   * 建立並儲存單一新標籤（若標籤庫中不存在）
   * @param {string} name 標籤名稱
   */
  async function handleAddNewTag(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      const newTag: TagItem = {
        name: trimmed,
        color: 'blue',
        createdAt: Date.now(),
      };
      const updated = await saveTag(newTag);
      setTags(updated);
    }
  }

  /**
   * 儲存標籤項目至 IndexedDB 並刷新標籤狀態清單
   * @param {TagItem} tag 欲儲存的標籤物件
   */
  async function handleSaveTag(tag: TagItem) {
    const updated = await saveTag(tag);
    setTags(updated);
  }

  /**
   * 編輯修改既有標籤（名稱或顏色）：
   * 同步更新所有已存在書籤中的該標籤關聯文字。
   * @param {string} oldName 原標籤名稱
   * @param {string} newName 新標籤名稱
   * @param {TagColor} newColor 新顏色主題
   */
  async function handleUpdateTag(oldName: string, newName: string, newColor: TagColor) {
    const res = await updateTag(oldName, newName, newColor);
    setTags(res.tags);
    setBookmarks(res.bookmarks);
  }

  /**
   * 刪除指定標籤：
   * 同時自所有書籤中移除該標籤關聯，並自當前選取過濾清單中清除。
   * @param {string} tagName 欲刪除的標籤名稱
   */
  async function handleDeleteTag(tagName: string) {
    const res = await deleteTag(tagName);
    setTags(res.tags);
    setBookmarks(res.bookmarks);
    if (selectedTags.includes(tagName)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagName));
    }
  }

  /**
   * 拖曳重新排序標籤項目並儲存至 IndexedDB，即時同步首頁呈現順序
   * @param {TagItem[]} newTags 重新排序後的標籤陣列
   */
  async function handleReorderTags(newTags: TagItem[]) {
    setTags(newTags);
    await saveTagsList(newTags);
  }

  /**
   * 重新自 IndexedDB 完整讀取最新書籤與標籤資料以刷新介面
   */
  async function handleRefreshAllData() {
    const [b, t] = await Promise.all([getBookmarks(), getTags()]);
    setBookmarks(b);
    setTags(t);
  }

  /**
   * 寫入精選示範資料（GitHub、Next.js、Figma 等）供初次使用體驗
   */
  async function handleSeedSampleData() {
    const seeded = await seedSampleData();
    setBookmarks(seeded.bookmarks);
    setTags(seeded.tags);
  }

  if (!hasMounted) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mb-2" />
        <span className="text-xs text-muted-foreground">Loading...</span>
      </div>
    );
  }

  const isDatabaseEmpty = bookmarks.length === 0;
  const isSearchEmpty = !isDatabaseEmpty && filteredBookmarks.length === 0;

  return (
    <div className="flex-1 flex flex-col">
      {!isDatabaseEmpty && (
        <TagFilterBar
          tags={tags}
          selectedTags={selectedTags}
          filterUntagged={filterUntagged}
          onToggleUntagged={handleToggleUntagged}
          onToggleTag={handleToggleTagFilter}
          onClearTags={handleClearTags}
          tagCounts={tagCounts}
          untaggedCount={untaggedCount}
          totalCount={bookmarks.length}
        />
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isDatabaseEmpty ? (
          <EmptyState
            isSearchEmpty={false}
            onOpenAddModal={function () {
              setEditingBookmark(null);
              setIsBookmarkModalOpen(true);
            }}
            onSeedSampleData={handleSeedSampleData}
          />
        ) : isSearchEmpty ? (
          <EmptyState
            isSearchEmpty={true}
            searchQuery={searchQuery}
            onClearSearch={function () {
              setSearchQuery('');
              setSelectedTags([]);
              setFilterUntagged(false);
            }}
            onOpenAddModal={function () {
              setEditingBookmark(null);
              setIsBookmarkModalOpen(true);
            }}
            onSeedSampleData={handleSeedSampleData}
          />
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <span>
                  {tStats('filtered', { count: filteredBookmarks.length })}
                </span>
                {filterUntagged && (
                  <span className="text-[11px] bg-muted px-2 py-0.5 rounded-sm border border-border">
                    Untagged
                  </span>
                )}
                {selectedTags.length > 0 && (
                  <span className="text-[11px] bg-muted px-2 py-0.5 rounded-sm border border-border">
                    {selectedTags.length} tags selected
                  </span>
                )}
              </div>
            </div>

            {viewMode === 'rich-grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredBookmarks.map((bookmark) => (
                  <RichGridCard
                    key={`${bookmark.id}-${bookmark.updatedAt || 0}`}
                    bookmark={bookmark}
                    allTags={tags}
                    onOpenUrl={handleOpenUrl}
                    onTogglePin={handleTogglePin}
                    onEdit={handleEditBookmark}
                    onDelete={handleDeleteBookmark}
                  />
                ))}
              </div>
            )}

            {viewMode === 'compact-grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filteredBookmarks.map((bookmark) => (
                  <CompactGridCard
                    key={`${bookmark.id}-${bookmark.updatedAt || 0}`}
                    bookmark={bookmark}
                    allTags={tags}
                    onOpenUrl={handleOpenUrl}
                    onTogglePin={handleTogglePin}
                    onEdit={handleEditBookmark}
                    onDelete={handleDeleteBookmark}
                  />
                ))}
              </div>
            )}

            {viewMode === 'list' && (
              <div className="bg-card border border-border rounded-md overflow-hidden divide-y divide-border/60 shadow-xs">
                {filteredBookmarks.map((bookmark) => (
                  <ListViewRow
                    key={`${bookmark.id}-${bookmark.updatedAt || 0}`}
                    bookmark={bookmark}
                    allTags={tags}
                    onOpenUrl={handleOpenUrl}
                    onTogglePin={handleTogglePin}
                    onEdit={handleEditBookmark}
                    onDelete={handleDeleteBookmark}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <BookmarkModal
        isOpen={isBookmarkModalOpen}
        onClose={function () {
          setIsBookmarkModalOpen(false);
          setEditingBookmark(null);
        }}
        onSave={handleSaveBookmark}
        initialData={editingBookmark}
        existingTags={tags}
        onAddNewTag={handleAddNewTag}
      />

      <TagManagerModal
        isOpen={isTagModalOpen}
        onClose={function () {
          setIsTagModalOpen(false);
        }}
        tags={tags}
        tagCounts={tagCounts}
        onSaveTag={handleSaveTag}
        onUpdateTag={handleUpdateTag}
        onDeleteTag={handleDeleteTag}
        onReorderTags={handleReorderTags}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={function () {
          setIsSettingsModalOpen(false);
        }}
        onDataChanged={handleRefreshAllData}
        totalBookmarks={bookmarks.length}
        initialTab={settingsModalTab}
      />
    </div>
  );
}

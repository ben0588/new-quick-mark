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
import { BackupModal } from '@/components/BackupModal';
import { EmptyState } from '@/components/EmptyState';
import { Loader2 } from 'lucide-react';
import { confirmDeleteSwal } from '@/lib/swal';

/**
 * QuickMark 快標 - 核心主頁面 (HomePage)
 *
 * 【職責說明】：
 * - 全端客戶端邊界核心容器，管理書籤庫、自訂標籤、三種檢視視圖與彈窗狀態。
 * - 透過 `hasMounted` 實現水合防護 (Mount Guard)，避免 SSR 與瀏覽器端 IndexedDB 讀取產生水合不一致警告。
 * - 負責即時多維篩選（模糊搜尋 + 5色標籤多選）與置頂優先排序運算。
 */
export default function HomePage() {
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
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  /**
   * 初次掛載生命週期：
   * 從本機 IndexedDB 非同步載入書籤、標籤清單與使用者上次偏好的檢視模式。
   * 載入完成後解除水合防護屏障。
   */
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

  // 同步書籤總數至全域 Context 供 Header 呈現
  useEffect(() => {
    setTotalBookmarks(bookmarks.length);
  }, [bookmarks.length, setTotalBookmarks]);

  // 註冊彈窗控制回調函式至全域 Context，使 Header 按鈕能遠端開啟首頁對應彈窗
  useEffect(() => {
    registerOpenAddModal(() => {
      setEditingBookmark(null);
      setIsBookmarkModalOpen(true);
    });
    registerOpenTagModal(() => {
      setIsTagModalOpen(true);
    });
    registerOpenBackupModal(() => {
      setIsBackupModalOpen(true);
    });
  }, [registerOpenAddModal, registerOpenTagModal, registerOpenBackupModal]);

  /**
   * 計算每個標籤在目前書籤庫中的出現次數頻率字典
   * 例如：{ "開發": 3, "設計": 1 }
   */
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

  /**
   * 計算目前書籤庫中「尚未設定任何標籤」的書籤數量
   */
  const untaggedCount = useMemo(() => {
    return bookmarks.filter((b) => !b.tags || b.tags.length === 0).length;
  }, [bookmarks]);

  /**
   * 書籤即時多維篩選與排序計算：
   * 1. 搜尋過濾：同時檢查標題、描述、網域、完整網址與所屬標籤。
   * 2. 標籤篩選：支援自訂標籤篩選或「無標籤」快速檢索模式。
   * 3. 排序規則：置頂項目 (isPinned) 永遠優先置於首位，次層依據使用者所選規則（最新、最早、最多點擊、標題 A-Z）排列。
   */
  const filteredBookmarks = useMemo(() => {
    let result = [...bookmarks];

    // (1) 關鍵字模糊搜尋
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.domain.toLowerCase().includes(q) ||
          b.url.toLowerCase().includes(q) ||
          (b.tags && b.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    // (2) 標籤過濾：若開啟「無標籤」則篩選無 tags 書籤；若選中標籤則依 OR 邏輯篩選
    if (filterUntagged) {
      result = result.filter((b) => !b.tags || b.tags.length === 0);
    } else if (selectedTags.length > 0) {
      result = result.filter((b) =>
        b.tags && selectedTags.some((tag) => b.tags.includes(tag))
      );
    }

    // (3) 置頂優先 + 多維排序
    result.sort((a, b) => {
      // 置頂項目擁有最高優先權
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      // 次層排序
      switch (sortOption) {
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'most-clicked':
          return (b.clickCount || 0) - (a.clickCount || 0);
        case 'title-az':
          return a.title.localeCompare(b.title, 'zh-Hant');
        default:
          return b.createdAt - a.createdAt;
      }
    });

    return result;
  }, [bookmarks, searchQuery, selectedTags, filterUntagged, sortOption]);

  /**
   * 切換「無標籤」篩選狀態：
   * 開啟時自動清除其他已選標籤，使使用者專注於未分類書籤的整理與補標。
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
   * 切換選取指定篩選標籤：
   * 自動關閉「無標籤」篩選並切換特定標籤。
   * @param {string} tagName 標籤名稱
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
   * 重設並清除所有標籤篩選條件（包含自訂標籤與無標籤過濾）
   */
  function handleClearTags() {
    setSelectedTags([]);
    setFilterUntagged(false);
  }


  /**
   * 點擊開啟書籤網站：
   * 在背景非同步累計點擊計數，並以安全方式開新分頁導向目標網址。
   * @param {BookmarkItem} bookmark 目標書籤物件
   */
  function handleOpenUrl(bookmark: BookmarkItem) {
    incrementClickCount(bookmark.id).then(setBookmarks);
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  }

  /**
   * 切換書籤置頂狀態並同步寫入 IndexedDB
   * @param {string} id 書籤唯一 ID
   */
  async function handleTogglePin(id: string) {
    const updated = await togglePinBookmark(id);
    setBookmarks(updated);
  }

  /**
   * 開啟編輯書籤彈窗
   * @param {BookmarkItem} bookmark 欲編輯的書籤
   */
  function handleEditBookmark(bookmark: BookmarkItem) {
    setEditingBookmark(bookmark);
    setIsBookmarkModalOpen(true);
  }

  /**
   * 刪除指定書籤（呼叫 SweetAlert2 進行曜石黑風格防誤刪二次確認）
   * @param {string} id 書籤 ID
   */
  async function handleDeleteBookmark(id: string) {
    const confirmed = await confirmDeleteSwal({
      title: '確定要刪除這筆書籤嗎？',
      text: '刪除後該書籤將自本地資料庫移除。',
    });
    if (confirmed) {
      const updated = await deleteBookmark(id);
      setBookmarks(updated);
    }
  }

  /**
   * 儲存書籤（新增或更新）：
   * 1. 寫入 IndexedDB 並更新前端狀態。
   * 2. 檢查該書籤是否包含尚未註冊至全域標籤庫的新標籤，若有則自動註冊。
   * @param {BookmarkItem} item 儲存的書籤物件
   */
  async function handleSaveBookmark(item: BookmarkItem) {
    const updated = await saveBookmark(item);
    setBookmarks(updated);

    // 自動同步未註冊的新標籤到標籤庫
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
   * 快速建立新標籤並寫入 IndexedDB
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
   * 儲存新標籤設定
   * @param {TagItem} tag 標籤物件
   */
  async function handleSaveTag(tag: TagItem) {
    const updated = await saveTag(tag);
    setTags(updated);
  }

  /**
   * 更新標籤名稱或顏色：
   * 同步更新 IndexedDB 標籤庫以及所有關聯書籤的標籤陣列內容。
   * @param {string} oldName 原有名稱
   * @param {string} newName 新名稱
   * @param {TagColor} newColor 新顏色
   */
  async function handleUpdateTag(oldName: string, newName: string, newColor: TagColor) {
    const res = await updateTag(oldName, newName, newColor);
    setTags(res.tags);
    setBookmarks(res.bookmarks);
  }

  /**
   * 刪除標籤：
   * 自標籤庫刪除，並自所有書籤的 tags 陣列中剔除該名稱。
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
   * 重新整理並讀取 IndexedDB 最新狀態（在備份匯入完成後調用）
   */
  async function handleRefreshAllData() {
    const [b, t] = await Promise.all([getBookmarks(), getTags()]);
    setBookmarks(b);
    setTags(t);
  }

  /**
   * 一鍵載入預設 5 筆精選範例資料（GitHub、Next.js、Figma、Tailwind CSS、Vercel）
   */
  async function handleSeedSampleData() {
    const seeded = await seedSampleData();
    setBookmarks(seeded.bookmarks);
    setTags(seeded.tags);
  }

  // 水合防護屏障：在客戶端掛載完成前呈現內容區骨架動畫
  if (!hasMounted) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mb-2" />
        <span className="text-xs text-muted-foreground">正在載入 QuickMark 本地儲存庫...</span>
      </div>
    );
  }

  const isDatabaseEmpty = bookmarks.length === 0;
  const isSearchEmpty = !isDatabaseEmpty && filteredBookmarks.length === 0;

  return (
    <div className="flex-1 flex flex-col">
      {/* 5 色標籤水平滑動篩選列 (當資料庫有書籤時展示) */}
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

      {/* 主要內容呈現區 */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 空狀態 A：資料庫整體為空 */}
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
          /* 空狀態 B：搜尋查無相符結果 */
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
            {/* 篩選與筆數統計列 */}
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <span>
                  共顯示 <strong className="text-foreground">{filteredBookmarks.length}</strong> 個書籤
                </span>
                {filterUntagged && (
                  <span className="text-[11px] bg-muted px-2 py-0.5 rounded-sm border border-border">
                    已套用：無標籤篩選
                  </span>
                )}
                {selectedTags.length > 0 && (
                  <span className="text-[11px] bg-muted px-2 py-0.5 rounded-sm border border-border">
                    已套用 {selectedTags.length} 個標籤篩選
                  </span>
                )}
              </div>
            </div>

            {/* 檢視模式 1：大卡網格 (Rich Grid) */}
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

            {/* 檢視模式 2：緊湊小卡 (Compact Grid) */}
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

            {/* 檢視模式 3：條列清單 (List View) */}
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

      {/* 新增 / 編輯書籤預覽彈窗 */}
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

      {/* 標籤管理抽屜/彈窗 */}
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
      />

      {/* JSON 備份與還原彈窗 */}
      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={function () {
          setIsBackupModalOpen(false);
        }}
        onDataChanged={handleRefreshAllData}
        totalBookmarks={bookmarks.length}
      />
    </div>
  );
}

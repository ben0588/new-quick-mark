'use client';

import React, { createContext, useContext, useState } from 'react';
import { ViewMode, SortOption } from '@/types/bookmark';
import { saveViewMode } from '@/lib/storage';

interface BookmarkContextType {
  /** 搜尋框關鍵字 */
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  /** 檢視模式 ('rich-grid' | 'compact-grid' | 'list') */
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  /** 排序選項 ('newest' | 'oldest' | 'most-clicked' | 'title-az') */
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  /** 目前書籤總數 */
  totalBookmarks: number;
  setTotalBookmarks: (count: number) => void;
  /** 開啟「新增書籤」彈窗委派函式 */
  openAddModal: () => void;
  registerOpenAddModal: (fn: () => void) => void;
  /** 開啟「標籤管理」彈窗委派函式 */
  openTagModal: () => void;
  registerOpenTagModal: (fn: () => void) => void;
  /** 開啟「備份與還原」彈窗委派函式（相容舊稱） */
  openBackupModal: () => void;
  registerOpenBackupModal: (fn: () => void) => void;
  /** 開啟「設定與資料管理」彈窗委派函式 */
  openSettingsModal: (tab?: 'preferences' | 'backup') => void;
  registerOpenSettingsModal: (fn: (tab?: 'preferences' | 'backup') => void) => void;
}

const BookmarkContext = createContext<BookmarkContextType | null>(null);

/**
 * 全域書籤狀態與介面事件提供者 (BookmarkProvider)
 *
 * 【設計說明】：
 * - 解耦全域 Header 與首頁 Bookmark 列表間的狀態關聯。
 * - 使 Header 得以在 app/layout.tsx 全域層級穩定存在，不隨頁面切換銷毀重繪。
 * - 首頁掛載時自動註冊彈窗控制函式，供 Header 遠端觸發彈窗。
 */
export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewModeState] = useState<ViewMode>('rich-grid');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [totalBookmarks, setTotalBookmarks] = useState(0);

  /**
   * 設定當前檢視模式並持久化儲存至 IndexedDB
   * @param {ViewMode} mode 目標檢視模式 ('rich-grid' | 'compact-grid' | 'list')
   */
  function setViewMode(mode: ViewMode) {
    setViewModeState(mode);
    saveViewMode(mode);
  }

  // 彈窗委派引用（使用 useRef 避免觸發額外重繪與依賴無窮循環）
  const openAddModalRef = React.useRef<(() => void) | null>(null);
  const openTagModalRef = React.useRef<(() => void) | null>(null);
  const openBackupModalRef = React.useRef<(() => void) | null>(null);
  const openSettingsModalRef = React.useRef<((tab?: 'preferences' | 'backup') => void) | null>(null);

  /** 觸發開啟「新增書籤」彈窗 */
  const openAddModal = React.useCallback(() => {
    openAddModalRef.current?.();
  }, []);

  /** 註冊開啟「新增書籤」彈窗之執行函式 */
  const registerOpenAddModal = React.useCallback((fn: () => void) => {
    openAddModalRef.current = fn;
  }, []);

  /** 觸發開啟「標籤管理」彈窗 */
  const openTagModal = React.useCallback(() => {
    openTagModalRef.current?.();
  }, []);

  /** 註冊開啟「標籤管理」彈窗之執行函式 */
  const registerOpenTagModal = React.useCallback((fn: () => void) => {
    openTagModalRef.current = fn;
  }, []);

  /** 觸發開啟「備份與還原」彈窗 */
  const openBackupModal = React.useCallback(() => {
    if (openSettingsModalRef.current) {
      openSettingsModalRef.current('backup');
    } else {
      openBackupModalRef.current?.();
    }
  }, []);

  /** 註冊開啟「備份與還原」彈窗之執行函式 */
  const registerOpenBackupModal = React.useCallback((fn: () => void) => {
    openBackupModalRef.current = fn;
  }, []);

  /** 觸發開啟「設定中心」彈窗 */
  const openSettingsModal = React.useCallback((tab?: 'preferences' | 'backup') => {
    if (openSettingsModalRef.current) {
      openSettingsModalRef.current(tab);
    } else {
      openBackupModalRef.current?.();
    }
  }, []);

  /** 註冊開啟「設定中心」彈窗之執行函式 */
  const registerOpenSettingsModal = React.useCallback(
    (fn: (tab?: 'preferences' | 'backup') => void) => {
      openSettingsModalRef.current = fn;
    },
    []
  );

  return (
    <BookmarkContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        viewMode,
        setViewMode,
        sortOption,
        setSortOption,
        totalBookmarks,
        setTotalBookmarks,
        openAddModal,
        registerOpenAddModal,
        openTagModal,
        registerOpenTagModal,
        openBackupModal,
        registerOpenBackupModal,
        openSettingsModal,
        registerOpenSettingsModal,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

/**
 * 存取全域書籤介面狀態的 React Hook
 */
export function useBookmarkContext() {
  const ctx = useContext(BookmarkContext);
  if (!ctx) {
    throw new Error('useBookmarkContext must be used within a BookmarkProvider');
  }
  return ctx;
}

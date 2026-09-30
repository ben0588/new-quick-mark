import { get, set, del } from "idb-keyval";
import {
  BookmarkItem,
  TagItem,
  ViewMode,
  BackupData,
  TagColor,
  UserPreferences,
} from "@/types/bookmark";

/**
 * IndexedDB 鍵值常數定義
 */
const STORAGE_KEYS = {
  BOOKMARKS: "quickmark_bookmarks",
  TAGS: "quickmark_tags",
  VIEW_MODE: "quickmark_view_mode",
  PREFERENCES: "quickmark_preferences",
} as const;

/**
 * 預設使用者偏好設定
 */
export const DEFAULT_PREFERENCES: UserPreferences = {
  autoTranslateDescription: false,
};

/**
 * 預設標籤資料集：涵蓋 Webflow 5 色色票
 */
export const DEFAULT_TAGS: TagItem[] = [
  { name: "開發", color: "blue", createdAt: 1700000000000 },
  { name: "設計", color: "pink", createdAt: 1700000001000 },
  { name: "工具", color: "green", createdAt: 1700000002000 },
  { name: "框架", color: "purple", createdAt: 1700000003000 },
  { name: "雲端", color: "orange", createdAt: 1700000004000 },
];

/**
 * 預設精選範例書籤資料（供使用者初次進入時一鍵載入體驗）
 */
export const SAMPLE_BOOKMARKS: BookmarkItem[] = [
  {
    id: "sample-1",
    url: "https://github.com/facebook/react",
    title: "facebook/react: The library for web and native user interfaces",
    description: "世界領先的聲明式前端使用者介面構建庫。",
    image:
      "https://images.ctfassets.net/8aevphvgewt8/4pe4eOtUJ0ARpZRE4fNekf/f52b1f9c52f059a33170229883731ed0/GH-Homepage-Universe-img.png",
    favicon: "https://github.githubassets.com/favicons/favicon.png",
    domain: "github.com",
    tags: ["開發", "工具"],
    isPinned: true,
    clickCount: 12,
    githubStars: 232000,
    createdAt: Date.now() - 3600000 * 24 * 3,
    updatedAt: Date.now() - 3600000 * 24 * 3,
  },
  {
    id: "sample-2",
    url: "https://nextjs.org",
    title: "Next.js by Vercel - The React Framework",
    description:
      "用於建構全端 Web 應用程式的 React 框架，提供強大路由、SSR 與最佳化體驗。",
    image:
      "https://h8dxkfmaphn8o0p3.public.blob.vercel-storage.com/nextjs/twitter-card.png",
    favicon: "https://nextjs.org/favicon.ico",
    domain: "nextjs.org",
    tags: ["開發", "框架"],
    isPinned: true,
    clickCount: 8,
    createdAt: Date.now() - 3600000 * 24 * 2,
    updatedAt: Date.now() - 3600000 * 24 * 2,
  },
  {
    id: "sample-3",
    url: "https://www.figma.com",
    title: "Figma: The Collaborative Interface Design Tool",
    description:
      "強大且直覺的介面設計與協作工具，串聯設計師與開發團隊的最佳工作流。",
    image:
      "https://cdn.sanity.io/images/599r6htc/regionalized/b08d37520f7d5ad8d6562975b5932dd2d9a862bb-1200x630.gif?w=1200&amp;q=70&amp;fit=max&amp;auto=format",
    favicon: "https://static.figma.com/app/icon/1/favicon.png",
    domain: "figma.com",
    tags: ["設計", "工具"],
    isPinned: false,
    clickCount: 5,
    createdAt: Date.now() - 3600000 * 24 * 1,
    updatedAt: Date.now() - 3600000 * 24 * 1,
  },
  {
    id: "sample-4",
    url: "https://tailwindcss.com",
    title: "Tailwind CSS - Rapidly build modern websites",
    description:
      "以原子化 Utility 為核心的現代 CSS 框架，讓前端介面開發更快速乾淨。",
    image: "https://tailwindcss.com/api/og?path=%2F",
    favicon: "https://tailwindcss.com/favicons/favicon.ico",
    domain: "tailwindcss.com",
    tags: ["開發", "工具"],
    isPinned: false,
    clickCount: 3,
    createdAt: Date.now() - 3600000 * 12,
    updatedAt: Date.now() - 3600000 * 12,
  },
  {
    id: "sample-5",
    url: "https://vercel.com",
    title: "Vercel: Build and deploy the best Web experiences",
    description:
      "現代前端雲端部署平台，讓全球團隊秒級佈署與極速擴展靜態及無伺服器網站。",
    image:
      "https://lishhsx6kmthaacj.public.blob.vercel-storage.com/og-home-not-x.png",
    favicon: "https://vercel.com/favicon.ico",
    domain: "vercel.com",
    tags: ["雲端", "工具"],
    isPinned: false,
    clickCount: 4,
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 5,
  },
];

/**
 * 從本機 IndexedDB 讀取所有儲存的書籤
 * @returns {Promise<BookmarkItem[]>} 書籤陣列，若無資料則回傳空陣列 []
 */
export async function getBookmarks(): Promise<BookmarkItem[]> {
  try {
    const data = await get<BookmarkItem[]>(STORAGE_KEYS.BOOKMARKS);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Failed to get bookmarks from IndexedDB:", error);
    return [];
  }
}

/**
 * 將整批書籤陣列覆蓋寫入 IndexedDB
 * @param {BookmarkItem[]} items 欲儲存的書籤陣列
 */
export async function saveBookmarksList(items: BookmarkItem[]): Promise<void> {
  await set(STORAGE_KEYS.BOOKMARKS, items);
}

/**
 * 新增或更新單筆書籤：
 * - 若已存在相同 id 的書籤，則更新該書籤內容與 updatedAt 時間。
 * - 若為新書籤，則插入至陣列首位。
 * @param {BookmarkItem} item 欲儲存的書籤物件
 * @returns {Promise<BookmarkItem[]>} 更新後的完整書籤清單
 */
export async function saveBookmark(
  item: BookmarkItem,
): Promise<BookmarkItem[]> {
  const current = await getBookmarks();
  const index = current.findIndex((b) => b.id === item.id);
  let updated: BookmarkItem[];

  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...item, updatedAt: Date.now() };
  } else {
    updated = [item, ...current];
  }

  await saveBookmarksList(updated);
  return updated;
}

/**
 * 依據 ID 從 IndexedDB 刪除指定書籤
 * @param {string} id 書籤唯一識別碼
 * @returns {Promise<BookmarkItem[]>} 刪除後的剩餘書籤清單
 */
export async function deleteBookmark(id: string): Promise<BookmarkItem[]> {
  const current = await getBookmarks();
  const updated = current.filter((b) => b.id !== id);
  await saveBookmarksList(updated);
  return updated;
}

/**
 * 切換指定書籤的置頂 (Pinned) 狀態
 * @param {string} id 書籤唯一識別碼
 * @returns {Promise<BookmarkItem[]>} 更新後的書籤清單
 */
export async function togglePinBookmark(id: string): Promise<BookmarkItem[]> {
  const current = await getBookmarks();
  const updated = current.map((b) =>
    b.id === id ? { ...b, isPinned: !b.isPinned, updatedAt: Date.now() } : b,
  );
  await saveBookmarksList(updated);
  return updated;
}

/**
 * 累加指定書籤的點擊使用次數 (clickCount)
 * @param {string} id 書籤唯一識別碼
 * @returns {Promise<BookmarkItem[]>} 更新後的書籤清單
 */
export async function incrementClickCount(id: string): Promise<BookmarkItem[]> {
  const current = await getBookmarks();
  const updated = current.map((b) =>
    b.id === id ? { ...b, clickCount: (b.clickCount || 0) + 1 } : b,
  );
  await saveBookmarksList(updated);
  return updated;
}

/**
 * 從本機 IndexedDB 讀取所有標籤
 * @returns {Promise<TagItem[]>} 標籤陣列，初次為空時預設回傳 DEFAULT_TAGS
 */
export async function getTags(): Promise<TagItem[]> {
  try {
    const data = await get<TagItem[]>(STORAGE_KEYS.TAGS);
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
    return DEFAULT_TAGS;
  } catch (error) {
    console.error("Failed to get tags from IndexedDB:", error);
    return DEFAULT_TAGS;
  }
}

/**
 * 將整批標籤陣列覆蓋寫入 IndexedDB
 * @param {TagItem[]} items 標籤陣列
 */
export async function saveTagsList(items: TagItem[]): Promise<void> {
  await set(STORAGE_KEYS.TAGS, items);
}

/**
 * 新增或更新單一標籤
 * @param {TagItem} tag 標籤物件
 * @returns {Promise<TagItem[]>} 更新後的標籤清單
 */
export async function saveTag(tag: TagItem): Promise<TagItem[]> {
  const current = await getTags();
  const index = current.findIndex(
    (t) => t.name.toLowerCase() === tag.name.toLowerCase(),
  );
  let updated: TagItem[];

  if (index >= 0) {
    updated = [...current];
    updated[index] = tag;
  } else {
    updated = [...current, tag];
  }

  await saveTagsList(updated);
  return updated;
}

/**
 * 重新命名或更改標籤顏色：
 * 同步更新所有已存在書籤中的該標籤關聯字串。
 * @param {string} oldName 原標籤名稱
 * @param {string} newName 新標籤名稱
 * @param {TagColor} newColor 新顏色
 * @returns {Promise<{ tags: TagItem[]; bookmarks: BookmarkItem[] }>} 更新後的標籤與書籤
 */
export async function updateTag(
  oldName: string,
  newName: string,
  newColor: TagColor,
): Promise<{ tags: TagItem[]; bookmarks: BookmarkItem[] }> {
  const currentTags = await getTags();
  const updatedTags = currentTags.map((t) =>
    t.name === oldName ? { ...t, name: newName.trim(), color: newColor } : t,
  );
  await saveTagsList(updatedTags);

  const currentBookmarks = await getBookmarks();
  const updatedBookmarks = currentBookmarks.map((b) => ({
    ...b,
    tags: b.tags.map((t) => (t === oldName ? newName.trim() : t)),
  }));
  await saveBookmarksList(updatedBookmarks);

  return { tags: updatedTags, bookmarks: updatedBookmarks };
}

/**
 * 刪除標籤：
 * 同時自所有書籤的 tags 陣列中移除該標籤名稱。
 * @param {string} tagName 欲刪除的標籤名稱
 * @returns {Promise<{ tags: TagItem[]; bookmarks: BookmarkItem[] }>} 更新後的標籤與書籤
 */
export async function deleteTag(
  tagName: string,
): Promise<{ tags: TagItem[]; bookmarks: BookmarkItem[] }> {
  const currentTags = await getTags();
  const updatedTags = currentTags.filter((t) => t.name !== tagName);
  await saveTagsList(updatedTags);

  const currentBookmarks = await getBookmarks();
  const updatedBookmarks = currentBookmarks.map((b) => ({
    ...b,
    tags: b.tags.filter((t) => t !== tagName),
  }));
  await saveBookmarksList(updatedBookmarks);

  return { tags: updatedTags, bookmarks: updatedBookmarks };
}

/**
 * 取得使用者上次選擇的檢視模式偏好
 * @returns {Promise<ViewMode>} 'rich-grid' | 'compact-grid' | 'list'
 */
export async function getViewMode(): Promise<ViewMode> {
  try {
    const mode = await get<ViewMode>(STORAGE_KEYS.VIEW_MODE);
    if (mode === "compact-grid" || mode === "list" || mode === "rich-grid") {
      return mode;
    }
    return "rich-grid";
  } catch {
    return "rich-grid";
  }
}

/**
 * 記住使用者當前選用的檢視模式
 * @param {ViewMode} mode 'rich-grid' | 'compact-grid' | 'list'
 */
export async function saveViewMode(mode: ViewMode): Promise<void> {
  await set(STORAGE_KEYS.VIEW_MODE, mode);
}

/**
 * 取得使用者偏好設定
 * @returns {Promise<UserPreferences>}
 */
export async function getPreferences(): Promise<UserPreferences> {
  try {
    const prefs = await get<UserPreferences>(STORAGE_KEYS.PREFERENCES);
    return {
      ...DEFAULT_PREFERENCES,
      ...(prefs || {}),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/**
 * 儲存使用者偏好設定
 * @param {UserPreferences} prefs
 */
export async function savePreferences(prefs: UserPreferences): Promise<void> {
  await set(STORAGE_KEYS.PREFERENCES, prefs);
}

/**
 * 匯出完整 JSON 備份檔案內容字串
 * @returns {Promise<string>} 格式化後的 JSON 字串
 */
export async function exportBackupJson(): Promise<string> {
  const bookmarks = await getBookmarks();
  const tags = await getTags();
  const preferences = await getPreferences();
  const backup: BackupData = {
    version: 1,
    exportedAt: Date.now(),
    bookmarks,
    tags,
    preferences,
  };
  return JSON.stringify(backup, null, 2);
}

/**
 * 匯入 JSON 備份檔案並還原至 IndexedDB：
 * @param {string} jsonString 使用者上傳的備份 JSON 字串
 * @param {'merge' | 'overwrite'} mode 'merge' 增量合併；'overwrite' 清空覆蓋
 * @returns {Promise<{ success: boolean; count: number; message: string }>} 執行結果
 */
export async function importBackupJson(
  jsonString: string,
  mode: "merge" | "overwrite",
): Promise<{ success: boolean; count: number; message: string }> {
  try {
    const parsed = JSON.parse(jsonString) as Partial<BackupData>;
    if (!parsed || !Array.isArray(parsed.bookmarks)) {
      return {
        success: false,
        count: 0,
        message: "JSON 格式不正確，缺少 bookmarks 陣列。",
      };
    }

    const importedBookmarks = parsed.bookmarks.filter(
      (b) => b && b.url && b.title,
    );
    const importedTags = Array.isArray(parsed.tags) ? parsed.tags : [];

    if (mode === "overwrite") {
      await saveBookmarksList(importedBookmarks);
      if (importedTags.length > 0) {
        await saveTagsList(importedTags);
      }
      if (parsed.preferences) {
        await savePreferences(parsed.preferences);
      }
      return {
        success: true,
        count: importedBookmarks.length,
        message: `成功清空並覆蓋匯入 ${importedBookmarks.length} 筆書籤！`,
      };
    }

    // Merge 增量合併模式：比對 URL
    const currentBookmarks = await getBookmarks();
    const bookmarkMap = new Map<string, BookmarkItem>();

    for (const b of currentBookmarks) {
      bookmarkMap.set(b.url.toLowerCase(), b);
    }

    for (const b of importedBookmarks) {
      bookmarkMap.set(b.url.toLowerCase(), b);
    }

    const mergedBookmarks = Array.from(bookmarkMap.values());
    await saveBookmarksList(mergedBookmarks);

    // 合併標籤
    const currentTags = await getTags();
    const tagMap = new Map<string, TagItem>();
    for (const t of currentTags) {
      tagMap.set(t.name.toLowerCase(), t);
    }
    for (const t of importedTags) {
      tagMap.set(t.name.toLowerCase(), t);
    }
    await saveTagsList(Array.from(tagMap.values()));

    if (parsed.preferences) {
      const currentPrefs = await getPreferences();
      await savePreferences({
        ...currentPrefs,
        ...parsed.preferences,
      });
    }

    return {
      success: true,
      count: importedBookmarks.length,
      message: `成功合併匯入！現有總書籤數：${mergedBookmarks.length} 筆。`,
    };
  } catch (err) {
    return {
      success: false,
      count: 0,
      message: `解析 JSON 失敗: ${(err as Error).message}`,
    };
  }
}

/**
 * 寫入精選示範資料（GitHub、Next.js、Figma、Tailwind CSS、Vercel）
 * @returns {Promise<{ bookmarks: BookmarkItem[]; tags: TagItem[] }>}
 */
export async function seedSampleData(): Promise<{
  bookmarks: BookmarkItem[];
  tags: TagItem[];
}> {
  await saveBookmarksList(SAMPLE_BOOKMARKS);
  await saveTagsList(DEFAULT_TAGS);
  return { bookmarks: SAMPLE_BOOKMARKS, tags: DEFAULT_TAGS };
}

/**
 * 清空 IndexedDB 儲存庫內所有資料
 */
export async function clearAllData(): Promise<void> {
  await del(STORAGE_KEYS.BOOKMARKS);
  await del(STORAGE_KEYS.TAGS);
  await del(STORAGE_KEYS.VIEW_MODE);
  await del(STORAGE_KEYS.PREFERENCES);
}

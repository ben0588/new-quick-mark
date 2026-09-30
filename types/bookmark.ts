/**
 * 預設標籤色彩色票聯合型別（包含 Webflow 5 色與預設灰色）
 */
export type PresetTagColor = 'purple' | 'pink' | 'blue' | 'orange' | 'green' | 'default';

/**
 * 標籤色彩型別：支援預設色票關鍵字，或使用者自訂之 Hex 色碼字串（例如 '#10b981'）
 */
export type TagColor = PresetTagColor | string;

/**
 * 標籤資料項目介面
 */
export interface TagItem {
  /** 標籤名稱（例如：「開發」、「設計」） */
  name: string;
  /** 標籤所屬色彩主題（預設色票名或 Hex 色碼） */
  color: TagColor;
  /** 建立時間毫秒時間戳 */
  createdAt: number;
}

/**
 * 書籤核心資料項目介面
 */
export interface BookmarkItem {
  /** 書籤唯一識別碼 */
  id: string;
  /** 書籤目標網址 (URL) */
  url: string;
  /** 網站標題 */
  title: string;
  /** 網站內容描述 */
  description: string;
  /** 網站 OpenGraph 封面縮圖網址 */
  image?: string;
  /** 網站 Favicon 圖示網址 */
  favicon?: string;
  /** 網站主網域名稱（例如：github.com） */
  domain: string;
  /** 關聯標籤名稱陣列 */
  tags: string[];
  /** 是否釘選置頂 */
  isPinned: boolean;
  /** 累計點擊使用次數 */
  clickCount: number;
  /** GitHub Repository 星星數（若為 GitHub 專案） */
  githubStars?: number;
  /** 建立時間毫秒時間戳 */
  createdAt: number;
  /** 最後更新時間毫秒時間戳 */
  updatedAt: number;
}

/**
 * 書籤清單檢視模式：
 * - 'rich-grid': 大卡網格模式（含大型封面圖）
 * - 'compact-grid': 緊湊小卡模式（聚焦 Favicon 與高密度標題）
 * - 'list': 條列清單模式（單行水平結構）
 */
export type ViewMode = 'rich-grid' | 'compact-grid' | 'list';

/**
 * 書籤排序選項：
 * - 'newest': 最新建立優先
 * - 'oldest': 最早建立優先
 * - 'most-clicked': 最常使用（點擊次數最高）優先
 * - 'title-az': 標題名稱 A-Z / 字典序排序
 */
export type SortOption = 'newest' | 'oldest' | 'most-clicked' | 'title-az';

/**
 * 使用者偏好設定介面
 */
export interface UserPreferences {
  /** 爬取網頁中繼資料時，是否自動將非繁體中文之描述翻譯成繁體中文 */
  autoTranslateDescription: boolean;
}

/**
 * JSON 匯出與匯入備份資料結構
 */
export interface BackupData {
  /** 備份格式版本號 */
  version: number;
  /** 匯出時間毫秒時間戳 */
  exportedAt: number;
  /** 備份之書籤清單 */
  bookmarks: BookmarkItem[];
  /** 備份之自訂標籤清單 */
  tags: TagItem[];
  /** 備份之使用者偏好設定（選填） */
  preferences?: UserPreferences;
}

/**
 * 後端 `/api/metadata` 網址爬取回傳之 OpenGraph 與中繼資料結構
 */
export interface MetadataResponse {
  /** 解析出的網頁標題 */
  title: string;
  /** 解析出的網頁描述 */
  description: string;
  /** OpenGraph 圖片網址 */
  image?: string;
  /** 網站 Favicon 圖示網址 */
  favicon?: string;
  /** 網域名稱 */
  domain: string;
  /** 正規化後的完整網址 */
  url: string;
  /** GitHub Repository 星星數（若為 GitHub 專案） */
  githubStars?: number;
}

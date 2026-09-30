import { PresetTagColor, TagColor } from '@/types/bookmark';

/**
 * 將使用者輸入之網址進行標準化格式處理：
 * 1. 去除首尾多餘空白。
 * 2. 若缺少 http:// 或 https:// 協定前綴，則自動補齊 https://。
 *
 * @param {string} input 使用者輸入之原始網址字串
 * @returns {string} 標準化後的完整 URL 字串
 */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * 從指定網址字串中安全解析並擷取主網域名稱 (Hostname)：
 * - 自動去除開頭的 'www.' 前綴（例如：'www.github.com' -> 'github.com'）。
 * - 若解析失敗則降級回傳原始字串。
 *
 * @param {string} url 目標網址
 * @returns {string} 純網域名稱
 */
export function extractDomain(url: string): string {
  try {
    const parsed = new URL(normalizeUrl(url));
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

/**
 * 產生 Google Favicon 服務之圖示抓取 URL，做為網站未能提供圖示時之備援方案
 *
 * @param {string} domain 網站網域名稱
 * @returns {string} 128px 尺寸規格之 Google Favicon 請求網址
 */
export function getGoogleFaviconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

/**
 * Webflow 5 色經典光譜與預設灰色的色票主題樣式對照常數表
 * 定義了各標籤色彩之中文名稱、Hex 色碼、背景類別、文字類別、邊框類別與選中狀態樣式
 */
export const TAG_COLORS: Record<
  PresetTagColor,
  { name: string; hex: string; bgClass: string; textClass: string; borderClass: string; activeClass: string }
> = {
  purple: {
    name: '紫色',
    hex: '#7a3dff',
    bgClass: 'bg-[var(--color-accent-purple)]/10',
    textClass: 'text-[var(--color-accent-purple)]',
    borderClass: 'border-[var(--color-accent-purple)]/30',
    activeClass: 'bg-[var(--color-accent-purple)] text-white border-transparent',
  },
  pink: {
    name: '粉色',
    hex: '#ed52cb',
    bgClass: 'bg-[var(--color-accent-pink)]/10',
    textClass: 'text-[var(--color-accent-pink)]',
    borderClass: 'border-[var(--color-accent-pink)]/30',
    activeClass: 'bg-[var(--color-accent-pink)] text-white border-transparent',
  },
  blue: {
    name: '藍色',
    hex: '#3b89ff',
    bgClass: 'bg-[var(--color-accent-blue)]/10',
    textClass: 'text-[var(--color-accent-blue)]',
    borderClass: 'border-[var(--color-accent-blue)]/30',
    activeClass: 'bg-[var(--color-accent-blue)] text-white border-transparent',
  },
  orange: {
    name: '橘色',
    hex: '#ff6b00',
    bgClass: 'bg-[var(--color-accent-orange)]/10',
    textClass: 'text-[var(--color-accent-orange)]',
    borderClass: 'border-[var(--color-accent-orange)]/30',
    activeClass: 'bg-[var(--color-accent-orange)] text-white border-transparent',
  },
  green: {
    name: '綠色',
    hex: '#00d722',
    bgClass: 'bg-[var(--color-accent-green)]/10',
    textClass: 'text-[var(--color-accent-green)]',
    borderClass: 'border-[var(--color-accent-green)]/30',
    activeClass: 'bg-[var(--color-accent-green)] text-[var(--color-primary)] border-transparent',
  },
  default: {
    name: '預設灰',
    hex: '#6c707a',
    bgClass: 'bg-muted',
    textClass: 'text-card-foreground',
    borderClass: 'border-border',
    activeClass: 'bg-primary text-primary-foreground border-transparent',
  },
};

/**
 * 精選擴充調色盤清單（包含 Webflow 經典 5 色、預設灰與高質感延伸色票）
 */
export const EXTENDED_PALETTE_COLORS: Array<{ name: string; hex: string; key: TagColor }> = [
  { name: '紫色', hex: '#7a3dff', key: 'purple' },
  { name: '粉色', hex: '#ed52cb', key: 'pink' },
  { name: '藍色', hex: '#3b89ff', key: 'blue' },
  { name: '橘色', hex: '#ff6b00', key: 'orange' },
  { name: '綠色', hex: '#00d722', key: 'green' },
  { name: '預設灰', hex: '#6c707a', key: 'default' },
  { name: '琥珀黃', hex: '#f59e0b', key: '#f59e0b' },
  { name: '翡翠綠', hex: '#10b981', key: '#10b981' },
  { name: '天青藍', hex: '#0ea5e9', key: '#0ea5e9' },
  { name: '靛青色', hex: '#6366f1', key: '#6366f1' },
  { name: '玫瑰紅', hex: '#f43f5e', key: '#f43f5e' },
];

/**
 * 標籤色彩動態解析回傳結構
 */
export interface TagColorMetaResult {
  name: string;
  hex: string;
  className: string;
  style?: React.CSSProperties;
}

/**
 * 依據標籤顏色鍵值（預設色或自訂 Hex 色碼）動態取得色彩樣式
 *
 * @param {TagColor | string | undefined} color 色彩鍵值或 Hex
 * @param {boolean} isActive 是否處於被選中/Active 狀態
 * @returns {TagColorMetaResult}
 */
export function getTagColorMeta(
  color: TagColor | string | undefined,
  isActive: boolean = false
): TagColorMetaResult {
  const c = color || 'default';

  // 1. 若為既有預設色票
  if (c in TAG_COLORS) {
    const preset = TAG_COLORS[c as PresetTagColor];
    return {
      name: preset.name,
      hex: preset.hex,
      className: isActive
        ? preset.activeClass
        : `${preset.bgClass} ${preset.textClass} ${preset.borderClass}`,
    };
  }

  // 2. 自訂 Hex 色碼處理
  const hex = c.startsWith('#') ? c : `#${c}`;
  if (isActive) {
    return {
      name: hex,
      hex,
      className: 'border-transparent text-white shadow-xs',
      style: {
        backgroundColor: hex,
      },
    };
  }

  return {
    name: hex,
    hex,
    className: '',
    style: {
      backgroundColor: `${hex}1a`, // ~10% 透明度背景
      color: hex,
      borderColor: `${hex}40`,     // ~25% 透明度邊框
    },
  };
}

/**
 * 格式化大數值為帶有 k 或 M 之後綴字串（例如 14,200 -> '14.2k'）
 *
 * @param {number | undefined | null} num 目標數值
 * @returns {string} 格式化文字
 */
export function formatNumberK(num: number | undefined | null): string {
  if (num === undefined || num === null) return '';
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
}


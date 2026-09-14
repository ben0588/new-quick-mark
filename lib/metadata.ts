import { TagColor } from '@/types/bookmark';

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(normalizeUrl(url));
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

export function getGoogleFaviconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

export const TAG_COLORS: Record<TagColor, { name: string; hex: string; bgClass: string; textClass: string; borderClass: string; activeClass: string }> = {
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

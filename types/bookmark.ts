export type TagColor = 'purple' | 'pink' | 'blue' | 'orange' | 'green' | 'default';

export interface TagItem {
  name: string;
  color: TagColor;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  url: string;
  title: string;
  description: string;
  image?: string;
  favicon?: string;
  domain: string;
  tags: string[];
  isPinned: boolean;
  clickCount: number;
  createdAt: number;
  updatedAt: number;
}

export type ViewMode = 'rich-grid' | 'compact-grid' | 'list';

export type SortOption = 'newest' | 'oldest' | 'most-clicked' | 'title-az';

export interface BackupData {
  version: number;
  exportedAt: number;
  bookmarks: BookmarkItem[];
  tags: TagItem[];
}

export interface MetadataResponse {
  title: string;
  description: string;
  image?: string;
  favicon?: string;
  domain: string;
  url: string;
}

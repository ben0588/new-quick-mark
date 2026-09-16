'use client';

import React, { useState } from 'react';
import { X, Tags, Trash2, Plus, Check } from 'lucide-react';
import { TagItem, TagColor } from '@/types/bookmark';
import { TAG_COLORS } from '@/lib/metadata';
import { confirmDeleteSwal } from '@/lib/swal';
import { useTranslations } from 'next-intl';

interface TagManagerModalProps {
  /** 彈窗是否開啟 */
  isOpen: boolean;
  /** 關閉彈窗回調函式 */
  onClose: () => void;
  /** 目前所有標籤清單 */
  tags: TagItem[];
  /** 每個標籤對應的關聯書籤數量字典 */
  tagCounts: Record<string, number>;
  /** 新增標籤的回調函式 */
  onSaveTag: (tag: TagItem) => Promise<void>;
  /** 修改既有標籤（名稱或顏色）的回調函式，會同步更新所有關聯書籤 */
  onUpdateTag: (oldName: string, newName: string, newColor: TagColor) => Promise<void>;
  /** 刪除標籤的回調函式，會同步將所有書籤中的該標籤移除 */
  onDeleteTag: (tagName: string) => Promise<void>;
}

/**
 * 標籤管理抽屜/彈窗元件 (TagManagerModal)
 *
 * 【功能說明】：
 * - 集中管理系統中所有的自訂標籤。
 * - 支援為標籤挑選 Webflow 5 色色票（紫、粉、藍、橘、綠）或預設灰色。
 * - 支援行內編輯標籤名稱與變更顏色，並即時自動連動更新已儲存書籤的關聯標籤。
 * - 刪除標籤時主動檢查關聯書籤數並進行二次防誤刪確認。
 */
export function TagManagerModal({
  isOpen,
  onClose,
  tags,
  tagCounts,
  onSaveTag,
  onUpdateTag,
  onDeleteTag,
}: TagManagerModalProps) {
  // 新增標籤的表單狀態
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState<TagColor>('blue');

  // 行內編輯狀態
  const [editingTagName, setEditingTagName] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editColorValue, setEditColorValue] = useState<TagColor>('blue');

  const t = useTranslations('Modal.tagManager');
  const tSwal = useTranslations('SweetAlert');

  if (!isOpen) return null;

  /**
   * 處理新增標籤送出
   */
  async function handleCreateTag(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newTagName.trim();
    if (!trimmed) return;

    await onSaveTag({
      name: trimmed,
      color: newTagColor,
      createdAt: Date.now(),
    });
    setNewTagName('');
  }

  /**
   * 進入指定標籤的行內編輯模式
   */
  function handleStartEdit(tag: TagItem) {
    setEditingTagName(tag.name);
    setEditNameValue(tag.name);
    setEditColorValue(tag.color);
  }

  /**
   * 儲存行內編輯結果：更新名稱與色彩
   */
  async function handleSaveEdit(oldName: string) {
    const trimmed = editNameValue.trim();
    if (!trimmed) return;
    await onUpdateTag(oldName, trimmed, editColorValue);
    setEditingTagName(null);
  }

  /**
   * 取消行內編輯
   */
  function handleCancelEdit() {
    setEditingTagName(null);
  }

  /**
   * 刪除標籤：附帶關聯數檢查之 SweetAlert2 二次確認
   */
  async function handleDelete(tagName: string) {
    const confirmed = await confirmDeleteSwal({
      title: tSwal('deleteTagTitle'),
      text: tSwal('deleteTagText', { name: tagName }),
      confirmButtonText: tSwal('confirmDelete'),
      cancelButtonText: tSwal('cancel'),
    });

    if (confirmed) {
      await onDeleteTag(tagName);
    }
  }

  const availableColors: TagColor[] = ['purple', 'pink', 'blue', 'orange', 'green', 'default'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card text-card-foreground rounded-md border border-border shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* 標頭 */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-primary text-primary-foreground flex items-center justify-center">
              <Tags className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-foreground">{t('title')}</h2>
              <p className="text-xs text-muted-foreground">{t('color')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-sm text-muted-foreground hover:text-foreground active:scale-90 transition-all"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* 建立新標籤輸入列 */}
        <div className="p-4 border-b border-border bg-muted/30">
          <form onSubmit={handleCreateTag} className="flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              value={newTagName}
              onChange={function (e) {
                setNewTagName(e.target.value);
              }}
              placeholder={t('addPlaceholder')}
              className="w-full sm:flex-1 h-8 px-3 bg-muted text-foreground placeholder:text-muted-foreground text-xs rounded-sm border border-border focus:outline-hidden focus:border-foreground"
            />
            {/* 5 色色彩選取圓點 */}
            <div className="flex items-center gap-1.5 shrink-0">
              {availableColors.map((col) => {
                const isSelected = newTagColor === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={function () {
                      setNewTagColor(col);
                    }}
                    title={TAG_COLORS[col].name}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform active:scale-90 ${
                      isSelected ? 'ring-2 ring-foreground scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: TAG_COLORS[col].hex }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
            <button
              type="submit"
              disabled={!newTagName.trim()}
              className="w-full sm:w-auto h-8 px-3 bg-primary text-primary-foreground text-xs font-medium rounded-sm flex items-center justify-center gap-1 active:scale-95 disabled:opacity-40 transition-all shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>{t('addBtn')}</span>
            </button>
          </form>
        </div>

        {/* 現有標籤清單區塊 */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {tags.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-xs">
              {t('noTags')}
            </div>
          ) : (
            tags.map((tag) => {
              const count = tagCounts[tag.name] || 0;
              const isEditing = editingTagName === tag.name;
              const colorMeta = TAG_COLORS[tag.color] || TAG_COLORS.default;

              if (isEditing) {
                return (
                  <div
                    key={tag.name}
                    className="p-3 bg-muted/60 rounded-sm border border-foreground/30 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editNameValue}
                        onChange={function (e) {
                          setEditNameValue(e.target.value);
                        }}
                        className="h-8 px-2 bg-card text-foreground text-xs rounded-sm border border-border flex-1"
                      />
                      <div className="flex items-center gap-1">
                        {availableColors.map((col) => {
                          const isSelected = editColorValue === col;
                          return (
                            <button
                              key={col}
                              type="button"
                              onClick={function () {
                                setEditColorValue(col);
                              }}
                              className={`w-5 h-5 rounded-full flex items-center justify-center transition-transform ${
                                isSelected ? 'ring-2 ring-foreground scale-110' : 'opacity-70'
                              }`}
                              style={{ backgroundColor: TAG_COLORS[col].hex }}
                            >
                              {isSelected && (
                                <Check className="w-3 h-3 text-white stroke-[2.5]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="h-7 px-2.5 rounded-sm border border-border bg-card text-card-foreground text-xs"
                      >
                        {t('cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={function () {
                          handleSaveEdit(tag.name);
                        }}
                        className="h-7 px-3 rounded-sm bg-primary text-primary-foreground text-xs font-medium"
                      >
                        {t('save')}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={tag.name}
                  className="flex items-center justify-between p-2.5 bg-muted/30 hover:bg-muted/60 rounded-sm border border-border transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: colorMeta.hex }}
                    />
                    <span className="font-medium text-xs text-foreground">{tag.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded-xs border border-border/60">
                      {count}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={function () {
                        handleStartEdit(tag);
                      }}
                      className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground active:scale-95 transition-all"
                    >
                      {t('edit')}
                    </button>
                    <button
                      type="button"
                      onClick={function () {
                        handleDelete(tag.name);
                      }}
                      className="p-1 text-danger hover:text-danger/80 active:scale-90 transition-all"
                      title={t('delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5 stroke-[1.8]" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 底欄 */}
        <div className="p-3 border-t border-border bg-muted/10 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}

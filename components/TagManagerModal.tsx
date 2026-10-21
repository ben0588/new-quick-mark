'use client';

import React, { useState, useRef } from 'react';
import { X, Tags, Trash2, Plus, Check, Pipette, GripVertical, ArrowDownWideNarrow } from 'lucide-react';
import { TagItem, TagColor } from '@/types/bookmark';
import { getTagColorMeta, EXTENDED_PALETTE_COLORS } from '@/lib/metadata';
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
  /** 拖曳調整標籤順序的回調函式 */
  onReorderTags?: (newTags: TagItem[]) => Promise<void>;
}

/**
 * 標籤選色器組件：含精選色票與原生全色域自訂選色器
 */
function TagColorPicker({
  value,
  onChange,
}: {
  value: TagColor;
  onChange: (color: TagColor) => void;
}) {
  const colorInputRef = useRef<HTMLInputElement>(null);
  const isCustom = !EXTENDED_PALETTE_COLORS.some(
    (c) => c.key === value || c.hex.toLowerCase() === value.toLowerCase()
  );
  const customHex = isCustom ? (value.startsWith('#') ? value : `#${value}`) : '#6366f1';

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {EXTENDED_PALETTE_COLORS.map((col) => {
        const isSelected =
          value === col.key || (col.hex.toLowerCase() === value.toLowerCase() && !isCustom);
        return (
          <button
            key={col.key}
            type="button"
            onClick={() => onChange(col.key)}
            title={col.name}
            className={`w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isSelected
                ? 'ring-2 ring-foreground scale-110 shadow-xs'
                : 'opacity-70 hover:opacity-100 hover:scale-105'
            }`}
            style={{ backgroundColor: col.hex }}
          >
            {isSelected && <Check className="w-3 h-3 text-white stroke-[2.5]" />}
          </button>
        );
      })}

      {/* 原生調色盤自訂色彩按鈕 */}
      <div className="relative flex items-center">
        <input
          ref={colorInputRef}
          type="color"
          value={customHex}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer pointer-events-none"
          tabIndex={-1}
        />
        <button
          type="button"
          onClick={() => colorInputRef.current?.click()}
          title="自訂全色域調色盤（吸管取色）"
          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
            isCustom
              ? 'ring-2 ring-foreground scale-110 shadow-xs border-transparent'
              : 'border-border/80 opacity-70 hover:opacity-100 hover:scale-105 bg-gradient-to-tr from-rose-500 via-emerald-400 to-sky-500'
          }`}
          style={isCustom ? { backgroundColor: customHex } : undefined}
        >
          {isCustom ? (
            <Check className="w-3 h-3 text-white stroke-[2.5]" />
          ) : (
            <Pipette className="w-2.5 h-2.5 text-white drop-shadow-xs stroke-[2.2]" />
          )}
        </button>
      </div>
    </div>
  );
}

/**
 * 標籤管理抽屜/彈窗元件 (TagManagerModal)
 *
 * 【功能說明】：
 * - 集中管理系統中所有的自訂標籤。
 * - 支援為標籤挑選 Webflow 5 色、高質感精選色票或原生全色域自訂色碼。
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
  onReorderTags,
}: TagManagerModalProps) {
  // 新增標籤的表單狀態
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState<TagColor>('blue');

  // 行內編輯狀態
  const [editingTagName, setEditingTagName] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editColorValue, setEditColorValue] = useState<TagColor>('blue');

  // 拖曳排序狀態
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const t = useTranslations('Modal.tagManager');
  const tSwal = useTranslations('SweetAlert');

  if (!isOpen) return null;

  /**
   * 拖曳開始事件
   */
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  /**
   * 拖曳懸停事件
   */
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  /**
   * 放開放置事件 (Drop)：完成排序並觸發回調
   */
  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newTags = [...tags];
    const [moved] = newTags.splice(draggedIndex, 1);
    newTags.splice(targetIndex, 0, moved);

    setDraggedIndex(null);
    setDragOverIndex(null);

    if (onReorderTags) {
      await onReorderTags(newTags);
    }
  };

  /**
   * 拖曳結束或取消
   */
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  /**
   * 依關聯書籤數量由多到少快速排序標籤
   */
  const handleSortByCount = async () => {
    if (!onReorderTags || tags.length <= 1) return;
    const sorted = [...tags].sort((a, b) => {
      const countA = tagCounts[a.name] || 0;
      const countB = tagCounts[b.name] || 0;
      if (countB !== countA) {
        return countB - countA;
      }
      return a.createdAt - b.createdAt;
    });

    await onReorderTags(sorted);
  };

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
            className="p-1 rounded-sm text-muted-foreground hover:text-foreground active:scale-90 transition-all cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* 建立新標籤輸入列 */}
        <div className="p-4 border-b border-border bg-muted/30">
          <form onSubmit={handleCreateTag} className="space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder={t('addPlaceholder')}
                className="w-full sm:flex-1 h-8 px-3 bg-muted text-foreground placeholder:text-muted-foreground text-xs rounded-sm border border-border focus:outline-hidden focus:border-foreground"
              />
              <button
                type="submit"
                disabled={!newTagName.trim()}
                className="w-full sm:w-auto h-8 px-3 bg-primary text-primary-foreground text-xs font-medium rounded-sm flex items-center justify-center gap-1 active:scale-95 disabled:opacity-40 transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2]" />
                <span>{t('addBtn')}</span>
              </button>
            </div>
            {/* 色彩選取器 */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-muted-foreground">挑選色彩：</span>
              <TagColorPicker value={newTagColor} onChange={setNewTagColor} />
            </div>
          </form>
        </div>

        {/* 現有標籤清單區塊 */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {tags.length > 0 && (
            <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1 pb-1">
              <span>{t('existingTags', { count: tags.length })}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSortByCount}
                  title={t('sortByCount')}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-xs bg-muted/80 hover:bg-muted text-[11px] text-foreground border border-border transition-all active:scale-95 cursor-pointer shadow-2xs"
                >
                  <ArrowDownWideNarrow className="w-3 h-3 stroke-[2]" />
                  <span>{t('sortByCount')}</span>
                </button>
                <span className="text-[10px] text-muted-foreground/80 hidden sm:inline">{t('dragToReorder')}</span>
              </div>
            </div>
          )}

          {tags.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-xs">{t('noTags')}</div>
          ) : (
            tags.map((tag, index) => {
              const count = tagCounts[tag.name] || 0;
              const isEditing = editingTagName === tag.name;
              const colorMeta = getTagColorMeta(tag.color);
              const isDraggingThis = draggedIndex === index;
              const isOverThis =
                dragOverIndex === index && draggedIndex !== null && draggedIndex !== index;
              const isDroppingAbove = isOverThis && draggedIndex !== null && draggedIndex > index;
              const isDroppingBelow = isOverThis && draggedIndex !== null && draggedIndex < index;

              if (isEditing) {
                return (
                  <div
                    key={tag.name}
                    className="p-3 bg-muted/60 rounded-sm border border-foreground/30 space-y-2.5"
                  >
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        value={editNameValue}
                        onChange={(e) => setEditNameValue(e.target.value)}
                        className="h-8 px-2 bg-card text-foreground text-xs rounded-sm border border-border flex-1"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground">更換色彩：</span>
                        <TagColorPicker value={editColorValue} onChange={setEditColorValue} />
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="h-7 px-2.5 rounded-sm border border-border bg-card text-card-foreground text-xs cursor-pointer"
                      >
                        {t('cancel')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(tag.name)}
                        className="h-7 px-3 rounded-sm bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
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
                  draggable={!isEditing}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`group flex items-center justify-between p-2.5 rounded-sm border transition-all ${
                    isDraggingThis
                      ? 'opacity-40 border-dashed border-primary bg-primary/5 scale-[0.99]'
                      : isDroppingAbove
                      ? 'border-t-2 border-t-primary border-border bg-muted/70 shadow-xs'
                      : isDroppingBelow
                      ? 'border-b-2 border-b-primary border-border bg-muted/70 shadow-xs'
                      : 'bg-muted/30 hover:bg-muted/60 border-border'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {/* 拖拉握柄 Icon */}
                    <div
                      className="text-muted-foreground/40 group-hover:text-muted-foreground cursor-grab active:cursor-grabbing p-0.5 -ml-1 transition-colors touch-none select-none"
                      title={t('dragToReorder')}
                    >
                      <GripVertical className="w-3.5 h-3.5 stroke-[2]" />
                    </div>

                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: colorMeta.hex }}
                    />
                    <span className="font-medium text-xs text-foreground select-none">{tag.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded-xs border border-border/60">
                      {count}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      draggable={false}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={() => handleStartEdit(tag)}
                      className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground active:scale-95 transition-all cursor-pointer"
                    >
                      {t('edit')}
                    </button>
                    <button
                      type="button"
                      draggable={false}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={() => handleDelete(tag.name)}
                      className="p-1 text-danger hover:text-danger/80 active:scale-90 transition-all cursor-pointer"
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
            className="h-8 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all cursor-pointer"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}

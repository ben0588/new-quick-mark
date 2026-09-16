'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  Database,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileJson,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { exportBackupJson, importBackupJson } from '@/lib/storage';
import { useTranslations } from 'next-intl';

interface BackupModalProps {
  /** 彈窗是否開啟 */
  isOpen: boolean;
  /** 關閉彈窗回調函式 */
  onClose: () => void;
  /** 當資料發生變更（如匯入完成）時通知父層刷新狀態的回調函式 */
  onDataChanged: () => void;
  /** 目前儲存的書籤總數 */
  totalBookmarks: number;
}

/**
 * 備份與還原彈窗元件 (BackupModal)
 *
 * 【功能說明】：
 * - 匯出：將本機 IndexedDB 的所有書籤與標籤資料序列化為標準 JSON 檔案下載至本機。
 * - 匯入：解析使用者上傳的 QuickMark 備份 JSON 檔案，並提供兩種還原模式：
 *   1. 「增量合併匯入 (Merge)」：比對 URL，已存在的更新內容，新網址自動追加，不遺失現有書籤。
 *   2. 「清空覆蓋匯入 (Overwrite)」：清空目前 IndexedDB 所有書籤，完全由備份檔案取代。
 */
export function BackupModal({
  isOpen,
  onClose,
  onDataChanged,
  totalBookmarks,
}: BackupModalProps) {
  // 儲存已讀取的 JSON 字串內容
  const [fileContent, setFileContent] = useState<string | null>(null);
  // 解析後的資料預覽摘要（包含書籤數量與標籤數量）
  const [previewInfo, setPreviewInfo] = useState<{ bookmarkCount: number; tagCount: number } | null>(null);
  // 狀態通知訊息
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = useTranslations('Modal.importExport');

  if (!isOpen) return null;

  /**
   * 處理匯出 JSON 備份檔：
   * 建立 Blob 並模擬點擊 a 標籤觸發瀏覽器下載。
   */
  async function handleExport() {
    try {
      const json = await exportBackupJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `quickmark-backup-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage({ type: 'success', text: '書籤備份檔匯出成功！' });
    } catch (err) {
      setStatusMessage({ type: 'error', text: `匯出失敗: ${(err as Error).message}` });
    }
  }

  /**
   * 處理選擇備份 JSON 檔案：
   * 使用 FileReader 讀取內容並驗證資料格式合法性。
   */
  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed || !Array.isArray(parsed.bookmarks)) {
          setStatusMessage({ type: 'error', text: '選擇的檔案不是有效的 QuickMark 備份 JSON。' });
          setFileContent(null);
          setPreviewInfo(null);
          return;
        }

        setFileContent(text);
        setPreviewInfo({
          bookmarkCount: parsed.bookmarks.length,
          tagCount: Array.isArray(parsed.tags) ? parsed.tags.length : 0,
        });
        setStatusMessage(null);
      } catch {
        setStatusMessage({ type: 'error', text: '檔案解析失敗，非合法 JSON 格式。' });
        setFileContent(null);
        setPreviewInfo(null);
      }
    };
    reader.readAsText(file);
  }

  /**
   * 執行還原匯入：
   * @param mode 'merge'（增量合併）或 'overwrite'（清空覆蓋）
   */
  async function handleImport(mode: 'merge' | 'overwrite') {
    if (!fileContent) return;

    if (mode === 'overwrite') {
      const confirmed = window.confirm('【注意】清空覆蓋將清除目前現有的所有書籤資料，確定要繼續嗎？');
      if (!confirmed) return;
    }

    const result = await importBackupJson(fileContent, mode);
    if (result.success) {
      setStatusMessage({ type: 'success', text: result.message });
      setFileContent(null);
      setPreviewInfo(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onDataChanged();
    } else {
      setStatusMessage({ type: 'error', text: result.message });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card text-card-foreground rounded-md border border-border shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* 標頭 */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-primary text-primary-foreground flex items-center justify-center">
              <Database className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-foreground">{t('title')}</h2>
              <p className="text-xs text-muted-foreground">{t('exportDesc')}</p>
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

        {/* 狀態訊息橫幅 */}
        {statusMessage && (
          <div
            className={`px-4 py-2.5 text-xs flex items-center gap-2 border-b ${
              statusMessage.type === 'success'
                ? 'bg-[var(--color-accent-green)]/10 text-[var(--color-accent-green)] border-[var(--color-accent-green)]/20'
                : 'bg-danger/10 text-danger border-danger/20'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[2]" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* 內容主體 */}
        <div className="p-5 space-y-6 overflow-y-auto flex-1">
          {/* 區塊 1：匯出備份 */}
          <div className="p-4 rounded-sm border border-border bg-muted/20 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5 stroke-[2]" />
                  {t('exportTab')}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {totalBookmarks} bookmarks
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="h-8 px-3.5 bg-primary text-primary-foreground text-xs font-medium rounded-sm flex items-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5 stroke-[2]" />
              <span>{t('exportBtn')}</span>
            </button>
          </div>

          {/* 區塊 2：匯入還原 */}
          <div className="p-4 rounded-sm border border-border bg-muted/20 space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 stroke-[2]" />
                {t('importTab')}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('importDesc')}
              </p>
            </div>

            {/* 檔案上傳輸入框 */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="block w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border file:border-border file:text-xs file:font-medium file:bg-card file:text-card-foreground hover:file:bg-muted cursor-pointer"
            />

            {/* 檔案資訊預覽與匯入模式選擇按鈕 */}
            {previewInfo && (
              <div className="p-3 bg-muted/60 rounded-sm border border-foreground/20 space-y-3 animate-in fade-in duration-100">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <FileJson className="w-4 h-4 text-primary" />
                  <span>{previewInfo.bookmarkCount} bookmarks, {previewInfo.tagCount} tags</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={function () {
                      handleImport('merge');
                    }}
                    className="h-8 px-3 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                  >
                    <Layers className="w-3.5 h-3.5 stroke-[1.8]" />
                    <span>Merge</span>
                  </button>
                  <button
                    type="button"
                    onClick={function () {
                      handleImport('overwrite');
                    }}
                    className="h-8 px-3 bg-danger text-white text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all hover:bg-danger/90"
                  >
                    <RefreshCw className="w-3.5 h-3.5 stroke-[1.8]" />
                    <span>Overwrite</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 底欄 */}
        <div className="p-3 border-t border-border bg-muted/10 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

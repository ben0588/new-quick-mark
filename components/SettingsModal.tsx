'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Settings,
  Sliders,
  Database,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileJson,
  Layers,
  RefreshCw,
  Languages,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  exportBackupJson,
  importBackupJson,
  getPreferences,
  savePreferences,
  seedSampleData,
  clearAllData,
} from '@/lib/storage';
import { UserPreferences } from '@/types/bookmark';
import { confirmDeleteSwal } from '@/lib/swal';
import { useTranslations } from 'next-intl';

interface SettingsModalProps {
  /** 彈窗是否開啟 */
  isOpen: boolean;
  /** 關閉彈窗回調函式 */
  onClose: () => void;
  /** 當資料變更（如匯入、示範資料載入、清空）時通知父層刷新 */
  onDataChanged: () => void;
  /** 目前儲存的書籤總數 */
  totalBookmarks: number;
  /** 預設顯示分頁 ('preferences' | 'backup') */
  initialTab?: 'preferences' | 'backup';
}

/**
 * 整合設定中心彈窗元件 (SettingsModal)
 *
 * 【功能說明】：
 * - 雙分頁架構：
 *   1. 「偏好設定」：管理自動翻譯網頁描述、系統行為偏好。
 *   2. 「資料備份」：完整整併 JSON 備份匯出、還原（增量合併/清空覆蓋）、示範資料載入與全庫重設。
 */
export function SettingsModal({
  isOpen,
  onClose,
  onDataChanged,
  totalBookmarks,
  initialTab = 'preferences',
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'preferences' | 'backup'>(initialTab);

  // 偏好設定狀態
  const [preferences, setPreferences] = useState<UserPreferences>({
    autoTranslateDescription: false,
  });
  const [prefsSavedNotice, setPrefsSavedNotice] = useState(false);

  // 備份與還原狀態
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [previewInfo, setPreviewInfo] = useState<{
    bookmarkCount: number;
    tagCount: number;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tSettings = useTranslations('Modal.settings');
  const tBackup = useTranslations('Modal.importExport');
  const tSwal = useTranslations('SweetAlert');

  // 開啟彈窗時非同步載入最新偏好設定並重設狀態
  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      getPreferences().then((p) => {
        if (isMounted) {
          setPreferences(p);
          setStatusMessage(null);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  /**
   * 切換「自動翻譯」偏好設定開關
   */
  async function handleToggleAutoTranslate() {
    const nextVal = !preferences.autoTranslateDescription;
    const nextPrefs: UserPreferences = {
      ...preferences,
      autoTranslateDescription: nextVal,
    };
    setPreferences(nextPrefs);
    await savePreferences(nextPrefs);
    setPrefsSavedNotice(true);
    setTimeout(() => setPrefsSavedNotice(false), 2000);
  }

  /**
   * 處理匯出 JSON 備份檔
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
   * 處理選擇備份 JSON 檔案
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
          setStatusMessage({
            type: 'error',
            text: tBackup('invalidFile'),
          });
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
        setStatusMessage({
          type: 'error',
          text: tBackup('invalidFile'),
        });
        setFileContent(null);
        setPreviewInfo(null);
      }
    };
    reader.readAsText(file);
  }

  /**
   * 執行還原匯入
   */
  async function handleImport(mode: 'merge' | 'overwrite') {
    if (!fileContent) return;

    if (mode === 'overwrite') {
      const confirmed = await confirmDeleteSwal({
        title: '確定清空覆蓋？',
        text: '清空覆蓋將清除目前現有的所有書籤資料，確定要繼續嗎？',
        confirmButtonText: '確定覆蓋',
        cancelButtonText: '取消',
      });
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

  /**
   * 載入精選示範資料
   */
  async function handleSeedSample() {
    await seedSampleData();
    setStatusMessage({
      type: 'success',
      text: '已成功載入精選示範書籤資料！',
    });
    onDataChanged();
  }

  /**
   * 清空所有本地資料
   */
  async function handleClearAll() {
    const confirmed = await confirmDeleteSwal({
      title: tSwal('clearAllTitle'),
      text: tSwal('clearAllText'),
      confirmButtonText: tSwal('confirmClear'),
      cancelButtonText: tSwal('cancel'),
    });

    if (confirmed) {
      await clearAllData();
      setStatusMessage({
        type: 'success',
        text: '已徹底清空本機所有資料。',
      });
      onDataChanged();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card text-card-foreground rounded-md border border-border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* 標頭 */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-sm bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
              <Settings className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-foreground">{tSettings('title')}</h2>
              <p className="text-xs text-muted-foreground font-mono">
                {tSettings('totalBookmarks')}: {totalBookmarks}
              </p>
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

        {/* 雙分頁按鈕切換列 */}
        <div className="px-5 pt-3 border-b border-border bg-muted/20 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={`pb-2.5 px-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
              activeTab === 'preferences'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 stroke-[2]" />
            <span>{tSettings('tabPreferences')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup')}
            className={`pb-2.5 px-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
              activeTab === 'backup'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Database className="w-3.5 h-3.5 stroke-[2]" />
            <span>{tSettings('tabBackup')}</span>
          </button>
        </div>

        {/* 狀態訊息提示 */}
        {statusMessage && (
          <div
            className={`px-4 py-2.5 text-xs flex items-center gap-2 border-b animate-in fade-in duration-100 ${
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

        {/* 分頁內容區 */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {activeTab === 'preferences' ? (
            /* ===== 分頁 1：偏好設定 ===== */
            <div className="space-y-4">
              {/* 自動翻譯功能卡片 */}
              <div className="p-4 rounded-sm border border-border bg-muted/20 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Languages className="w-4 h-4 text-primary stroke-[2]" />
                      <h3 className="text-sm font-medium text-foreground">
                        {tSettings('autoTranslateTitle')}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tSettings('autoTranslateDesc')}
                    </p>
                  </div>

                  {/* Toggle 開關按鈕 */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.autoTranslateDescription}
                    onClick={handleToggleAutoTranslate}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                      preferences.autoTranslateDescription ? 'bg-primary' : 'bg-muted-foreground/30'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        preferences.autoTranslateDescription ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 儲存成功小提示 */}
                {prefsSavedNotice && (
                  <div className="flex items-center gap-1 text-[11px] text-[var(--color-accent-green)] animate-in fade-in duration-100">
                    <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                    <span>{tSettings('statusSaved')}</span>
                  </div>
                )}
              </div>

              {/* 使用情境與提示說明 */}
              <div className="p-3.5 rounded-sm border border-border/60 bg-muted/10 text-xs text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent-purple)]" />
                  提示：手動一鍵翻譯支援
                </p>
                <p>
                  在新增或編輯書籤彈窗中，即使未開啟全域自動翻譯，描述欄位旁亦有「一鍵翻為繁中」快捷按鈕，隨時可手動觸發。
                </p>
              </div>
            </div>
          ) : (
            /* ===== 分頁 2：資料備份與還原 ===== */
            <div className="space-y-5">
              {/* 匯出區塊 */}
              <div className="p-4 rounded-sm border border-border bg-muted/20 space-y-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 stroke-[2]" />
                    {tBackup('exportTab')}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{tBackup('exportDesc')}</p>
                </div>
                <button
                  type="button"
                  onClick={handleExport}
                  className="h-8 px-3.5 bg-primary text-primary-foreground text-xs font-medium rounded-sm flex items-center gap-1.5 shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 stroke-[2]" />
                  <span>{tBackup('exportBtn')}</span>
                </button>
              </div>

              {/* 匯入還原區塊 */}
              <div className="p-4 rounded-sm border border-border bg-muted/20 space-y-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 stroke-[2]" />
                    {tBackup('importTab')}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{tBackup('importDesc')}</p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="block w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-sm file:border file:border-border file:text-xs file:font-medium file:bg-card file:text-card-foreground hover:file:bg-muted cursor-pointer"
                />

                {previewInfo && (
                  <div className="p-3 bg-muted/60 rounded-sm border border-foreground/20 space-y-3 animate-in fade-in duration-100">
                    <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                      <FileJson className="w-4 h-4 text-primary" />
                      <span>
                        {previewInfo.bookmarkCount} 筆書籤, {previewInfo.tagCount} 個標籤
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleImport('merge')}
                        className="h-8 px-3 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 stroke-[1.8]" />
                        <span>增量合併 (Merge)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImport('overwrite')}
                        className="h-8 px-3 bg-danger text-white text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all hover:bg-danger/90 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 stroke-[1.8]" />
                        <span>清空覆蓋 (Overwrite)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 重設與示範資料危險區 */}
              <div className="p-4 rounded-sm border border-border bg-muted/10 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {tSettings('dangerZone')}
                </h3>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSeedSample}
                    className="w-full sm:w-auto h-8 px-3 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-primary stroke-[1.8]" />
                    <span>{tSettings('loadSampleBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="w-full sm:w-auto h-8 px-3 border border-danger/30 text-danger hover:bg-danger/10 text-xs font-medium rounded-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 stroke-[1.8]" />
                    <span>{tSettings('clearAllBtn')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底欄 */}
        <div className="p-3 border-t border-border bg-muted/10 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 bg-card hover:bg-muted border border-border text-card-foreground text-xs font-medium rounded-sm active:scale-95 transition-all cursor-pointer"
          >
            {tSettings('close')}
          </button>
        </div>
      </div>
    </div>
  );
}

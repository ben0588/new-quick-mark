'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * 全域錯誤保護元件 (GlobalError)
 *
 * 【設計規範】：
 * - 捕捉最外層 RootLayout 與未處理的全局例外狀況。
 * - 必須具備專屬的 `<html>` 與 `<body>` 標籤以確保完全隔離崩潰。
 * - 風格統一採用 Webflow 極簡畫布與曜石黑線條。
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Unhandled Global Application Error:', error);
  }, [error]);

  return (
    <html lang="zh-TW">
      <body className="min-h-screen bg-[#080808] text-[#f4f4f6] flex flex-col justify-between p-6 font-sans antialiased">
        <header className="flex items-center gap-2">
          <span className="font-bold text-base tracking-tight text-white">
            QuickMark
          </span>
          <span className="text-xs font-mono text-[#ee1d36] bg-[#ee1d36]/10 px-1.5 py-0.5 rounded-xs border border-[#ee1d36]/20">
            SYSTEM CRASH
          </span>
        </header>

        <main className="max-w-md mx-auto w-full text-center my-auto py-12">
          <div className="w-14 h-14 rounded-md bg-[#141416] flex items-center justify-center mx-auto mb-5 border border-[#26262a]">
            <AlertTriangle className="w-7 h-7 text-[#ee1d36] stroke-[1.8]" />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-white mb-2">
            應用程式發生非預期例外
          </h1>

          <p className="text-xs text-[#a1a1aa] leading-relaxed mb-4">
            系統遭遇了關鍵錯誤，我們已記錄此項狀況。您可以嘗試重新載入元件以恢復正常運作。
          </p>

          {error?.digest && (
            <div className="mb-6 p-2.5 rounded-sm bg-[#141416] border border-[#26262a] text-left">
              <span className="text-[10px] font-mono text-[#71717a] block mb-1">
                ERROR DIGEST:
              </span>
              <code className="text-xs font-mono text-[#f4f4f6] break-all select-all">
                {error.digest}
              </code>
            </div>
          )}

          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 h-9 px-4 bg-white text-black text-xs font-medium rounded-sm shadow-xs hover:bg-[#e5e7eb] active:scale-95 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
            <span>重新載入應用程式</span>
          </button>
        </main>

        <footer className="text-center text-[11px] font-mono text-[#71717a]">
          QuickMark &bull; Local-first Bookmark Manager
        </footer>
      </body>
    </html>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';

/**
 * 回到頂部按鈕 (ScrollToTop)
 *
 * 【設計規格】：
 * - 遵守 Webflow Minimal 設計語言：1px Hairline 細框線、純淨背景與毛玻璃質感。
 * - 駐留於畫面右下角 (fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40)。
 * - 當頁面垂直滾動超過 300px 時平滑浮現；回到頂部時自動淡出，保持極簡視覺。
 * - 點擊後平滑捲動回到頁面頂端 (smooth scroll)。
 */
export function ScrollToTop() {
  const t = useTranslations('Common');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // 滾動超過 300px 時顯示按鈕
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // 初始狀態檢測
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t('scrollToTop')}
      title={t('scrollToTop')}
      className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-muted hover:border-foreground/30 hover:shadow-md active:scale-95 cursor-pointer ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="h-4 w-4 stroke-[2.2]" />
    </button>
  );
}

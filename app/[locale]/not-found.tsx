'use client';

import { Link } from '@/i18n/routing';
import { Bookmark, Compass, ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';

/**
 * 404 頁面未找到提示元件 (NotFound)
 *
 * 【設計說明】：
 * - 捕捉未匹配路由或不存在之語系，提供簡約且具引導性的回航介面。
 * - 支援多語系國際化翻譯字串切換。
 */
export default function NotFound() {
  const t = useTranslations('NotFound');

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between p-6">
      <header className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-sm bg-primary text-primary-foreground flex items-center justify-center font-bold text-base shadow-xs">
          <Bookmark className="w-4 h-4 stroke-[2.5]" />
        </div>
        <span className="font-bold text-base tracking-tight text-foreground">
          QuickMark<span className="text-primary font-mono text-xs ml-1 font-normal opacity-70">404</span>
        </span>
      </header>

      <main className="max-w-md mx-auto w-full text-center my-auto py-12">
        <div className="w-14 h-14 rounded-md bg-muted flex items-center justify-center mx-auto mb-5 border border-border">
          <Compass className="w-7 h-7 text-muted-foreground stroke-[1.5]" />
        </div>

        <span className="inline-block px-2.5 py-0.5 rounded-sm bg-muted text-muted-foreground font-mono text-xs font-medium border border-border mb-3">
          {t('badge')}
        </span>

        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">
          {t('title')}
        </h1>

        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-8">
          {t('desc')}
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground text-xs font-medium rounded-sm shadow-xs hover:bg-primary/90 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2]" />
          <span>{t('backBtn')}</span>
        </Link>
      </main>

      <footer className="text-center text-[11px] font-mono text-muted-foreground/60">
        &copy; {new Date().getFullYear()} QuickMark. All rights reserved.
      </footer>
    </div>
  );
}

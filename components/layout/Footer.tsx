"use client";

import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";

/**
 * QuickMark 全域頁尾元件 (Footer)
 */
export function Footer() {
  const t = useTranslations("Footer");
  const tCommon = useTranslations("Common");

  return (
    <footer className="border-border bg-background/95 mt-auto flex w-full shrink-0 flex-col items-center justify-center border-t py-6 backdrop-blur-xs transition-colors">
      <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-1.5 px-4 text-center text-xs sm:gap-2">
        <span className="text-foreground font-medium">
          © 2026 {tCommon("title")}
        </span>
        <span className="text-border">•</span>
        <Link
          href="/privacy"
          className="hover:text-foreground underline underline-offset-2 transition-colors"
        >
          {t("privacyLink")}
        </Link>
        <span className="text-border">•</span>
        <span className="font-mono text-[11px] opacity-80">
          {t("builtWith")}
        </span>
        <span className="text-border">•</span>
        <a
          href="https://github.com/ben0588"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground group inline-flex items-center gap-1 transition-colors"
          title="GitHub"
        >
          <span>Crafted by</span>
          <span className="text-foreground group-hover:text-primary font-medium underline underline-offset-2 transition-colors">
            @ben0588
          </span>
        </a>
      </div>
    </footer>
  );
}

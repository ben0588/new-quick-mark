import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

/**
 * next-intl 語系路由核心設定：
 * - locales: 支援語系清單（繁體中文 'zh-tw'、英文 'en'）
 * - defaultLocale: 預設語系 ('zh-tw')
 * - localePrefix: 強制所有路由包含語系前綴 ('always')
 */
export const routing = defineRouting({
  locales: ["zh-tw", "en"],
  defaultLocale: "zh-tw",
  localePrefix: "always",
});

/**
 * 支援之語系代碼聯合型別 ('zh-tw' | 'en')
 */
export type Locale = (typeof routing.locales)[number];

/**
 * 基於 routing 路由規則包裝之 next-intl 導航元件與 Hook（Link、redirect、usePathname、useRouter、getPathname）
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);

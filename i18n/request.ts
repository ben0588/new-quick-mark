import { getRequestConfig } from "next-intl/server";
import { routing, Locale } from "./routing";

/**
 * next-intl 伺服器端請求層語系組態載入器：
 * - 解析當前請求語系（若無效則回退至預設語系 'zh-tw'）
 * - 非同步動態匯入對應 messages/*.json 語系翻譯字典
 */
export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});

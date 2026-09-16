import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/alternatesMetadata";

/**
 * Next.js 16 官方標準多語系 Sitemap.xml 動態生成器
 * 存取路徑：/sitemap.xml
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const currentDate = new Date();

  return [
    {
      url: `${baseUrl}/zh-tw/`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          "zh-TW": `${baseUrl}/zh-tw/`,
          en: `${baseUrl}/en/`,
          "x-default": `${baseUrl}/zh-tw/`,
        },
      },
    },
    {
      url: `${baseUrl}/en/`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          "zh-TW": `${baseUrl}/zh-tw/`,
          en: `${baseUrl}/en/`,
          "x-default": `${baseUrl}/zh-tw/`,
        },
      },
    },
    {
      url: `${baseUrl}/zh-tw/privacy/`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.5,
      alternates: {
        languages: {
          "zh-TW": `${baseUrl}/zh-tw/privacy/`,
          en: `${baseUrl}/en/privacy/`,
          "x-default": `${baseUrl}/zh-tw/privacy/`,
        },
      },
    },
    {
      url: `${baseUrl}/en/privacy/`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.5,
      alternates: {
        languages: {
          "zh-TW": `${baseUrl}/zh-tw/privacy/`,
          en: `${baseUrl}/en/privacy/`,
          "x-default": `${baseUrl}/zh-tw/privacy/`,
        },
      },
    },
  ];
}

import { NextRequest, NextResponse } from 'next/server';
import { normalizeUrl, extractDomain, getGoogleFaviconUrl } from '@/lib/metadata';

/**
 * 從 HTML 字串中依據屬性名稱 (property 或 name) 擷取 content 內容
 *
 * 【相容規則】：
 * - 支援 `<meta property="og:title" content="...">`
 * - 支援 `<meta name="description" content="...">`
 * - 支援屬性順序顛倒的情況，例如 `<meta content="..." property="og:title">`
 *
 * @param {string} html 目標網頁 HTML 字串
 * @param {string} propertyPattern 欲匹配的屬性名稱正則字串 (如 'og:title'、'description')
 * @returns {string | undefined} 擷取到的字串內容，若未找到則回傳 undefined
 */
function extractMetaContent(html: string, propertyPattern: string): string | undefined {
  const regex1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${propertyPattern}["'][^>]+content=["']([^"']*)["']`,
    'i'
  );
  const match1 = html.match(regex1);
  if (match1 && match1[1]) return match1[1].trim();

  const regex2 = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${propertyPattern}["']`,
    'i'
  );
  const match2 = html.match(regex2);
  if (match2 && match2[1]) return match2[1].trim();

  return undefined;
}

/**
 * 從 HTML 中擷取 `<title>` 標籤文字
 *
 * @param {string} html 目標網頁 HTML 字串
 * @returns {string | undefined} 網頁標題，若無則回傳 undefined
 */
function extractTitle(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match && match[1] ? match[1].trim() : undefined;
}

/**
 * 從 HTML 中擷取 `<link rel="icon">` 或 `<link rel="shortcut icon">` 圖示網址
 * 若為相對路徑，自動基於 baseUrl 解析為完整絕對 URL
 *
 * @param {string} html 目標網頁 HTML 字串
 * @param {string} baseUrl 目標網頁基礎網址
 * @returns {string | undefined} 完整 Favicon 網址，若無則回傳 undefined
 */
function extractFavicon(html: string, baseUrl: string): string | undefined {
  const iconRegex = /<link[^>]+rel=["'](?:shortcut\s+)?icon["'][^>]+href=["']([^"']*)["']/i;
  const match = html.match(iconRegex);
  if (match && match[1]) {
    try {
      return new URL(match[1], baseUrl).href;
    } catch {
      return match[1];
    }
  }
  return undefined;
}

/**
 * 將相對路徑網址（例如 `/og-image.png`）轉換為標準絕對網址
 *
 * @param {string | undefined} relativeOrAbsolute 原始路徑字串
 * @param {string} baseUrl 網頁基準 URL
 * @returns {string | undefined} 轉換後的完整 URL
 */
function resolveUrl(relativeOrAbsolute: string | undefined, baseUrl: string): string | undefined {
  if (!relativeOrAbsolute) return undefined;
  try {
    return new URL(relativeOrAbsolute, baseUrl).href;
  } catch {
    return relativeOrAbsolute;
  }
}

/**
 * 解碼常見的 HTML 特殊跳脫字元（如 `&amp;` -> `&`，`&#39;` -> `'`）
 *
 * @param {string} text 包含 HTML Entities 的原始字串
 * @returns {string} 解碼後的純文字
 */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/');
}

/**
 * POST /api/metadata
 *
 * 【端點功能】：
 * 接收使用者輸入的 URL，伺服器端抓取該網頁的 OpenGraph 與標準中繼資料：
 * 1. 優先擷取 OpenGraph 圖片 (og:image)、標題 (og:title) 與描述 (og:description)。
 * 2. 次要降級擷取 Twitter 卡片與標準 HTML 標籤 (<title>, <meta name="description">)。
 * 3. 若目標網站無 Favicon 或被拒絕連線，自動採用 Google Favicon API 作為視覺備援。
 * 4. 內建 6 秒 Timeout 防呆與最大 300KB 讀取限制，確保伺服器資源不被異常外部連線拖慢。
 *
 * @param {NextRequest} request 包含 `{ url: string }` 的 POST 請求
 * @returns {Promise<NextResponse>} 回傳 MetadataResponse 結構
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawUrl = body?.url;

    if (!rawUrl || typeof rawUrl !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid url' }, { status: 400 });
    }

    // 1. 正規化網址（補齊 https://）並解析網域
    const targetUrl = normalizeUrl(rawUrl);
    const domain = extractDomain(targetUrl);
    const fallbackFavicon = getGoogleFaviconUrl(domain);

    let html = '';
    try {
      // 2. 建立逾時控制器（6 秒強制中止，防止連線掛起）
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      // 3. 偽裝標準現代瀏覽器請求頭發送 fetch
      const response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 QuickMark/1.0',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        redirect: 'follow',
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        // 4. 僅讀取前 300KB 文本，避免下載超大檔案消耗記憶體
        const text = await response.text();
        html = text.slice(0, 300000);
      }
    } catch (fetchErr) {
      console.warn(`Fetch metadata failed for ${targetUrl}:`, (fetchErr as Error).message);
    }

    let title: string = '';
    let description: string = '';
    let image: string | undefined = undefined;
    let favicon: string | undefined = undefined;

    // 5. 階層式資料提取
    if (html) {
      const rawTitle =
        extractMetaContent(html, 'og:title') ||
        extractMetaContent(html, 'twitter:title') ||
        extractTitle(html);

      const rawDescription =
        extractMetaContent(html, 'og:description') ||
        extractMetaContent(html, 'twitter:description') ||
        extractMetaContent(html, 'description');

      const rawImage =
        extractMetaContent(html, 'og:image') ||
        extractMetaContent(html, 'twitter:image') ||
        extractMetaContent(html, 'thumbnail');

      title = rawTitle ? decodeHtmlEntities(rawTitle) : domain;
      description = rawDescription ? decodeHtmlEntities(rawDescription) : '';
      image = resolveUrl(rawImage, targetUrl);
      favicon = extractFavicon(html, targetUrl) || fallbackFavicon;
    } else {
      // 若無法取得 HTML，以 domain 作為預設標題，並套用 Google Favicon
      title = domain;
      description = '';
      favicon = fallbackFavicon;
    }

    // 6. 若為 GitHub Repository，嘗試取得 Stars 星星數
    let githubStars: number | undefined = undefined;
    if (domain === 'github.com') {
      try {
        const parsed = new URL(targetUrl);
        const pathParts = parsed.pathname.split('/').filter(Boolean);
        if (pathParts.length >= 2) {
          const [owner, repo] = pathParts;
          const reserved = [
            'features',
            'topics',
            'collections',
            'trending',
            'events',
            'readme',
            'security',
            'enterprise',
            'pricing',
            'login',
            'signup',
            'explore',
            'settings',
            'notifications',
          ];
          if (!reserved.includes(owner.toLowerCase())) {
            // 優先嘗試 GitHub 公開 API
            const ghController = new AbortController();
            const ghTimeout = setTimeout(() => ghController.abort(), 3000);
            try {
              const ghRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
                signal: ghController.signal,
                headers: {
                  'User-Agent': 'QuickMark/1.0',
                  Accept: 'application/vnd.github.v3+json',
                },
              });
              if (ghRes.ok) {
                const ghData = await ghRes.json();
                if (typeof ghData.stargazers_count === 'number') {
                  githubStars = ghData.stargazers_count;
                }
              }
            } catch {
              // 忽略 API 異常
            } finally {
              clearTimeout(ghTimeout);
            }

            // 若 API 遇 Rate Limit 或超時，從 HTML 解析星星備援
            if (githubStars === undefined && html) {
              const starMatch =
                html.match(/id=["']repo-stars-counter-star["'][^>]*title=["']([^"']+)["']/i) ||
                html.match(/id=["']repo-stars-counter-star["'][^>]*>([^<]+)<\/span>/i) ||
                html.match(/["']stargazers_count["']\s*:\s*(\d+)/i);
              if (starMatch && starMatch[1]) {
                const rawNum = starMatch[1].replace(/,/g, '').trim();
                const parsedNum = parseInt(rawNum, 10);
                if (!isNaN(parsedNum)) {
                  githubStars = parsedNum;
                }
              }
            }
          }
        }
      } catch (ghErr) {
        console.warn('GitHub stars extraction error:', (ghErr as Error).message);
      }
    }

    // 7. 回傳標準化中繼資料結構
    return NextResponse.json({
      url: targetUrl,
      domain,
      title: title || domain,
      description: description || '',
      image,
      favicon: favicon || fallbackFavicon,
      githubStars,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || 'Failed to fetch metadata' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/metadata?url=...
 *
 * 【端點功能】：
 * 方便以 GET Query 參數直接測試或取用中繼資料，直接轉發至 POST 邏輯處理。
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const mockRequest = new NextRequest(request.url, {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
  return POST(mockRequest);
}

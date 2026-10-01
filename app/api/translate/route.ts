import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/translate
 *
 * 【端點功能】：
 * 接收一段純文字，利用 Google 免金鑰翻譯服務端代理將文字翻譯為目標語言（預設為繁體中文 zh-TW）。
 *
 * 【輸入參數】：
 * {
 *   text: string,     // 欲翻譯之文字
 *   target?: string   // 目標語言代碼（預設 'zh-TW'）
 * }
 *
 * 【回傳結果】：
 * {
 *   translated: string,
 *   original: string,
 *   detectedSource?: string
 * }
 */
/**
 * 解碼常見 HTML 實體符號（部分翻譯 API 回傳可能帶有 HTML entities）
 */
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/');
}

export async function POST(request: NextRequest) {
  let originalText = '';
  let targetLang = 'zh-TW';

  try {
    const body = await request.json().catch(() => ({}));
    originalText = typeof body?.text === 'string' ? body.text.trim() : '';
    targetLang = typeof body?.target === 'string' ? body.target : 'zh-TW';

    if (!originalText) {
      return NextResponse.json({ translated: '', original: '' });
    }

    // 1. 優先嘗試 Google Translate 免費代理（具備 4 秒超時控制）
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const googleApiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
        targetLang
      )}&dt=t&q=${encodeURIComponent(originalText)}`;

      const response = await fetch(googleApiUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 QuickMark/1.0',
          Accept: 'application/json',
        },
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        // Google Translate 回傳結構格式：
        // [[["翻譯後句 1", "原文句 1", ...], ["翻譯後句 2", "原文句 2", ...]], ...]
        let translated = '';
        if (Array.isArray(data) && Array.isArray(data[0])) {
          translated = data[0]
            .map((chunk: unknown) => (Array.isArray(chunk) && typeof chunk[0] === 'string' ? chunk[0] : ''))
            .join('');
        }

        if (translated) {
          return NextResponse.json({
            translated,
            original: originalText,
            detectedSource: typeof data?.[2] === 'string' ? data[2] : undefined,
            provider: 'google',
          });
        }
      }
    } catch (googleError) {
      console.warn('Google Translate unavailable, attempting fallback:', (googleError as Error).message);
    }

    // 2. 備援方案：MyMemory 翻譯 API（免金鑰，機房 IP 友善）
    try {
      const mmController = new AbortController();
      const mmTimeoutId = setTimeout(() => mmController.abort(), 4000);

      const myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        originalText
      )}&langpair=autodetect|${encodeURIComponent(targetLang)}`;

      const mmRes = await fetch(myMemoryUrl, {
        signal: mmController.signal,
        headers: { Accept: 'application/json' },
      });

      clearTimeout(mmTimeoutId);

      if (mmRes.ok) {
        const mmData = await mmRes.json();
        const rawText = mmData?.responseData?.translatedText;
        if (
          rawText &&
          typeof rawText === 'string' &&
          !rawText.toUpperCase().startsWith('MYMEMORY WARNING')
        ) {
          return NextResponse.json({
            translated: decodeHtmlEntities(rawText),
            original: originalText,
            provider: 'mymemory',
          });
        }
      }
    } catch (mmError) {
      console.warn('MyMemory fallback failed:', (mmError as Error).message);
    }

    // 3. 所有翻譯管道皆不可用時，安全降級回傳原文（保證 HTTP 200，不中斷前端使用）
    return NextResponse.json({
      translated: originalText,
      original: originalText,
      fallback: true,
    });
  } catch (error) {
    console.error('Translate API fatal error:', error);
    // 終極保底：即使發生無法預期的異常也永遠回傳 200 與原文，避免前端噴 500
    return NextResponse.json({
      translated: originalText,
      original: originalText,
      fallback: true,
      error: (error as Error).message,
    });
  }
}

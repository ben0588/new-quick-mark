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
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = body?.text;
    const target = body?.target || 'zh-TW';

    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ translated: '', original: '' });
    }

    const trimmed = text.trim();

    // 建立 5 秒逾時保護控制器
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const googleApiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      target
    )}&dt=t&q=${encodeURIComponent(trimmed)}`;

    const response = await fetch(googleApiUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 QuickMark/1.0',
        Accept: 'application/json',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Google Translate response not ok: ${response.status}`);
    }

    const data = await response.json();

    // Google Translate 回傳結構格式：
    // [[["翻譯後句 1", "原文句 1", ...], ["翻譯後句 2", "原文句 2", ...]], ...]
    let translated = '';
    if (Array.isArray(data) && Array.isArray(data[0])) {
      translated = data[0]
        .map((chunk: unknown) => (Array.isArray(chunk) && typeof chunk[0] === 'string' ? chunk[0] : ''))
        .join('');
    }

    return NextResponse.json({
      translated: translated || trimmed,
      original: trimmed,
      detectedSource: typeof data?.[2] === 'string' ? data[2] : undefined,
    });
  } catch (error) {
    console.warn('Translate endpoint error:', (error as Error).message);
    // 降級回傳原文，不阻斷前端操作流程
    try {
      const body = await request.clone().json();
      return NextResponse.json({
        translated: body?.text || '',
        original: body?.text || '',
        fallback: true,
        error: (error as Error).message,
      });
    } catch {
      return NextResponse.json(
        { error: 'Translation failed', translated: '' },
        { status: 500 }
      );
    }
  }
}

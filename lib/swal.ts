import Swal from 'sweetalert2';

interface ConfirmDeleteOptions {
  /** 對話框大標題（例如：確定要刪除這筆書籤嗎？） */
  title: string;
  /** 詳細說明文字（例如：刪除後將無法復原） */
  text?: string;
  /** 確認按鈕文字，預設為「確定刪除」 */
  confirmButtonText?: string;
  /** 取消按鈕文字，預設為「取消」 */
  cancelButtonText?: string;
}

/**
 * 專為 Webflow 曜石黑與極簡畫布風格客製化之 SweetAlert2 刪除二次確認對話框
 *
 * 【功能說明】：
 * - 依據當前 `data-theme`（dark 或 light）動態調整彈窗底色與文字色。
 * - 套用 `rounded-md` 圓角、細邊框與柔和陰影，確保彈窗完美契合網站視覺系統。
 * - 取代瀏覽器原生粗糙的 `window.confirm`，提供更細膩的互動體驗。
 *
 * @param {ConfirmDeleteOptions} options 彈窗文字與按鈕客製設定
 * @returns {Promise<boolean>} 使用者若點選確認刪除回傳 true，點選取消或關閉回傳 false
 */
export async function confirmDeleteSwal({
  title,
  text = '此操作將無法復原，請確認是否繼續。',
  confirmButtonText = '確定刪除',
  cancelButtonText = '取消',
}: ConfirmDeleteOptions): Promise<boolean> {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark';

  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    iconColor: '#ee1d36',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    background: isDark ? '#141416' : '#ffffff',
    color: isDark ? '#f4f4f6' : '#080808',
    confirmButtonColor: '#ee1d36',
    cancelButtonColor: isDark ? '#26262a' : '#e5e7eb',
    customClass: {
      popup: 'border border-border rounded-md shadow-2xl font-sans',
      title: 'text-base font-semibold tracking-tight',
      htmlContainer: 'text-xs text-muted-foreground',
      confirmButton: 'rounded-sm px-4 py-2 text-xs font-medium text-white shadow-xs',
      cancelButton: `rounded-sm px-4 py-2 text-xs font-medium ${
        isDark ? 'text-white' : 'text-foreground'
      } border border-border shadow-xs`,
    },
  });

  return result.isConfirmed;
}

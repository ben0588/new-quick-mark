'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';

interface ThemeContextType {
  /** 目前主題：'light' 或 'dark' */
  theme: Theme;
  /** 雙向直接切換主題 (淺色 <-> 深色) */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
});

/**
 * QuickMark 全域主題提供者元件 (ThemeProvider)
 *
 * 【設計說明】：
 * - 捨棄舊式 HTML 字串立即執行函式 (IIFE)，改以標準 React Context 提供純粹二段式切換。
 * - 預設為極簡畫布淺色模式 ('light')。
 * - 點擊一次直接切換為曜石黑深色模式 ('dark')，再次點擊切回淺色模式。
 * - 使用者偏好持久化保存在 localStorage ('quickmark_theme')。
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // 惰性初始化：用戶端直接從 localStorage 讀取，預設一律為 'light'
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('quickmark_theme');
      return saved === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });

  // 當 theme 改變時，同步更新 <html> 標籤上的 data-theme 屬性
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [theme]);

  /**
   * 雙向切換：淺色 <-> 深色
   */
  function toggleTheme() {
    const nextTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      localStorage.setItem('quickmark_theme', nextTheme);
    } catch {
      // 忽略無痕或隱私模式儲存限制
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * 取得主題狀態與切換函式的 React Hook
 */
export function useTheme() {
  return useContext(ThemeContext);
}

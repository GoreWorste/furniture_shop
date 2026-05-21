import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  accessible: boolean;
  toggleTheme: () => void;
  toggleAccessible: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = 'furniture_theme';
const ACCESSIBLE_KEY = 'furniture_accessible';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [accessible, setAccessible] = useState(() => {
    return localStorage.getItem(ACCESSIBLE_KEY) === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-accessible', accessible ? 'true' : 'false');
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(ACCESSIBLE_KEY, String(accessible));
  }, [theme, accessible]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleAccessible = useCallback(() => {
    setAccessible(prev => !prev);
  }, []);

  const value = useMemo(() => ({
    theme,
    accessible,
    toggleTheme,
    toggleAccessible,
    isDark: theme === 'dark',
  }), [theme, accessible, toggleTheme, toggleAccessible]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export const getAntThemeTokens = (theme: ThemeMode, accessible: boolean) => {
  const isDark = theme === 'dark';
  return {
    colorPrimary: isDark ? '#e5e5e5' : '#3d3d3d',
    colorBgContainer: isDark ? '#2a2a2a' : '#ffffff',
    colorBgElevated: isDark ? '#333333' : '#ffffff',
    colorBgLayout: isDark ? '#1c1c1c' : '#f5f5f5',
    colorBorder: isDark ? '#5a5a5a' : '#d4d4d4',
    colorText: isDark ? '#f5f5f5' : '#1a1a1a',
    colorTextSecondary: isDark ? '#d4d4d4' : '#4a4a4a',
    colorTextDescription: isDark ? '#e0e0e0' : '#5c5c5c',
    colorTextHeading: isDark ? '#ffffff' : '#1a1a1a',
    colorError: isDark ? '#ff8a8a' : '#cf1322',
    colorSuccess: isDark ? '#95de9b' : '#389e0d',
    colorWarning: isDark ? '#ffd666' : '#d48806',
    colorErrorBg: isDark ? '#3d2222' : '#fff2f0',
    colorErrorBorder: isDark ? '#ff7875' : '#ffccc7',
    colorWarningBg: isDark ? '#3d3520' : '#fffbe6',
    colorWarningBorder: isDark ? '#ffc53d' : '#ffe58f',
    colorSuccessBg: isDark ? '#223d28' : '#f6ffed',
    colorSuccessBorder: isDark ? '#95de9b' : '#b7eb8f',
    borderRadius: accessible ? 4 : 2,
    fontSize: accessible ? 16 : 14,
    controlHeight: accessible ? 48 : 40,
    fontFamily: "'DM Sans', system-ui, sans-serif",
    motionDurationMid: accessible ? '0.15s' : '0.25s',
  };
};

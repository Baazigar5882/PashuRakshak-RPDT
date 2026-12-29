'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useToast } from '@/components/ToastContext';

export type ThemeMode = 'alabaster' | 'field';

const STORAGE_KEY = 'pashurakshak_theme';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'alabaster',
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('alabaster');
  const { showToast } = useToast();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'alabaster' || saved === 'field') {
        setThemeState(saved);
        document.documentElement.setAttribute('data-theme', saved);
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.setAttribute('data-theme', 'alabaster');
  }, []);

  function setTheme(nextTheme: ThemeMode) {
    setThemeState(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage access errors
    }
    showToast(
      nextTheme === 'field' ? 'Theme: Slate Field' : 'Theme: Light Alabaster'
    );
  }

  function toggleTheme() {
    setTheme(theme === 'alabaster' ? 'field' : 'alabaster');
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

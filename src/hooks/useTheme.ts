import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';

type Theme = 'light' | 'dark' | 'system';

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const { theme: settingsTheme, updateTheme } = useSettingsStore();
  const [theme, setThemeState] = useState<Theme>(settingsTheme);

  const applyTheme = (t: 'light' | 'dark') => {
    document.documentElement.setAttribute('data-theme', t);
  };

  const resolveSystemTheme = (): 'light' | 'dark' => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    updateTheme(newTheme);
    
    if (newTheme === 'system') {
      applyTheme(resolveSystemTheme());
    } else {
      applyTheme(newTheme);
    }
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme(resolveSystemTheme());
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  useEffect(() => {
    if (theme === 'system') {
      applyTheme(resolveSystemTheme());
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  return { theme, setTheme };
}
'use client';

import { useEffect } from 'react';
import { themes } from '@/lib/themes';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Apply saved theme on mount
    const savedThemeId = localStorage.getItem('theme');
    if (savedThemeId) {
      const theme = themes.find(t => t.id === savedThemeId);
      if (theme) {
        const root = document.documentElement;
        Object.entries(theme.cssVars).forEach(([key, value]) => {
          root.style.setProperty(key, value);
        });
        
        // Update body class for cyberpunk theme
        if (theme.id === 'cyberpunk-studio') {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        }
      }
    }
  }, []);

  return <>{children}</>;
}

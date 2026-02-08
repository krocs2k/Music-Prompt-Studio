'use client';

import { useState, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { themes, Theme } from '@/lib/themes';

export default function ThemeSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(themes[0]);

  useEffect(() => {
    // Load theme from localStorage
    const savedThemeId = localStorage.getItem('theme');
    if (savedThemeId) {
      const theme = themes.find(t => t.id === savedThemeId);
      if (theme) {
        setCurrentTheme(theme);
        applyTheme(theme);
      }
    }
  }, []);

  const applyTheme = (theme: Theme) => {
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
  };

  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme);
    localStorage.setItem('theme', theme.id);
    applyTheme(theme);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:bg-secondary transition-colors"
        title="Change Theme"
      >
        <Palette className="w-4 h-4" />
        <span className="text-sm font-medium hidden lg:inline">{currentTheme.name}</span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-lg shadow-2xl z-50 max-h-[70vh] overflow-y-auto backdrop-blur-xl" style={{ backgroundColor: 'hsl(var(--card))' }}>
            <div className="p-4 border-b border-border" style={{ backgroundColor: 'hsl(var(--card))' }}>
              <h3 className="font-semibold text-foreground mb-1">Select Theme</h3>
              <p className="text-xs text-muted-foreground">Choose a regional and period-inspired aesthetic</p>
            </div>
            <div className="p-2 space-y-1" style={{ backgroundColor: 'hsl(var(--card))' }}>
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme)}
                  className="w-full text-left px-3 py-3 rounded-lg hover:bg-secondary transition-colors flex items-start gap-3 group"
                >
                  <div 
                    className="w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ 
                      backgroundColor: theme.colors.primary,
                      borderColor: theme.colors.border
                    }}
                  >
                    {currentTheme.id === theme.id && (
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-foreground text-sm">
                        {theme.name}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                        {theme.period}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {theme.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 opacity-70">
                      {theme.region}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

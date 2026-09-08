import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'dark' | 'light' | 'system';
export type ColorThemeId = 'amber' | 'emerald' | 'sapphire' | 'ruby' | 'amethyst' | 'cyan' | 'rose';

export interface ColorThemeInfo {
  id: ColorThemeId;
  name: string;
  badge: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  previewClass: string;
  glowClass: string;
  emoji: string;
}

export const COLOR_THEMES: ColorThemeInfo[] = [
  {
    id: 'amber',
    name: 'Zentor Gold',
    badge: 'Signature',
    description: 'The official luxury gold and warm amber marketplace aesthetic',
    primaryHex: '#f59e0b',
    secondaryHex: '#d97706',
    accentHex: '#fbbf24',
    previewClass: 'from-amber-400 to-amber-600',
    glowClass: 'shadow-amber-500/20',
    emoji: '👑'
  },
  {
    id: 'emerald',
    name: 'Emerald Bazaar',
    badge: 'Bazaar & Trust',
    description: 'Vivid Pakistani emerald green and jade tones symbolizing prosperity',
    primaryHex: '#10b981',
    secondaryHex: '#059669',
    accentHex: '#34d399',
    previewClass: 'from-emerald-400 to-emerald-600',
    glowClass: 'shadow-emerald-500/20',
    emoji: '🌿'
  },
  {
    id: 'sapphire',
    name: 'Sapphire Tech',
    badge: 'Modern & Clean',
    description: 'Electric royal sapphire blue engineered for gadget & electronics enthusiasts',
    primaryHex: '#3b82f6',
    secondaryHex: '#2563eb',
    accentHex: '#60a5fa',
    previewClass: 'from-blue-400 to-blue-600',
    glowClass: 'shadow-blue-500/20',
    emoji: '💎'
  },
  {
    id: 'ruby',
    name: 'Ruby Crimson',
    badge: 'Hot Deals',
    description: 'Energetic festival crimson and radiant coral red for discount hunters',
    primaryHex: '#f43f5e',
    secondaryHex: '#e11d48',
    accentHex: '#fb7185',
    previewClass: 'from-rose-400 to-rose-600',
    glowClass: 'shadow-rose-500/20',
    emoji: '🔥'
  },
  {
    id: 'amethyst',
    name: 'Imperial Amethyst',
    badge: 'Luxury & Regal',
    description: 'Sleek royal purple and cyber violet delivering a distinctive modern flair',
    primaryHex: '#8b5cf6',
    secondaryHex: '#7c3aed',
    accentHex: '#a78bfa',
    previewClass: 'from-purple-400 to-purple-600',
    glowClass: 'shadow-purple-500/20',
    emoji: '🔮'
  },
  {
    id: 'cyan',
    name: 'Cyber Cyan',
    badge: 'Futuristic',
    description: 'High-contrast neon cyan and luminous electric teal for an ultramodern feel',
    primaryHex: '#06b6d4',
    secondaryHex: '#0891b2',
    accentHex: '#22d3ee',
    previewClass: 'from-cyan-400 to-cyan-600',
    glowClass: 'shadow-cyan-500/20',
    emoji: '⚡'
  },
  {
    id: 'rose',
    name: 'Sunset Copper',
    badge: 'Warm Lifestyle',
    description: 'Warm coral, sunset bronze and rose gold accents for lifestyle & fashion',
    primaryHex: '#f97316',
    secondaryHex: '#ea580c',
    accentHex: '#fb923c',
    previewClass: 'from-orange-400 to-rose-500',
    glowClass: 'shadow-orange-500/20',
    emoji: '🌅'
  }
];

interface ThemeContextType {
  themeMode: ThemeMode;
  resolvedMode: 'dark' | 'light';
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  colorTheme: ColorThemeId;
  setColorTheme: (colorTheme: ColorThemeId) => void;
  activeColorTheme: ColorThemeInfo;
  allColorThemes: ColorThemeInfo[];
  isThemeModalOpen: boolean;
  openThemeModal: () => void;
  closeThemeModal: () => void;
  resetToDefaultTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme Mode (dark | light | system)
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('zentor_theme_mode');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    // Fallback check legacy zentor_theme
    const legacy = localStorage.getItem('zentor_theme');
    if (legacy === 'light' || legacy === 'dark') return legacy;
    return 'dark'; // Zentor default premium dark experience
  });

  // Color Theme Palette
  const [colorTheme, setColorThemeState] = useState<ColorThemeId>(() => {
    const saved = localStorage.getItem('zentor_color_theme');
    const valid = COLOR_THEMES.find(t => t.id === saved);
    return valid ? (saved as ColorThemeId) : 'amber';
  });

  // Theme Selector Modal state
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  // Determine resolved mode (dark or light)
  const [resolvedMode, setResolvedMode] = useState<'dark' | 'light'>('dark');

  // Sync mode with document root
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const updateResolvedMode = () => {
      let isDark = true;
      if (themeMode === 'system') {
        isDark = mediaQuery.matches;
      } else {
        isDark = themeMode === 'dark';
      }

      setResolvedMode(isDark ? 'dark' : 'light');

      const root = document.documentElement;
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    updateResolvedMode();

    const listener = () => {
      if (themeMode === 'system') {
        updateResolvedMode();
      }
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [themeMode]);

  // Sync colorTheme attribute with HTML tag
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-color-theme', colorTheme);
    localStorage.setItem('zentor_color_theme', colorTheme);
  }, [colorTheme]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem('zentor_theme_mode', mode);
    localStorage.setItem('zentor_theme', mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode);
  };

  const toggleThemeMode = () => {
    const nextMode = resolvedMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextMode);
  };

  const setColorTheme = (themeId: ColorThemeId) => {
    setColorThemeState(themeId);
  };

  const resetToDefaultTheme = () => {
    setThemeMode('dark');
    setColorTheme('amber');
  };

  const activeColorTheme = COLOR_THEMES.find(t => t.id === colorTheme) || COLOR_THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        resolvedMode,
        setThemeMode,
        toggleThemeMode,
        colorTheme,
        setColorTheme,
        activeColorTheme,
        allColorThemes: COLOR_THEMES,
        isThemeModalOpen,
        openThemeModal: () => setIsThemeModalOpen(true),
        closeThemeModal: () => setIsThemeModalOpen(false),
        resetToDefaultTheme
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

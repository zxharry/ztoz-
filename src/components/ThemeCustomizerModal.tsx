import React from 'react';
import { 
  Palette, 
  X, 
  Sun, 
  Moon, 
  Laptop, 
  Check, 
  Sparkles, 
  RotateCcw, 
  ShoppingBag, 
  ShieldCheck, 
  Star 
} from 'lucide-react';
import { useTheme, ColorThemeId, ThemeMode } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

export const ThemeCustomizerModal: React.FC = () => {
  const {
    themeMode,
    resolvedMode,
    setThemeMode,
    colorTheme,
    setColorTheme,
    activeColorTheme,
    allColorThemes,
    isThemeModalOpen,
    closeThemeModal,
    resetToDefaultTheme
  } = useTheme();

  if (!isThemeModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeThemeModal}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden z-10 my-auto"
        >
          {/* Header Banner */}
          <div className="relative p-5 sm:p-6 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between overflow-hidden">
            {/* Ambient Background Glow matching active theme */}
            <div 
              className="absolute -right-10 -top-10 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none transition-colors duration-500"
              style={{ backgroundColor: activeColorTheme.primaryHex }}
            />

            <div className="flex items-center gap-3 z-10">
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transition-colors duration-300"
                style={{ backgroundColor: activeColorTheme.primaryHex }}
              >
                <Palette className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                    Marketplace Color & Appearance
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/10 text-slate-200">
                    <Sparkles className="w-3 h-3" /> Live Personalization
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Select your preferred palette and viewing mode for the entire marketplace
                </p>
              </div>
            </div>

            <button
              onClick={closeThemeModal}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors z-10"
              aria-label="Close theme customizer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-6 max-h-[calc(85vh-140px)] overflow-y-auto">
            {/* 1. Appearance Mode Selection */}
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 block">
                1. Appearance Mode
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setThemeMode('dark')}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col items-center justify-center text-center gap-1.5 ${
                    themeMode === 'dark'
                      ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Moon className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold">Dark Mode</span>
                  <span className="text-[10px] text-slate-400">Deep & Focused</span>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeMode('light')}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col items-center justify-center text-center gap-1.5 ${
                    themeMode === 'light'
                      ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold">Light Mode</span>
                  <span className="text-[10px] text-slate-400">Bright & Clean</span>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeMode('system')}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col items-center justify-center text-center gap-1.5 ${
                    themeMode === 'system'
                      ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-xs font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Laptop className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold">System Sync</span>
                  <span className="text-[10px] text-slate-400">Match Device</span>
                </button>
              </div>
            </div>

            {/* 2. Color Theme Palette Selection */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Marketplace Accent Palette ({allColorThemes.length} Options)
                </label>
                <span className="text-[11px] font-bold text-slate-400">
                  Active: <strong style={{ color: activeColorTheme.primaryHex }}>{activeColorTheme.name}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {allColorThemes.map((theme) => {
                  const isSelected = colorTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setColorTheme(theme.id)}
                      className={`relative p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 group ${
                        isSelected
                          ? 'bg-slate-50 dark:bg-slate-800/90 shadow-md ring-2'
                          : 'border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                      style={{
                        borderColor: isSelected ? theme.primaryHex : undefined,
                        boxShadow: isSelected ? `0 4px 14px ${theme.primaryHex}25` : undefined
                      }}
                    >
                      {/* Color Swatch Icon & Dots */}
                      <div className="shrink-0 pt-0.5">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md relative"
                          style={{
                            background: `linear-gradient(135deg, ${theme.primaryHex} 0%, ${theme.secondaryHex} 100%)`
                          }}
                        >
                          <span className="text-lg select-none">{theme.emoji}</span>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-slate-950 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white">
                              <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Theme Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">
                            {theme.name}
                          </span>
                          <span 
                            className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md"
                            style={{
                              backgroundColor: `${theme.primaryHex}20`,
                              color: theme.primaryHex
                            }}
                          >
                            {theme.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 mt-0.5">
                          {theme.description}
                        </p>
                        
                        {/* Swatch color strip */}
                        <div className="flex items-center gap-1.5 mt-2">
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20 shadow-xs" 
                            style={{ backgroundColor: theme.primaryHex }} 
                            title="Primary Accent"
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20 shadow-xs" 
                            style={{ backgroundColor: theme.secondaryHex }} 
                            title="Secondary Tone"
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20 shadow-xs" 
                            style={{ backgroundColor: theme.accentHex }} 
                            title="Highlight Tone"
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Live Preview Card */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Live Element Preview
                </span>
                <span className="text-[11px] text-slate-400">
                  Updates instantly across all pages
                </span>
              </div>

              {/* Sample Mini Card showcasing the active theme */}
              <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-700/80 shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shrink-0 text-xs"
                    style={{ backgroundColor: activeColorTheme.primaryHex }}
                  >
                    Z
                  </div>
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                        Dell Latitude 7420 Core i7
                      </span>
                      <span 
                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase"
                        style={{
                          backgroundColor: `${activeColorTheme.primaryHex}20`,
                          color: activeColorTheme.primaryHex
                        }}
                      >
                        Verified
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span 
                        className="text-xs font-black"
                        style={{ color: activeColorTheme.primaryHex }}
                      >
                        PKR 115,000
                      </span>
                      <div className="flex items-center text-[11px] font-bold text-slate-400 gap-0.5">
                        <Star className="w-3 h-3 fill-current" style={{ color: activeColorTheme.primaryHex }} />
                        <span>4.9</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg text-xs font-black text-slate-950 shrink-0 shadow-xs flex items-center gap-1 transition-all"
                  style={{ backgroundColor: activeColorTheme.primaryHex }}
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Cart</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={resetToDefaultTheme}
              className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white font-bold flex items-center gap-1.5 transition-colors p-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>

            <button
              type="button"
              onClick={closeThemeModal}
              className="px-5 py-2.5 rounded-xl font-black text-xs text-slate-950 shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: activeColorTheme.primaryHex }}
            >
              <Check className="w-4 h-4" />
              <span>Done & Save</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

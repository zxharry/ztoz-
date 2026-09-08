import React from 'react';

interface ZentorLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  customLogoUrl?: string;
}

export const ZentorLogo: React.FC<ZentorLogoProps> = ({
  size = 'md',
  variant = 'auto',
  showTagline = true,
  customLogoUrl
}) => {
  if (customLogoUrl && customLogoUrl.trim() !== '') {
    return (
      <div className="flex items-center gap-3">
        <img
          src={customLogoUrl}
          alt="Zentor Marketplace"
          className={`${
            size === 'sm' ? 'h-7' : size === 'lg' ? 'h-12' : size === 'xl' ? 'h-16' : 'h-9'
          } object-contain`}
        />
        {showTagline && (
          <div className="hidden sm:flex flex-col">
            <span className="font-black tracking-tight leading-none text-base">
              <span className="text-amber-500 dark:text-amber-400 font-black drop-shadow-[0_0_8px_rgba(245,158,11,0.35)]">Zentor</span>
              <span className="text-slate-900 dark:text-white font-extrabold ml-1">MARKET</span>
            </span>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mt-0.5">
              All-Category Marketplace
            </span>
          </div>
        )}
      </div>
    );
  }

  const iconSizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl sm:text-4xl'
  };

  return (
    <div className="flex items-center gap-2.5 group cursor-pointer select-none">
      {/* High-Tech Zentor Geometric Icon */}
      <div
        className={`${iconSizes[size]} relative rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center font-black text-slate-950 shadow-md group-hover:scale-105 group-hover:shadow-amber-500/25 transition-all duration-300 ring-2 ring-white/20`}
      >
        {/* Futuristic Zentor Icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3/5 h-3/5 text-slate-950 drop-shadow-xs"
        >
          <path d="M4 5h16L4 19h16" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
        <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full ring-1 ring-white animate-pulse" />
      </div>

      {/* Brand Name Typography */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`${textSizes[size]} font-black tracking-tighter ${
              variant === 'light'
                ? 'text-white'
                : variant === 'dark'
                ? 'text-white'
                : 'text-slate-900 dark:text-white group-hover:opacity-95 transition-opacity'
            }`}
          >
            <span className="text-amber-500 dark:text-amber-400 font-black drop-shadow-[0_0_10px_rgba(245,158,11,0.35)]">Zentor</span>
            <span className="text-slate-950 dark:text-white font-extrabold ml-1.5 text-xs sm:text-sm tracking-wider uppercase opacity-90">PK</span>
          </span>
          <span className="bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/30 text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider hidden sm:inline-block">
            Marketplace
          </span>
        </div>
        {showTagline && (
          <span className="text-[10px] font-bold text-slate-500 dark:text-amber-400/80 uppercase tracking-widest mt-0.5 hidden sm:flex items-center gap-1">
            <span>All-Category Marketplace</span>
          </span>
        )}
      </div>
    </div>
  );
};

export const ZTOZLogo = ZentorLogo;
export default ZentorLogo;

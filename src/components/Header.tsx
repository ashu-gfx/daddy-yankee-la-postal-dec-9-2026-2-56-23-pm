import React from 'react';
import { COPY, Lang } from '../data/timelineData';
import { DYMonogram } from './DYMonogram';

export type HeaderTheme = 'light' | 'dark';

interface HeaderProps {
  lang: Lang;
  onToggleLang: (lang: Lang) => void;
  onOpenStore: () => void;
  onOpenMenu: () => void;
  onScrollToFooter: () => void;
  onScrollToTop: () => void;
  theme: HeaderTheme;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  onOpenStore,
  onOpenMenu,
  onScrollToFooter,
  onScrollToTop,
  theme,
}) => {
  const textColor = theme === 'light' ? 'text-white' : 'text-[#0C2F70]';
  const mutedColor = theme === 'light' ? 'text-white/55' : 'text-[#0C2F70]/45';
  const logoHex = theme === 'light' ? '#FFFFFF' : '#0C2F70';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 py-4 flex items-center justify-between transition-colors duration-300 pointer-events-none ${textColor}`}
    >
      {/* Left Navigation Links */}
      <div className="flex items-center gap-6 sm:gap-12 pointer-events-auto">
        <button
          type="button"
          onClick={onOpenStore}
          className="text-xs sm:text-[13px] font-bold tracking-[0.06em] uppercase hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {COPY.nav.store[lang]}
        </button>
        <button
          type="button"
          onClick={onScrollToFooter}
          className="hidden sm:inline-block text-xs sm:text-[13px] font-bold tracking-[0.06em] uppercase hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {COPY.nav.stayTuned[lang]}
        </button>
      </div>

      {/* Center DY Monogram */}
      <button
        type="button"
        onClick={onScrollToTop}
        className="pointer-events-auto hover:scale-105 transition-transform cursor-pointer p-1"
        aria-label="Scroll to top"
      >
        <DYMonogram className="w-7 h-7 sm:w-8 sm:h-8" color={logoHex} />
      </button>

      {/* Right Language Switch & Menu */}
      <div className="flex items-center gap-6 sm:gap-12 pointer-events-auto">
        <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold tracking-[0.06em]">
          <button
            type="button"
            onClick={() => onToggleLang('en')}
            className={`cursor-pointer transition-opacity ${
              lang === 'en' ? 'opacity-100 underline underline-offset-4' : `${mutedColor} hover:opacity-80`
            }`}
          >
            EN
          </button>
          <span className={mutedColor} aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={() => onToggleLang('es')}
            className={`cursor-pointer transition-opacity ${
              lang === 'es' ? 'opacity-100 underline underline-offset-4' : `${mutedColor} hover:opacity-80`
            }`}
          >
            ES
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenMenu}
          className="text-xs sm:text-[13px] font-bold tracking-[0.06em] uppercase hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {COPY.nav.menu[lang]}
        </button>
      </div>
    </header>
  );
};

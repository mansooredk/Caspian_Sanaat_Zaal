import { useState, useEffect } from 'react';

export interface AMOSPresentationConfig {
  isBoardroomMode: boolean;
  highContrastProjection: boolean;
  hideNonEssentialUI: boolean;
  fontSizeBoost: boolean;
  activeSlide: number;
  totalSlides: number;
}

export function useAMOSPresentationMode() {
  const [config, setConfig] = useState<AMOSPresentationConfig>({
    isBoardroomMode: false,
    highContrastProjection: true,
    hideNonEssentialUI: true,
    fontSizeBoost: true,
    activeSlide: 1,
    totalSlides: 5,
  });

  const toggleBoardroomMode = () => {
    setConfig((prev) => ({
      ...prev,
      isBoardroomMode: !prev.isBoardroomMode,
    }));
  };

  const setSlide = (slide: number) => {
    if (slide >= 1 && slide <= config.totalSlides) {
      setConfig((prev) => ({ ...prev, activeSlide: slide }));
    }
  };

  const nextSlide = () => {
    setConfig((prev) => ({
      ...prev,
      activeSlide: Math.min(prev.totalSlides, prev.activeSlide + 1),
    }));
  };

  const prevSlide = () => {
    setConfig((prev) => ({
      ...prev,
      activeSlide: Math.max(1, prev.activeSlide - 1),
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (config.isBoardroomMode) {
        if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
          nextSlide();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          prevSlide();
        } else if (e.key === 'Escape') {
          setConfig((prev) => ({ ...prev, isBoardroomMode: false }));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [config.isBoardroomMode, config.activeSlide]);

  return {
    ...config,
    toggleBoardroomMode,
    setSlide,
    nextSlide,
    prevSlide,
  };
}

export const BOARDROOM_PRESENTATION_PRESETS = {
  containerClass: (isBoardroom: boolean) =>
    isBoardroom
      ? 'bg-white text-slate-900 border-4 border-[#123D82] shadow-2xl p-8 rounded-3xl max-w-7xl mx-auto'
      : 'bg-[#F8FAFD]',
  heroTitleClass: (isBoardroom: boolean) =>
    isBoardroom
      ? 'text-3xl sm:text-5xl font-black text-[#123D82] tracking-tight leading-tight'
      : 'text-2xl sm:text-3xl font-black text-[#123D82]',
  cardBorderClass: (isBoardroom: boolean) =>
    isBoardroom
      ? 'border-2 border-[#123D82] shadow-md bg-white'
      : 'border border-[#DCE6F3] bg-white',
};

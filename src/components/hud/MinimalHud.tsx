import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Maximize2,
  Minimize2,
  BookOpen,
} from 'lucide-react';
import { PRESENTATION_CONFIG } from '../../config/presentationConfig';

interface MinimalHudProps {
  visible: boolean;
  sceneIndex: number;
  totalScenes: number;
  sceneTitle: string;
  speakerName: string;
  onPrev: () => void;
  onNext: () => void;
  onReturnToGlobe: () => void;
  onToggleTeleprompter: () => void;
  onToggleFullscreen: () => void;
}

export const MinimalHud: React.FC<MinimalHudProps> = ({
  visible,
  sceneIndex,
  totalScenes,
  sceneTitle,
  speakerName,
  onPrev,
  onNext,
  onReturnToGlobe,
  onToggleTeleprompter,
  onToggleFullscreen,
}) => {
  const [isIdle, setIsIdle] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const resetIdle = () => {
      setIsIdle(false);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setIsIdle(true);
      }, PRESENTATION_CONFIG.HUD_IDLE_TIMEOUT_MS);
    };

    resetIdle();
    window.addEventListener('pointermove', resetIdle, { passive: true });
    window.addEventListener('pointerdown', resetIdle, { passive: true });

    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      window.removeEventListener('pointermove', resetIdle);
      window.removeEventListener('pointerdown', resetIdle);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 transition-all duration-500 ${
        isIdle ? 'opacity-0 translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="surface-warm rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-2xl shadow-black/50">
        {/* Compact scene indicator */}
        <div className="hidden sm:flex items-center gap-2 pl-2 pr-2.5 border-r border-[#F4EDE2]/12 text-[11px] tracking-wider uppercase text-[#D8CBB8]">
          <span className="tabular-nums text-[#DFA64A] font-semibold">
            0{sceneIndex + 1}/0{totalScenes}
          </span>
          <span className="max-w-[140px] truncate text-[#F4EDE2]/90">{sceneTitle}</span>
          <span className="text-[#D8CBB8]/50">·</span>
          <span className="text-[#D8CBB8]/80">{speakerName}</span>
        </div>

        <button
          type="button"
          onClick={onReturnToGlobe}
          title="Return to Planet Earth [0]"
          aria-label="Return to Planet Earth"
          className="p-2 rounded-full text-[#D8CBB8] hover:text-[#F4EDE2] hover:bg-[#F4EDE2]/10 transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onPrev}
          title="Previous step [←]"
          aria-label="Previous step"
          className="p-2 rounded-full text-[#D8CBB8] hover:text-[#F4EDE2] hover:bg-[#F4EDE2]/10 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onNext}
          title="Next step [→ / Space]"
          aria-label="Next step"
          className="p-2 rounded-full text-[#F4EDE2] bg-[#D1603D]/85 hover:bg-[#D1603D] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-[#F4EDE2]/12 mx-0.5" />

        <button
          type="button"
          onClick={onToggleTeleprompter}
          title="Presenter Script [T]"
          aria-label="Toggle presenter script"
          className="p-2 rounded-full text-[#D8CBB8] hover:text-[#F4EDE2] hover:bg-[#F4EDE2]/10 transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title="Fullscreen [F]"
          aria-label="Toggle fullscreen"
          className="p-2 rounded-full text-[#D8CBB8] hover:text-[#F4EDE2] hover:bg-[#F4EDE2]/10 transition-colors cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};

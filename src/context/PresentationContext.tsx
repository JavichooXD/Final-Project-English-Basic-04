import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PRESENTATION_CONFIG } from '../config/presentationConfig';
import { SCENE_SCRIPTS } from '../data/presentationData';
import type { GlobeEngineMode, PresentationPhase, SceneScriptData } from '../types/presentation';

interface PresentationContextValue {
  presentationPhase: PresentationPhase;
  currentSceneIndex: number;
  currentSceneScript: SceneScriptData;
  isTeleprompterOpen: boolean;
  isHudVisible: boolean;
  cesiumToken: string;
  globeEngine: GlobeEngineMode;
  setCesiumToken: (token: string) => void;
  setGlobeEngine: (mode: GlobeEngineMode) => void;
  beginJourney: () => void;
  completeFlyIn: () => void;
  returnToGlobe: () => void;
  setCurrentSceneIndex: (index: number) => void;
  toggleTeleprompter: () => void;
  toggleHud: () => void;
  toggleFullscreen: () => void;
}

const PresentationContext = createContext<PresentationContextValue | null>(null);

const STORAGE_TOKEN_KEY = 'barcelona_cesium_ion_token';

export const PresentationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [presentationPhase, setPresentationPhase] = useState<PresentationPhase>('globe');
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isTeleprompterOpen, setIsTeleprompterOpen] = useState(false);
  const [isHudVisible, setIsHudVisible] = useState(true);

  const [cesiumToken, setCesiumTokenState] = useState<string>(() => {
    if (PRESENTATION_CONFIG.CESIUM_ION_TOKEN) return PRESENTATION_CONFIG.CESIUM_ION_TOKEN;
    try {
      return window.localStorage.getItem(STORAGE_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });

  const [globeEngine, setGlobeEngine] = useState<GlobeEngineMode>(() =>
    cesiumToken ? 'cesium' : 'three'
  );

  const setCesiumToken = useCallback((token: string) => {
    const clean = token.trim();
    setCesiumTokenState(clean);
    try {
      if (clean) window.localStorage.setItem(STORAGE_TOKEN_KEY, clean);
      else window.localStorage.removeItem(STORAGE_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    setGlobeEngine(clean ? 'cesium' : 'three');
  }, []);

  const beginJourney = useCallback(() => {
    setPresentationPhase((prev) => (prev === 'globe' ? 'flying-in' : prev));
  }, []);

  const completeFlyIn = useCallback(() => {
    setCurrentSceneIndex(0);
    setPresentationPhase('touring');
  }, []);

  const returnToGlobe = useCallback(() => {
    setPresentationPhase('globe');
  }, []);

  const toggleTeleprompter = useCallback(() => {
    setIsTeleprompterOpen((prev) => !prev);
  }, []);

  const toggleHud = useCallback(() => {
    setIsHudVisible((prev) => !prev);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Global hotkeys active on Globe phase (SceneStage manages touring hotkeys)
  useEffect(() => {
    if (presentationPhase === 'touring') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown' || e.key === 'Enter') {
        e.preventDefault();
        beginJourney();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTeleprompter();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        toggleHud();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presentationPhase, beginJourney, toggleTeleprompter, toggleFullscreen, toggleHud]);

  const currentSceneScript =
    SCENE_SCRIPTS[Math.min(Math.max(currentSceneIndex, 0), SCENE_SCRIPTS.length - 1)];

  return (
    <PresentationContext.Provider
      value={{
        presentationPhase,
        currentSceneIndex,
        currentSceneScript,
        isTeleprompterOpen,
        isHudVisible,
        cesiumToken,
        globeEngine,
        setCesiumToken,
        setGlobeEngine,
        beginJourney,
        completeFlyIn,
        returnToGlobe,
        setCurrentSceneIndex,
        toggleTeleprompter,
        toggleHud,
        toggleFullscreen,
      }}
    >
      {children}
    </PresentationContext.Provider>
  );
};

export function usePresentation() {
  const ctx = useContext(PresentationContext);
  if (!ctx) throw new Error('usePresentation must be used within PresentationProvider');
  return ctx;
}

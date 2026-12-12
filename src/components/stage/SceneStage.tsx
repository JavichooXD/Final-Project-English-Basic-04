import { useState, useRef, useEffect, useCallback } from 'react';
import { SCENE_REGISTRY } from '../../scenes/registry';
import { SPEAKERS } from '../../data/presentationData';
import { usePresentation } from '../../context/PresentationContext';
import { MinimalHud } from '../hud/MinimalHud';
import type { SceneHandle } from '../../types/scenes';

export const SceneStage = () => {
  const {
    currentSceneIndex,
    setCurrentSceneIndex,
    returnToGlobe,
    toggleTeleprompter,
    toggleHud,
    isHudVisible,
    toggleFullscreen,
  } = usePresentation();

  const [isTransitioning, setIsTransitioning] = useState(false);
  const activeSceneRef = useRef<SceneHandle | null>(null);

  const activeScene = SCENE_REGISTRY[currentSceneIndex] ?? SCENE_REGISTRY[0];
  const ActiveComponent = activeScene.Component;
  const speakerInfo = SPEAKERS[activeScene.speaker];

  const transitionToScene = useCallback(
    (nextIndex: number) => {
      if (isTransitioning) return;
      if (nextIndex < 0 || nextIndex >= SCENE_REGISTRY.length) return;
      if (nextIndex === currentSceneIndex) return;

      setIsTransitioning(true);
      window.setTimeout(() => {
        setCurrentSceneIndex(nextIndex);
        window.setTimeout(() => {
          setIsTransitioning(false);
        }, 260);
      }, 260);
    },
    [currentSceneIndex, isTransitioning, setCurrentSceneIndex]
  );

  const handleNext = useCallback(() => {
    if (isTransitioning) return;
    if (activeSceneRef.current?.next()) return;

    if (currentSceneIndex < SCENE_REGISTRY.length - 1) {
      transitionToScene(currentSceneIndex + 1);
    }
  }, [currentSceneIndex, isTransitioning, transitionToScene]);

  const handlePrev = useCallback(() => {
    if (isTransitioning) return;
    if (activeSceneRef.current?.prev()) return;

    if (currentSceneIndex > 0) {
      transitionToScene(currentSceneIndex - 1);
    } else {
      returnToGlobe();
    }
  }, [currentSceneIndex, isTransitioning, transitionToScene, returnToGlobe]);

  // Global Presenter Hotkeys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '0') {
        e.preventDefault();
        returnToGlobe();
      } else if (e.key >= '1' && e.key <= String(SCENE_REGISTRY.length)) {
        e.preventDefault();
        transitionToScene(Number(e.key) - 1);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTeleprompter();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        toggleHud();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleNext,
    handlePrev,
    returnToGlobe,
    transitionToScene,
    toggleTeleprompter,
    toggleHud,
    toggleFullscreen,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#110F0D] select-none">
      {/* Active Scene (no stacking-context z-0 so modals & closing overlay layer cleanly above HUD) */}
      <div className="absolute inset-0">
        <ActiveComponent key={activeScene.id} ref={activeSceneRef} />
      </div>

      {/* Smooth warm crossfade curtain between scenes */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-[#110F0D] transition-opacity duration-300 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Minimal Auto-Hiding Presenter HUD */}
      <MinimalHud
        visible={isHudVisible}
        sceneIndex={currentSceneIndex}
        totalScenes={SCENE_REGISTRY.length}
        sceneTitle={activeScene.shortTitle}
        speakerName={speakerInfo.shortName}
        onPrev={handlePrev}
        onNext={handleNext}
        onReturnToGlobe={returnToGlobe}
        onToggleTeleprompter={toggleTeleprompter}
        onToggleFullscreen={toggleFullscreen}
      />
    </div>
  );
};

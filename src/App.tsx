import React from 'react';
import { PresentationProvider, usePresentation } from './context/PresentationContext';
import { EarthStage } from './components/globe/EarthStage';
import { SceneStage } from './components/stage/SceneStage';
import { TeleprompterDrawer } from './components/hud/TeleprompterDrawer';

const PresentationShell: React.FC = () => {
  const { presentationPhase } = usePresentation();

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#110F0D] text-[#F4EDE2] select-none">
      {/* Scene 00: Hybrid 3D Planet Earth (unmounted during touring to free GPU) */}
      {presentationPhase !== 'touring' && <EarthStage />}

      {/* Scenes 01–05: Editorial Step-Driven Presentation Stage */}
      {presentationPhase === 'touring' && <SceneStage />}

      {/* Private Presenter Script Drawer [T] — Closed by default */}
      <TeleprompterDrawer />
    </main>
  );
};

export default function App() {
  return (
    <PresentationProvider>
      <PresentationShell />
    </PresentationProvider>
  );
}

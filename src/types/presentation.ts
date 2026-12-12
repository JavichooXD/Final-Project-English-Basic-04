import type { SpeakerId } from './scenes';

export interface SpeakerInfo {
  id: SpeakerId;
  name: string;
  shortName: string;
  role: string;
  accent: string;
}

export interface SceneScriptData {
  id: string;
  sceneNumber: string;
  title: string;
  shortTitle: string;
  speaker: SpeakerInfo;
  script: string;
  cues: string[];
}

/**
 * Presentation phases:
 * - 'globe':     3D Earth in space (Milky Way + Lima -> Barcelona arc).
 * - 'flying-in': Cinematic camera descent from orbit into Barcelona.
 * - 'touring':   Step-by-step editorial gallery stage (5 scenes).
 */
export type PresentationPhase = 'globe' | 'flying-in' | 'touring';

export type GlobeEngineMode = 'cesium' | 'three';

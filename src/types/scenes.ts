import type { ComponentType } from 'react';

export interface SceneHandle {
  /** Advance one internal step. Returns false when scene is at its last step. */
  next: () => boolean;
  /** Retreat one internal step. Returns false when scene is at its first step. */
  prev: () => boolean;
}

export type SpeakerId = 'javier' | 'rosberg' | 'both';

export interface SceneRegistryItem {
  id: string;
  sceneNumber: string;
  title: string;
  shortTitle: string;
  speaker: SpeakerId;
  folder: string;
  Component: ComponentType<{ ref?: React.Ref<SceneHandle> }>;
}

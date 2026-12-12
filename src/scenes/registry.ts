import type { SceneRegistryItem } from '../types/scenes';
import { Scene1IntroSeason } from '../components/scenes/Scene1IntroSeason';
import { Scene2LocationsServices } from '../components/scenes/Scene2LocationsServices';
import { Scene3ActivitiesWheel } from '../components/scenes/Scene3ActivitiesWheel';
import { Scene4PackingRadial } from '../components/scenes/Scene4PackingRadial';
import { Scene5BudgetClosing } from '../components/scenes/Scene5BudgetClosing';

export const SCENE_REGISTRY: SceneRegistryItem[] = [
  {
    id: '01-intro-season',
    sceneNumber: '01',
    title: 'Introduction & Best Time to Visit',
    shortTitle: 'Best Time to Visit',
    speaker: 'javier',
    folder: '01-intro-season',
    Component: Scene1IntroSeason,
  },
  {
    id: '02-locations-services',
    sceneNumber: '02',
    title: 'Locations & Services',
    shortTitle: 'Locations & Services',
    speaker: 'rosberg',
    folder: '02-locations-services',
    Component: Scene2LocationsServices,
  },
  {
    id: '03-activities',
    sceneNumber: '03',
    title: 'Vacation Activities',
    shortTitle: 'Vacation Activities',
    speaker: 'javier',
    folder: '03-activities',
    Component: Scene3ActivitiesWheel,
  },
  {
    id: '04-packing',
    sceneNumber: '04',
    title: 'Clothes to Pack',
    shortTitle: 'What to Pack',
    speaker: 'rosberg',
    folder: '04-packing',
    Component: Scene4PackingRadial,
  },
  {
    id: '05-budget-closing',
    sceneNumber: '05',
    title: '5-Day Budget & Closing',
    shortTitle: 'Budget & Closing',
    speaker: 'both',
    folder: '05-budget-closing',
    Component: Scene5BudgetClosing,
  },
];

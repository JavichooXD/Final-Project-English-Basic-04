import type { SceneScriptData, SpeakerInfo } from '../types/presentation';
import type { SpeakerId } from '../types/scenes';

export const COURSE_META = {
  course: 'Intensive Basic 4',
  destination: 'Barcelona, Spain',
  subtitle: 'Dream Vacation Destination',
  presenters: ['Javier Paredes', 'Rosberg Daniel'],
} as const;

export const SPEAKERS: Record<SpeakerId, SpeakerInfo> = {
  javier: {
    id: 'javier',
    name: 'Javier Paredes',
    shortName: 'Javier',
    role: 'Presenter 1 · Intensive Basic 4',
    accent: '#D1603D',
  },
  rosberg: {
    id: 'rosberg',
    name: 'Rosberg Daniel',
    shortName: 'Rosberg',
    role: 'Presenter 2 · Intensive Basic 4',
    accent: '#2B7E9E',
  },
  both: {
    id: 'both',
    name: 'Javier Paredes & Rosberg Daniel',
    shortName: 'Javier & Rosberg',
    role: 'Intensive Basic 4 · Final Project',
    accent: '#DFA64A',
  },
};

export const GLOBE_SCRIPT: SceneScriptData = {
  id: '00-globe',
  sceneNumber: '00',
  title: 'Planet Earth · Journey to Barcelona',
  shortTitle: 'Global Opening',
  speaker: SPEAKERS.both,
  script:
    'Hello everyone! Today, Rosberg and I are presenting our dream vacation destination: Barcelona, Spain. Press Space or Right Arrow to fly from Peru across the Atlantic and descend into Barcelona.',
  cues: [
    'Start on Planet Earth with the Lima → Barcelona flight arc',
    'Press [→] or [Space] to dive into Barcelona and start Scene 01',
    'Press [0] at any time to return to Planet Earth',
  ],
};

export const SCENE_SCRIPTS: SceneScriptData[] = [
  {
    id: '01-intro-season',
    sceneNumber: '01',
    title: 'Introduction & Best Month to Visit',
    shortTitle: 'Best Time to Visit',
    speaker: SPEAKERS.javier,
    script:
      "Hello everyone! Today, Rosberg and I are presenting our dream vacation destination: Barcelona, Spain. The best months to visit are May and September. The weather is warm and sunny, and the city doesn't have extreme heat or huge crowds. You have perfect weather to explore every day.",
    cues: [
      'Step 1: Cover — Barcelona, Spain (panoramic shutter)',
      'Step 2: Shutter opens → May & September · 22°C · Warm & Sunny · Low Crowds',
      'Steps 3–4: WebGL Morph across sunlit Barcelona views',
    ],
  },
  {
    id: '02-locations-services',
    sceneNumber: '02',
    title: 'Locations & Services',
    shortTitle: 'Locations & Services',
    speaker: SPEAKERS.rosberg,
    script:
      "Barcelona has excellent locations and services. It has a big international airport near the city center. Downtown, you have hotels, restaurants, banks, and ATMs on almost every street. There are also pharmacies and hospitals next to the main avenues, just in case you have a headache or stomachache. Plus, the city has a fast metro, so you don't have any trouble getting around.",
    cues: [
      'Card 1: El Prat International Airport (near city center)',
      'Card 2: Downtown Hotels & Restaurants',
      'Card 3: Banks & ATMs (every street)',
      'Card 4: Pharmacies & Hospitals (main avenues)',
      'Card 5: Fast Metro (easy getting around)',
    ],
  },
  {
    id: '03-activities',
    sceneNumber: '03',
    title: 'Vacation Activities',
    shortTitle: 'Vacation Activities',
    speaker: SPEAKERS.javier,
    script:
      "You can do many fun vacation activities here. First, why don't you go sightseeing at the Sagrada Familia and Park Güell to take photos? How about trying local food like paella near Barceloneta Beach? You can also visit museums and buy souvenirs on La Rambla. And if you love sports, let's go to a soccer match to watch FC Barcelona!",
    cues: [
      'Step 0: 2D Ring Overview',
      '1. Sagrada Familia · 2. Park Güell · 3. Paella & Barceloneta',
      '4. Barcelona Museums · 5. La Rambla Souvenirs · 6. FC Barcelona Match',
    ],
  },
  {
    id: '04-packing',
    sceneNumber: '04',
    title: 'Clothes to Pack',
    shortTitle: 'What to Pack',
    speaker: SPEAKERS.rosberg,
    script:
      "What clothes should you pack? You should pack light T-shirts, shorts, sunglasses, and a light jacket for cool nights. You should also wear comfortable sneakers because you walk a lot. You shouldn't bring heavy winter coats. Finally, you should use sunscreen and drink water to stay healthy and avoid sunburn.",
    cues: [
      'Step 0: Curated travel stack',
      'Step 1: Radial orbit — 7 essentials (T-shirts, Shorts, Sunglasses, Light Jacket, Sneakers, Sunscreen, Water)',
      'Step 2: Contrast — ✕ Shouldn’t Bring: Heavy Winter Coats',
    ],
  },
  {
    id: '05-budget-closing',
    sceneNumber: '05',
    title: 'Possible Budget & Closing',
    shortTitle: '5-Day Budget',
    speaker: SPEAKERS.both,
    script:
      "Javier: Now, let's check the possible budget for five days from Peru. Flights cost about 1,000 dollars, hotels around 400 dollars, and food, metro, and activities about 350 dollars. In total, you need around 1,750 dollars.\n\nRosberg: Remember, some small shops don't have card machines, so you should carry cash in euros. Barcelona has beaches, culture, and great services. What about visiting Barcelona on your next vacation?\n\nJavier & Rosberg: Thank you for your attention!",
    cues: [
      'Step 0: 5-Day Budget breakdown ($1,000 Flights · $400 Hotels · $350 Food & Metro)',
      'Step 1: Total ~$1,750 USD + Carry Cash (€) spotlight',
      'Step 2: Closing screen — Thank you for your attention!',
    ],
  },
];

export const SCENE2_LOCATIONS = [
  { label: 'International Airport', tag: 'El Prat · Near Center', icon: 'plane' as const },
  { label: 'Hotels & Restaurants', tag: 'Downtown', icon: 'hotel' as const },
  { label: 'Banks & ATMs', tag: 'Every Street', icon: 'landmark' as const },
  { label: 'Pharmacies & Hospitals', tag: 'Main Avenues', icon: 'cross' as const },
  { label: 'Fast Metro', tag: 'Easy Transit', icon: 'train' as const },
];

export const SCENE3_ACTIVITIES = [
  { title: 'Sagrada Familia', subtitle: 'Sightseeing & Photos' },
  { title: 'Park Güell', subtitle: 'Gaudí Architecture' },
  { title: 'Paella & Beach', subtitle: 'Barceloneta Coast' },
  { title: 'Museums', subtitle: 'Art & Catalan Culture' },
  { title: 'La Rambla', subtitle: 'Local Souvenirs' },
  { title: 'FC Barcelona', subtitle: 'Live Football Match' },
];

export const SCENE4_PACKING_ITEMS = [
  { label: 'Light T-Shirts', note: 'Breathable' },
  { label: 'Shorts', note: 'Sunny Days' },
  { label: 'Sunglasses', note: 'UV Protection' },
  { label: 'Light Jacket', note: 'Cool Nights' },
  { label: 'Sneakers', note: 'Walk a Lot' },
  { label: 'Sunscreen', note: 'Avoid Sunburn' },
  { label: 'Water', note: 'Stay Hydrated' },
];

export const SCENE5_BUDGET = {
  flights: { label: 'Flights', amount: '$1,000', meta: 'Round Trip · Peru → BCN' },
  hotels: { label: 'Hotels', amount: '$400', meta: '4 Nights · Downtown' },
  foodMetro: { label: 'Food, Metro & Activities', amount: '$350', meta: '5 Days · City Pass' },
  total: { label: 'Estimated 5-Day Total', amount: '~$1,750', currency: 'USD' },
  cashTip: { label: 'Carry Cash', symbol: '€', meta: 'Small Shops' },
} as const;

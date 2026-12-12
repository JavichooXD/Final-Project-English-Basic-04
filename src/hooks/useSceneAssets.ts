const allSceneAssets = import.meta.glob(
  '/src/assets/scenes/**/*.{avif,webp,jpg,jpeg,png,mp4,webm,svg}',
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>;

const WARM_GRADIENTS = [
  ['#1A1512', '#5C2C1D', '#D1603D'],
  ['#121A1F', '#1E4E63', '#2B7E9E'],
  ['#1B1712', '#6B4C23', '#DFA64A'],
  ['#1A1614', '#4B3A2E', '#B59B7D'],
  ['#14191D', '#2D4A59', '#62B4D4'],
  ['#211512', '#7A3521', '#E07D5C'],
];

function createWarmPlaceholder(index: number): string {
  const [c1, c2, c3] = WARM_GRADIENTS[index % WARM_GRADIENTS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="g-${index}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="55%" stop-color="${c2}" />
        <stop offset="100%" stop-color="${c3}" />
      </linearGradient>
      <radialGradient id="v" cx="50%" cy="50%" r="72%">
        <stop offset="35%" stop-color="transparent" />
        <stop offset="100%" stop-color="rgba(17,15,13,0.68)" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g-${index})" />
    <rect width="100%" height="100%" fill="url(#v)" />
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface SceneMediaAsset {
  src: string;
  name: string;
  isVideo: boolean;
}

export function useSceneAssets(folder: string, minItems = 4): SceneMediaAsset[] {
  const folderPrefix = `/src/assets/scenes/${folder}/`;
  const matchingKeys = Object.keys(allSceneAssets)
    .filter((k) => k.startsWith(folderPrefix))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  const assets: SceneMediaAsset[] = matchingKeys.map((key) => ({
    src: allSceneAssets[key],
    name: key.replace(folderPrefix, ''),
    isVideo: /\.(mp4|webm|ogg)$/i.test(key),
  }));

  while (assets.length < minItems) {
    const idx = assets.length + 1;
    assets.push({
      src: createWarmPlaceholder(idx),
      name: `placeholder-${idx}.svg`,
      isVideo: false,
    });
  }

  return assets;
}

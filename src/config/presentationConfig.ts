export const PRESENTATION_CONFIG = {
  /** Auto-hide floating HUD after mouse inactivity */
  HUD_IDLE_TIMEOUT_MS: 3200,
  /** Brief speaker & section cue fade timing */
  TITLE_FADE_DURATION_MS: 4200,
  /** Cesium ion token from environment (optional: enables Google Photorealistic 3D Tiles) */
  CESIUM_ION_TOKEN: (import.meta.env.VITE_CESIUM_ION_TOKEN as string | undefined)?.trim() || '',
  /** CesiumJS CDN version loaded lazily ONLY when token is configured */
  CESIUM_CDN_BASE: 'https://cesium.com/downloads/cesiumjs/releases/1.128/Build/Cesium',
  /** Geographic coordinates */
  COORDS: {
    LIMA: { lat: -12.0464, lng: -77.0428, label: 'Lima, Peru' },
    BARCELONA: { lat: 41.3874, lng: 2.1686, label: 'Barcelona, Spain' },
    SAGRADA_FAMILIA: { lat: 41.4036, lng: 2.1744, label: 'Sagrada Familia' },
  },
} as const;

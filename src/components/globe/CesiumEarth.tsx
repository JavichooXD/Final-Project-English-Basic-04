import React, { useEffect, useRef } from 'react';
import { PRESENTATION_CONFIG } from '../../config/presentationConfig';

declare global {
  interface Window {
    Cesium?: any;
    CESIUM_BASE_URL?: string;
  }
}

let cesiumLoadPromise: Promise<any> | null = null;

function loadCesiumFromCdn(): Promise<any> {
  if (window.Cesium) return Promise.resolve(window.Cesium);
  if (cesiumLoadPromise) return cesiumLoadPromise;

  cesiumLoadPromise = new Promise((resolve, reject) => {
    const base = PRESENTATION_CONFIG.CESIUM_CDN_BASE;
    // Crucial: point Cesium Workers & SkyBox Assets to the CDN so 3D Tiles & stars load with zero 404s
    window.CESIUM_BASE_URL = `${base}/`;

    if (!document.querySelector('link[data-cesium-widgets]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = `${base}/Widgets/widgets.css`;
      css.setAttribute('data-cesium-widgets', 'true');
      document.head.appendChild(css);
    }

    const script = document.createElement('script');
    script.src = `${base}/Cesium.js`;
    script.async = true;
    script.onload = () => {
      if (window.Cesium) resolve(window.Cesium);
      else reject(new Error('Cesium global unavailable after script load'));
    };
    script.onerror = () => reject(new Error('Failed to load CesiumJS from CDN'));
    document.head.appendChild(script);
  });

  return cesiumLoadPromise;
}

interface CesiumEarthProps {
  token: string;
  isFlyingIn: boolean;
  onFlyInComplete: () => void;
  onFallbackToThree: (reason: string) => void;
}

export const CesiumEarth: React.FC<CesiumEarthProps> = ({
  token,
  isFlyingIn,
  onFlyInComplete,
  onFallbackToThree,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);
  const flyStartedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let viewer: any = null;
    let spinListener: (() => void) | null = null;

    const init = async () => {
      try {
        const Cesium = await loadCesiumFromCdn();
        if (cancelled || !containerRef.current) return;

        Cesium.Ion.defaultAccessToken = token;

        viewer = new Cesium.Viewer(containerRef.current, {
          globe: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          baseLayerPicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
          requestRenderMode: false,
        });
        viewerRef.current = viewer;

        // Clean credit container placement (kept minimal)
        if (viewer.creditDisplay?.container) {
          viewer.creditDisplay.container.style.opacity = '0.35';
          viewer.creditDisplay.container.style.fontSize = '9px';
        }

        viewer.scene.skyAtmosphere = new Cesium.SkyAtmosphere();
        viewer.scene.fog.enabled = true;

        // Load Google Photorealistic 3D Tiles directly from Cesium ion Asset ID 2275207
        const tileset = await Cesium.Cesium3DTileset.fromIonAssetId(2275207);

        if (cancelled) return;
        viewer.scene.primitives.add(tileset);

        // Keep credits compliant with Google Maps Platform terms but visually subtle
        if (viewer.creditDisplay?.container) {
          viewer.creditDisplay.container.style.opacity = '0.45';
          viewer.creditDisplay.container.style.fontSize = '10px';
          viewer.creditDisplay.container.style.bottom = '4px';
          viewer.creditDisplay.container.style.left = '50%';
          viewer.creditDisplay.container.style.transform = 'translateX(-50%)';
        }

        const { LIMA, BARCELONA } = PRESENTATION_CONFIG.COORDS;

        // Smooth multi-point elevated geodesic arc from Lima, Peru -> Barcelona, Spain
        const arcSamples: number[] = [];
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const lng = LIMA.lng + (BARCELONA.lng - LIMA.lng) * t;
          const lat = LIMA.lat + (BARCELONA.lat - LIMA.lat) * t + Math.sin(t * Math.PI) * 10;
          const height = 20000 + Math.sin(t * Math.PI) * 1650000;
          arcSamples.push(lng, lat, height);
        }

        viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArrayHeights(arcSamples),
            width: 3.5,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.28,
              color: Cesium.Color.fromCssColorString('#DFA64A'),
            }),
          },
        });

        // Lima origin dot
        viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(LIMA.lng, LIMA.lat, 25000),
          point: {
            pixelSize: 8,
            color: Cesium.Color.fromCssColorString('#F4EDE2'),
            outlineColor: Cesium.Color.fromCssColorString('#DFA64A'),
            outlineWidth: 2,
          },
        });

        // Barcelona destination beacon
        viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(BARCELONA.lng, BARCELONA.lat, 30000),
          point: {
            pixelSize: 13,
            color: Cesium.Color.fromCssColorString('#D1603D'),
            outlineColor: Cesium.Color.fromCssColorString('#DFA64A'),
            outlineWidth: 3,
          },
        });

        // Initial orbital space view framing South America, Atlantic & Spain (Google Earth feel)
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(-28.0, 22.0, 15800000),
          orientation: {
            heading: Cesium.Math.toRadians(4),
            pitch: Cesium.Math.toRadians(-88),
            roll: 0,
          },
        });

        // Pause auto-spin while user drags the globe manually
        let userDragging = false;
        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction(() => {
          userDragging = true;
        }, Cesium.ScreenSpaceEventType.LEFT_DOWN);
        handler.setInputAction(() => {
          userDragging = false;
        }, Cesium.ScreenSpaceEventType.LEFT_UP);

        const onTick = () => {
          if (!flyStartedRef.current && !userDragging && viewer && !viewer.isDestroyed()) {
            viewer.scene.camera.rotate(Cesium.Cartesian3.UNIT_Z, -0.00018);
          }
        };
        viewer.clock.onTick.addEventListener(onTick);
        spinListener = () => {
          viewer?.clock?.onTick?.removeEventListener(onTick);
          if (!handler.isDestroyed()) handler.destroy();
        };
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Google 3D Tiles unavailable';
          onFallbackToThree(msg);
        }
      }
    };

    void init();

    return () => {
      cancelled = true;
      spinListener?.();
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
      }
      viewerRef.current = null;
    };
  }, [token, onFallbackToThree]);

  // Cinematic dive into photorealistic 3D Barcelona (Sagrada Familia & Eixample)
  useEffect(() => {
    if (!isFlyingIn || flyStartedRef.current || !viewerRef.current || !window.Cesium) return;
    flyStartedRef.current = true;

    const Cesium = window.Cesium;
    const viewer = viewerRef.current;
    const { SAGRADA_FAMILIA } = PRESENTATION_CONFIG.COORDS;

    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        SAGRADA_FAMILIA.lng - 0.005,
        SAGRADA_FAMILIA.lat - 0.01,
        980
      ),
      orientation: {
        heading: Cesium.Math.toRadians(22),
        pitch: Cesium.Math.toRadians(-32),
        roll: 0,
      },
      duration: 3.6,
      complete: () => {
        window.setTimeout(() => {
          onFlyInComplete();
        }, 1100);
      },
    });
  }, [isFlyingIn, onFlyInComplete]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full bg-[#020308]"
      aria-label="Google Photorealistic 3D Earth powered by CesiumJS"
    />
  );
};

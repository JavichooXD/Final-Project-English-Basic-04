import React, { useEffect, useRef } from 'react';
import { PRESENTATION_CONFIG } from '../../config/presentationConfig';

declare global {
  interface Window {
    Cesium?: any;
  }
}

let cesiumLoadPromise: Promise<any> | null = null;

function loadCesiumFromCdn(): Promise<any> {
  if (window.Cesium) return Promise.resolve(window.Cesium);
  if (cesiumLoadPromise) return cesiumLoadPromise;

  cesiumLoadPromise = new Promise((resolve, reject) => {
    const base = PRESENTATION_CONFIG.CESIUM_CDN_BASE;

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

        // Load Google Photorealistic 3D Tiles (same 3D engine as Google Earth!)
        let tileset: any;
        try {
          tileset = await Cesium.createGooglePhotorealistic3DTileset({
            onlyUsingWithGoogleGeocoder: true,
          });
        } catch {
          tileset = await Cesium.Cesium3DTileset.fromIonAssetId(2275207);
        }

        if (cancelled) return;
        viewer.scene.primitives.add(tileset);

        const { LIMA, BARCELONA } = PRESENTATION_CONFIG.COORDS;

        // Add Lima -> Barcelona elevated geodesic arc
        viewer.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArrayHeights([
              LIMA.lng,
              LIMA.lat,
              15000,
              -38.0,
              18.0,
              1450000,
              BARCELONA.lng,
              BARCELONA.lat,
              15000,
            ]),
            width: 3,
            arcType: Cesium.ArcType.GEODESIC,
            material: new Cesium.PolylineGlowMaterialProperty({
              glowPower: 0.25,
              color: Cesium.Color.fromCssColorString('#DFA64A'),
            }),
          },
        });

        // Barcelona glowing destination pin
        viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(BARCELONA.lng, BARCELONA.lat, 25000),
          point: {
            pixelSize: 12,
            color: Cesium.Color.fromCssColorString('#D1603D'),
            outlineColor: Cesium.Color.fromCssColorString('#F4EDE2'),
            outlineWidth: 2,
          },
        });

        // Initial orbital perspective over the Atlantic framing Europe & Americas
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(-24.0, 26.0, 16500000),
          orientation: {
            heading: Cesium.Math.toRadians(6),
            pitch: Cesium.Math.toRadians(-88),
            roll: 0,
          },
        });

        // Gentle space orbit rotation until flight starts
        const onTick = () => {
          if (!flyStartedRef.current && viewer && !viewer.isDestroyed()) {
            viewer.scene.camera.rotate(Cesium.Cartesian3.UNIT_Z, -0.00025);
          }
        };
        viewer.clock.onTick.addEventListener(onTick);
        spinListener = () => viewer?.clock?.onTick?.removeEventListener(onTick);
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
        SAGRADA_FAMILIA.lng - 0.004,
        SAGRADA_FAMILIA.lat - 0.009,
        920
      ),
      orientation: {
        heading: Cesium.Math.toRadians(18),
        pitch: Cesium.Math.toRadians(-34),
        roll: 0,
      },
      duration: 3.4,
      complete: () => {
        window.setTimeout(() => {
          onFlyInComplete();
        }, 700);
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

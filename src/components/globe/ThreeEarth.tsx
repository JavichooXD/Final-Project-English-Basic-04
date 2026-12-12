import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { PRESENTATION_CONFIG } from '../../config/presentationConfig';

// Optimized AVIF textures loaded from src/assets/globe/
const globeTextures = import.meta.glob('/src/assets/globe/*.{avif,webp,jpg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function getGlobeTex(prefix: string): string {
  const key = Object.keys(globeTextures).find((k) => k.includes(prefix));
  return key ? globeTextures[key] : '';
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

const EARTH_VERT = `
varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vPositionWorld;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vPositionWorld = worldPos.xyz;
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const EARTH_FRAG = `
uniform sampler2D uDayMap;
uniform sampler2D uNightMap;
uniform sampler2D uSpecMap;
uniform vec3 uSunDir;

varying vec2 vUv;
varying vec3 vNormalWorld;
varying vec3 vPositionWorld;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vPositionWorld);

  float NdotL = dot(N, L);
  float dayMix = smoothstep(-0.18, 0.28, NdotL);

  vec3 dayCol = texture2D(uDayMap, vUv).rgb;
  vec3 nightCol = texture2D(uNightMap, vUv).rgb;
  float specMask = texture2D(uSpecMap, vUv).r;

  // Warm sunlight shading on the day side
  float diffuse = max(NdotL, 0.0);
  vec3 litDay = dayCol * (0.22 + 1.08 * diffuse);

  // Subtle realistic ocean glint
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * specMask * diffuse * 0.42;
  litDay += vec3(1.0, 0.94, 0.85) * spec;

  // Golden-amber city lights on the night hemisphere
  vec3 litNight = nightCol * vec3(1.35, 1.08, 0.72) * 1.15;

  // Warm sunset terminator glow
  float terminator = exp(-pow(NdotL * 5.0, 2.0)) * 0.22;
  vec3 sunsetTint = vec3(0.95, 0.45, 0.22) * terminator;

  // Atmospheric Fresnel rim scattering on the Earth surface
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  vec3 atmosRim = vec3(0.28, 0.62, 0.96) * fresnel * (0.35 + 0.55 * dayMix);

  vec3 color = mix(litNight, litDay, dayMix) + sunsetTint + atmosRim;
  gl_FragColor = vec4(color, 1.0);
}
`;

const ATMOS_VERT = `
varying vec3 vNormalWorld;
varying vec3 vPositionWorld;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vPositionWorld = worldPos.xyz;
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const ATMOS_FRAG = `
uniform vec3 uSunDir;
varying vec3 vNormalWorld;
varying vec3 vPositionWorld;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 V = normalize(cameraPosition - vPositionWorld);
  vec3 L = normalize(uSunDir);

  // Smooth exponential falloff that reaches exact zero before outer sphere silhouette
  float ndotv = clamp(-dot(N, V), 0.0, 1.0);
  float rim = pow(smoothstep(0.0, 0.72, ndotv), 4.2) * (1.0 - smoothstep(0.62, 0.96, ndotv));
  float sunFactor = smoothstep(-0.35, 0.65, dot(-N, L));
  vec3 dayHalo = vec3(0.32, 0.68, 1.0);
  vec3 warmHalo = vec3(0.88, 0.56, 0.34);
  vec3 col = mix(warmHalo, dayHalo, 0.78) * rim * (0.65 + 0.95 * sunFactor);

  gl_FragColor = vec4(col, clamp(rim * 1.45, 0.0, 0.85));
}
`;

interface ThreeEarthProps {
  isFlyingIn: boolean;
  onFlyInComplete: () => void;
}

export const ThreeEarth: React.FC<ThreeEarthProps> = ({ isFlyingIn, onFlyInComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const flyStartedRef = useRef(false);
  const sceneStateRef = useRef<{
    camera: THREE.PerspectiveCamera;
    worldGroup: THREE.Group;
    bcnLocal: THREE.Vector3;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020308');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 300);

    // Position initial orbital camera facing the Atlantic corridor (Peru -> Spain)
    // Shift globe slightly right so editorial title breathes cleanly on bottom-left
    const { LIMA, BARCELONA } = PRESENTATION_CONFIG.COORDS;
    const limaPos = latLngToVec3(LIMA.lat, LIMA.lng, 1.0);
    const bcnPos = latLngToVec3(BARCELONA.lat, BARCELONA.lng, 1.0);
    const midDir = limaPos.clone().add(bcnPos).normalize();
    // Tilt slightly northward towards Europe & Spain
    const initialDir = midDir.clone().lerp(bcnPos.clone().normalize(), 0.35).normalize();
    camera.position.copy(initialDir.clone().multiplyScalar(3.35));
    camera.lookAt(0, 0, 0);

    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const loadTex = (prefix: string, srgb = true) => {
      const url = getGlobeTex(prefix);
      if (!url) return new THREE.Texture();
      const tex = loader.load(url);
      tex.anisotropy = Math.min(8, maxAniso);
      if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    // 1. REAL MILKY WAY 360° CELESTIAL SPHERE (replaces fake dots!)
    const milkyTex = loadTex('milky-way', true);
    const skyGeo = new THREE.SphereGeometry(95, 64, 48);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uMap: { value: milkyTex },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(uMap, vUv).rgb;
          // Lift real Milky Way galactic band & dust lanes like Google Earth deep space
          vec3 boosted = pow(max(col, vec3(0.0)), vec3(0.68)) * 3.1;
          // Gentle blue-warm cosmic tone curve keeping deep space dark
          boosted = mix(boosted, boosted * vec3(0.95, 1.0, 1.14), 0.35);
          gl_FragColor = vec4(boosted, 1.0);
        }
      `,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    // Angle Milky Way galactic plane diagonally across the frame behind Earth
    skyMesh.rotation.set(0.32, 1.15, 0.52);
    scene.add(skyMesh);

    // Subtle deep-field 3D starlight parallax dust (crisp pinpoint stars, not oversized blobs)
    const starCount = 1400;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#dbeafe'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#fed7aa'),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 40;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starsMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const starField = new THREE.Points(starsGeo, starsMat);
    scene.add(starField);

    // 2. WORLD GROUP (Earth + Clouds + Atmosphere + Route + Pins)
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Sun placed to bathe Spain & Europe in warm Mediterranean daylight while dusk kisses the edges
    const sunDir = bcnPos.clone().normalize().add(new THREE.Vector3(0.45, 0.28, 0.35)).normalize();

    const dayTex = loadTex('earth-day', true);
    const nightTex = loadTex('earth-night', true);
    const specTex = loadTex('earth-spec', false);
    const cloudsTex = loadTex('earth-clouds', true);

    const earthGeo = new THREE.SphereGeometry(1, 96, 96);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uDayMap: { value: dayTex },
        uNightMap: { value: nightTex },
        uSpecMap: { value: specTex },
        uSunDir: { value: sunDir },
      },
      vertexShader: EARTH_VERT,
      fragmentShader: EARTH_FRAG,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    worldGroup.add(earthMesh);

    // Cloud shell
    const cloudsGeo = new THREE.SphereGeometry(1.012, 72, 72);
    const cloudsMat = new THREE.MeshBasicMaterial({
      map: cloudsTex,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
    worldGroup.add(cloudsMesh);

    // Rayleigh Atmospheric Outer Halo (soft outer edge, zero hard silhouette)
    const atmosGeo = new THREE.SphereGeometry(1.18, 72, 72);
    const atmosMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: sunDir },
      },
      vertexShader: ATMOS_VERT,
      fragmentShader: ATMOS_FRAG,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    worldGroup.add(atmosMesh);

    // 3. FLIGHT ARC: LIMA (PERU) -> BARCELONA (SPAIN)
    const startVec = latLngToVec3(LIMA.lat, LIMA.lng, 1.006);
    const endVec = latLngToVec3(BARCELONA.lat, BARCELONA.lng, 1.006);
    const arcMid = startVec.clone().add(endVec).multiplyScalar(0.5);
    const arcHeight = 1.0 + startVec.distanceTo(endVec) * 0.32;
    arcMid.normalize().multiplyScalar(arcHeight);

    const flightCurve = new THREE.QuadraticBezierCurve3(startVec, arcMid, endVec);
    const arcGeo = new THREE.TubeGeometry(flightCurve, 96, 0.0045, 8, false);
    const arcMat = new THREE.MeshBasicMaterial({
      color: '#DFA64A',
      transparent: true,
      opacity: 0.72,
    });
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    worldGroup.add(arcMesh);

    // Animated traveler pulse flying along the route
    const pulseGeo = new THREE.SphereGeometry(0.015, 16, 16);
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#FFF6E8' });
    const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
    worldGroup.add(pulseMesh);

    // Origin beacon (Lima)
    const limaPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#F4EDE2' })
    );
    limaPin.position.copy(startVec);
    worldGroup.add(limaPin);

    // Destination beacon (Barcelona) + expanding ring
    const bcnPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 20, 20),
      new THREE.MeshBasicMaterial({ color: '#D1603D' })
    );
    bcnPin.position.copy(endVec);
    worldGroup.add(bcnPin);

    const ringGeo = new THREE.RingGeometry(0.026, 0.04, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#DFA64A',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const bcnRing = new THREE.Mesh(ringGeo, ringMat);
    bcnRing.position.copy(endVec.clone().multiplyScalar(1.003));
    bcnRing.lookAt(endVec.clone().multiplyScalar(2));
    worldGroup.add(bcnRing);

    sceneStateRef.current = {
      camera,
      worldGroup,
      bcnLocal: endVec.clone(),
    };

    // Subtle pointer drag interaction
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotVelY = 0.00055;
    let rotVelX = 0;

    const onDown = (e: PointerEvent) => {
      if (flyStartedRef.current) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging || flyStartedRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotVelY = dx * 0.0032;
      rotVelX = dy * 0.0022;
      worldGroup.rotation.y += rotVelY;
      worldGroup.rotation.x = THREE.MathUtils.clamp(worldGroup.rotation.x + rotVelX, -0.55, 0.55);
    };
    const onUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      cloudsMesh.rotation.y += 0.00028;
      skyMesh.rotation.y += 0.00004;
      starField.rotation.y += 0.00006;

      if (!flyStartedRef.current && !isDragging) {
        // Gentle orbital breathing motion around the Atlantic/Spain view
        rotVelY = THREE.MathUtils.lerp(rotVelY, 0.00038, 0.04);
        worldGroup.rotation.y += rotVelY;
        worldGroup.rotation.x = THREE.MathUtils.lerp(worldGroup.rotation.x, 0, 0.015);
      }

      // Move flight pulse along curve
      const routeT = (t * 0.24) % 1;
      pulseMesh.position.copy(flightCurve.getPointAt(routeT));

      // Pulse destination halo
      const ringScale = 1 + ((t * 0.9) % 1) * 1.9;
      bcnRing.scale.setScalar(ringScale);
      ringMat.opacity = (1 - ((t * 0.9) % 1)) * 0.85;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      sceneStateRef.current = null;

      skyGeo.dispose();
      skyMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudsGeo.dispose();
      cloudsMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      dayTex.dispose();
      nightTex.dispose();
      specTex.dispose();
      cloudsTex.dispose();
      milkyTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Cinematic dive into Barcelona when flying-in starts
  useEffect(() => {
    if (!isFlyingIn || flyStartedRef.current || !sceneStateRef.current) return;
    flyStartedRef.current = true;

    const { camera, worldGroup, bcnLocal } = sceneStateRef.current;

    // Reset world rotation smoothly while camera dives directly into Barcelona
    const targetDir = bcnLocal.clone().normalize();
    const startPos = camera.position.clone();
    const midPos = targetDir.clone().multiplyScalar(2.05).add(new THREE.Vector3(0.25, 0.2, 0.2));
    const endPos = targetDir.clone().multiplyScalar(1.06);

    const tl = gsap.timeline({
      onComplete: () => {
        onFlyInComplete();
      },
    });

    tl.to(
      worldGroup.rotation,
      {
        x: 0,
        y: 0,
        duration: 1.4,
        ease: 'power2.inOut',
      },
      0
    );

    const proxy = { t: 0 };
    const curve = new THREE.QuadraticBezierCurve3(startPos, midPos, endPos);

    tl.to(
      proxy,
      {
        t: 1,
        duration: 2.35,
        ease: 'power3.inOut',
        onUpdate: () => {
          const p = curve.getPointAt(proxy.t);
          camera.position.copy(p);
          const lookTarget = new THREE.Vector3(0, 0, 0).lerp(
            bcnLocal.clone().multiplyScalar(0.92),
            Math.min(1, proxy.t * 1.15)
          );
          camera.lookAt(lookTarget);
        },
      },
      0
    );

    return () => {
      tl.kill();
    };
  }, [isFlyingIn, onFlyInComplete]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Planet Earth with Milky Way"
    />
  );
};

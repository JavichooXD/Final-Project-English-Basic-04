import {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useMemo,
  useCallback,
} from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSceneAssets } from '../../hooks/useSceneAssets';
import { SCENE3_ACTIVITIES } from '../../data/presentationData';
import type { SceneHandle } from '../../types/scenes';

const CARD_H = 0.51;
const CARD_MAX_W = 0.43;
const CARD_RATIO = 1.46;
const STEP_DEG = 42;
const DRUM = 2.15;
const LENS = 2.65;
const RING_R = 0.96;
const BOW = 1.45;
const CULL = 1.65;
const EASE = 0.12;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (deg: number) => (deg * Math.PI) / 180;
const bowAt = (drumDeg: number, bow: number) => -bow * (1 - Math.cos(rad(drumDeg)));

function placeCard(
  ringDeg: number,
  drumDeg: number,
  ringR: number,
  drumR: number,
  bow: number,
  m: number
) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  );
}

// Preserve vertical architecture crowns (Sagrada Familia & MNAC) inside landscape cards
const IMAGE_FOCAL_POS = [
  '50% 24%', // Sagrada Familia spires
  '50% 48%', // Park Guell
  '50% 50%', // Paella
  '50% 26%', // MNAC Museum
  '50% 52%', // La Rambla
  '50% 50%', // Camp Nou
];

export const Scene3ActivitiesWheel = forwardRef<SceneHandle, object>((_props, ref) => {
  const assets = useSceneAssets('03-activities', 6);

  const items = useMemo(() => {
    return SCENE3_ACTIVITIES.map((meta, i) => ({
      id: i,
      title: meta.title,
      subtitle: meta.subtitle,
      image: assets[i]?.src ?? '',
      focal: IMAGE_FOCAL_POS[i] ?? '50% 50%',
    }));
  }, [assets]);

  const count = items.length;
  // step 0 = 2D Ring overview, steps 1..count = 3D Drum active card 0..count-1
  const [step, setStep] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const turnRef = useRef(0);
  const targetRef = useRef(0);
  const [stageSize, setStageSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => setStageSize({ w: el.clientWidth, h: el.clientHeight });
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = useMemo(() => {
    const { w, h } = stageSize;
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * CARD_MAX_W);
    const cardH = cardW / CARD_RATIO;
    const drumR = cardH * DRUM;
    const ringR = cardH * RING_R;
    const ringScale = count
      ? clamp((((2 * Math.PI * ringR) / count) * 0.68) / (cardW || 1), 0.18, 0.64)
      : 1;

    return {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      bow: cardH * BOW,
      depth: cardH * LENS,
    };
  }, [stageSize, count]);

  useEffect(() => {
    targetRef.current = clamp(step, 0, count);
  }, [step, count]);

  // Smooth rAF transform loop for WorksWheel 2D Ring -> 3D Drum
  useEffect(() => {
    if (!stageSize.h) return;
    let frame = 0;
    const { ringR, ringScale, drumR, bow } = metrics;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const gap = targetRef.current - turnRef.current;
      if (Math.abs(gap) < 0.0005) {
        turnRef.current = targetRef.current;
      } else {
        turnRef.current += gap * EASE;
      }

      const t = turnRef.current;
      const m = clamp(t, 0, 1);
      const pos = Math.max(0, t - 1);

      // Keep centered with generous margin from both left title and right index rail
      const shiftX = m * Math.min(stageSize.w * 0.012, 16);
      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateX(${shiftX}px) translateZ(${-m * drumR}px)`;
      }

      for (let i = 0; i < count; i++) {
        const d = i - pos;
        const drumDeg = d * STEP_DEG;
        const card = cardRefs.current[i];
        if (!card) continue;

        // Emphasize front focused card when in 3D drum mode (larger + crisper, neighbors gently recede)
        const focus = 1 - clamp(Math.abs(d), 0, 1);
        const drumScale = lerp(0.84, 1.08, focus);
        const drumOpacity = Math.abs(d) > CULL ? 0 : lerp(0.52, 1, focus);

        card.style.transform = placeCard(
          d * (360 / count),
          drumDeg,
          ringR,
          drumR,
          bow,
          m
        );
        card.style.opacity = String(lerp(1, drumOpacity, m));
        card.style.zIndex = String(Math.round(100 - Math.abs(d) * 10));

        const face = card.firstElementChild as HTMLElement | null;
        if (face) {
          face.style.transform = `scale(${lerp(ringScale, drumScale, m)})`;
        }
      }
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [metrics, stageSize.h, stageSize.w, count]);

  const jumpTo = useCallback(
    (s: number) => {
      setStep(clamp(s, 0, count));
    },
    [count]
  );

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (step < count) {
          setStep((prev) => prev + 1);
          return true;
        }
        return false;
      },
      prev: () => {
        if (step > 0) {
          setStep((prev) => prev - 1);
          return true;
        }
        return false;
      },
    }),
    [step, count]
  );

  const activeActivity = step > 0 ? items[step - 1] : null;

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#110F0D] editorial-grain select-none flex items-center justify-center">
      {/* Warm radial architectural glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 58% 50%, rgba(209, 96, 61, 0.12) 0%, rgba(17, 15, 13, 0) 58%)',
        }}
      />

      {/* Top Left Chapter Header */}
      <div className="pointer-events-none absolute top-8 left-8 md:left-14 z-30 flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#D8CBB8]/80">
        <span className="text-[#D1603D] font-semibold">03</span>
        <span className="w-6 h-px bg-[#F4EDE2]/25" />
        <span>Vacation Activities</span>
      </div>

      {/* Ring Overview Center Title (visible only at step 0) */}
      <AnimatePresence>
        {step === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6"
          >
            <span className="text-[11px] uppercase tracking-[0.3em] text-[#DFA64A] mb-2">
              Six Highlights
            </span>
            <h2 className="font-editorial text-[clamp(36px,4.8vw,64px)] leading-[0.95] text-[#F4EDE2] font-normal">
              Things to <span className="italic text-[#E07D5C]">Experience</span>
            </h2>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Activity Title on Far Left (visible in Drum steps 1..6, zero card overlap) */}
      <AnimatePresence mode="wait">
        {activeActivity && (
          <motion.div
            key={activeActivity.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-1/2 left-8 md:left-14 -translate-y-1/2 z-30 max-w-[240px] sm:max-w-[290px] lg:max-w-[340px]"
          >
            <div className="font-editorial italic text-5xl md:text-6xl text-[#D1603D]/85 leading-none tabular-nums mb-3">
              0{activeActivity.id + 1}
            </div>
            <h2 className="font-editorial text-[clamp(36px,4.2vw,62px)] leading-[0.98] text-[#F4EDE2] font-normal">
              {activeActivity.title}
            </h2>
            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[#D8CBB8]/80">
              {activeActivity.subtitle}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Index Rail on Right */}
      <nav
        aria-label="Activities index"
        className="hidden lg:flex flex-col items-end gap-2.5 absolute right-7 top-1/2 -translate-y-1/2 z-30"
      >
        {items.map((item, idx) => {
          const isCurrent = step === idx + 1;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(idx + 1)}
              className={`group flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] transition-all cursor-pointer ${
                isCurrent ? 'text-[#F4EDE2] font-semibold' : 'text-[#D8CBB8]/45 hover:text-[#D8CBB8]'
              }`}
            >
              <span>{item.title}</span>
              <span
                className={`h-px transition-all ${
                  isCurrent ? 'w-7 bg-[#DFA64A]' : 'w-3 bg-[#F4EDE2]/25 group-hover:w-5'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* 3D Works Wheel Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-label="Barcelona Activities 3D Wheel"
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: `${metrics.depth}px` }}
      >
        <div
          ref={wheelRef}
          className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
        >
          {items.map((item, i) => (
            <div
              key={item.id}
              ref={(node) => {
                cardRefs.current[i] = node;
              }}
              onClick={() => jumpTo(i + 1)}
              className="absolute [backface-visibility:hidden] cursor-pointer"
              style={{
                width: metrics.cardW,
                height: metrics.cardH,
                marginLeft: -metrics.cardW / 2,
                marginTop: -metrics.cardH / 2,
              }}
            >
              <div className="relative w-full h-full overflow-hidden rounded-2xl bg-[#1A1613] border border-[#F4EDE2]/14 shadow-2xl shadow-black/80">
                <img
                  src={item.image}
                  alt={item.title}
                  draggable={false}
                  style={{ objectPosition: item.focal }}
                  className="w-full h-full object-cover"
                  loading="eager"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#110F0D]/45 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

Scene3ActivitiesWheel.displayName = 'Scene3ActivitiesWheel';

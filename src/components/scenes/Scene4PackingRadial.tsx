import { useState, useEffect, forwardRef, useImperativeHandle, useMemo } from 'react';
import {
  motion,
  AnimatePresence,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
  type MotionValue,
} from 'motion/react';
import { Check, X } from 'lucide-react';
import { useSceneAssets } from '../../hooks/useSceneAssets';
import { SCENE4_PACKING_ITEMS } from '../../data/presentationData';
import type { SceneHandle } from '../../types/scenes';

interface PackingCardData {
  src: string;
  label: string;
  note: string;
}

interface CardLayout {
  item: PackingCardData;
  linearOffset: { x: number; y: number };
  linearRotate: number;
  target: { x: number; y: number; rotate: number; scale: number; w: number; h: number };
  targetSm: { x: number; y: number; rotate: number; scale: number; w: number; h: number };
  z: number;
}

const SPRING_CONFIG = { stiffness: 62, damping: 20, mass: 0.5 };
const PROGRESS_SPRING = { stiffness: 52, damping: 19, mass: 0.8 };

function usePointerParallax(active: boolean, enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled || !active) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active, enabled, rawX, rawY]);

  return { x, y };
}

function OrbitCard({
  card,
  progress,
  pointer,
  index,
  total,
  isSpreadActive,
  isMobile,
}: {
  card: CardLayout;
  progress: MotionValue<number>;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  index: number;
  total: number;
  isSpreadActive: boolean;
  isMobile: boolean;
}) {
  const { item, linearOffset, linearRotate } = card;
  const activeTarget = isMobile ? card.targetSm : card.target;
  const depthFactor = 0.42 + (index / total) * 0.58;

  const translate = useTransform(
    [progress, pointer.x, pointer.y],
    ([p, px, py]: number[]) => {
      const easeP = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const tx = linearOffset.x + (activeTarget.x - linearOffset.x) * easeP;
      const ty = linearOffset.y + (activeTarget.y - linearOffset.y) * easeP;

      const dx = tx - px * 2.4 * depthFactor * p;
      const dy = ty - py * 2.4 * depthFactor * p;
      return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`;
    }
  );

  const rotate = useTransform(progress, [0, 1], [linearRotate, activeTarget.rotate]);
  const scale = useTransform(progress, [0, 1], [0.78, activeTarget.scale]);
  const labelOpacity = useTransform(progress, [0.55, 0.95], [0, 1]);

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 will-change-transform"
      style={{
        width: `${activeTarget.w}vw`,
        height: `${activeTarget.h}vh`,
        zIndex: card.z,
        translate,
        rotate,
        scale,
      }}
      whileHover={
        isSpreadActive
          ? { scale: activeTarget.scale * 1.12, zIndex: 100, transition: SPRING_CONFIG }
          : undefined
      }
    >
      <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-2xl shadow-black/80 ring-1 ring-[#F4EDE2]/18 bg-[#1A1613]">
        <img
          src={item.src}
          alt={item.label}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(17,15,13,0.92) 0%, rgba(17,15,13,0.35) 55%, transparent 100%)',
          }}
        />
        <motion.div
          style={{ opacity: labelOpacity }}
          className="absolute inset-x-0 bottom-0 px-3 py-2.5 text-center pointer-events-none"
        >
          <div className="text-xs sm:text-sm font-medium text-[#F4EDE2] leading-tight">
            {item.label}
          </div>
          <div className="text-[9px] uppercase tracking-[0.18em] text-[#DFA64A] mt-0.5">
            {item.note}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export const Scene4PackingRadial = forwardRef<SceneHandle, object>((_props, ref) => {
  const assets = useSceneAssets('04-packing', 8);
  const reduce = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  // Step 0: Stacked lookbook deck
  // Step 1: Radial orbit of 7 "Should Pack" items
  // Step 2: Contrast overlay -> "✕ Shouldn't Bring: Heavy Winter Coats"
  const [step, setStep] = useState<0 | 1 | 2>(0);

  const rawProgress = useMotionValue(0);
  const progress = useSpring(rawProgress, PROGRESS_SPRING);

  const [spread, setSpread] = useState(false);
  useMotionValueEvent(progress, 'change', (p) => setSpread(p > 0.85));

  const pointer = usePointerParallax(spread && step === 1, !reduce);

  useEffect(() => {
    rawProgress.set(step >= 1 ? 1 : 0);
  }, [step, rawProgress]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // First 7 assets = Should Pack essentials; 8th asset = Heavy Winter Coat (Shouldn't Bring)
  const heavyCoatSrc = assets[7]?.src ?? '';

  const cards: CardLayout[] = useMemo(() => {
    const total = SCENE4_PACKING_ITEMS.length; // 7 items exact to script
    const radiusX = 35;
    const radiusY = 32;

    return SCENE4_PACKING_ITEMS.map((meta, i) => {
      const angle = (i * (Math.PI * 2)) / total;
      const x = Math.cos(angle - Math.PI / 2) * radiusX;
      const y = Math.sin(angle - Math.PI / 2) * radiusY;
      // Subtle organic tilt keeping labels easily readable
      const gentleRotate = Math.sin(angle) * 7;

      return {
        item: {
          src: assets[i]?.src ?? '',
          label: meta.label,
          note: meta.note,
        },
        linearOffset: { x: (i - (total - 1) / 2) * 3.2, y: (i - (total - 1) / 2) * 1.4 },
        linearRotate: (i - (total - 1) / 2) * 3.2,
        target: { x, y, rotate: gentleRotate, scale: 0.96, w: 13.5, h: 25 },
        targetSm: {
          x: x * 0.72,
          y: y * 1.05,
          rotate: gentleRotate * 0.6,
          scale: 0.9,
          w: 30,
          h: 22,
        },
        z: i + 1,
      };
    });
  }, [assets]);

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (step < 2) {
          setStep((prev) => (prev + 1) as 0 | 1 | 2);
          return true;
        }
        return false;
      },
      prev: () => {
        if (step > 0) {
          setStep((prev) => (prev - 1) as 0 | 1 | 2);
          return true;
        }
        return false;
      },
    }),
    [step]
  );

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#110F0D] editorial-grain select-none flex items-center justify-center">
      {/* Subtle warm sunlight ambient glow */}
      <motion.div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{
          scale: useTransform(progress, [0, 1], [0.85, 1.15]),
        }}
      >
        <div
          className="w-[52vw] h-[52vw] rounded-full blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(223,166,74,0.16) 0%, rgba(209,96,61,0.08) 45%, transparent 72%)',
          }}
        />
      </motion.div>

      {/* Top Chapter Header */}
      <div className="pointer-events-none absolute top-8 inset-x-8 md:inset-x-14 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#D8CBB8]/80">
          <span className="text-[#DFA64A] font-semibold">04</span>
          <span className="w-6 h-px bg-[#F4EDE2]/25" />
          <span>Clothes to Pack</span>
        </div>

        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={`h-1 rounded-full transition-all duration-500 ${
                dot === step ? 'w-7 bg-[#DFA64A]' : 'w-2 bg-[#F4EDE2]/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Radial Orbit Layer (dims gently during step 2 "Don't Bring") */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${
          step === 2 ? 'opacity-15 scale-95 blur-[3px] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {/* Central Editorial Title (appears as stack spreads) */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center px-6"
          style={{
            opacity: useTransform(progress, [0.2, 0.85], [0, 1]),
            scale: useTransform(progress, [0, 1], [0.88, 1]),
          }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2B7E9E]/18 border border-[#62B4D4]/35 text-[#62B4D4] text-[11px] uppercase tracking-[0.22em] font-semibold mb-3">
            <Check className="w-3.5 h-3.5" />
            <span>Should Pack</span>
          </div>
          <h2 className="font-editorial text-[clamp(44px,5.8vw,78px)] leading-[0.95] text-[#F4EDE2] font-normal">
            Pack <span className="italic text-[#DFA64A]">Light</span>
          </h2>
          <p className="mt-2.5 text-xs uppercase tracking-[0.22em] text-[#D8CBB8]/75">
            7 Mediterranean Essentials
          </p>
        </motion.div>

        {/* Step 0 initial bottom cue */}
        <AnimatePresence>
          {step === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="pointer-events-none absolute bottom-12 inset-x-0 z-20 text-center"
            >
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F4EDE2]">
                What to <span className="italic text-[#DFA64A]">Pack</span>
              </h2>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 7 Radial Cards */}
        <div className="absolute inset-0 z-10 pointer-events-auto">
          {cards.map((card, i) => (
            <OrbitCard
              key={card.item.label}
              card={card}
              progress={progress}
              pointer={pointer}
              index={i}
              total={cards.length}
              isSpreadActive={spread && step === 1}
              isMobile={isMobile}
            />
          ))}
        </div>
      </div>

      {/* Step 2: Editorial Contrast — Shouldn't Bring Heavy Winter Coats */}
      <AnimatePresence>
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 z-40 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 16, opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col md:flex-row items-center gap-8 md:gap-12 max-w-4xl w-full surface-warm rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/80"
            >
              {/* Cool slate winter coat image with clean architectural slash */}
              <div className="relative w-64 sm:w-72 md:w-80 aspect-[3/4] shrink-0 overflow-hidden rounded-2xl border border-[#D1603D]/45 shadow-2xl">
                <img
                  src={heavyCoatSrc}
                  alt="Heavy Winter Coats"
                  className="w-full h-full object-cover saturate-[0.75] brightness-90"
                />
                {/* Crisp editorial diagonal strike-through SVG */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  <line
                    x1="10"
                    y1="10"
                    x2="90"
                    y2="90"
                    stroke="#D1603D"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#D1603D] text-[#F4EDE2] flex items-center justify-center shadow-lg">
                  <X className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>

              {/* Clean low-text contrast copy */}
              <div className="text-center md:text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D1603D]/20 border border-[#D1603D]/45 text-[#E07D5C] text-[11px] uppercase tracking-[0.22em] font-semibold">
                  <X className="w-3.5 h-3.5" />
                  <span>Shouldn&apos;t Bring</span>
                </div>

                <h3 className="font-editorial text-[clamp(42px,5vw,70px)] leading-[0.95] text-[#F4EDE2] font-normal">
                  Heavy Winter <span className="italic text-[#E07D5C]">Coats</span>
                </h3>

                <div className="pt-2 flex items-center justify-center md:justify-start gap-3 text-xs uppercase tracking-[0.24em] text-[#D8CBB8]/80">
                  <span className="w-8 h-px bg-[#D1603D]" />
                  <span>Not Needed · 22°C Sunny</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

Scene4PackingRadial.displayName = 'Scene4PackingRadial';

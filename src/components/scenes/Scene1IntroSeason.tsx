import { useState, useEffect, forwardRef, useImperativeHandle, useMemo } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  cubicBezier,
  AnimatePresence,
  type MotionValue,
} from 'motion/react';
import { Sun, Sparkles, MapPin } from 'lucide-react';
import { useSceneAssets } from '../../hooks/useSceneAssets';
import { MorphGallery, type MorphItem } from './MorphGallery';
import type { SceneHandle } from '../../types/scenes';

const ease = cubicBezier(0.42, 0, 0, 1);
const SLATS = 8;

const MORPH_CAPTIONS = [
  { kicker: 'Best Time to Visit', title: 'May & September', location: 'Barceloneta Coast' },
  { kicker: 'Mediterranean Architecture', title: 'Warm & Sunny', location: 'Casa Batlló · Eixample' },
  { kicker: 'Golden Evenings', title: 'Low Crowds', location: 'Barcelona Skyline' },
];

function Slat({
  index,
  count,
  progress,
  src,
}: {
  index: number;
  count: number;
  progress: MotionValue<number>;
  src: string;
}) {
  // Open symmetrically from center outwards (from SlatShutterHero)
  const mid = (count - 1) / 2;
  const order = Math.abs(index - mid) / Math.max(mid, 1);
  const start = 0.06 + order * 0.18;
  const end = start + 0.52;
  const dir = index % 2 === 0 ? -1 : 1;

  const y = useTransform(progress, [start, end], ['0%', `${dir * 106}%`], { ease });
  const scaleX = useTransform(progress, [start, end], [1, 0.84], { ease });

  return (
    <motion.div
      aria-hidden
      className="relative h-full overflow-hidden will-change-transform"
      style={{ y, scaleX, width: `${100 / count}%` }}
    >
      <div
        className="absolute inset-y-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${src})`,
          width: `${count * 100}%`,
          left: `${-index * 100}%`,
        }}
      />
    </motion.div>
  );
}

function EditorialHeadline({
  lines,
  tone,
}: {
  lines: [string, string];
  tone: string;
}) {
  return (
    <motion.h1
      key={tone}
      className="font-editorial text-[clamp(42px,5.2vw,84px)] font-normal leading-[0.98] tracking-[-0.02em] text-[#F4EDE2]"
      initial="hidden"
      animate="show"
      exit="exit"
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-y-clip pb-[0.06em]">
          <motion.span
            className={`block ${i === 1 ? 'italic text-[#DFA64A]' : ''}`}
            variants={{
              hidden: { y: '112%' },
              show: {
                y: '0%',
                transition: { duration: 0.85, ease: [0.42, 0, 0, 1], delay: 0.08 * i },
              },
              exit: {
                y: '-112%',
                transition: { duration: 0.42, ease: [0.42, 0, 1, 1], delay: 0.04 * i },
              },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.h1>
  );
}

export const Scene1IntroSeason = forwardRef<SceneHandle, object>((_props, ref) => {
  const assets = useSceneAssets('01-intro-season', 4);
  // Step 0: Shutter closed (Barcelona aerial panorama)
  // Step 1: Shutter opens -> Barceloneta (May & September · 22°C · Low Crowds)
  // Step 2: MorphGallery dissolves to Casa Batlló / Eixample
  // Step 3: MorphGallery dissolves to Barcelona golden sunset skyline
  const [step, setStep] = useState(0);

  const shutterTarget = useMotionValue(0);
  const shutterProgress = useSpring(shutterTarget, { stiffness: 95, damping: 24, mass: 0.6 });

  useEffect(() => {
    shutterTarget.set(step >= 1 ? 1 : 0);
  }, [step, shutterTarget]);

  const coverSrc = assets[0]?.src ?? '';
  const morphItems: MorphItem[] = useMemo(() => {
    return assets.slice(1, 4).map((a) => ({ src: a.src, alt: a.name }));
  }, [assets]);

  const morphIndex = Math.max(0, Math.min(step - 1, morphItems.length - 1));
  const revealScale = useTransform(shutterProgress, [0, 1], [1.14, 1], { ease });
  const shadeOpacity = useTransform(shutterProgress, [0, 1], [0.34, 0.16]);

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (step < 3) {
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
    [step]
  );

  const caption = MORPH_CAPTIONS[morphIndex] ?? MORPH_CAPTIONS[0];

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#110F0D] select-none">
      {/* Underlying WebGL MorphGallery (Barceloneta -> Casa Batllo -> Golden Skyline) */}
      <motion.div className="absolute inset-0 will-change-transform" style={{ scale: revealScale }}>
        <MorphGallery items={morphItems} index={morphIndex} height="100svh" duration={1250} />
      </motion.div>

      {/* Vertical Slats Cover (SlatShutterHero) */}
      <div className="absolute inset-0 flex pointer-events-none z-10">
        {Array.from({ length: SLATS }).map((_, i) => (
          <Slat key={i} index={i} count={SLATS} progress={shutterProgress} src={coverSrc} />
        ))}
      </div>

      {/* Warm cinematic vignette */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 bg-[#110F0D]"
        style={{ opacity: shadeOpacity }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[55%]"
        style={{
          background:
            'linear-gradient(to top, rgba(17,15,13,0.86) 0%, rgba(17,15,13,0.36) 52%, transparent 100%)',
        }}
      />

      {/* Top minimal chapter mark */}
      <div className="pointer-events-none absolute top-8 inset-x-8 md:inset-x-14 z-30 flex items-center justify-between">
        <div className="surface-warm-subtle rounded-full px-4 py-1.5 flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#F4EDE2]/95">
          <span className="text-[#DFA64A] font-semibold">01</span>
          <span className="w-5 h-px bg-[#F4EDE2]/35" />
          <span>{step === 0 ? 'Dream Destination' : caption.kicker}</span>
        </div>

        {/* Minimal step dots */}
        <div className="surface-warm-subtle rounded-full px-3 py-2 flex items-center gap-1.5">
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`h-1 rounded-full transition-all duration-500 ${
                dot === step ? 'w-7 bg-[#DFA64A]' : 'w-2 bg-[#F4EDE2]/35'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Editorial Typography & Minimal Metrics */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-8 md:px-14 pb-12 md:pb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex-1 min-w-0 pr-4">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 ? (
              <EditorialHeadline
                key="cover"
                tone="cover"
                lines={['Barcelona,', 'Spain']}
              />
            ) : (
              <EditorialHeadline
                key={`reveal-${morphIndex}`}
                tone={`reveal-${morphIndex}`}
                lines={
                  morphIndex === 0
                    ? ['May & September', 'Best Months to Visit']
                    : [caption.title, caption.location]
                }
              />
            )}
          </AnimatePresence>
        </div>

        {/* Clean visual climate strip (only visible once shutter opens) */}
        <AnimatePresence>
          {step >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="surface-warm rounded-2xl px-5 py-3.5 flex flex-wrap items-center gap-5 shrink-0"
            >
              <div className="flex items-center gap-2.5">
                <Sun className="w-4 h-4 text-[#DFA64A]" />
                <div>
                  <div className="text-lg font-semibold leading-none tabular-nums text-[#F4EDE2]">
                    22°C
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#D8CBB8]/80 mt-1">
                    Warm &amp; Sunny
                  </div>
                </div>
              </div>

              <div className="w-px h-7 bg-[#F4EDE2]/14" />

              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#E07D5C]" />
                <div>
                  <div className="text-sm font-medium leading-none text-[#F4EDE2]">Low Crowds</div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#D8CBB8]/80 mt-1">
                    Ideal Season
                  </div>
                </div>
              </div>

              <div className="hidden sm:block w-px h-7 bg-[#F4EDE2]/14" />

              <div className="hidden sm:flex items-center gap-2 text-xs text-[#D8CBB8]">
                <MapPin className="w-3.5 h-3.5 text-[#62B4D4]" />
                <span>{caption.location}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
});

Scene1IntroSeason.displayName = 'Scene1IntroSeason';

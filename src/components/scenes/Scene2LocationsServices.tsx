import {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useCallback,
  useMemo,
} from 'react';
import gsap from 'gsap';
import { Plane, TrainFront, Building2, Landmark, Cross } from 'lucide-react';
import { useSceneAssets } from '../../hooks/useSceneAssets';
import { SCENE2_LOCATIONS } from '../../data/presentationData';
import type { SceneHandle } from '../../types/scenes';

const GAP = 44;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function LocationIcon({ type }: { type: (typeof SCENE2_LOCATIONS)[number]['icon'] }) {
  const cls = 'w-4 h-4 text-[#DFA64A]';
  switch (type) {
    case 'plane':
      return <Plane className={cls} />;
    case 'train':
      return <TrainFront className={cls} />;
    case 'hotel':
      return <Building2 className={cls} />;
    case 'landmark':
      return <Landmark className={cls} />;
    case 'cross':
      return <Cross className={cls} />;
  }
}

export const Scene2LocationsServices = forwardRef<SceneHandle, object>((_props, ref) => {
  const assets = useSceneAssets('02-locations-services', 5);
  const [step, setStep] = useState(0);

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const items = useMemo(() => {
    return SCENE2_LOCATIONS.map((meta, i) => ({
      ...meta,
      src: assets[i]?.src ?? '',
    }));
  }, [assets]);

  const [dims, setDims] = useState({
    itemWidth: 680,
    itemHeight: 440,
    sidePadding: 340,
  });

  const updateDims = useCallback(() => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    // Generous cinema framing now that redundant bottom pills are removed
    const h = Math.round(clamp(vh * 0.72, 360, 740));
    const w = Math.round(Math.min(vw * 0.76, h * 1.58));
    const pad = Math.max(24, Math.round((vw - w) / 2));
    setDims({ itemWidth: w, itemHeight: h, sidePadding: pad });
  }, []);

  useEffect(() => {
    updateDims();
    window.addEventListener('resize', updateDims);
    return () => window.removeEventListener('resize', updateDims);
  }, [updateDims]);

  const applyDepth = useCallback(
    (p: number) => {
      const track = trackRef.current;
      if (!track) return;
      const cards = Array.from(track.querySelectorAll<HTMLElement>('.depth-card'));
      if (!cards.length) return;

      const shift = dims.itemWidth + GAP;
      gsap.set(track, { x: -p * shift });

      cards.forEach((card, index) => {
        const diff = Math.abs(p - index);
        const intensity = clamp(diff / 0.9, 0, 1);
        const blur = intensity * 8;
        const brightness = 36 + (1 - intensity) * 64;
        const saturation = 25 + (1 - intensity) * 75;
        const scale = 1 - intensity * 0.11;
        const opacity = 0.45 + (1 - intensity) * 0.55;

        gsap.set(card, {
          filter: `blur(${blur.toFixed(1)}px) brightness(${brightness.toFixed(0)}%) saturate(${saturation.toFixed(0)}%)`,
          scale,
          opacity,
        });
      });
    },
    [dims.itemWidth]
  );

  const animateTo = useCallback(
    (target: number) => {
      tweenRef.current?.kill();
      const proxy = { p: progressRef.current };
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: 0.95,
        ease: 'power3.out',
        onUpdate: () => {
          progressRef.current = proxy.p;
          applyDepth(proxy.p);
        },
        onComplete: () => {
          progressRef.current = target;
          applyDepth(target);
        },
      });
    },
    [applyDepth]
  );

  useEffect(() => {
    applyDepth(progressRef.current);
  }, [dims, applyDepth]);

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  const goTo = useCallback(
    (nextIdx: number) => {
      const bounded = clamp(nextIdx, 0, items.length - 1);
      setStep(bounded);
      animateTo(bounded);
    },
    [items.length, animateTo]
  );

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (step < items.length - 1) {
          goTo(step + 1);
          return true;
        }
        return false;
      },
      prev: () => {
        if (step > 0) {
          goTo(step - 1);
          return true;
        }
        return false;
      },
    }),
    [step, items.length, goTo]
  );

  const activeItem = items[step];

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#110F0D] editorial-grain select-none flex flex-col justify-between">
      {/* Top Editorial Header */}
      <header className="relative z-20 px-8 md:px-14 pt-8 flex items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#D8CBB8]/75 mb-2">
            <span className="text-[#2B7E9E] font-semibold">02</span>
            <span className="w-6 h-px bg-[#F4EDE2]/25" />
            <span>Locations &amp; Services</span>
          </div>
          <h2 className="font-editorial text-[clamp(34px,4.4vw,60px)] leading-[0.98] text-[#F4EDE2] font-normal">
            Connected <span className="italic text-[#62B4D4]">City</span>
          </h2>
        </div>

        {/* Active service counter */}
        <div className="hidden sm:flex items-center gap-3 pb-1 text-xs uppercase tracking-[0.22em] text-[#D8CBB8]/70 tabular-nums">
          <span className="text-[#F4EDE2] font-semibold">0{step + 1}</span>
          <span className="w-8 h-px bg-[#F4EDE2]/20" />
          <span>0{items.length}</span>
        </div>
      </header>

      {/* Horizontal Depth Fade Track (fills full viewport height below header) */}
      <div className="relative flex-1 w-full flex items-center overflow-hidden pb-6">
        <div
          ref={trackRef}
          className="flex items-center will-change-transform"
          style={{
            gap: `${GAP}px`,
            paddingLeft: `${dims.sidePadding}px`,
            paddingRight: `${dims.sidePadding}px`,
          }}
        >
          {items.map((item, idx) => (
            <figure
              key={item.label}
              onClick={() => goTo(idx)}
              className="depth-card relative m-0 shrink-0 overflow-hidden rounded-2xl border border-[#F4EDE2]/14 bg-[#1A1613] shadow-2xl shadow-black/75 cursor-pointer will-change-transform"
              style={{ width: dims.itemWidth, height: dims.itemHeight }}
            >
              <img
                src={item.src}
                alt={item.label}
                draggable={false}
                className="w-full h-full object-cover"
                loading="eager"
                decoding="async"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                style={{
                  background:
                    'linear-gradient(to top, rgba(17,15,13,0.9) 0%, rgba(17,15,13,0.24) 55%, transparent 100%)',
                }}
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-7 md:p-9 flex items-end justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl surface-warm flex items-center justify-center shrink-0">
                    <LocationIcon type={item.icon} />
                  </div>
                  <div>
                    <div className="font-editorial text-3xl md:text-4xl leading-tight text-[#F4EDE2]">
                      {item.label}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.22em] text-[#D8CBB8]/90 mt-0.5">
                      {item.tag}
                    </div>
                  </div>
                </div>
                <span className="font-editorial italic text-3xl text-[#F4EDE2]/55 tabular-nums">
                  0{idx + 1}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <span className="sr-only">{activeItem?.label}</span>
    </section>
  );
});

Scene2LocationsServices.displayName = 'Scene2LocationsServices';

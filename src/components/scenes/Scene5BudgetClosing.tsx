import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Building2, UtensilsCrossed, Coins, Sparkles, X, Maximize2 } from 'lucide-react';
import { useSceneAssets } from '../../hooks/useSceneAssets';
import { COURSE_META, SCENE5_BUDGET } from '../../data/presentationData';
import type { SceneHandle } from '../../types/scenes';

interface ModalMedia {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  title: string;
  amount: string;
  meta: string;
}

export const Scene5BudgetClosing = forwardRef<SceneHandle, object>((_props, ref) => {
  const assets = useSceneAssets('05-budget-closing', 6);
  // Step 0: Budget Bento breakdown (Flights video $1,000 · Hotels $400 · Food & Metro $350)
  // Step 1: Spotlight Total ~$1,750 USD + Carry Cash (€) for small shops
  // Step 2: Fullscreen Cinematic Closing ("Thank you for your attention!")
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [modalItem, setModalItem] = useState<ModalMedia | null>(null);

  const findAsset = (prefix: string, wantVideo?: boolean) =>
    assets.find(
      (a) =>
        a.name.startsWith(prefix) &&
        (wantVideo === undefined ? true : a.isVideo === wantVideo)
    )?.src ?? '';

  const flightsVideo = findAsset('01-flights', true);
  const flightsPoster = findAsset('01-flights', false);
  const hotelImg = findAsset('02-boutique-hotel');
  const tapasImg = findAsset('03-tapas');
  const euroImg = findAsset('04-euro');
  const closingImg = findAsset('05-barcelona-twilight');

  // Close expanded lightbox on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalItem) {
        e.preventDefault();
        setModalItem(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalItem]);

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (modalItem) {
          setModalItem(null);
          return true;
        }
        if (step < 2) {
          setStep((prev) => (prev + 1) as 0 | 1 | 2);
          return true;
        }
        return false;
      },
      prev: () => {
        if (modalItem) {
          setModalItem(null);
          return true;
        }
        if (step > 0) {
          setStep((prev) => (prev - 1) as 0 | 1 | 2);
          return true;
        }
        return false;
      },
    }),
    [step, modalItem]
  );

  const highlightTotals = step === 1;

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#110F0D] editorial-grain select-none flex flex-col justify-between p-6 sm:p-8 md:p-12">
      {/* Top Header (hidden during fullscreen closing) */}
      <header
        className={`relative z-20 flex items-end justify-between gap-4 transition-opacity duration-500 ${
          step === 2 ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div>
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] text-[#D8CBB8]/80 mb-1.5">
            <span className="text-[#DFA64A] font-semibold">05</span>
            <span className="w-6 h-px bg-[#F4EDE2]/25" />
            <span>5-Day Budget · From Peru</span>
          </div>
          <h2 className="font-editorial text-[clamp(32px,4vw,54px)] leading-[0.98] text-[#F4EDE2] font-normal">
            Possible <span className="italic text-[#DFA64A]">Budget</span>
          </h2>
        </div>

        <div className="flex items-center gap-1.5 pb-2">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={`h-1 rounded-full transition-all duration-500 ${
                dot === step ? 'w-7 bg-[#DFA64A]' : 'w-2 bg-[#F4EDE2]/25'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Editorial Bento Grid (Steps 0 and 1) — Click any media tile to expand in modal */}
      <motion.div
        className={`relative z-10 flex-1 mt-6 max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 grid-rows-6 gap-4 transition-all duration-700 ${
          step === 2 ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
        }}
      >
        {/* 1. FLIGHTS — $1,000 (Live 1080p Sunset Airplane Window Video Loop) */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
          }}
          whileHover={{ scale: 1.01 }}
          onClick={() =>
            setModalItem({
              type: flightsVideo ? 'video' : 'image',
              src: flightsVideo || flightsPoster,
              poster: flightsPoster,
              title: SCENE5_BUDGET.flights.label,
              amount: SCENE5_BUDGET.flights.amount,
              meta: SCENE5_BUDGET.flights.meta,
            })
          }
          className={`group relative md:col-span-5 md:row-span-6 row-span-2 overflow-hidden rounded-2xl border bg-[#1A1613] cursor-pointer transition-all duration-500 ${
            highlightTotals
              ? 'border-[#F4EDE2]/10 opacity-70'
              : 'border-[#F4EDE2]/16 shadow-2xl shadow-black/60 hover:border-[#DFA64A]/50'
          }`}
        >
          {flightsVideo ? (
            <video
              src={flightsVideo}
              poster={flightsPoster}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <img
              src={flightsPoster}
              alt="Flights Peru to Barcelona"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(17,15,13,0.9) 0%, rgba(17,15,13,0.34) 48%, rgba(17,15,13,0.16) 100%)',
            }}
          />
          <div className="relative z-10 h-full p-6 md:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded-xl surface-warm flex items-center justify-center text-[#DFA64A]">
                <Plane className="w-4 h-4" />
              </span>
              <span className="surface-warm-subtle rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#F4EDE2]/90 whitespace-nowrap">
                {SCENE5_BUDGET.flights.meta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-[#D8CBB8]/85 mb-1">
                  {SCENE5_BUDGET.flights.label}
                </div>
                <div className="font-editorial text-[clamp(52px,6vw,84px)] leading-none tabular-nums text-[#F4EDE2]">
                  {SCENE5_BUDGET.flights.amount}
                </div>
              </div>
              <span className="p-2 rounded-full surface-warm-subtle text-[#D8CBB8] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* 2. HOTELS — $400 (Center top) */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
          }}
          whileHover={{ scale: 1.015 }}
          onClick={() =>
            setModalItem({
              type: 'image',
              src: hotelImg,
              title: SCENE5_BUDGET.hotels.label,
              amount: SCENE5_BUDGET.hotels.amount,
              meta: SCENE5_BUDGET.hotels.meta,
            })
          }
          className={`group relative md:col-span-4 md:row-span-3 row-span-1 overflow-hidden rounded-2xl border bg-[#1A1613] cursor-pointer transition-all duration-500 ${
            highlightTotals
              ? 'border-[#F4EDE2]/10 opacity-70'
              : 'border-[#F4EDE2]/16 shadow-2xl shadow-black/60 hover:border-[#62B4D4]/50'
          }`}
        >
          <img
            src={hotelImg}
            alt="Barcelona Hotel"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(17,15,13,0.92) 0%, rgba(17,15,13,0.45) 55%, rgba(17,15,13,0.22) 100%)',
            }}
          />
          <div className="relative z-10 h-full p-5 md:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="w-9 h-9 rounded-xl surface-warm flex items-center justify-center text-[#62B4D4]">
                <Building2 className="w-4 h-4" />
              </span>
              <span className="surface-warm rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#F4EDE2]/95 whitespace-nowrap">
                {SCENE5_BUDGET.hotels.meta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#D8CBB8]/80">
                  {SCENE5_BUDGET.hotels.label}
                </div>
                <div className="font-editorial text-4xl sm:text-5xl leading-none tabular-nums text-[#F4EDE2] mt-1">
                  {SCENE5_BUDGET.hotels.amount}
                </div>
              </div>
              <span className="p-2 rounded-full surface-warm-subtle text-[#D8CBB8] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* 4. ESTIMATED TOTAL — ~$1,750 USD (Right top) */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
          }}
          animate={highlightTotals ? { scale: 1.03, y: -2 } : { scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className={`relative md:col-span-3 md:row-span-3 row-span-1 overflow-hidden rounded-2xl border p-6 flex flex-col justify-between transition-all duration-500 ${
            highlightTotals
              ? 'bg-[#D1603D] border-[#DFA64A]/80 shadow-2xl shadow-[#D1603D]/35 text-[#F4EDE2]'
              : 'bg-[#1A1613] border-[#F4EDE2]/14 text-[#F4EDE2]/85'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold opacity-90 leading-snug">
              {SCENE5_BUDGET.total.label}
            </span>
            <Sparkles className="w-4 h-4 opacity-90 shrink-0" />
          </div>

          <div>
            <div className="font-editorial text-[clamp(44px,4.2vw,62px)] leading-none tabular-nums whitespace-nowrap">
              {SCENE5_BUDGET.total.amount}
            </div>
            <div className="mt-2.5 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] opacity-90 whitespace-nowrap">
              <span className="w-5 h-px bg-current opacity-50 shrink-0" />
              <span>{SCENE5_BUDGET.total.currency} · 5 Days</span>
            </div>
          </div>
        </motion.div>

        {/* 3. FOOD, METRO & ACTIVITIES — $350 (Center bottom) */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
          }}
          whileHover={{ scale: 1.015 }}
          onClick={() =>
            setModalItem({
              type: 'image',
              src: tapasImg,
              title: SCENE5_BUDGET.foodMetro.label,
              amount: SCENE5_BUDGET.foodMetro.amount,
              meta: SCENE5_BUDGET.foodMetro.meta,
            })
          }
          className={`group relative md:col-span-4 md:row-span-3 row-span-1 overflow-hidden rounded-2xl border bg-[#1A1613] cursor-pointer transition-all duration-500 ${
            highlightTotals
              ? 'border-[#F4EDE2]/10 opacity-70'
              : 'border-[#F4EDE2]/16 shadow-2xl shadow-black/60 hover:border-[#E07D5C]/50'
          }`}
        >
          <img
            src={tapasImg}
            alt="Barcelona Food and Metro"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(17,15,13,0.92) 0%, rgba(17,15,13,0.45) 55%, rgba(17,15,13,0.22) 100%)',
            }}
          />
          <div className="relative z-10 h-full p-5 md:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="w-9 h-9 rounded-xl surface-warm flex items-center justify-center text-[#E07D5C]">
                <UtensilsCrossed className="w-4 h-4" />
              </span>
              <span className="surface-warm rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#F4EDE2]/95 whitespace-nowrap">
                {SCENE5_BUDGET.foodMetro.meta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#D8CBB8]/80">
                  {SCENE5_BUDGET.foodMetro.label}
                </div>
                <div className="font-editorial text-4xl sm:text-5xl leading-none tabular-nums text-[#F4EDE2] mt-1">
                  {SCENE5_BUDGET.foodMetro.amount}
                </div>
              </div>
              <span className="p-2 rounded-full surface-warm-subtle text-[#D8CBB8] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* 5. CARRY CASH (€) — Rosberg's Tip (Right bottom) */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
          }}
          animate={highlightTotals ? { scale: 1.03, y: -2 } : { scale: 1, y: 0 }}
          whileHover={{ scale: highlightTotals ? 1.045 : 1.02 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          onClick={() =>
            setModalItem({
              type: 'image',
              src: euroImg,
              title: SCENE5_BUDGET.cashTip.label,
              amount: `${SCENE5_BUDGET.cashTip.symbol} Euros`,
              meta: SCENE5_BUDGET.cashTip.meta,
            })
          }
          className={`group relative md:col-span-3 md:row-span-3 row-span-1 overflow-hidden rounded-2xl border bg-[#1A1613] cursor-pointer transition-all duration-500 ${
            highlightTotals
              ? 'border-[#DFA64A] shadow-2xl shadow-[#DFA64A]/25'
              : 'border-[#F4EDE2]/14 opacity-85 hover:opacity-100 hover:border-[#DFA64A]/50'
          }`}
        >
          <img
            src={euroImg}
            alt="Euro Cash"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(17,15,13,0.94) 0%, rgba(17,15,13,0.5) 55%, rgba(17,15,13,0.28) 100%)',
            }}
          />
          <div className="relative z-10 h-full p-5 md:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="w-9 h-9 rounded-xl surface-warm flex items-center justify-center text-[#DFA64A]">
                <Coins className="w-4 h-4" />
              </span>
              <span className="surface-warm rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#DFA64A] font-semibold whitespace-nowrap">
                {SCENE5_BUDGET.cashTip.meta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="font-editorial italic text-4xl text-[#DFA64A] leading-none">
                  {SCENE5_BUDGET.cashTip.symbol} Euros
                </div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#F4EDE2]/90 mt-1.5">
                  {SCENE5_BUDGET.cashTip.label}
                </div>
              </div>
              <span className="p-2 rounded-full surface-warm-subtle text-[#D8CBB8] opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Lightbox Modal when clicking any Bento media card */}
      <AnimatePresence>
        {modalItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setModalItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-10 bg-[#0B0908]/90 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.92, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 14, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full max-h-[86vh] rounded-3xl overflow-hidden bg-[#14110F] border border-[#F4EDE2]/18 shadow-2xl shadow-black/90 flex flex-col"
            >
              <div className="relative flex-1 min-h-0 bg-black flex items-center justify-center">
                {modalItem.type === 'video' ? (
                  <video
                    src={modalItem.src}
                    poster={modalItem.poster}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    className="w-full h-full max-h-[72vh] object-contain"
                  />
                ) : (
                  <img
                    src={modalItem.src}
                    alt={modalItem.title}
                    className="w-full h-full max-h-[72vh] object-contain"
                  />
                )}

                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  aria-label="Close preview"
                  className="absolute top-4 right-4 p-2.5 rounded-full surface-warm text-[#F4EDE2] hover:bg-[#D1603D] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 py-4 flex items-center justify-between gap-4 border-t border-[#F4EDE2]/10 bg-[#14110F]">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#DFA64A]">
                    {modalItem.meta}
                  </div>
                  <div className="font-editorial text-2xl sm:text-3xl text-[#F4EDE2] leading-tight">
                    {modalItem.title}
                  </div>
                </div>
                <div className="font-editorial text-3xl sm:text-4xl text-[#DFA64A] tabular-nums">
                  {modalItem.amount}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 2: Fullscreen Cinematic Closing over Barcelona Twilight */}
      <AnimatePresence>
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#110F0D]"
          >
            <img
              src={closingImg}
              alt="Barcelona Twilight Panorama"
              className="absolute inset-0 w-full h-full object-cover animate-kenburns-slow opacity-48"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(17,15,13,0.38) 0%, rgba(17,15,13,0.88) 85%)',
              }}
            />

            <motion.div
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 text-center max-w-3xl px-8 space-y-6"
            >
              <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#DFA64A]">
                <span className="w-8 h-px bg-[#DFA64A]/60" />
                <span>
                  {COURSE_META.destination} · {COURSE_META.course}
                </span>
                <span className="w-8 h-px bg-[#DFA64A]/60" />
              </div>

              <h1 className="font-editorial text-[clamp(52px,7.6vw,108px)] leading-[0.94] text-[#F4EDE2] font-normal">
                Thank you for your <span className="italic text-[#DFA64A]">attention!</span>
              </h1>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                {COURSE_META.presenters.map((name) => (
                  <div
                    key={name}
                    className="surface-warm rounded-full px-6 py-2.5 text-sm text-[#F4EDE2] tracking-wide"
                  >
                    {name}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

Scene5BudgetClosing.displayName = 'Scene5BudgetClosing';

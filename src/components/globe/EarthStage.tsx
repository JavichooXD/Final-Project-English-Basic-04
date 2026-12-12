import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Settings2, X, Check, Globe2, Sparkles } from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { COURSE_META } from '../../data/presentationData';
import { ThreeEarth } from './ThreeEarth';
import { CesiumEarth } from './CesiumEarth';

export const EarthStage: React.FC = () => {
  const {
    presentationPhase,
    beginJourney,
    completeFlyIn,
    cesiumToken,
    setCesiumToken,
    globeEngine,
    setGlobeEngine,
  } = usePresentation();

  const [showConfig, setShowConfig] = useState(false);
  const [tokenInput, setTokenInput] = useState(cesiumToken);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);

  const isFlyingIn = presentationPhase === 'flying-in';
  const useCesium = globeEngine === 'cesium' && Boolean(cesiumToken);

  const handleFallback = useCallback(
    (reason: string) => {
      setFallbackNote(`Switched to NASA 3D Globe (${reason})`);
      setGlobeEngine('three');
    },
    [setGlobeEngine]
  );

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    setFallbackNote(null);
    setCesiumToken(tokenInput);
    setShowConfig(false);
  };

  return (
    <section className="relative w-screen h-screen overflow-hidden bg-[#020308] select-none">
      {/* 3D Planet Layer (CesiumJS Google Photorealistic 3D Tiles OR Three.js NASA + Milky Way) */}
      {useCesium ? (
        <CesiumEarth
          token={cesiumToken}
          isFlyingIn={isFlyingIn}
          onFlyInComplete={completeFlyIn}
          onFallbackToThree={handleFallback}
        />
      ) : (
        <ThreeEarth isFlyingIn={isFlyingIn} onFlyInComplete={completeFlyIn} />
      )}

      {/* Subtle vignette framing — preserves deep cosmic space & planet clarity */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 55% 48%, transparent 38%, rgba(6, 5, 4, 0.55) 100%)',
        }}
      />

      {/* Atmospheric warm fade during dive-in transition (timed to let Google 3D Barcelona shine!) */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-30 bg-[#110F0D]"
        initial={{ opacity: 0 }}
        animate={{ opacity: isFlyingIn ? 1 : 0 }}
        transition={{
          duration: 0.75,
          delay: isFlyingIn ? (useCesium ? 4.0 : 1.85) : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Top Editorial Bar */}
      <motion.header
        className="absolute top-0 inset-x-0 z-20 px-8 md:px-14 pt-8 flex items-center justify-between"
        animate={{ opacity: isFlyingIn ? 0 : 1, y: isFlyingIn ? -12 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#D8CBB8]/80">
          <span className="inline-block w-6 h-px bg-[#D1603D]" />
          <span>{COURSE_META.course}</span>
          <span className="text-[#D8CBB8]/35">·</span>
          <span className="text-[#F4EDE2]/85">Final Project</span>
        </div>

        {/* Subtle Engine Switcher / Cesium Token Config */}
        <button
          type="button"
          onClick={() => {
            setTokenInput(cesiumToken);
            setShowConfig(true);
          }}
          title="3D Globe Engine Settings (Google Photorealistic 3D Tiles / NASA Globe)"
          className="surface-warm-subtle rounded-full px-3 py-1.5 flex items-center gap-2 text-[11px] tracking-wider text-[#D8CBB8]/75 hover:text-[#F4EDE2] transition-colors cursor-pointer"
        >
          <Globe2 className="w-3.5 h-3.5 text-[#DFA64A]" />
          <span className="hidden sm:inline">
            {useCesium ? 'Google 3D Tiles' : 'NASA 3D Globe'}
          </span>
          <Settings2 className="w-3 h-3 opacity-70" />
        </button>
      </motion.header>

      {/* Bottom Editorial Title & CTA */}
      <motion.div
        className="absolute bottom-0 inset-x-0 z-20 px-8 md:px-14 pb-10 md:pb-14 flex flex-col md:flex-row md:items-end justify-between gap-8"
        animate={{ opacity: isFlyingIn ? 0 : 1, y: isFlyingIn ? 20 : 0 }}
        transition={{ duration: 0.55 }}
      >
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-[#DFA64A] mb-3 font-medium">
            Lima, Peru &nbsp;⟶&nbsp; Barcelona, Spain
          </p>
          <h1 className="font-editorial text-[clamp(52px,7.8vw,112px)] leading-[0.92] tracking-[-0.02em] text-[#F4EDE2] font-normal">
            Barcelona, <span className="italic text-[#E07D5C]">Spain</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#D8CBB8]/85 font-light">
            <span>{COURSE_META.subtitle}</span>
            <span className="text-[#D8CBB8]/35">·</span>
            <span className="text-[#F4EDE2]/95 font-normal">
              {COURSE_META.presenters.join(' & ')}
            </span>
          </div>
          {fallbackNote && (
            <p className="mt-2 text-[11px] text-[#DFA64A]/85">{fallbackNote}</p>
          )}
        </div>

        <div className="flex items-center gap-3 self-start md:self-end">
          <button
            type="button"
            onClick={beginJourney}
            className="group inline-flex items-center gap-3 rounded-full bg-[#F4EDE2] text-[#110F0D] px-7 py-3.5 text-sm font-semibold tracking-wide shadow-2xl shadow-black/60 hover:bg-[#DFA64A] transition-colors cursor-pointer"
          >
            <span>Begin Journey</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </motion.div>

      {/* Modal: Optional Cesium ion Token for Google Photorealistic 3D Tiles */}
      <AnimatePresence>
        {showConfig && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
            onClick={() => setShowConfig(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              className="w-full max-w-md surface-warm rounded-2xl p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#F4EDE2]/12">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#DFA64A]" />
                  <h2 className="text-sm font-semibold tracking-wide text-[#F4EDE2]">
                    3D Earth Engine Settings
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConfig(false)}
                  className="p-1 text-[#D8CBB8] hover:text-[#F4EDE2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveToken} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#D8CBB8]">
                    Cesium ion Access Token (Google Photorealistic 3D Tiles)
                  </label>
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="Paste token from ion.cesium.com (optional)..."
                    className="w-full rounded-xl bg-[#110F0D] border border-[#F4EDE2]/15 px-3.5 py-2.5 text-xs text-[#F4EDE2] placeholder:text-[#D8CBB8]/40 focus:outline-none focus:border-[#DFA64A]"
                  />
                  <p className="text-[11px] text-[#D8CBB8]/65 leading-relaxed">
                    Create a free Community account at <span className="text-[#F4EDE2]">ion.cesium.com</span>,
                    add <span className="text-[#F4EDE2]">Google Photorealistic 3D Tiles</span> from Asset Depot,
                    and paste your token here (or set <code className="text-[#DFA64A]">VITE_CESIUM_ION_TOKEN</code> in Vercel).
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTokenInput('');
                      setCesiumToken('');
                      setShowConfig(false);
                    }}
                    className="text-xs text-[#D8CBB8]/75 hover:text-[#F4EDE2] cursor-pointer"
                  >
                    Use NASA 3D Globe
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D1603D] hover:bg-[#E07D5C] text-[#F4EDE2] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Save & Apply
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

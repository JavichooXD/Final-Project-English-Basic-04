import React, { useState } from 'react';
import { X, Mic, Plus, Minus, Copy, Check, Keyboard } from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';
import { GLOBE_SCRIPT, SCENE_SCRIPTS } from '../../data/presentationData';

const HOTKEYS = [
  { key: '→ / Space', desc: 'Next step or scene' },
  { key: '←', desc: 'Previous step or scene' },
  { key: '0', desc: 'Return to Planet Earth' },
  { key: '1 – 5', desc: 'Jump directly to scene' },
  { key: 'T', desc: 'Toggle script drawer' },
  { key: 'H', desc: 'Hide / show minimal HUD' },
  { key: 'F', desc: 'Fullscreen mode' },
];

export const TeleprompterDrawer: React.FC = () => {
  const {
    currentSceneScript,
    isTeleprompterOpen,
    toggleTeleprompter,
    presentationPhase,
    currentSceneIndex,
    setCurrentSceneIndex,
  } = usePresentation();

  const [fontSize, setFontSize] = useState(17);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'script' | 'keys'>('script');

  if (!isTeleprompterOpen) return null;

  const isGlobe = presentationPhase !== 'touring';
  const active = isGlobe ? GLOBE_SCRIPT : currentSceneScript;

  const handleCopy = () => {
    navigator.clipboard?.writeText(active.script).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <aside
      className="fixed inset-y-0 right-0 w-full sm:w-[460px] z-50 p-4 sm:p-6 flex items-center pointer-events-auto"
      aria-label="Presenter teleprompter"
    >
      <div className="w-full max-h-[88vh] surface-warm rounded-2xl shadow-2xl shadow-black/70 p-6 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F4EDE2]/12">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#D1603D]/20 border border-[#D1603D]/35 flex items-center justify-center text-[#E07D5C] shrink-0">
              {tab === 'script' ? <Mic className="w-4 h-4" /> : <Keyboard className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#DFA64A] font-semibold">
                  {active.sceneNumber} · {active.shortTitle}
                </span>
              </div>
              <p className="text-xs text-[#D8CBB8]/80 truncate mt-0.5">{active.speaker.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <div className="flex rounded-lg bg-[#110F0D]/80 border border-[#F4EDE2]/10 p-0.5 mr-1">
              <button
                type="button"
                onClick={() => setTab('script')}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors cursor-pointer ${
                  tab === 'script'
                    ? 'bg-[#D1603D]/30 text-[#F4EDE2]'
                    : 'text-[#D8CBB8]/70 hover:text-[#F4EDE2]'
                }`}
              >
                Script
              </button>
              <button
                type="button"
                onClick={() => setTab('keys')}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors cursor-pointer ${
                  tab === 'keys'
                    ? 'bg-[#2B7E9E]/30 text-[#F4EDE2]'
                    : 'text-[#D8CBB8]/70 hover:text-[#F4EDE2]'
                }`}
              >
                Keys
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTeleprompter}
              aria-label="Close teleprompter"
              className="p-1.5 rounded-lg text-[#D8CBB8]/70 hover:text-[#F4EDE2] hover:bg-[#F4EDE2]/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {tab === 'script' ? (
          <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
            {/* Quick controls */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-widest text-[#D8CBB8]/60">
                Verbatim Oral Script
              </span>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center rounded-lg bg-[#110F0D]/70 border border-[#F4EDE2]/10 px-1 py-0.5">
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.max(13, s - 2))}
                    className="p-1 text-[#D8CBB8] hover:text-[#F4EDE2] cursor-pointer"
                    aria-label="Decrease text size"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[11px] tabular-nums text-[#D8CBB8]/80">
                    {fontSize}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.min(26, s + 2))}
                    className="p-1 text-[#D8CBB8] hover:text-[#F4EDE2] cursor-pointer"
                    aria-label="Increase text size"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-[#110F0D]/70 border border-[#F4EDE2]/10 text-[#D8CBB8] hover:text-[#F4EDE2] transition-colors cursor-pointer"
                  aria-label="Copy script"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#DFA64A]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <p
              className="text-[#F4EDE2] leading-relaxed whitespace-pre-line font-light"
              style={{ fontSize: `${fontSize}px` }}
            >
              {active.script}
            </p>

            {/* Step cues */}
            <div className="pt-3 border-t border-[#F4EDE2]/10 space-y-2">
              <p className="text-[11px] uppercase tracking-widest text-[#D8CBB8]/60">Visual Cues</p>
              <ul className="space-y-1.5">
                {active.cues.map((cue, idx) => (
                  <li key={idx} className="text-xs text-[#D8CBB8]/90 flex items-start gap-2">
                    <span className="text-[#D1603D] mt-0.5">•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Scene quick jump when touring */}
            {!isGlobe && (
              <div className="pt-3 border-t border-[#F4EDE2]/10">
                <p className="text-[11px] uppercase tracking-widest text-[#D8CBB8]/60 mb-2">
                  Jump to Scene
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCENE_SCRIPTS.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentSceneIndex(idx)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                        idx === currentSceneIndex
                          ? 'bg-[#D1603D]/25 border-[#D1603D]/60 text-[#F4EDE2]'
                          : 'bg-[#110F0D]/60 border-[#F4EDE2]/10 text-[#D8CBB8]/80 hover:text-[#F4EDE2]'
                      }`}
                    >
                      {s.sceneNumber} · {s.shortTitle}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
            {HOTKEYS.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#110F0D]/60 border border-[#F4EDE2]/8"
              >
                <span className="text-xs text-[#D8CBB8]">{item.desc}</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[#2A241E] border border-[#F4EDE2]/15 text-[11px] font-medium text-[#DFA64A]">
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-[#F4EDE2]/10 flex items-center justify-between text-[11px] text-[#D8CBB8]/55">
          <span>Private Presenter Aid · Hidden by Default</span>
          <span>Press [T] to close</span>
        </div>
      </div>
    </aside>
  );
};

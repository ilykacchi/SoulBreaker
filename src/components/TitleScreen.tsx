import React, { useEffect, useState } from 'react';
import { soundEngine } from '../game/soundEngine';
import { SoulBreakerLogo } from './SoulBreakerLogo';
import { TitleFlightCanvas } from './TitleFlightCanvas';

interface TitleScreenProps {
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  const [signalPhase, setSignalPhase] = useState(0);
  const [launching, setLaunching] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSignalPhase((p) => (p + 1) % 6);
    }, 260);
    return () => window.clearInterval(id);
  }, []);

  const triggerStart = () => {
    if (launching) return;
    soundEngine.unlock();
    soundEngine.playTitleStart();
    setLaunching(true);
    setBurstTrigger((b) => b + 1);
    window.setTimeout(() => {
      onStart();
    }, 320);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        triggerStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerStart]);

  const baseBars = [2, 4, 6, 8, 10, 12, 14, 12, 8, 4];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black select-none">
      {/* 2.5D Pixel Space Canvas with Boss Intruders interacting with the center logo */}
      <TitleFlightCanvas warpMode={launching} burstTrigger={burstTrigger} />

      {/* Subtle Retro CRT Scanlines */}
      <div className="crt-scanlines pointer-events-none absolute inset-0 z-10 opacity-30" />

      {/* Launch Shockwave Flash */}
      {launching && (
        <div
          className="animate-warp-flash pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.85)_0%,rgba(56,232,255,0.45)_38%,transparent_75%)]"
          aria-hidden="true"
        />
      )}

      {/* Center Stack */}
      <div
        className={`relative z-20 flex h-full w-full flex-col items-center transition-all duration-200 ${
          launching ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="mt-[15vh] sm:mt-[17vh]">
          <SoulBreakerLogo splitting={launching} />
        </div>

        {/* Pixelated START CTA */}
        <button
          type="button"
          onClick={triggerStart}
          style={{
            fontFamily: '"Jersey 10", monospace',
            textShadow: '0 3px 0 #422006, 0 0 18px rgba(250, 204, 21, 0.4)',
          }}
          className="animate-start-pulse mt-[5vh] cursor-pointer px-8 py-2.5 text-3xl tracking-[0.22em] text-[#FACC15] transition-transform duration-150 hover:scale-105 hover:text-[#FEF08A] hover:opacity-100 focus-visible:outline-2 focus-visible:outline-cyan-400 sm:text-4xl"
        >
          START
        </button>

        {/* Pixelated Prompt */}
        <p
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="mt-2.5 text-xs tracking-[0.2em] text-slate-300 sm:text-sm"
        >
          [PRESS ENTER OR SPACE]
        </p>
      </div>

      {/* Bottom-Left HUD: SECTOR: VOID-09 */}
      <div
        style={{ fontFamily: '"DotGothic16", monospace' }}
        className="pointer-events-none absolute bottom-6 left-5 z-20 text-xs tracking-[0.16em] text-[#38BDF8] sm:text-sm"
      >
        SECTOR: VOID-09
      </div>

      {/* Bottom-Right HUD: Animated Signal Meter + SIGNAL: 01 */}
      <div className="pointer-events-none absolute right-5 bottom-6 z-20 flex flex-col items-end gap-1.5">
        <div className="flex items-end gap-[2px]" aria-hidden="true">
          {baseBars.map((h, i) => {
            const jitter = ((i + signalPhase) % 3 === 0 ? 2 : 0) - ((i + signalPhase) % 5 === 0 ? 2 : 0);
            const finalH = Math.max(2, h + jitter);
            return (
              <span
                key={i}
                className="block w-[3px] bg-[#38E8FF] transition-all duration-150"
                style={{ height: `${finalH}px` }}
              />
            );
          })}
        </div>
        <span
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="text-xs tracking-[0.16em] text-[#38BDF8] sm:text-sm"
        >
          SIGNAL: 01
        </span>
      </div>
    </div>
  );
};

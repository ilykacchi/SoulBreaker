import React, { useEffect, useMemo, useRef, useState } from 'react';

const TITLE_GLYPHS: Record<string, string[]> = {
  S: [
    '011111111',
    '111111111',
    '111000011',
    '111111100',
    '011111110',
    '000000111',
    '110000111',
    '111111111',
    '011111110',
  ],
  '@': [
    '000000000',
    '011000110',
    '111101111',
    '111111111',
    '111111111',
    '011111110',
    '001111100',
    '000111000',
    '000010000',
  ],
  U: [
    '00000000',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11100111',
    '11111111',
    '01111110',
    '00000000',
  ],
  L: [
    '0000000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1110000',
    '1111111',
    '1111111',
    '0000000',
  ],
  B: [
    '111111100',
    '111111110',
    '111000111',
    '111111110',
    '111111110',
    '111000111',
    '110000111',
    '111111110',
    '111111100',
  ],
  R: [
    '00000000',
    '11111110',
    '11100111',
    '11111110',
    '11111100',
    '11101110',
    '11100111',
    '11100111',
    '00000000',
  ],
  E: [
    '00000000',
    '11111111',
    '11100000',
    '11111110',
    '11111110',
    '11100000',
    '11111111',
    '11111111',
    '00000000',
  ],
  A: [
    '00000000',
    '01111110',
    '11100111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
    '00000000',
  ],
  K: [
    '00000000',
    '11100111',
    '11101110',
    '11111100',
    '11111000',
    '11111100',
    '11101110',
    '11100111',
    '00000000',
  ],
};

interface ClusterPixel {
  x: number;
  y: number;
  isHeart: boolean;
}

interface WordClusterData {
  width: number;
  height: number;
  pixels: ClusterPixel[];
}

function buildWordClusterData(wordStr: string, px: number, gap: number): WordClusterData {
  let cols = 0;
  for (let i = 0; i < wordStr.length; i++) {
    cols += TITLE_GLYPHS[wordStr[i]][0].length;
  }
  const width = cols * px + (wordStr.length - 1) * gap;
  const height = 9 * px;
  const pixels: ClusterPixel[] = [];

  let cx = 0;
  for (let idx = 0; idx < wordStr.length; idx++) {
    const ch = wordStr[idx];
    const glyph = TITLE_GLYPHS[ch];
    const cCount = glyph[0].length;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < cCount; c++) {
        if (glyph[r][c] === '1') {
          pixels.push({
            x: cx + c * px,
            y: r * px,
            isHeart: ch === '@',
          });
        }
      }
    }
    cx += cCount * px + gap;
  }

  return { width, height, pixels };
}

const STAGE_WIDTH = 460;
const STAGE_HEIGHT = 212;
const REF_Y = 56;
const CORE_CENTER_X = STAGE_WIDTH / 2;
const CORE_CENTER_Y = REF_Y + 48;

const SLASH_SEGMENTS = Array.from({ length: 57 }, (_, step) => ({
  step,
  x: step * 8,
  y: Math.floor(Math.sin(step * 0.12) * 3) + 6,
  color: step > 14 && step < 42 ? '#50F0FF' : '#2D87A5',
}));

const ORBITER_COUNT = 12;

interface SoulBreakerLogoProps {
  compact?: boolean;
  splitting?: boolean;
}

export const SoulBreakerLogo: React.FC<SoulBreakerLogoProps> = ({
  compact = false,
  splitting = false,
}) => {
  const topCluster = useMemo(() => buildWordClusterData('S@UL', 8, 4), []);
  const botCluster = useMemo(() => buildWordClusterData('BREAKER', 7, 3), []);

  const orbiterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [heartPulse, setHeartPulse] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const pulse = Math.sin(t * 5.2) > 0.65;
      setHeartPulse((prev) => (prev !== pulse ? pulse : prev));

      for (let i = 1; i <= ORBITER_COUNT; i++) {
        const el = orbiterRefs.current[i - 1];
        if (!el) continue;
        const offset = (i / ORBITER_COUNT) * Math.PI * 2;
        const ang = t * 1.45 + offset;
        const z3d = Math.sin(ang);
        const sz = Math.floor(4 + (z3d + 1) * 2);
        const left = CORE_CENTER_X + Math.cos(ang) * 200 - sz / 2;
        const top = CORE_CENTER_Y + z3d * 36 - sz / 2;

        el.style.width = `${sz}px`;
        el.style.height = `${sz}px`;
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        el.style.zIndex = z3d > 0 ? '9' : '2';
        el.style.opacity = z3d > 0 ? '1' : '0.55';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const heartColor = heartPulse ? '#C3FFFF' : '#32E1FA';

  return (
    <div
      className={`relative flex items-center justify-center select-none ${
        compact ? 'scale-75 sm:scale-90' : 'scale-[0.74] sm:scale-100'
      }`}
      style={{
        width: `${STAGE_WIDTH}px`,
        height: `${STAGE_HEIGHT}px`,
      }}
    >
      {/* 1. Void Core Circle (corePlanet + coreRim) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          width: '205px',
          height: '205px',
          left: `${CORE_CENTER_X - 205 / 2}px`,
          top: `${CORE_CENTER_Y - 205 / 2}px`,
          backgroundColor: 'rgba(9, 8, 22, 0.88)',
          border: '2px solid rgba(50, 205, 240, 0.45)',
          zIndex: 4,
        }}
      />

      {/* 2. 12 3D Orbiting Pixels Around Void Core */}
      {Array.from({ length: ORBITER_COUNT }, (_, idx) => {
        const i = idx + 1;
        return (
          <div
            key={i}
            ref={(el) => {
              orbiterRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute pixelated"
            style={{
              width: '5px',
              height: '5px',
              backgroundColor: i % 2 === 0 ? '#50F0FF' : '#AF78F5',
              zIndex: 2,
            }}
          />
        );
      })}

      {/* 3. Top Word: "S@UL" (px = 8, gap = 4, yOffset = -14) */}
      <h1
        aria-label="SOUL BREAKER"
        className="pointer-events-none absolute inset-0 m-0 p-0"
      >
        <div
          className={`absolute transition-all duration-500 ease-out ${
            splitting ? '-translate-x-44 -translate-y-16 opacity-0' : 'translate-x-0 translate-y-0 opacity-100'
          }`}
          style={{
            width: `${topCluster.width}px`,
            height: `${topCluster.height}px`,
            left: `${(STAGE_WIDTH - topCluster.width) / 2}px`,
            top: `${REF_Y - 14}px`,
            zIndex: 7,
          }}
        >
          {/* Letter Shadows (#262246 at +3, +3) */}
          {topCluster.pixels.map((p, idx) =>
            p.isHeart ? null : (
              <div
                key={`ts-${idx}`}
                className="absolute"
                style={{
                  width: '8px',
                  height: '8px',
                  left: `${p.x + 3}px`,
                  top: `${p.y + 3}px`,
                  backgroundColor: '#262246',
                  zIndex: 6,
                }}
              />
            )
          )}
          {/* Foreground Letters & Heart */}
          {topCluster.pixels.map((p, idx) => (
            <div
              key={`tf-${idx}`}
              className="absolute"
              style={{
                width: '8px',
                height: '8px',
                left: `${p.x}px`,
                top: `${p.y}px`,
                backgroundColor: p.isHeart ? heartColor : '#FFFFFF',
                zIndex: p.isHeart ? 9 : 7,
              }}
            />
          ))}
        </div>

        {/* 4. Stepped Sine-Wave Horizontal Slash Line (57 x 8x3px blocks) */}
        <div
          aria-hidden="true"
          className={`absolute transition-opacity duration-300 ${
            splitting ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            width: '460px',
            height: '20px',
            left: '0px',
            top: `${REF_Y + 48}px`,
            zIndex: 8,
          }}
        >
          {SLASH_SEGMENTS.map((seg) => (
            <div
              key={seg.step}
              className="absolute"
              style={{
                width: '8px',
                height: '3px',
                left: `${seg.x}px`,
                top: `${seg.y}px`,
                backgroundColor: splitting ? '#FFFFFF' : seg.color,
              }}
            />
          ))}
        </div>

        {/* 5. Bottom Word: "BREAKER" (px = 7, gap = 3, yOffset = 64) */}
        <div
          className={`absolute transition-all duration-500 ease-out ${
            splitting ? 'translate-x-44 translate-y-16 opacity-0' : 'translate-x-0 translate-y-0 opacity-100'
          }`}
          style={{
            width: `${botCluster.width}px`,
            height: `${botCluster.height}px`,
            left: `${(STAGE_WIDTH - botCluster.width) / 2}px`,
            top: `${REF_Y + 64}px`,
            zIndex: 7,
          }}
        >
          {/* Letter Shadows (#262246 at +3, +3) */}
          {botCluster.pixels.map((p, idx) => (
            <div
              key={`bs-${idx}`}
              className="absolute"
              style={{
                width: '7px',
                height: '7px',
                left: `${p.x + 3}px`,
                top: `${p.y + 3}px`,
                backgroundColor: '#262246',
                zIndex: 6,
              }}
            />
          ))}
          {/* Foreground Letters */}
          {botCluster.pixels.map((p, idx) => (
            <div
              key={`bf-${idx}`}
              className="absolute"
              style={{
                width: '7px',
                height: '7px',
                left: `${p.x}px`,
                top: `${p.y}px`,
                backgroundColor: '#FFFFFF',
                zIndex: 7,
              }}
            />
          ))}
        </div>
      </h1>
    </div>
  );
};


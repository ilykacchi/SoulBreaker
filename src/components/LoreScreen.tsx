import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../game/soundEngine';

interface LoreScreenProps {
  onComplete: () => void;
  onBack: () => void;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  vanishThreshold: number; // 0..1 progress at which this star vanishes
  alive: boolean;
  flashTimer: number;
  color: string;
}

interface ColonyNode {
  x: number;
  y: number;
  size: number;
  color: string;
  darkThreshold: number;
  darkened: boolean;
  flickerTimer: number;
}

interface FleetChevron {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  spawned: boolean;
  hitTime: number;
  life: number;
  maxLife: number;
}

interface SonarRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  color: string;
  life: number;
  maxLife: number;
}

const HEART_MATRIX = [
  '.CC..CC.',
  'CCCCCCCC',
  'CCCCCCCC',
  '.CCCCCC.',
  '..CCCC..',
  '...CC...',
];

export const LoreScreen: React.FC<LoreScreenProps> = ({ onComplete, onBack }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crawlRef = useRef<HTMLDivElement | null>(null);
  const stanzasRef = useRef<(HTMLDivElement | null)[]>([]);
  const stageRef = useRef({
    coloniesDark: 0, // 0..1
    starsVanish: 0, // 0..1
    fleetLoss: 0, // 0..1
    signalAwake: false,
    coreIgnited: false,
  });

  const [heartVisible, setHeartVisible] = useState(false);
  const [coreIgnitedUi, setCoreIgnitedUi] = useState(false);

  // Subtle sonar ping when the cyan heart appears
  const playSignalPing = () => {
    soundEngine.tone(660, 1320, 0.45, 'sine', 0.055);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        soundEngine.playMenuSelect();
        onComplete();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        soundEngine.playMenuBack();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete, onBack]);

  // Smooth crawl + live DOM position tracking so background events sync directly with visible lines
  useEffect(() => {
    const el = crawlRef.current;
    if (!el) return;

    const vh = window.innerHeight;
    let offset = Math.round(vh * 0.42);
    const speed = 35; // px/sec
    let rafId = 0;
    let last = performance.now();
    let triggeredSignal = false;
    let triggeredIgnite = false;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      offset -= speed * dt;
      el.style.transform = `translateY(${offset}px)`;

      const h = window.innerHeight;
      const getProgress = (idx: number) => {
        const node = stanzasRef.current[idx];
        if (!node) return 0;
        const rect = node.getBoundingClientRect();
        // 0 when entering bottom (82% vh), 1 when passing upper-mid (35% vh)
        return Math.max(0, Math.min(1, (h * 0.82 - rect.top) / (h * 0.47)));
      };

      const pColonies = getProgress(0);
      const pStars = getProgress(1);
      const pFleet = getProgress(2);
      const pSignal = getProgress(3);
      const pIgnite = getProgress(4);

      stageRef.current.coloniesDark = pColonies;
      stageRef.current.starsVanish = pStars;
      stageRef.current.fleetLoss = pFleet;

      if (pSignal > 0.28 && !triggeredSignal) {
        triggeredSignal = true;
        stageRef.current.signalAwake = true;
        setHeartVisible(true);
        playSignalPing();
      }

      if (pIgnite > 0.28 && !triggeredIgnite) {
        triggeredIgnite = true;
        stageRef.current.coreIgnited = true;
        setCoreIgnitedUi(true);
      }

      if (offset < -el.offsetHeight - 60) {
        onComplete();
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  // Cinematic synchronized canvas backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // 1. Stars that can visibly extinguish during "THEN THE STARS BEGAN TO VANISH"
    const stars: BgStar[] = Array.from({ length: 110 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 5 === 0 ? 3 : 2,
      baseAlpha: 0.35 + Math.random() * 0.65,
      vanishThreshold: 0.08 + (i / 110) * 0.88,
      alive: true,
      flashTimer: 0,
      color: i % 8 === 0 ? '#93C5FD' : i % 13 === 0 ? '#E2E8F0' : '#FFFFFF',
    }));

    // 2. Abstract distant outer-colony beacon clusters that flicker and go dark
    const colonies: ColonyNode[] = Array.from({ length: 18 }, (_, i) => {
      const side = i % 2 === 0 ? 0.12 + Math.random() * 0.22 : 0.66 + Math.random() * 0.22;
      return {
        x: side,
        y: 0.16 + Math.random() * 0.68,
        size: 3 + (i % 3),
        color: i % 3 === 0 ? '#FACC15' : '#38BDF8',
        darkThreshold: 0.15 + (i / 18) * 0.78,
        darkened: false,
        flickerTimer: 0,
      };
    });

    // 3. Abstract ghost fleet chevrons that drift into the void, flash coral-red, and vanish
    const fleets: FleetChevron[] = Array.from({ length: 9 }, (_, i) => ({
      x: 0.16 + (i % 3) * 0.3 + Math.random() * 0.08,
      y: 0.72 + Math.floor(i / 3) * 0.1,
      vx: (Math.random() - 0.5) * 28,
      vy: -38 - Math.random() * 24,
      scale: 0.8 + Math.random() * 0.5,
      spawned: false,
      hitTime: 0.8 + i * 0.28,
      life: 2.6,
      maxLife: 2.6,
    }));

    const rings: SonarRing[] = [];
    const shooters: ShootingStar[] = [];
    let shootTimer = 0.35;
    let sonarPulseTimer = 0;
    let signalRingSpawned = false;
    let igniteBurstSpawned = false;
    let time = 0;
    let rafId = 0;
    let last = performance.now();

    const spawnShooter = (w: number, h: number, colorOverride?: string) => {
      const fromRight = Math.random() < 0.55;
      const spd = 480 + Math.random() * 380;
      const angle = fromRight
        ? Math.PI * (0.68 + Math.random() * 0.18)
        : Math.PI * (0.14 + Math.random() * 0.18);
      shooters.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.55,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        len: 42 + Math.random() * 48,
        color: colorOverride ?? (Math.random() < 0.4 ? '#38E8FF' : '#FFFFFF'),
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.75,
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const w = canvas.width;
      const h = canvas.height;
      const st = stageRef.current;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      // Subtle core ignition glow in Beat 5
      if (st.coreIgnited) {
        if (!igniteBurstSpawned) {
          igniteBurstSpawned = true;
          rings.push({
            x: w * 0.5,
            y: h * 0.5,
            radius: 10,
            maxRadius: Math.max(w, h) * 0.65,
            color: '#FACC15',
            life: 1.4,
            maxLife: 1.4,
          });
          for (let k = 0; k < 5; k++) {
            spawnShooter(w, h, k % 2 === 0 ? '#FACC15' : '#38E8FF');
          }
        }
        const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.45);
        g.addColorStop(0, 'rgba(56, 232, 255, 0.14)');
        g.addColorStop(0.5, 'rgba(250, 204, 21, 0.05)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Beat 1: Abstract Outer Colonies flickering dark
      for (const col of colonies) {
        if (!col.darkened && st.coloniesDark >= col.darkThreshold) {
          col.darkened = true;
          col.flickerTimer = 0.45;
        }
        if (col.flickerTimer > 0) col.flickerTimer -= dt;

        const cx = Math.round(col.x * w);
        const cy = Math.round(col.y * h);

        if (!col.darkened) {
          ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 3 + col.x * 10);
          ctx.fillStyle = col.color;
          ctx.fillRect(cx, cy, col.size, col.size);
          ctx.fillRect(cx - col.size * 2, cy, 2, 2);
          ctx.fillRect(cx + col.size * 2, cy, 2, 2);
        } else if (col.flickerTimer > 0 && Math.floor(col.flickerTimer * 24) % 2 === 0) {
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(cx, cy, col.size, col.size);
        }
      }
      ctx.globalAlpha = 1;

      // Beat 2 & 5: Stars vanishing into darkness, then partially rekindling on IGNITE
      for (const s of stars) {
        if (s.alive && st.starsVanish >= s.vanishThreshold) {
          s.alive = false;
          s.flashTimer = 0.22;
        }
        if (s.flashTimer > 0) s.flashTimer -= dt;

        const sx = Math.round(s.x * w);
        const sy = Math.round(s.y * h);

        if (s.alive || st.coreIgnited) {
          ctx.globalAlpha = s.alive ? s.baseAlpha : 0.45;
          ctx.fillStyle = st.coreIgnited && !s.alive ? '#38E8FF' : s.color;
          ctx.fillRect(sx, sy, s.size, s.size);
        } else if (s.flashTimer > 0) {
          // Tiny star-extinguish twinkle
          ctx.globalAlpha = s.flashTimer / 0.22;
          ctx.fillStyle = '#93A8E8';
          ctx.fillRect(sx - 1, sy - 1, s.size + 2, s.size + 2);
        }
      }
      ctx.globalAlpha = 1;

      // Beat 3: Abstract Fleets drifting & disappearing in crimson bursts
      if (st.fleetLoss > 0.08) {
        for (const f of fleets) {
          if (!f.spawned) {
            f.spawned = true;
            f.x = f.x * w;
            f.y = f.y * h;
          }
          if (f.life <= 0) continue;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.hitTime -= dt;

          const isLost = f.hitTime <= 0;
          if (isLost) {
            f.life -= dt;
          }
          const alpha = isLost
            ? Math.max(0, (f.life / f.maxLife) * 0.75)
            : 0.45;

          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.scale(f.scale, f.scale);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = isLost ? '#F87171' : '#CBD5E1';
          ctx.beginPath();
          ctx.moveTo(0, -6.5);
          ctx.lineTo(6.5, 3);
          ctx.lineTo(1.5, 1.5);
          ctx.lineTo(0, 3.2);
          ctx.lineTo(-1.5, 1.5);
          ctx.lineTo(-6.5, 3);
          ctx.closePath();
          ctx.fill();
          if (isLost && f.life > f.maxLife * 0.7) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(0, -1, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }

      // Beat 4: "ONLY ONE SIGNAL STILL ANSWERS IN THE VOID" -> Cyan sonar rings from heart origin!
      if (st.signalAwake) {
        if (!signalRingSpawned) {
          signalRingSpawned = true;
          rings.push({
            x: w * 0.5,
            y: 96,
            radius: 12,
            maxRadius: Math.max(w, h) * 0.75,
            color: '#38E8FF',
            life: 1.5,
            maxLife: 1.5,
          });
        }
        sonarPulseTimer -= dt;
        if (sonarPulseTimer <= 0) {
          sonarPulseTimer = 1.65;
          rings.push({
            x: w * 0.5,
            y: 96,
            radius: 10,
            maxRadius: Math.max(w, h) * 0.55,
            color: '#22D3EE',
            life: 1.35,
            maxLife: 1.35,
          });
        }
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        const prog = 1 - r.life / r.maxLife;
        r.radius = 10 + (r.maxRadius - 10) * prog;
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.45;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shooting Stars: active early, vanish during dark Beats 2-3, reignite on Signal / Ignite!
      const allowShooters = st.starsVanish < 0.45 || st.signalAwake || st.coreIgnited;
      if (allowShooters) {
        shootTimer -= dt;
        if (shootTimer <= 0) {
          spawnShooter(w, h, st.coreIgnited ? '#FACC15' : undefined);
          shootTimer = st.coreIgnited ? 0.22 + Math.random() * 0.3 : 0.45 + Math.random() * 0.75;
        }
      }

      for (let i = shooters.length - 1; i >= 0; i--) {
        const sh = shooters[i];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.life -= dt;
        if (sh.life <= 0) {
          shooters.splice(i, 1);
          continue;
        }
        const alpha = Math.min(1, sh.life / sh.maxLife);
        const spd = Math.hypot(sh.vx, sh.vy);
        const tx = sh.x - (sh.vx / spd) * sh.len;
        const ty = sh.y - (sh.vy / spd) * sh.len;

        const grad = ctx.createLinearGradient(tx, ty, sh.x, sh.y);
        grad.addColorStop(0, 'rgba(56, 232, 255, 0)');
        grad.addColorStop(1, sh.color);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sh.x, sh.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(sh.x - 1), Math.round(sh.y - 1), 3, 3);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      onClick={onComplete}
      className="relative flex h-screen w-screen cursor-pointer flex-col items-center justify-between overflow-hidden bg-black px-6 py-8 select-none"
      role="button"
      tabIndex={0}
      aria-label="Lore Transmission — Click or press Enter or Space to skip"
    >
      {/* Synchronized Cinematic Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Top Transmission Header + Heart (Heart stays hidden until "ONLY ONE SIGNAL"!) */}
      <div className="relative z-20 flex min-h-[82px] flex-col items-center">
        <div
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="border-b border-[#22D3EE] pb-1 text-center text-sm tracking-[0.16em] text-[#38E8FF] sm:text-base"
        >
          INCOMING TRANSMISSION // VOID-09
        </div>

        <div
          className={`mt-3 flex items-center justify-center rounded-full border px-4 py-1 transition-all duration-500 ${
            heartVisible
              ? coreIgnitedUi
                ? 'scale-110 border-[#FACC15] bg-black/90 opacity-100 shadow-[0_0_20px_rgba(56,232,255,0.55)]'
                : 'scale-100 border-[#22D3EE] bg-black/90 opacity-100 shadow-[0_0_16px_rgba(56,232,255,0.45)]'
              : 'pointer-events-none scale-75 border-transparent opacity-0'
          }`}
        >
          <svg
            viewBox="0 0 8 6"
            className={`h-3.5 w-4.5 ${heartVisible ? 'animate-soul-heart' : ''}`}
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {HEART_MATRIX.map((row, r) =>
              Array.from(row).map((ch, c) =>
                ch === 'C' ? (
                  <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#38E8FF" />
                ) : null
              )
            )}
          </svg>
        </div>
      </div>

      {/* Center Masked Scrolling Text Crawl */}
      <div
        className="relative z-10 flex w-full max-w-2xl flex-1 items-start justify-center overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
        }}
      >
        <div
          ref={crawlRef}
          style={{ fontFamily: '"DotGothic16", monospace' }}
          className="flex flex-col items-center gap-12 py-6 text-center text-lg leading-relaxed tracking-[0.08em] sm:text-2xl"
        >
          <div
            ref={(el) => {
              stanzasRef.current[0] = el;
            }}
          >
            <p className="text-white">FIRST, THE OUTER COLONIES</p>
            <p className="mt-1 text-white">WENT DARK.</p>
          </div>

          <div
            ref={(el) => {
              stanzasRef.current[1] = el;
            }}
          >
            <p className="text-white">THEN THE STARS</p>
            <p className="mt-1 text-[#93A8E8]">BEGAN TO VANISH.</p>
          </div>

          <div
            ref={(el) => {
              stanzasRef.current[2] = el;
            }}
          >
            <p className="text-white">EVERY FLEET WE SENT</p>
            <p className="mt-1 text-[#F87171]">NEVER CAME BACK.</p>
          </div>

          <div
            ref={(el) => {
              stanzasRef.current[3] = el;
            }}
          >
            <p className="text-[#38E8FF]">ONLY ONE SIGNAL</p>
            <p className="mt-1 text-white">STILL ANSWERS IN</p>
            <p className="mt-1 text-[#38E8FF]">THE VOID.</p>
          </div>

          <div
            ref={(el) => {
              stanzasRef.current[4] = el;
            }}
          >
            <p className="text-[#FACC15]">IGNITE THE CORE.</p>
            <p className="mt-1 text-[#38E8FF]">TAKE BACK THE SKY.</p>
          </div>
        </div>
      </div>

      {/* Bottom Fixed Prompt */}
      <div
        style={{ fontFamily: '"DotGothic16", monospace' }}
        className="relative z-20 text-xs tracking-[0.18em] text-slate-400 sm:text-sm"
      >
        [ENTER OR SPACE TO SKIP]
      </div>
    </div>
  );
};

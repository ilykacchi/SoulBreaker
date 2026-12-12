import React, { useEffect, useRef } from 'react';
import { BOSS_ROSTER, BossSpec } from '../game/enemyCatalog';
import { getSkinById, loadHubStore, RAINBOW_FLAME_COLORS } from '../game/hubState';
import { getSkinFx, renderSkinFlame, renderSkinProjectile } from '../game/skinFx';

interface TitleFlightCanvasProps {
  warpMode?: boolean;
  burstTrigger?: number;
}

interface Star3D {
  x: number;
  y: number;
  z: number;
  pz: number;
  color: string;
}

type EnemyClass = 'saucer' | 'interceptor' | 'drone' | 'cruiser';

interface Enemy3D {
  x: number;
  y: number;
  z: number;
  speed: number;
  kind: EnemyClass;
  roll: number;
  rollVel: number;
  laneDriftX: number;
  laneDriftY: number;
}

interface ExhaustSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface TitleShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
}

interface WarpTunnelRing {
  z: number;
  color: string;
}

interface EdgeBossIntruder {
  boss: BossSpec;
  side: 'left' | 'right' | 'top';
  progress: number;
  duration: number;
  yAnchor: number;
  xAnchor: number;
}

const ENEMY_PALETTE: Record<string, string> = {
  W: '#FFFFFF',
  S: '#CBD5E1',
  G: '#64748B',
  D: '#1E293B',
  B: '#070B14',
  C: '#38E8FF',
  K: '#0284C7',
  P: '#A855F7',
  M: '#EC4899',
  V: '#831843',
  R: '#EF4444',
  O: '#FB923C',
  Y: '#FACC15',
  E: '#10B981',
  T: '#064E3B',
};

const ENEMY_MATRICES: Record<EnemyClass, string[]> = {
  saucer: [
    '....WWCC....',
    '..SSCCCCSS..',
    '.GGGCCCCCCGG',
    'DDBBBBBBBBDD',
    '.SSSSSSSSSS.',
    '..DD.CC.DD..',
  ],
  interceptor: [
    'P..........P',
    'PV...WW...VP',
    'PPW..MM..WPP',
    'PPPWMCCMWPPP',
    '.GPPPRRPPPG.',
    '..DDCCCCDD..',
    '...O....O...',
  ],
  drone: [
    '..TTTTTTTT..',
    '.TEBBBBBBET.',
    'TEBKCCCCKBET',
    'TEBCWWWWCBET',
    'TEBKCCCCKBET',
    '.TEBBBBBBET.',
    '..TTTTTTTT..',
  ],
  cruiser: [
    '..DDWWWWDD..',
    '.DROOOOOORD.',
    'DROYYWWYYORD',
    'DRRRRRRRRRRD',
    '.GRRO..ORRG.',
    '..DD....DD..',
  ],
};

export const TitleFlightCanvas: React.FC<TitleFlightCanvasProps> = ({
  warpMode = false,
  burstTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const warpRef = useRef(warpMode);
  const pendingBurstsRef = useRef(0);
  const lastBurstPropRef = useRef(burstTrigger);

  useEffect(() => {
    warpRef.current = warpMode;
  }, [warpMode]);

  useEffect(() => {
    if (burstTrigger !== lastBurstPropRef.current) {
      lastBurstPropRef.current = burstTrigger;
      pendingBurstsRef.current += 1;
    }
  }, [burstTrigger]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const equippedSkin = getSkinById(loadHubStore().selectedSkin);
    const playerPal = equippedSkin.palette as unknown as Record<string, string>;
    const equippedFx = getSkinFx(equippedSkin);

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const starColors = ['#F8FAFC', '#38E8FF', '#CBD5E1', '#A855F7', '#FACC15'];
    const stars: Star3D[] = Array.from({ length: 140 }, (_, i) => {
      const z = 0.04 + Math.random() * 0.96;
      return {
        x: (Math.random() - 0.5) * 2.5,
        y: (Math.random() - 0.5) * 2.0,
        z,
        pz: z,
        color: starColors[i % starColors.length],
      };
    });

    const tunnelRings: WarpTunnelRing[] = Array.from({ length: 6 }, (_, i) => ({
      z: 0.16 + (i / 6) * 0.84,
      color: i % 3 === 0 ? '#38E8FF' : i % 3 === 1 ? '#EC4899' : '#FACC15',
    }));

    const spawnEnemy = (initialZ?: number): Enemy3D => {
      const kinds: EnemyClass[] = ['saucer', 'interceptor', 'drone', 'cruiser'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const side = Math.random() < 0.5 ? -1 : 1;
      const laneX = side * (0.22 + Math.random() * 0.88);
      const laneY = (Math.random() - 0.45) * 0.85;
      return {
        x: laneX,
        y: laneY,
        z: initialZ ?? 0.94 + Math.random() * 0.24,
        speed: 0.26 + Math.random() * 0.22,
        kind,
        roll: (Math.random() - 0.5) * 0.25,
        rollVel: (Math.random() - 0.5) * 0.28,
        laneDriftX: side * (0.025 + Math.random() * 0.045),
        laneDriftY: (Math.random() - 0.5) * 0.025,
      };
    };

    const enemies: Enemy3D[] = Array.from({ length: 14 }, (_, idx) =>
      spawnEnemy(0.14 + (idx / 14) * 0.88)
    );

    const sparks: ExhaustSpark[] = [];
    const shockwaves: ShockwaveRing[] = [];
    let activeIntruder: EdgeBossIntruder | null = null;
    let intruderCd = 1.6;
    let intruderBossIdx = 0;
    let time = 0;
    let rafId = 0;
    let last = performance.now();

    const drawLayeredMatrix = (
      matrix: string[],
      pal: Record<string, string>,
      cx: number,
      cy: number,
      pxSize: number,
      angle: number,
      alpha = 1,
      squashX = 1,
      extrudeDx = 0,
      extrudeDy = 0,
      extrudeColor = '#071226'
    ) => {
      if (pxSize < 0.4) return;
      const rows = matrix.length;
      const cols = matrix[0]?.length ?? 12;
      const hw = (cols * pxSize) / 2;
      const hh = (rows * pxSize) / 2;
      const step = Math.ceil(pxSize);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.scale(squashX, 1);

      if (extrudeDx !== 0 || extrudeDy !== 0) {
        ctx.fillStyle = extrudeColor;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (matrix[r][c] === '.') continue;
            ctx.fillRect(
              Math.round(-hw + c * pxSize + extrudeDx),
              Math.round(-hh + r * pxSize + extrudeDy),
              step,
              step
            );
          }
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ch = matrix[r][c];
          if (ch === '.') continue;
          ctx.fillStyle = pal[ch] ?? '#FFFFFF';
          ctx.fillRect(Math.round(-hw + c * pxSize), Math.round(-hh + r * pxSize), step, step);
        }
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const isWarp = warpRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;

      pointerRef.current.x +=
        (pointerRef.current.targetX - pointerRef.current.x) * Math.min(1, dt * 5);
      pointerRef.current.y +=
        (pointerRef.current.targetY - pointerRef.current.y) * Math.min(1, dt * 5);

      const vx = w * 0.5 - pointerRef.current.x * (isWarp ? 14 : 32);
      const vy = h * (isWarp ? 0.48 : 0.41) - pointerRef.current.y * (isWarp ? 8 : 16);
      const fov = Math.min(w, h) * 0.86;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      while (pendingBurstsRef.current > 0) {
        pendingBurstsRef.current -= 1;
        const bx = w * 0.5;
        const by = h * 0.45;
        shockwaves.push({
          x: bx,
          y: by,
          radius: 16,
          maxRadius: Math.max(w, h) * 0.72,
          color: '#38E8FF',
          life: 0.68,
          maxLife: 0.68,
          width: 4,
        });
        shockwaves.push({
          x: bx,
          y: by,
          radius: 8,
          maxRadius: Math.max(w, h) * 0.52,
          color: '#FACC15',
          life: 0.54,
          maxLife: 0.54,
          width: 3,
        });

      }

      // Warp Tunnel Octagonal Frames (no perspective floor)
      const ringSpeed = isWarp ? 0.92 : 0.18;
      for (const ring of tunnelRings) {
        ring.z -= ringSpeed * dt;
        if (ring.z <= 0.05) {
          ring.z = 1.0;
        }
        const radius = ((1 - ring.z) * Math.max(w, h) * 0.65) / Math.max(0.2, ring.z * 1.15);
        const alpha = (isWarp ? 0.32 : 0.07) * Math.min(1, (1 - ring.z) * 1.8) * Math.min(1, ring.z * 6);
        if (alpha > 0.01 && radius > 16) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = isWarp ? 2 : 1;
          const cut = radius * 0.28;
          ctx.beginPath();
          ctx.moveTo(vx - radius + cut, vy - radius);
          ctx.lineTo(vx + radius - cut, vy - radius);
          ctx.lineTo(vx + radius, vy - radius + cut);
          ctx.lineTo(vx + radius, vy + radius - cut);
          ctx.lineTo(vx + radius - cut, vy + radius);
          ctx.lineTo(vx - radius + cut, vy + radius);
          ctx.lineTo(vx - radius, vy + radius - cut);
          ctx.lineTo(vx - radius, vy - radius + cut);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Hyperspace Speed Stars
      const starVel = isWarp ? 0.96 : 0.28;
      for (const s of stars) {
        s.pz = s.z;
        s.z -= dt * starVel;
        if (s.z <= 0.03) {
          s.z = 0.98;
          s.pz = 0.98;
          s.x = (Math.random() - 0.5) * 2.5;
          s.y = (Math.random() - 0.5) * 2.0;
        }
        const sx = vx + (s.x / s.z) * (fov * 0.55);
        const sy = vy + (s.y / s.z) * (fov * 0.55);
        const px = vx + (s.x / s.pz) * (fov * 0.55);
        const py = vy + (s.y / s.pz) * (fov * 0.55);

        if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;
        const lum = Math.min(1, (1 - s.z) * 1.15);
        ctx.globalAlpha = lum;
        if (s.z < (isWarp ? 0.85 : 0.45)) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.z < 0.22 ? 2.5 : isWarp ? 1.8 : 1;
          ctx.beginPath();
          ctx.moveTo(Math.round(px), Math.round(py));
          ctx.lineTo(Math.round(sx), Math.round(sy));
          ctx.stroke();
        } else {
          ctx.fillStyle = s.color;
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
      }
      ctx.globalAlpha = 1;

      // Boss Intruder peeking from screen edges and interacting with the center logo
      if (!activeIntruder) {
        intruderCd -= dt * (isWarp ? 1.8 : 1);
        if (intruderCd <= 0) {
          const sides: Array<'left' | 'right' | 'top'> = ['left', 'right', 'top'];
          const side = sides[intruderBossIdx % sides.length];
          const boss = BOSS_ROSTER[(intruderBossIdx * 3 + 2) % BOSS_ROSTER.length];
          intruderBossIdx += 1;
          activeIntruder = {
            boss,
            side,
            progress: 0,
            duration: 3.8,
            yAnchor: 0.22 + Math.random() * 0.45,
            xAnchor: 0.2 + Math.random() * 0.6,
          };
        }
      } else {
        const curIntruder = activeIntruder;
        curIntruder.progress += dt / curIntruder.duration;
        if (curIntruder.progress >= 1) {
          activeIntruder = null;
          intruderCd = 2.4 + Math.random() * 2.0;
        } else {
          const p = curIntruder.progress;
          const easeInOut = Math.sin(p * Math.PI);
          const boss = curIntruder.boss;
          let bx = w * 0.5;
          let by = h * 0.5;
          let aimAngle = 0;

          if (curIntruder.side === 'left') {
            bx = -40 + easeInOut * 120;
            by = h * curIntruder.yAnchor + Math.sin(p * Math.PI * 2) * 32;
            aimAngle = Math.PI * 0.5;
          } else if (curIntruder.side === 'right') {
            bx = w + 40 - easeInOut * 120;
            by = h * curIntruder.yAnchor - Math.sin(p * Math.PI * 2) * 32;
            aimAngle = -Math.PI * 0.5;
          } else {
            bx = w * curIntruder.xAnchor + Math.cos(p * Math.PI) * 48;
            by = -38 + easeInOut * 95;
            aimAngle = Math.PI;
          }

          // Targeting scan beam toward the center logo area
          if (p > 0.2 && p < 0.78) {
            const scanAlpha = Math.sin(((p - 0.2) / 0.58) * Math.PI) * 0.4;
            ctx.save();
            ctx.globalAlpha = scanAlpha;
            ctx.strokeStyle = boss.threatColor;
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(w * 0.5, h * 0.32);
            ctx.stroke();
            ctx.restore();
          }

          const bAura = ctx.createRadialGradient(bx, by, 4, bx, by, 72);
          bAura.addColorStop(0, `${boss.threatColor}44`);
          bAura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bAura;
          ctx.fillRect(bx - 75, by - 75, 150, 150);

          drawLayeredMatrix(
            boss.matrix,
            boss.palette,
            bx,
            by,
            3.6,
            aimAngle * 0.18 + Math.sin(time * 3) * 0.06,
            0.92,
            1,
            3,
            3,
            '#050914'
          );
        }
      }

      // Oncoming Pixel Enemies
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        e.z -= e.speed * (isWarp ? 2.2 : 1) * dt;
        e.x += e.laneDriftX * dt;
        e.y += e.laneDriftY * dt;
        e.roll += e.rollVel * dt;
        if (e.z <= 0.03) {
          enemies[i] = spawnEnemy(0.95 + Math.random() * 0.25);
        }
      }

      enemies.sort((a, b) => b.z - a.z);

      const planeX = w * 0.5 + pointerRef.current.x * (isWarp ? 16 : 36) + Math.sin(time * 1.5) * 6;
      const planeY = h * 0.82 + pointerRef.current.y * 8 + Math.sin(time * 2.8) * 3;
      const bank = pointerRef.current.x * 0.38 + Math.cos(time * 1.5) * 0.06;



      for (const e of enemies) {
        const sx = vx + (e.x / e.z) * (fov * 0.6);
        const sy = vy + (e.y / e.z) * (fov * 0.6);
        const pxSize = Math.min(6, Math.max(0.6, ((1 - e.z) * 3.3) / Math.max(0.22, e.z * 1.25)));
        const alpha = Math.min(1, (1 - e.z) * 2.1) * (e.z < 0.08 ? e.z / 0.08 : 1);
        if (sx > -120 && sx < w + 120 && sy > -120 && sy < h + 120) {
          if (e.z < 0.55) {
            const auraR = pxSize * 8;
            const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, auraR);
            const coreCol =
              e.kind === 'saucer'
                ? 'rgba(56, 232, 255, 0.22)'
                : e.kind === 'interceptor'
                ? 'rgba(236, 72, 153, 0.22)'
                : e.kind === 'drone'
                ? 'rgba(16, 185, 129, 0.22)'
                : 'rgba(251, 146, 60, 0.22)';
            g.addColorStop(0, coreCol);
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(sx - auraR, sy - auraR, auraR * 2, auraR * 2);
          }

          drawLayeredMatrix(
            ENEMY_MATRICES[e.kind],
            ENEMY_PALETTE,
            sx,
            sy,
            pxSize,
            e.roll,
            Math.max(0, alpha),
            1,
            Math.max(1, pxSize * 0.65),
            Math.max(1, pxSize * 0.9),
            '#050914'
          );
        }
      }

      // Expanding Shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        const prog = 1 - sw.life / sw.maxLife;
        sw.radius = 12 + (sw.maxRadius - 12) * prog;
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.75;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.width * (1 - prog * 0.6);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Player Starfighter
      const pxScale = 5;
      const squash = 1 - Math.abs(bank) * 0.14;
      const fighterMatrix = equippedSkin.matrix;

      const engineGlow = ctx.createRadialGradient(planeX, planeY + 26, 2, planeX, planeY + 26, isWarp ? 68 : 48);
      engineGlow.addColorStop(
        0,
        equippedSkin.rainbowThrust ? 'rgba(244, 114, 182, 0.42)' : 'rgba(56, 232, 255, 0.34)'
      );
      engineGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = engineGlow;
      ctx.fillRect(planeX - 72, planeY - 24, 144, 110);

      if (Math.random() < (isWarp || equippedSkin.rainbowThrust ? 0.95 : 0.74)) {
        if (equippedSkin.rainbowThrust) {
          const band = Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length);
          const offsetX = (band - 2.5) * 4.2;
          sparks.push({
            x: planeX + offsetX + (Math.random() - 0.5) * 2,
            y: planeY + 26,
            vx: (Math.random() - 0.5) * 14 - bank * 28,
            vy: (isWarp ? 260 : 145) + Math.random() * 95,
            size: 3,
            color: RAINBOW_FLAME_COLORS[band],
            life: 0.34,
            maxLife: 0.34,
          });
        } else {
          const side = (Math.random() - 0.5) * 22 * equippedFx.flame.spread;
          sparks.push({
            x: planeX + side,
            y: planeY + 26,
            vx: (Math.random() - 0.5) * 22 - bank * 28,
            vy: (isWarp ? 250 : 140) + Math.random() * 90,
            size: equippedFx.flame.particleShape === 'bar' ? 4 : 3,
            color: Math.random() < 0.65 ? equippedFx.flame.primary : equippedFx.flame.secondary,
            life: 0.3,
            maxLife: 0.3,
          });
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life / sp.maxLife;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(planeX, planeY);
      ctx.rotate(bank * 0.45);
      ctx.scale(squash, 1);
      renderSkinFlame(ctx, equippedSkin, time, pxScale, fighterMatrix.length, isWarp ? 1.45 : 1.15);
      ctx.restore();

      drawLayeredMatrix(
        fighterMatrix,
        playerPal,
        planeX,
        planeY,
        pxScale,
        bank * 0.45,
        1,
        squash,
        -bank * 6,
        5
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixelated pointer-events-none absolute inset-0 h-full w-full" />;
};

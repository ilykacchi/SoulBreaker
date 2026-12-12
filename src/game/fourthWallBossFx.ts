import { BossSpec, EnemyAnimStyle } from './enemyCatalog';

export const ARENA_DIM = 600;
export const OUTER_PAD = 180;
export const OUTER_CANVAS_SIZE = ARENA_DIM + OUTER_PAD * 2; // 960 -> maps to inset-[-30%] w-[160%] h-[160%]

export type WallEdge = 'left' | 'right' | 'top' | 'bottom';

export interface OuterCompanion {
  id: number;
  signature: BossSpec['signature'];
  edge: WallEdge;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  exitX: number;
  exitY: number;
  exitCtrlX: number;
  exitCtrlY: number;
  progress: number;
  enterDur: number;
  exitDur: number;
  aimAngle: number;
  heading: number;
  bank: number;
  fixedAngle: boolean;
  state: 'entering' | 'telegraph' | 'firing' | 'exiting';
  stateTimer: number;
  telegraphMax: number;
  phase: number;
  recoil: number;
  color: string;
  accentColor: string;
  animStyle: EnemyAnimStyle;
  matrix: string[];
  palette: Record<string, string>;
  hp: number;
  maxHp: number;
  flash: number;
  weaponKind:
    | 'beam'
    | 'fan'
    | 'homing'
    | 'scythe'
    | 'ricochet'
    | 'mortar'
    | 'cryo'
    | 'hatch'
    | 'hydra-stream'
    | 'prism';
}

export interface OuterBeam {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
  isTelegraph: boolean;
}

export interface OuterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface EdgeRipple {
  id: number;
  edge: WallEdge;
  pos: number;
  life: number;
  maxLife: number;
  color: string;
}

const COMP_MAW = [
  '.SS..SS.',
  'SDWCCWDS',
  'SWKKKKWS',
  'SDWCCWDS',
  '.SS..SS.',
];

const COMP_WING = [
  'W......W',
  'WW.CC.WW',
  '.SWWWS..',
  '..SGWS..',
  '...CC...',
];

const COMP_SPIRE = [
  '...WW...',
  '..WCCW..',
  '.WSSSSW.',
  '.SDWWDS.',
  '..CCCC..',
];

const COMP_RAIL = [
  '.DDDDDD.',
  'DSSWWSSD',
  'DCCCCCC.',
  'DSSWWSSD',
  '.DDDDDD.',
];

const COMP_SCYTHE = [
  '..SSSS..',
  '.SSWWSS.',
  'SS.KK.SS',
  'D..CC..D',
  '........',
];

const COMP_PYLON = [
  '..CCCC..',
  '.CWWWWC.',
  '.CDKKDC.',
  '.CSSSSC.',
  '..DDDD..',
];

const COMP_SPORE = [
  '.SSSSSS.',
  'SDWKKWDS',
  'SWCCCCWS',
  'SDWWWWDS',
  '.DD..DD.',
];

const COMP_PRISM = [
  '...WW...',
  '..WCCW..',
  '.WCKKCW.',
  '..WSSW..',
  '...DD...',
];

const COMP_TENTACLE = [
  '.SS..SS.',
  'SCW..WCS',
  '.SSCCSS.',
  '..SDDS..',
  '...SS...',
];

const COMP_HARBINGER = [
  'C..WW..C',
  '.CSKKSC.',
  '.SWCCWS.',
  '..DDDD..',
  '.C....C.',
];

export function getCompanionAppearance(boss: BossSpec): {
  matrix: string[];
  palette: Record<string, string>;
  animStyle: EnemyAnimStyle;
} {
  const sig = boss.signature;
  let matrix = COMP_PYLON;
  let animStyle: EnemyAnimStyle = boss.animStyle;

  switch (sig) {
    case 'vortex-ring':
    case 'singularity-pull':
      matrix = COMP_MAW;
      animStyle = 'pulse-glow';
      break;
    case 'corona-flare':
    case 'valkyrie-dive':
      matrix = COMP_WING;
      animStyle = 'wing-flap';
      break;
    case 'cryo-shatter':
    case 'paradox-cage':
      matrix = COMP_SPIRE;
      animStyle = 'spin-core';
      break;
    case 'chrono-blink':
    case 'glitch-grid':
      matrix = COMP_PRISM;
      animStyle = 'jitter-warp';
      break;
    case 'siege-mortar':
    case 'bastion-orbs':
    case 'starforge-turret':
      matrix = COMP_RAIL;
      animStyle = 'hover-bob';
      break;
    case 'hydra-stream':
    case 'kraken-lash':
      matrix = COMP_TENTACLE;
      animStyle = 'segmented-wave';
      break;
    case 'phantom-scythe':
    case 'eclipse-spiral':
      matrix = COMP_SCYTHE;
      animStyle = 'phase-flicker';
      break;
    case 'tesla-ricochet':
      matrix = COMP_PYLON;
      animStyle = 'jitter-warp';
      break;
    case 'swarm-hatch':
    case 'magma-cluster':
      matrix = COMP_SPORE;
      animStyle = 'pincer-snap';
      break;
    case 'prism-cross':
      matrix = COMP_PRISM;
      animStyle = 'ring-orbit';
      break;
    case 'soul-shatter':
      matrix = COMP_HARBINGER;
      animStyle = 'ring-orbit';
      break;
  }

  return {
    matrix,
    palette: boss.palette,
    animStyle,
  };
}

function drawMatrixAt(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  px: number,
  angle: number,
  animStyle: EnemyAnimStyle,
  phase: number,
  glowColor?: string,
  bank = 0,
  flashWhite = false
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 10;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);

  let scaleX = 1 - Math.min(0.22, Math.abs(bank) * 0.2);
  let scaleY = 1;
  let rot = angle + bank * 0.3;

  if (animStyle === 'wing-flap') {
    scaleX *= 0.89 + Math.sin(phase * 3.4) * 0.11;
  } else if (animStyle === 'spin-core') {
    rot += phase * 0.65;
  } else if (animStyle === 'pulse-glow') {
    const pulse = 1 + Math.sin(phase * 2.8) * 0.055;
    scaleX *= pulse;
    scaleY *= pulse;
  }

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  if (glowColor && !flashWhite) {
    ctx.save();
    ctx.globalAlpha = 0.22 + Math.sin(phase * 6) * 0.08;
    ctx.fillStyle = glowColor;
    ctx.fillRect(Math.round(-hw - 2), Math.round(-hh - 2), Math.round(cols * px + 4), Math.round(rows * px + 4));
    ctx.restore();
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = flashWhite ? '#FFFFFF' : palette[ch] ?? '#FFFFFF';
      ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px), step, step);
    }
  }
  ctx.restore();
}

function drawBossBorderEffect(
  ctx: CanvasRenderingContext2D,
  boss: BossSpec,
  nowSec: number,
  frameStress: number,
  enraged: boolean
) {
  const sig = boss.signature;
  const c1 = boss.threatColor;
  const c2 = boss.accentColor;
  const intensity = (enraged ? 1.35 : 0.95) + frameStress * 0.45;

  ctx.save();

  switch (sig) {
    case 'vortex-ring': {
      // Swirling abyssal halo rings radiating from outside the arena perimeter
      for (let i = 0; i < 3; i++) {
        const pulse = ((nowSec * 0.45 + i * 0.33) % 1);
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = (1 - pulse) * 0.45 * intensity;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        const pad = 12 + pulse * 52;
        ctx.strokeRect(-pad, -pad, ARENA_DIM + pad * 2, ARENA_DIM + pad * 2);
      }
      break;
    }

    case 'corona-flare': {
      // Blazing golden sun-flare rays fanning outward from all 4 borders
      ctx.globalAlpha = 0.38 * intensity;
      for (let i = 0; i < 16; i++) {
        const a = nowSec * 0.35 + (i / 16) * Math.PI * 2;
        const rx = ARENA_DIM / 2 + Math.cos(a) * 305;
        const ry = ARENA_DIM / 2 + Math.sin(a) * 305;
        const tx = ARENA_DIM / 2 + Math.cos(a) * (350 + Math.sin(nowSec * 4 + i) * 28);
        const ty = ARENA_DIM / 2 + Math.sin(a) * (350 + Math.sin(nowSec * 4 + i) * 28);
        ctx.strokeStyle = i % 2 === 0 ? '#FACC15' : '#FB923C';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      break;
    }

    case 'cryo-shatter': {
      // Jagged permafrost ice crystals gripping corners and edges outside the box
      ctx.globalAlpha = 0.72;
      const spikes = [60, 180, 300, 420, 540];
      for (const s of spikes) {
        const h = 14 + Math.sin(nowSec * 2 + s) * 4;
        ctx.fillStyle = c2;
        // Left & right ice fangs
        ctx.fillRect(-h, s - 3, h, 6);
        ctx.fillRect(ARENA_DIM, s - 3, h, 6);
        // Top & bottom frost spikes
        ctx.fillStyle = c1;
        ctx.fillRect(s - 3, -h, 6, h);
        ctx.fillRect(s - 3, ARENA_DIM, 6, h);
      }
      // Corner frost diamonds
      for (const [cx, cy] of [
        [-14, -14],
        [ARENA_DIM + 14, -14],
        [-14, ARENA_DIM + 14],
        [ARENA_DIM + 14, ARENA_DIM + 14],
      ]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 5, cy - 5, 10, 10);
      }
      break;
    }

    case 'chrono-blink': {
      // Spinning temporal clockwork arcs & corner tick rings outside the frame
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.translate(ARENA_DIM / 2, ARENA_DIM / 2);
        ctx.rotate(nowSec * (k === 0 ? 0.5 : -0.7));
        ctx.setLineDash([20, 14]);
        ctx.beginPath();
        ctx.arc(0, 0, 445 + k * 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'siege-mortar': {
      // Heavy industrial hydraulic clamps bolted onto outer corners & mid-walls
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = c1;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.9;
      for (const y of [120, 300, 480]) {
        ctx.fillRect(-18, y - 10, 18, 20);
        ctx.strokeRect(-18, y - 10, 18, 20);
        ctx.fillRect(ARENA_DIM, y - 10, 18, 20);
        ctx.strokeRect(ARENA_DIM, y - 10, 18, 20);
      }
      break;
    }

    case 'hydra-stream': {
      // Pulsing toxic bio-vent sacs along outer walls
      ctx.globalAlpha = 0.65;
      for (let i = 0; i < 6; i++) {
        const y = 70 + i * 92;
        const r = 6 + Math.sin(nowSec * 5 + i) * 3;
        ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#A3E635';
        ctx.fillRect(-r - 4, y - r / 2, r, r);
        ctx.fillRect(ARENA_DIM + 4, y - r / 2, r, r);
      }
      break;
    }

    case 'phantom-scythe': {
      // Crimson spectral slash ruptures slicing across the outside border
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const y = 95 + i * 135 + Math.sin(nowSec * 3 + i) * 18;
        ctx.globalAlpha = 0.35 + Math.max(0, Math.sin(nowSec * 5 + i)) * 0.5;
        ctx.beginPath();
        ctx.moveTo(-45, y - 16);
        ctx.lineTo(4, y + 12);
        ctx.moveTo(ARENA_DIM + 45, y - 16);
        ctx.lineTo(ARENA_DIM - 4, y + 12);
        ctx.stroke();
      }
      break;
    }

    case 'tesla-ricochet': {
      // Live jagged electric lightning arcs leaping around the outside corners!
      ctx.strokeStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#38E8FF' : '#FACC15';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      const drawArc = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let s = 1; s <= 5; s++) {
          const t = s / 6;
          ctx.lineTo(
            x1 + (x2 - x1) * t + (Math.random() - 0.5) * 14,
            y1 + (y2 - y1) * t + (Math.random() - 0.5) * 14
          );
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      drawArc(-14, 15, -14, ARENA_DIM - 15);
      drawArc(ARENA_DIM + 14, 15, ARENA_DIM + 14, ARENA_DIM - 15);
      drawArc(20, -14, ARENA_DIM - 20, -14);
      break;
    }

    case 'swarm-hatch': {
      // Bio-hive spore clusters clinging to all four outer edges
      for (let i = 0; i < 8; i++) {
        const p = 50 + i * 70;
        const pulse = 5 + Math.sin(nowSec * 6 + i * 1.1) * 2.5;
        ctx.fillStyle = i % 2 === 0 ? '#A3E635' : '#D946EF';
        ctx.globalAlpha = 0.72;
        ctx.fillRect(p - pulse / 2, -pulse - 2, pulse, pulse);
        ctx.fillRect(-pulse - 2, p - pulse / 2, pulse, pulse);
        ctx.fillRect(ARENA_DIM + 2, p - pulse / 2, pulse, pulse);
      }
      break;
    }

    case 'prism-cross': {
      // RGB spectrum refraction light beams fanning out from borders
      const cols = ['#EF4444', '#FACC15', '#4ADE80', '#38E8FF', '#EC4899'];
      for (let i = 0; i < cols.length; i++) {
        const offset = Math.sin(nowSec * 2 + i) * 26;
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.moveTo(0, 120 + i * 85);
        ctx.lineTo(-95, 70 + i * 95 + offset);
        ctx.moveTo(ARENA_DIM, 120 + i * 85);
        ctx.lineTo(ARENA_DIM + 95, 70 + i * 95 - offset);
        ctx.stroke();
      }
      break;
    }

    case 'bastion-orbs': {
      // Heavy segmented obsidian armor battlements framing the outside perimeter
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = c1;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 5; i++) {
        const x = 35 + i * 115;
        ctx.fillRect(x, -16, 70, 10);
        ctx.strokeRect(x, -16, 70, 10);
        ctx.fillRect(x, ARENA_DIM + 6, 70, 10);
        ctx.strokeRect(x, ARENA_DIM + 6, 70, 10);
      }
      break;
    }

    case 'magma-cluster': {
      // Superheated lava cracks and glowing ember fissures along all edges
      ctx.globalAlpha = 0.78;
      for (let i = 0; i < 10; i++) {
        const p = 35 + i * 56;
        const glow = 8 + Math.sin(nowSec * 5 + i) * 5;
        ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#FEF08A';
        ctx.fillRect(-glow, p, glow, 4);
        ctx.fillRect(ARENA_DIM, p, glow, 4);
        ctx.fillRect(p, ARENA_DIM, 4, glow);
      }
      break;
    }

    case 'glitch-grid': {
      // Digital matrix corruption bars flickering outside borders
      for (let i = 0; i < 7; i++) {
        if (Math.sin(nowSec * 18 + i * 3) < 0.1) continue;
        const y = ((i * 89 + Math.floor(nowSec * 40)) % (ARENA_DIM - 40)) + 20;
        const w = 18 + ((i * 13) % 36);
        ctx.fillStyle = i % 2 === 0 ? '#4ADE80' : '#FFFFFF';
        ctx.globalAlpha = 0.7;
        ctx.fillRect(-w - 4, y, w, 4);
        ctx.fillRect(ARENA_DIM + 4, ARENA_DIM - y, w, 4);
      }
      break;
    }

    case 'valkyrie-dive': {
      // Supersonic aero chevrons along outside left/right air streams
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const y = ((nowSec * 180 + i * 150) % (ARENA_DIM + 80)) - 40;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(-26, y - 10);
        ctx.lineTo(-12, y);
        ctx.lineTo(-26, y + 10);
        ctx.moveTo(ARENA_DIM + 26, y - 10);
        ctx.lineTo(ARENA_DIM + 12, y);
        ctx.lineTo(ARENA_DIM + 26, y + 10);
        ctx.stroke();
      }
      break;
    }

    case 'singularity-pull': {
      // Giant purple-pink accretion horizon rings outside top & sides
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(-40, ARENA_DIM / 2, 70 + Math.sin(nowSec * 3) * 8, -0.7, 0.7);
      ctx.stroke();
      ctx.strokeStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(ARENA_DIM + 40, ARENA_DIM / 2, 70 + Math.sin(nowSec * 3) * 8, Math.PI - 0.7, Math.PI + 0.7);
      ctx.stroke();
      break;
    }

    case 'eclipse-spiral': {
      // Giant dark crimson eclipse moon rising behind the top edge of the box
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#090205';
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 64 + Math.sin(nowSec * 4) * 3, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ARENA_DIM / 2, -26, 72, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      break;
    }

    case 'paradox-cage': {
      // Glowing gold & cyan Egyptian quantum obelisk brackets at all 4 corners
      const cs = 28;
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.8;
      const corners = [
        [-14, -14, 1, 1],
        [ARENA_DIM + 14, -14, -1, 1],
        [-14, ARENA_DIM + 14, 1, -1],
        [ARENA_DIM + 14, ARENA_DIM + 14, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * cs, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * cs);
        ctx.stroke();
      }
      break;
    }

    case 'starforge-turret': {
      // Golden foundry spark vents hammering outward from the frame corners
      ctx.fillStyle = '#FACC15';
      for (let i = 0; i < 8; i++) {
        const spark = ((nowSec * 85 + i * 24) % 45);
        ctx.globalAlpha = Math.max(0, 1 - spark / 45) * 0.8;
        ctx.fillRect(-10 - spark, 100 + i * 55, 4, 3);
        ctx.fillRect(ARENA_DIM + 6 + spark, 100 + i * 55, 4, 3);
      }
      break;
    }

    case 'kraken-lash': {
      // Segmented writhing cyber-tentacles slithering from deep outside the left/right edges!
      for (const side of [-1, 1]) {
        for (let t = 0; t < 2; t++) {
          const baseY = 180 + t * 230;
          for (let seg = 0; seg < 10; seg++) {
            const dist = seg * 12;
            const waveY = baseY + Math.sin(nowSec * 4.5 + seg * 0.6 + t) * 16;
            const sx = side < 0 ? -dist - 8 : ARENA_DIM + dist + 2;
            ctx.fillStyle = seg % 2 === 0 ? '#2DD4BF' : '#EC4899';
            ctx.globalAlpha = 0.85;
            ctx.fillRect(Math.round(sx), Math.round(waveY - 4), 8, 8);
          }
        }
      }
      break;
    }

    case 'soul-shatter': {
      // Full 4th-wall reality fracture: dual-hue prism frame + floating soul shards outside!
      const shift = Math.sin(nowSec * 8) * 3;
      ctx.strokeStyle = '#38E8FF';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72;
      ctx.strokeRect(-10 + shift, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      ctx.strokeStyle = '#EC4899';
      ctx.strokeRect(-10 - shift, -10, ARENA_DIM + 20, ARENA_DIM + 20);
      for (let k = 0; k < 6; k++) {
        const a = nowSec * 1.1 + (k / 6) * Math.PI * 2;
        const fx = ARENA_DIM / 2 + Math.cos(a) * 355;
        const fy = ARENA_DIM / 2 + Math.sin(a) * 355;
        ctx.fillStyle = k % 2 === 0 ? '#38E8FF' : '#FACC15';
        ctx.fillRect(Math.round(fx - 4), Math.round(fy - 4), 8, 8);
      }
      break;
    }
  }

  ctx.restore();
}

export function renderOuterFourthWall(
  ctx: CanvasRenderingContext2D,
  opts: {
    boss: BossSpec | null;
    bossEnraged: boolean;
    companions: OuterCompanion[];
    beams: OuterBeam[];
    ripples: EdgeRipple[];
    particles: OuterParticle[];
    frameStress: number;
    nowSec: number;
  }
) {
  const scale = ctx.canvas.width > 0 ? ctx.canvas.width / OUTER_CANVAS_SIZE : 1;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, OUTER_CANVAS_SIZE, OUTER_CANVAS_SIZE);

  ctx.save();
  ctx.translate(OUTER_PAD, OUTER_PAD);

  // 1. Unique Boss 4th-Wall Border Special Effect
  if (opts.boss) {
    drawBossBorderEffect(ctx, opts.boss, opts.nowSec, opts.frameStress, opts.bossEnraged);
  }

  // 2. Border Energy Ripples along frame edges
  for (const r of opts.ripples) {
    const alpha = Math.max(0.15, r.life / r.maxLife);
    ctx.save();
    ctx.fillStyle = r.color;
    ctx.globalAlpha = alpha;
    if (r.edge === 'top' || r.edge === 'bottom') {
      const rx = r.pos * ARENA_DIM;
      const ry = r.edge === 'top' ? -4 : ARENA_DIM + 1;
      ctx.fillRect(Math.round(rx - 28), ry, 56, 3);
    } else {
      const ry = r.pos * ARENA_DIM;
      const rx = r.edge === 'left' ? -4 : ARENA_DIM + 1;
      ctx.fillRect(rx, Math.round(ry - 28), 3, 56);
    }
    ctx.restore();
  }

  // 3. Outer Cross-Border Laser & Telegraph Beams (only the segment OUTSIDE the 0..600 square!)
  ctx.save();
  // Clip OUT the inner [1..599, 1..599] box so outer canvas NEVER clobbers inner arena HUD/entities!
  ctx.beginPath();
  ctx.rect(-OUTER_PAD, -OUTER_PAD, OUTER_CANVAS_SIZE, OUTER_CANVAS_SIZE);
  ctx.rect(1, 1, ARENA_DIM - 2, ARENA_DIM - 2);
  ctx.clip('evenodd');

  for (const b of opts.beams) {
    ctx.save();
    if (b.isTelegraph) {
      const blink = Math.floor(opts.nowSec * 22) % 2 === 0;
      ctx.strokeStyle = blink ? b.color : '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.78;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    } else {
      const ratio = Math.max(0.15, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(2, b.width * ratio);
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, b.width * 0.35 * ratio);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Outside-the-Screen Boss Companions (smoothly swooping in on curved arcs & banking to aim!)
  for (const c of opts.companions) {
    const recoilOffX = -Math.cos(c.heading) * c.recoil * 8;
    const recoilOffY = -Math.sin(c.heading) * c.recoil * 8;
    const drawX = c.x + recoilOffX;
    const drawY = c.y + recoilOffY;
    const speed = Math.hypot(c.vx, c.vy);
    const thrustPower = c.state === 'entering' || c.state === 'exiting' ? Math.min(1.8, 0.7 + speed / 260) : 0.65;

    // Velocity-aligned dual afterburner exhaust plume behind tail
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(c.heading + Math.PI / 2);
    const flicker = 0.8 + Math.sin(opts.nowSec * 36 + c.id) * 0.25;
    const flameLen = (8 + thrustPower * 9) * flicker;
    ctx.fillStyle = c.accentColor;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(-4, 9, 8, Math.round(flameLen));
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.88;
    ctx.fillRect(-2, 9, 4, Math.round(flameLen * 0.55));
    ctx.restore();

    // Charge ring when telegraphing or firing
    if (c.state === 'telegraph' || c.state === 'firing') {
      const chargePct =
        c.state === 'firing'
          ? 1
          : 1 - Math.max(0, c.stateTimer / Math.max(0.1, c.telegraphMax));
      ctx.save();
      ctx.strokeStyle = c.state === 'firing' ? '#FFFFFF' : c.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.35 + chargePct * 0.65;
      ctx.beginPath();
      ctx.arc(drawX, drawY, 20 - chargePct * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawMatrixAt(
      ctx,
      c.matrix,
      c.palette,
      drawX,
      drawY,
      3.4,
      c.heading + Math.PI / 2,
      c.animStyle,
      c.phase,
      c.state === 'telegraph' ? c.color : undefined,
      c.bank,
      c.flash > 0
    );

    if (c.hp < c.maxHp && c.maxHp > 0) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(Math.round(drawX - 13), Math.round(drawY - 21), 26, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(
        Math.round(drawX - 13),
        Math.round(drawY - 21),
        Math.max(2, Math.round((c.hp / c.maxHp) * 26)),
        3
      );
    }
  }

  // 5. Outer Particles (sparks, thruster wisps, explosion fragments outside the box)
  for (const p of opts.particles) {
    const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
    const curSize = Math.max(1.2, p.size * (0.45 + ratio * 0.65));
    ctx.save();
    ctx.globalAlpha = ratio * 0.26;
    ctx.fillStyle = p.color;
    const halo = curSize * 2.2;
    ctx.fillRect(p.x - halo * 0.5, p.y - halo * 0.5, halo, halo);

    ctx.globalAlpha = ratio;
    ctx.fillRect(p.x - curSize * 0.5, p.y - curSize * 0.5, curSize, curSize);

    if (ratio > 0.45 && curSize >= 2) {
      ctx.fillStyle = '#FFFFFF';
      const core = curSize * 0.5;
      ctx.fillRect(p.x - core * 0.5, p.y - core * 0.5, core, core);
    }
    ctx.restore();
  }

  ctx.restore(); // end outer clip
  ctx.restore(); // end OUTER_PAD translate
}

export function renderInnerFourthWallBeams(
  ctx: CanvasRenderingContext2D,
  beams: OuterBeam[],
  nowSec: number
) {
  for (const b of beams) {
    ctx.save();
    if (b.isTelegraph) {
      const blink = Math.floor(nowSec * 22) % 2 === 0;
      ctx.strokeStyle = blink ? b.color : '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.72;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    } else {
      const ratio = Math.max(0.15, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(2, b.width * ratio);
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, b.width * 0.35 * ratio);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

import { DifficultyMode, getSkinById, HubUpgrades, RAINBOW_FLAME_COLORS, SkinId } from './hubState';
import {
  BOSS_ROSTER,
  BossSpec,
  ENEMY_VARIANTS,
  EnemyAnimStyle,
  EnemyVariantSpec,
  getBossForWave,
  getEnemyPoolForWave,
} from './enemyCatalog';
import {
  EdgeRipple,
  getCompanionAppearance,
  OUTER_PAD,
  OuterBeam,
  OuterCompanion,
  OuterParticle,
  renderInnerFourthWallBeams,
  renderOuterFourthWall,
  WallEdge,
} from './fourthWallBossFx';
import {
  getSkinFx,
  renderSkinDeathSequence,
  renderSkinFlame,
  renderSkinMuzzleFlash,
  renderSkinProjectile,
} from './skinFx';
import { soundEngine } from './soundEngine';

export const ARENA_SIZE = 600;
export const ARENA_WIDTH = ARENA_SIZE;
export const ARENA_HEIGHT = ARENA_SIZE;

export type RoguePerkId =
  | 'piercing-bolts'
  | 'wingman-drones'
  | 'chain-arc'
  | 'ricochet-bolts'
  | 'vampire-hull'
  | 'graze-magnet';

export interface RoguePerkSpec {
  id: RoguePerkId;
  name: string;
  tag: string;
  desc: string;
  color: string;
}

export const ROGUE_PERKS: RoguePerkSpec[] = [
  {
    id: 'piercing-bolts',
    name: 'PHASE BOLTS',
    tag: 'PIERCE',
    desc: 'Shots pierce 1 extra enemy (at 65% bolt damage) with +10% bolt speed.',
    color: '#38E8FF',
  },
  {
    id: 'wingman-drones',
    name: 'WINGMAN PODS',
    tag: 'DRONES',
    desc: 'Twin flanking mini-pods fire synced bursts every 2nd volley.',
    color: '#4ADE80',
  },
  {
    id: 'chain-arc',
    name: 'TESLA COILS',
    tag: 'ARC',
    desc: 'Every 3rd hit arcs lightning into a nearby enemy or companion.',
    color: '#FACC15',
  },
  {
    id: 'ricochet-bolts',
    name: 'BORDER BOUNCE',
    tag: 'RICOCHET',
    desc: 'Player shots ricochet once off arena walls at 75% damage.',
    color: '#EC4899',
  },
  {
    id: 'vampire-hull',
    name: 'SOUL SIPHON',
    tag: 'SIPHON',
    desc: 'Restore +1/2 Heart for every 14 enemies destroyed.',
    color: '#38E8FF',
  },
  {
    id: 'graze-magnet',
    name: 'GRAZE CORE',
    tag: 'MAGNET',
    desc: '+40% Graze & pickup magnet radius plus +10% fire rate.',
    color: '#A855F7',
  },
];

export interface ArenaHud {
  hull: number;
  maxHull: number;
  rebornsLeft: number;
  rebornsMax: number;
  score: number;
  credits: number;
  sector: number;
  sectorProgress: number;
  combo: number;
  dashCharge: number; // 0..1
  novaCharge: number; // 0..100
  grazeCount: number;
  companionsBroken: number;
  overdriveTimer: number;
  waveBanner: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossName: string | null;
  bossAbility: string | null;
  bossIntro: BossSpec | null;
  bossEnraged: boolean;
  activeAbilityLabel: string | null;
  determinationUsed: boolean;
  unlockedVariantsCount: number;
  activePerks: { id: RoguePerkId; tag: string; color: string }[];
  perkChoices: RoguePerkSpec[] | null;
  frameStress: number;
  gameOver: boolean;
}

export interface ArenaUpgrades {
  blasterLevel: number;
  fireRateLevel: number;
  thrusterLevel: number;
  hullPlatingLevel: number;
}

interface Star {
  x: number;
  baseX: number;
  y: number;
  size: number;
  speed: number;
  layer: number;
  color: string;
  alpha: number;
}

interface PerspectiveCrater {
  baseX: number;
  y: number;
  sz: number;
}

type BulletKind =
  | 'standard'
  | 'homing'
  | 'boomerang'
  | 'ricochet'
  | 'mine'
  | 'cryo'
  | 'mortar'
  | 'rainbow-trail';

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  color: string;
  w: number;
  h: number;
  dmg: number;
  kind?: BulletKind;
  life?: number;
  bounces?: number;
  age?: number;
  grazed?: boolean;
  piercesLeft?: number;
  piercedTargets?: Set<Enemy>;
  isCounterBolt?: boolean;
  freezeTimer?: number;
  freezeDelay?: number;
  snapOnUnfreeze?: boolean;
  quantumBlink?: boolean;
}

type BossHazardKind =
  | 'artillery-zone'
  | 'acid-pool'
  | 'lava-geyser'
  | 'black-hole'
  | 'pylon-node'
  | 'egg-sac'
  | 'anvil-turret'
  | 'frost-crystal';

interface BossHazard {
  id: number;
  kind: BossHazardKind;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  flash: number;
  telegraph: number;
  maxTelegraph: number;
  life: number;
  maxLife: number;
  fireTimer: number;
  color: string;
  vx?: number;
  vy?: number;
  pairId?: number;
}

interface ArenaLaser {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color: string;
  telegraphTimer: number;
  activeTimer: number;
  maxActive: number;
  anchorBoss?: boolean;
  angle?: number;
  angularVel?: number;
  length?: number;
  reverseAt?: number;
  reversed?: boolean;
}

export type EnemyKind = 'variant' | 'mini' | 'boss';

interface Enemy {
  kind: EnemyKind;
  variant?: EnemyVariantSpec;
  bossSpec?: BossSpec;
  x: number;
  y: number;
  anchorX: number;
  targetY: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  radius: number;
  fireTimer: number;
  abilityTimer: number;
  telegraphTimer: number;
  telegraphX: number;
  phase: number;
  flash: number;
  patternStep: number;
  cloaked: boolean;
  shieldFront: boolean;
  orbitalCount: number;
  animStyle: EnemyAnimStyle;
  matrix: string[];
  palette: Record<string, string>;
  dashState?: 'idle' | 'telegraph' | 'dashing' | 'returning';
  dashTimer?: number;
  dashStartX?: number;
  dashStartY?: number;
  dashTargetX?: number;
  dashTargetY?: number;
  dashChainLeft?: number;
  specialTimer?: number;
  stance?: number;
  gridCol?: number;
}

interface Pickup {
  x: number;
  y: number;
  vy: number;
  kind: 'credit' | 'repair' | 'overdrive';
  value: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  shape?: 'square' | 'spark' | 'diamond' | 'plus';
  drag?: number;
  glow?: boolean;
  hotCore?: boolean;
  shrink?: boolean;
}

interface DashGhost {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

const MINI_MATRIX = [
  '.SS.',
  'SWWS',
  'SCCS',
  '.DD.',
];

const HEART_GHOST = [
  '.CC..CC.',
  'CCCCCCCC',
  'CCCCCCCC',
  '.CCCCCC.',
  '..CCCC..',
  '...CC...',
];

const CYAN_HEART_MATRIX = [
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

function drawAnimatedMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  x: number,
  y: number,
  px: number,
  angle: number,
  flashWhite: boolean,
  palette: Record<string, string>,
  animStyle: EnemyAnimStyle,
  phase: number,
  alpha = 1,
  bank = 0
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 12;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);

  let scaleX = 1 - Math.min(0.24, Math.abs(bank) * 0.22);
  let scaleY = 1;
  let rot = angle + bank * 0.35;
  let jx = 0;
  let jy = 0;

  if (animStyle === 'wing-flap') {
    scaleX *= 0.89 + Math.sin(phase * 3.4) * 0.11;
  } else if (animStyle === 'spin-core') {
    rot += phase * 0.65;
  } else if (animStyle === 'hover-bob') {
    rot += Math.sin(phase * 1.35) * 0.032;
  } else if (animStyle === 'pincer-snap') {
    scaleX *= 1 + Math.max(0, Math.sin(phase * 3.6)) * 0.1;
    scaleY *= 1 - Math.max(0, Math.sin(phase * 3.6)) * 0.05;
  } else if (animStyle === 'pulse-glow') {
    const pulse = 1 + Math.sin(phase * 2.8) * 0.055;
    scaleX *= pulse;
    scaleY *= pulse;
  } else if (animStyle === 'jitter-warp' && Math.sin(phase * 14) > 0.78) {
    jx = (Math.random() - 0.5) * 2.4;
    jy = (Math.random() - 0.5) * 2.0;
  } else if (animStyle === 'helix-sway') {
    rot += Math.sin(phase * 2.2) * 0.16;
  }

  ctx.save();
  ctx.translate(Math.round(x + jx), Math.round(y + jy));
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = alpha;

  for (let r = 0; r < rows; r++) {
    const wave = animStyle === 'segmented-wave' && !flashWhite ? Math.sin(phase * 4 + r * 0.6) * 1.4 : 0;
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = flashWhite ? '#FFFFFF' : palette[ch] ?? '#FFFFFF';
      ctx.fillRect(Math.round(-hw + c * px + wave), Math.round(-hh + r * px), step, step);
    }
  }
  ctx.restore();
}

export class ArenaEngine {
  public paused = false;
  public gameOver = false;
  public bossRush = false;

  public upgrades: ArenaUpgrades = {
    blasterLevel: 1,
    fireRateLevel: 1,
    thrusterLevel: 1,
    hullPlatingLevel: 1,
  };

  private px = ARENA_WIDTH / 2;
  private py = ARENA_HEIGHT * 0.8;
  private pvx = 0;
  private pvy = 0;
  private bank = 0;
  private hull = 12;
  private maxHull = 12;
  private rebornsMax = 2;
  private rebornsUsed = 0;
  private invuln = 0;
  private fireCd = 0;

  private dashCharge = 1;
  private dashTimer = 0;
  private dashVx = 0;
  private dashVy = 0;
  private novaCharge = 0;
  private grazeCount = 0;
  private grazePopupCd = 0;
  private companionsBroken = 0;
  private killSiphonCount = 0;
  private counterBoltCd = 0;
  private overdriveTimer = 0;
  private determinationUsed = false;
  private nyanTrailCd = 0;
  private nyanShotCounter = 0;
  private wingmanShotParity = 0;
  private chainArcHitCounter = 0;
  private chilledTimer = 0;

  private score = 0;
  private credits = 0;
  private combo = 1;
  private comboTimer = 0;
  private sector = 1;

  private waveTotal = 8;
  private waveSpawned = 0;
  private waveKills = 0;
  private spawnTimer = 0;
  private waveClearDelay = 0;
  private pendingPerkAfterBoss = false;
  private pendingPerkWave: number | null = null;
  private perkChoices: RoguePerkSpec[] | null = null;
  private activePerks = new Set<RoguePerkId>();
  private waveBanner: string | null = null;
  private waveBannerTimer = 0;
  private bossIntroSpec: BossSpec | null = null;
  private bossIntroTimer = 0;

  private stars: Star[] = [];
  private craters: PerspectiveCrater[] = [];
  private pHorizZ: number[] = [];
  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private bossHazards: BossHazard[] = [];
  private arenaLasers: ArenaLaser[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private dashGhosts: DashGhost[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private floatingTexts: FloatingText[] = [];
  private lightningArcs: LightningArc[] = [];
  private outerCompanions: OuterCompanion[] = [];
  private outerBeams: OuterBeam[] = [];
  private outerParticles: OuterParticle[] = [];
  private edgeRipples: EdgeRipple[] = [];
  private nextFxId = 1;
  private companionSpawnCd = 4.2;
  private bossSupplyTimer = 11.5;
  private bossEnragedTriggered = false;
  private frameStress = 0;
  private keys = new Set<string>();
  private mouseFire = false;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchFire = false;
  private skinId: SkinId = 'CLASSIC';
  private difficulty: DifficultyMode = 'STANDARD';
  private shakeEnabled = true;
  private autoFire = false;
  private permUpgrades: HubUpgrades = { magnet: 0, hull: 0, fireRate: 0, shield: 0 };
  private runCreditsEarned = 0;
  private runKills = 0;
  private runBosses = 0;
  private syncedCredits = 0;
  private syncedKills = 0;
  private syncedBosses = 0;
  private shakeTime = 0;
  private dyingTimer = 0;
  private muzzleFlashLife = 0;
  private muzzleX = 0;
  private muzzleY = 0;
  private onProgress?: (
    sector: number,
    score: number,
    deltaCoins: number,
    deltaKills: number,
    deltaBosses: number
  ) => void;

  constructor(options?: {
    skinId?: SkinId;
    sfxEnabled?: boolean;
    screenShake?: boolean;
    autoFire?: boolean;
    permUpgrades?: HubUpgrades;
    difficulty?: DifficultyMode;
    bossRush?: boolean;
    onProgress?: (
      sector: number,
      score: number,
      deltaCoins: number,
      deltaKills: number,
      deltaBosses: number
    ) => void;
  }) {
    if (options?.skinId) this.skinId = options.skinId;
    if (typeof options?.sfxEnabled === 'boolean') soundEngine.setEnabled(options.sfxEnabled);
    if (typeof options?.screenShake === 'boolean') this.shakeEnabled = options.screenShake;
    if (typeof options?.autoFire === 'boolean') this.autoFire = options.autoFire;
    if (options?.permUpgrades) this.permUpgrades = { ...options.permUpgrades };
    if (options?.difficulty) this.difficulty = options.difficulty;
    if (typeof options?.bossRush === 'boolean') this.bossRush = options.bossRush;
    this.onProgress = options?.onProgress;
    this.initStars();
    this.reset();
  }

  private initStars() {
    this.stars = Array.from({ length: 78 }, (_, i) => {
      const layer = (i % 3) + 1; // 1..3
      const baseX = 4 + Math.random() * (ARENA_WIDTH - 8);
      return {
        x: baseX,
        baseX,
        y: Math.random() * ARENA_HEIGHT,
        size: layer === 3 ? 2 : 1,
        speed: layer * 68,
        layer,
        color: layer === 3 ? '#A5E1FF' : '#7887A5',
        alpha: layer === 1 ? 0.55 : 0.85,
      };
    });

    this.pHorizZ = Array.from({ length: 10 }, (_, i) => 0.8 + i * 0.34);

    this.craters = Array.from({ length: 6 }, (_, i) => ({
      baseX: 80 + Math.random() * (ARENA_WIDTH - 160),
      y: i * 118 - 70,
      sz: 42 + (i % 3) * 22,
    }));
  }

  public setMuted(m: boolean) {
    soundEngine.setEnabled(!m);
  }

  public setMouseFire(down: boolean) {
    soundEngine.unlock();
    this.mouseFire = down;
  }

  public setTouchMove(x: number, y: number) {
    this.touchMoveX = Math.max(-1, Math.min(1, x));
    this.touchMoveY = Math.max(-1, Math.min(1, y));
  }

  public setTouchFire(down: boolean) {
    soundEngine.unlock();
    this.touchFire = down;
  }

  public configure(options: {
    skinId?: SkinId;
    sfxEnabled?: boolean;
    screenShake?: boolean;
    autoFire?: boolean;
    permUpgrades?: HubUpgrades;
    difficulty?: DifficultyMode;
    bossRush?: boolean;
  }) {
    if (options.skinId) this.skinId = options.skinId;
    if (typeof options.sfxEnabled === 'boolean') soundEngine.setEnabled(options.sfxEnabled);
    if (typeof options.screenShake === 'boolean') this.shakeEnabled = options.screenShake;
    if (typeof options.autoFire === 'boolean') this.autoFire = options.autoFire;
    if (options.permUpgrades) this.permUpgrades = { ...options.permUpgrades };
    if (options.difficulty) this.difficulty = options.difficulty;
    if (typeof options.bossRush === 'boolean') this.bossRush = options.bossRush;
  }

  public reset() {
    this.paused = false;
    this.gameOver = false;
    this.upgrades = {
      blasterLevel: 1,
      fireRateLevel: 1,
      thrusterLevel: 1,
      hullPlatingLevel: 1,
    };
    this.maxHull = 12 + this.permUpgrades.hull * 2;
    this.hull = this.maxHull;
    this.rebornsUsed = 0;
    this.px = ARENA_WIDTH / 2;
    this.py = ARENA_HEIGHT * 0.8;
    this.pvx = 0;
    this.pvy = 0;
    this.bank = 0;
    this.invuln = Math.max(
      this.skinId === 'SUS-10' ? 1.8 : 1.0,
      this.permUpgrades.shield > 0 ? 3.2 : 0,
      this.skinId === 'SOUL-GUARD' ? 2.2 : 0
    );
    this.fireCd = 0;
    this.dashCharge = 1;
    this.dashTimer = 0;
    this.novaCharge = 0;
    this.grazeCount = 0;
    this.grazePopupCd = 0;
    this.companionsBroken = 0;
    this.killSiphonCount = 0;
    this.counterBoltCd = 0;
    this.overdriveTimer = 0;
    this.determinationUsed = false;
    this.nyanTrailCd = 0;
    this.nyanShotCounter = 0;
    this.wingmanShotParity = 0;
    this.chainArcHitCounter = 0;
    this.chilledTimer = 0;

    this.score = 0;
    this.credits = 0;
    this.runCreditsEarned = 0;
    this.runKills = 0;
    this.runBosses = 0;
    this.syncedCredits = 0;
    this.syncedKills = 0;
    this.syncedBosses = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.sector = 1;
    this.pendingPerkAfterBoss = false;
    this.pendingPerkWave = null;
    this.perkChoices = null;
    this.activePerks.clear();
    this.bullets = [];
    this.enemies = [];
    this.bossHazards = [];
    this.arenaLasers = [];
    this.pickups = [];
    this.particles = [];
    this.dashGhosts = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.lightningArcs = [];
    this.outerCompanions = [];
    this.outerBeams = [];
    this.outerParticles = [];
    this.edgeRipples = [];
    this.frameStress = 0;
    this.bossEnragedTriggered = false;
    this.companionSpawnCd = 4.0;
    this.bossSupplyTimer = 14.0;
    this.dyingTimer = 0;
    this.muzzleFlashLife = 0;
    this.bossIntroSpec = null;
    this.bossIntroTimer = 0;
    this.startWave(1);
  }

  private addPopup(x: number, y: number, text: string, color: string) {
    if (this.floatingTexts.length > 14) this.floatingTexts.shift();
    this.floatingTexts.push({
      x: Math.max(42, Math.min(ARENA_WIDTH - 42, x)),
      y: Math.max(42, Math.min(ARENA_HEIGHT - 24, y)),
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  public choosePerk(id: RoguePerkId) {
    if (!this.perkChoices) return;
    this.activePerks.add(id);
    const chosen = this.perkChoices.find((p) => p.id === id);
    this.perkChoices = null;
    const nextWave = this.pendingPerkWave ?? this.sector + 1;
    this.pendingPerkWave = null;
    this.pendingPerkAfterBoss = false;
    soundEngine.playPurchase();
    this.burst(this.px, this.py, chosen?.color ?? '#38E8FF', 18);
    if (chosen) {
      this.addPopup(this.px, this.py - 28, `${chosen.tag} ONLINE`, chosen.color);
    }
    this.startWave(nextWave);
  }

  private openPerkDraft(nextWave: number) {
    const remaining = ROGUE_PERKS.filter((p) => !this.activePerks.has(p.id));
    if (remaining.length === 0) {
      this.pendingPerkAfterBoss = false;
      this.startWave(nextWave);
      return;
    }
    const pool = [...remaining].sort(() => Math.random() - 0.5).slice(0, 3);
    this.perkChoices = pool;
    this.pendingPerkWave = nextWave;
    this.clearKeys();
    soundEngine.playWaveStart();
  }

  private emitEdgeRipple(edge: WallEdge, pos: number, color: string) {
    if (this.edgeRipples.length > 16) this.edgeRipples.shift();
    this.edgeRipples.push({
      id: this.nextFxId++,
      edge,
      pos: Math.max(0.06, Math.min(0.94, pos)),
      life: 0.48,
      maxLife: 0.48,
      color,
    });
  }

  private emitOuterBurst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      const life = 0.25 + Math.random() * 0.3;
      this.outerParticles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 3,
        life,
        maxLife: life,
      });
    }
  }

  public dismissBossIntro() {
    if (this.bossIntroTimer > 0) {
      this.bossIntroTimer = 0;
      this.bossIntroSpec = null;
      soundEngine.playMenuSelect();
    }
  }

  private startWave(waveNum: number) {
    this.sector = waveNum;
    this.waveSpawned = 0;
    this.waveKills = 0;
    this.waveClearDelay = 0;
    this.outerCompanions = [];
    this.outerBeams = [];
    this.bossHazards = [];
    this.arenaLasers = [];
    this.bossEnragedTriggered = false;
    this.companionSpawnCd = 3.6;
    this.bossSupplyTimer = 14.0;

    const isBossWave = this.bossRush || waveNum % 3 === 0;
    this.waveTotal = isBossWave ? 1 : 6 + Math.min(14, waveNum * 2);
    this.spawnTimer = 0.45;

    // SUS-10 Ejection Shield / Soul Guard / Permanent Aegis brief sector grace
    if (
      (isBossWave && (this.skinId === 'SUS-10' || this.permUpgrades.shield > 0)) ||
      this.skinId === 'SOUL-GUARD'
    ) {
      this.invuln = Math.max(this.invuln, 1.5);
    }

    if (isBossWave) {
      const boss = getBossForWave(waveNum, this.bossRush);
      this.bossIntroSpec = boss;
      this.bossIntroTimer = 2.9;
      this.waveBanner = null;
      this.waveBannerTimer = 0;
      this.emitEdgeRipple('top', 0.5, boss.threatColor);
      this.emitEdgeRipple('left', 0.5, boss.accentColor);
      this.emitEdgeRipple('right', 0.5, boss.accentColor);
      soundEngine.playBossIntro(boss.index);
      soundEngine.startBgm('boss');
    } else {
      this.bossIntroSpec = null;
      this.bossIntroTimer = 0;
      const unlockedCount = getEnemyPoolForWave(waveNum).length;
      this.waveBanner =
        waveNum === 1
          ? `WAVE 01 // ${unlockedCount} HOSTILES DETECTED`
          : `WAVE ${String(waveNum).padStart(2, '0')} // ${unlockedCount}/${ENEMY_VARIANTS.length} VARIANTS`;
      this.waveBannerTimer = 2.0;
      this.emitEdgeRipple('top', 0.5, '#38E8FF');
      soundEngine.playWaveStart();
      soundEngine.startBgm('arena');
    }
  }

  public setKey(code: string, down: boolean) {
    if (down) {
      soundEngine.unlock();
      if (this.gameOver) {
        if (code === 'KeyR' && this.rebornsUsed < this.rebornsMax) {
          this.reborn();
        }
        return;
      }
      if (this.perkChoices) {
        if (code === 'Digit1' && this.perkChoices[0]) this.choosePerk(this.perkChoices[0].id);
        else if (code === 'Digit2' && this.perkChoices[1]) this.choosePerk(this.perkChoices[1].id);
        else if (code === 'Digit3' && this.perkChoices[2]) this.choosePerk(this.perkChoices[2].id);
        return;
      }
      if (this.bossIntroTimer > 0 && (code === 'Space' || code === 'Enter')) {
        this.dismissBossIntro();
        return;
      }
      const wasDown = this.keys.has(code);
      this.keys.add(code);
      if (!wasDown && (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE')) {
        this.triggerDash();
      } else if (!wasDown && code === 'KeyQ') {
        this.triggerNova();
      }
    } else {
      this.keys.delete(code);
    }
  }

  public clearKeys() {
    this.keys.clear();
    this.mouseFire = false;
    this.touchFire = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
  }

  public reborn(): boolean {
    if (!this.gameOver || this.rebornsUsed >= this.rebornsMax) return false;
    this.rebornsUsed += 1;
    this.gameOver = false;
    this.dyingTimer = 0;
    this.paused = false;
    this.hull = this.maxHull;
    this.invuln = 2.6;
    this.combo = 1;
    this.chilledTimer = 0;
    this.dashCharge = 1;
    this.px = ARENA_WIDTH / 2;
    this.py = ARENA_HEIGHT * 0.8;
    this.pvx = 0;
    this.pvy = 0;

    this.bullets = this.bullets.filter((b) => b.fromPlayer);
    this.arenaLasers = [];
    this.bossHazards = this.bossHazards.filter(
      (h) => h.kind !== 'artillery-zone' && h.kind !== 'lava-geyser' && h.kind !== 'acid-pool'
    );
    this.outerBeams = [];

    const boss = this.enemies.find((e) => e.kind === 'boss');
    if (boss) {
      boss.hp = Math.min(boss.maxHp, boss.hp + Math.round(boss.maxHp * 0.1));
    }

    this.shockwaves.push(
      {
        x: this.px,
        y: this.py,
        radius: 12,
        maxRadius: 340,
        color: '#38E8FF',
        life: 0.45,
        maxLife: 0.45,
      },
      {
        x: this.px,
        y: this.py,
        radius: 8,
        maxRadius: 220,
        color: '#FFFFFF',
        life: 0.32,
        maxLife: 0.32,
      }
    );
    this.emitEdgeRipple('top', 0.5, '#38E8FF');
    this.emitEdgeRipple('bottom', 0.5, '#38E8FF');
    this.emitEdgeRipple('left', 0.5, '#38E8FF');
    this.emitEdgeRipple('right', 0.5, '#38E8FF');
    this.burst(this.px, this.py, '#38E8FF', 24);
    this.waveBanner = `REBORN // HEARTS RESTORED (${this.rebornsMax - this.rebornsUsed} LEFT)`;
    this.waveBannerTimer = 2.2;
    this.addPopup(this.px, this.py - 28, 'REBORN!', '#38E8FF');
    soundEngine.playDetermination();
    soundEngine.startBgm(boss ? 'boss' : 'arena');
    return true;
  }

  public triggerNova() {
    if (
      this.paused ||
      this.gameOver ||
      this.dyingTimer > 0 ||
      this.bossIntroTimer > 0 ||
      this.perkChoices !== null
    ) {
      return;
    }
    if (this.novaCharge < 100) return;

    this.novaCharge = 0;
    this.invuln = Math.max(this.invuln, 1.15);
    this.frameStress = 1.0;
    if (this.shakeEnabled) this.shakeTime = 0.34;

    this.shockwaves.push(
      {
        x: this.px,
        y: this.py,
        radius: 16,
        maxRadius: 460,
        color: '#38E8FF',
        life: 0.48,
        maxLife: 0.48,
      },
      {
        x: this.px,
        y: this.py,
        radius: 10,
        maxRadius: 320,
        color: '#FACC15',
        life: 0.36,
        maxLife: 0.36,
      }
    );

    this.emitEdgeRipple('top', 0.5, '#38E8FF');
    this.emitEdgeRipple('bottom', 0.5, '#38E8FF');
    this.emitEdgeRipple('left', 0.5, '#FACC15');
    this.emitEdgeRipple('right', 0.5, '#FACC15');

    let cleared = 0;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (!b.fromPlayer) {
        this.burst(b.x, b.y, '#38E8FF', 2);
        this.bullets.splice(i, 1);
        cleared += 1;
      }
    }
    if (cleared > 0) {
      this.score += cleared * 15 * this.combo;
    }

    for (let j = this.enemies.length - 1; j >= 0; j--) {
      const e = this.enemies[j];
      const novaDmg = e.kind === 'boss' ? Math.min(18, Math.max(8, Math.round(e.maxHp * 0.14))) : 12;
      e.hp -= novaDmg;
      e.flash = 0.14;
      this.burst(e.x, e.y, '#38E8FF', 8);
      if (e.hp <= 0) this.killEnemy(j, true);
    }

    for (let h = this.bossHazards.length - 1; h >= 0; h--) {
      const hz = this.bossHazards[h];
      if (hz.maxHp > 0) {
        hz.hp -= 6;
        if (hz.hp <= 0) {
          this.burst(hz.x, hz.y, hz.color, 8);
          this.bossHazards.splice(h, 1);
        }
      }
    }

    for (let k = this.outerCompanions.length - 1; k >= 0; k--) {
      this.damageOuterCompanion(k, 5);
    }
    this.outerBeams = [];

    this.addPopup(this.px, this.py - 28, 'SOUL NOVA!', '#38E8FF');
    soundEngine.playDetermination();
  }

  public triggerDash() {
    if (this.paused || this.gameOver || this.dyingTimer > 0 || this.bossIntroTimer > 0 || this.perkChoices) {
      return;
    }
    if (this.dashCharge < 1 || this.dashTimer > 0) return;

    let ix = 0;
    let iy = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    if (ix === 0 && iy === 0) iy = -1;

    const len = Math.max(1, Math.hypot(ix, iy));
    this.dashVx = (ix / len) * 920;
    this.dashVy = (iy / len) * 920;
    this.dashTimer = 0.17;
    this.invuln = Math.max(this.invuln, 0.42);
    this.chilledTimer = 0; // Dashing breaks Cryo chill!
    this.dashCharge = 0;

    const isArwing = this.skinId === 'ARWING-20';
    soundEngine.playDash(isArwing);
    this.burst(this.px, this.py, isArwing ? '#FACC15' : '#38E8FF', 10);
    this.emitEdgeRipple(
      this.px < ARENA_WIDTH / 2 ? 'left' : 'right',
      this.py / ARENA_HEIGHT,
      isArwing ? '#FACC15' : '#38E8FF'
    );

    // ARWING-20 Special Ability: BARREL ROLL PULSE (120px bullet clear + light graze)
    if (isArwing) {
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 12,
        maxRadius: 120,
        color: '#38E8FF',
        life: 0.3,
        maxLife: 0.3,
      });
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        if (!b.fromPlayer && Math.hypot(b.x - this.px, b.y - this.py) < 120) {
          this.burst(b.x, b.y, '#38E8FF', 2);
          this.bullets.splice(i, 1);
        }
      }
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (Math.hypot(e.x - this.px, e.y - this.py) < 120) {
          e.hp -= 1.5;
          e.flash = 0.1;
          if (e.hp <= 0) this.killEnemy(j, true);
        }
      }
    }
  }

  public getHud(): ArenaHud {
    const boss = this.enemies.find((e) => e.kind === 'boss');
    const skin = getSkinById(this.skinId);

    return {
      hull: this.hull,
      maxHull: this.maxHull,
      rebornsLeft: Math.max(0, this.rebornsMax - this.rebornsUsed),
      rebornsMax: this.rebornsMax,
      score: this.score,
      credits: this.credits,
      sector: this.sector,
      sectorProgress: Math.min(1, this.waveKills / Math.max(1, this.waveTotal)),
      combo: this.combo,
      dashCharge: this.dashCharge,
      novaCharge: Math.round(this.novaCharge),
      grazeCount: this.grazeCount,
      companionsBroken: this.companionsBroken,
      overdriveTimer: this.overdriveTimer,
      waveBanner: this.waveBannerTimer > 0 ? this.waveBanner : null,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bossName: boss?.bossSpec?.name ?? null,
      bossAbility: boss?.bossSpec?.abilityName ?? null,
      bossIntro: this.bossIntroTimer > 0 ? this.bossIntroSpec : null,
      bossEnraged: Boolean(boss && boss.hp < boss.maxHp * 0.5),
      activeAbilityLabel: skin.specialAbility?.name ?? null,
      determinationUsed: this.determinationUsed,
      unlockedVariantsCount: getEnemyPoolForWave(this.sector).length,
      activePerks: Array.from(this.activePerks).map((id) => {
        const spec = ROGUE_PERKS.find((p) => p.id === id)!;
        return { id, tag: spec.tag, color: spec.color };
      }),
      perkChoices: this.perkChoices,
      frameStress: this.frameStress,
      gameOver: this.gameOver,
    };
  }

  public repairHull(cost: number): boolean {
    if (this.credits < cost || this.hull >= this.maxHull) {
      soundEngine.playError();
      return false;
    }
    this.credits -= cost;
    this.hull = Math.min(this.maxHull, this.hull + 4);
    soundEngine.playPickup('repair');
    return true;
  }

  public buyUpgrade(key: keyof ArenaUpgrades, cost: number, maxLevel: number): boolean {
    if (this.credits < cost || this.upgrades[key] >= maxLevel) {
      soundEngine.playError();
      return false;
    }
    this.credits -= cost;
    this.upgrades[key] += 1;
    if (key === 'hullPlatingLevel') {
      this.maxHull += 2;
      this.hull = Math.min(this.maxHull, this.hull + 2);
    }
    soundEngine.playPurchase();
    return true;
  }

  public update(dt: number) {
    const cdt = Math.min(dt, 0.05);
    const warpMult = this.dashTimer > 0 ? 3.2 : this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1.45 : 1.0;
    const parallaxX = (ARENA_WIDTH * 0.5 - this.px) * 0.1;
    const terrainSpd =
      58 + Math.max(0, Math.min(28, -this.pvy * 0.08)) + (this.dashTimer > 0 ? 64 : 0);

    for (let i = 0; i < this.pHorizZ.length; i++) {
      let z = this.pHorizZ[i] - terrainSpd * 0.014 * cdt;
      if (z <= 0.8) z += 3.4;
      this.pHorizZ[i] = z;
    }

    for (const cr of this.craters) {
      cr.y += terrainSpd * 0.9 * cdt;
      if (cr.y >= ARENA_HEIGHT + 60) {
        cr.y = -cr.sz - 20;
        cr.baseX = 80 + Math.random() * (ARENA_WIDTH - 160);
      }
    }

    for (const s of this.stars) {
      s.y += s.speed * warpMult * cdt;
      if (s.y > ARENA_HEIGHT) {
        s.y = -4;
        s.baseX = 4 + Math.random() * (ARENA_WIDTH - 8);
      }
      s.x = s.baseX + parallaxX * (s.layer * 0.35);
    }

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - cdt);
    if (this.frameStress > 0) this.frameStress = Math.max(0, this.frameStress - cdt * 1.4);
    if (this.muzzleFlashLife > 0) this.muzzleFlashLife = Math.max(0, this.muzzleFlashLife - cdt);
    if (this.waveBannerTimer > 0) this.waveBannerTimer = Math.max(0, this.waveBannerTimer - cdt);

    for (let i = this.edgeRipples.length - 1; i >= 0; i--) {
      this.edgeRipples[i].life -= cdt;
      if (this.edgeRipples[i].life <= 0) this.edgeRipples.splice(i, 1);
    }
    for (let i = this.outerParticles.length - 1; i >= 0; i--) {
      const op = this.outerParticles[i];
      op.x += op.vx * cdt;
      op.y += op.vy * cdt;
      op.life -= cdt;
      if (op.life <= 0) this.outerParticles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 26 * cdt;
      ft.life -= cdt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= cdt;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }

    if (this.paused || this.gameOver || this.perkChoices !== null) return;

    // Dramatic Boss Introduction pause sequence
    if (this.bossIntroTimer > 0) {
      this.bossIntroTimer = Math.max(0, this.bossIntroTimer - cdt);
      if (this.bossIntroTimer <= 0) {
        this.bossIntroSpec = null;
      }
      return;
    }

    // Play 1.25s skin-unique death animation before showing Game Over modal
    if (this.dyingTimer > 0) {
      this.dyingTimer = Math.max(0, this.dyingTimer - cdt);
      this.updateParticles(cdt);
      this.updateBullets(cdt);
      if (this.dyingTimer <= 0) {
        this.gameOver = true;
        soundEngine.stopBgm();
        this.flushProgress(this.sector);
      }
      return;
    }

    if (this.invuln > 0) this.invuln -= cdt;
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - cdt);
    if (this.chilledTimer > 0) this.chilledTimer = Math.max(0, this.chilledTimer - cdt);
    if (this.comboTimer > 0) {
      this.comboTimer -= cdt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    // Recharge Soul Dash
    if (this.dashCharge < 1 && this.dashTimer <= 0) {
      const rechargeRate = 0.72 + (this.upgrades.thrusterLevel - 1) * 0.14;
      this.dashCharge = Math.min(1, this.dashCharge + rechargeRate * cdt);
    }

    // Crisp 8-Way Strafe Controls (+ analog touch support)
    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    const iMag = Math.hypot(ix, iy);
    if (iMag > 1) {
      ix /= iMag;
      iy /= iMag;
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= cdt;
      this.pvx = this.dashVx;
      this.pvy = this.dashVy;
      this.dashGhosts.push({
        x: this.px,
        y: this.py,
        life: 0.24,
        maxLife: 0.24,
      });
    } else {
      const chillMult = this.chilledTimer > 0 ? 0.65 : 1.0;
      const maxSpd = 340 * (1 + (this.upgrades.thrusterLevel - 1) * 0.11) * chillMult;
      if (ix !== 0 || iy !== 0) {
        this.pvx += (ix * maxSpd - this.pvx) * Math.min(1, cdt * 16);
        this.pvy += (iy * maxSpd - this.pvy) * Math.min(1, cdt * 16);
      } else {
        this.pvx *= Math.max(0, 1 - 12 * cdt);
        this.pvy *= Math.max(0, 1 - 12 * cdt);
      }
    }

    this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + this.pvx * cdt));
    this.py = Math.max(64, Math.min(ARENA_HEIGHT - 36, this.py + this.pvy * cdt));

    const targetBank = Math.max(-0.26, Math.min(0.26, (this.pvx / 340) * 0.24));
    this.bank += (targetBank - this.bank) * Math.min(1, cdt * 14);

    for (let i = this.dashGhosts.length - 1; i >= 0; i--) {
      this.dashGhosts[i].life -= cdt;
      if (this.dashGhosts[i].life <= 0) this.dashGhosts.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= cdt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      } else {
        sw.radius = 12 + (sw.maxRadius - 12) * (1 - sw.life / sw.maxLife);
      }
    }

    // NYAN-50 Special Ability: Light Rainbow Spark Trail (rebalanced)
    if (this.skinId === 'NYAN-50') {
      this.nyanTrailCd -= cdt;
      if (this.nyanTrailCd <= 0 && (Math.hypot(this.pvx, this.pvy) > 65 || this.dashTimer > 0)) {
        this.nyanTrailCd = 0.13;
        const col = RAINBOW_FLAME_COLORS[Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length)];
        this.bullets.push({
          x: this.px,
          y: this.py + 16,
          vx: (Math.random() - 0.5) * 20,
          vy: 140,
          fromPlayer: true,
          color: col,
          w: 6,
          h: 6,
          dmg: 0.4,
          kind: 'rainbow-trail',
          life: 0.4,
        });
      }
    }

    // Skin-unique downward thruster exhaust particles
    const activeSkin = getSkinById(this.skinId);
    const activeFx = getSkinFx(activeSkin);
    if (Math.random() < (activeSkin.rainbowThrust ? 0.92 : 0.7)) {
      if (activeSkin.rainbowThrust) {
        const band = Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length);
        const lat = (band - 2.5) * 3.1;
        this.particles.push({
          x: this.px + lat,
          y: this.py + 18,
          vx: (Math.random() - 0.5) * 14,
          vy: 145 + Math.random() * 55,
          color: RAINBOW_FLAME_COLORS[band],
          size: 3,
          life: 0.28,
          maxLife: 0.28,
        });
      } else {
        const lat = (Math.random() - 0.5) * 12 * activeFx.flame.spread;
        this.particles.push({
          x: this.px + lat,
          y: this.py + 17,
          vx: (Math.random() - 0.5) * 18,
          vy: 135 + Math.random() * 55,
          color: Math.random() < 0.6 ? activeFx.flame.primary : activeFx.flame.secondary,
          size: activeFx.flame.particleShape === 'bar' ? 4 : 3,
          life: 0.22,
          maxLife: 0.22,
        });
      }
    }

    if (this.grazePopupCd > 0) this.grazePopupCd -= cdt;
    if (this.counterBoltCd > 0) this.counterBoltCd -= cdt;

    // Fire upward on AUTO-FIRE, SPACE, Mouse Hold, or Touch Fire
    this.fireCd -= cdt;
    if ((this.autoFire || this.keys.has('Space') || this.mouseFire || this.touchFire) && this.fireCd <= 0) {
      this.fireWeapons();
      const odMult = this.overdriveTimer > 0 ? 1.28 : 1;
      const magnetRateMult = this.activePerks.has('graze-magnet') ? 1.1 : 1;
      const permRateMult = 1 + this.permUpgrades.fireRate * 0.06;
      const rate =
        6.2 * (1 + (this.upgrades.fireRateLevel - 1) * 0.14) * odMult * magnetRateMult * permRateMult;
      this.fireCd = 1 / rate;
    }

    // Wave Spawner
    if (this.waveSpawned < this.waveTotal) {
      this.spawnTimer -= cdt;
      const maxActive = Math.min(10, 4 + Math.floor(this.sector * 0.7));
      if (this.spawnTimer <= 0 && this.enemies.length < maxActive) {
        this.spawnWaveEnemy();
        this.waveSpawned += 1;
        const isBossWave = this.bossRush || this.sector % 3 === 0;
        this.spawnTimer = isBossWave
          ? 999
          : Math.max(0.38, (this.difficulty === 'VOID-HARD' ? 0.65 : 0.85) - this.sector * 0.02);
      }
    } else if (this.enemies.length === 0) {
      this.waveClearDelay += cdt;
      if (this.waveClearDelay >= 1.1) {
        if (this.pendingPerkAfterBoss) {
          this.openPerkDraft(this.sector + 1);
        } else {
          this.startWave(this.sector + 1);
        }
      }
    }

    this.updateEnemies(cdt);
    this.updateBossHazardsAndLasers(cdt);
    this.updateBoxBreakers(cdt);
    this.updateBullets(cdt);
    this.updatePickups(cdt);
    this.updateParticles(cdt);
  }

  private distPointToSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  private lerpAngle(from: number, to: number, t: number): number {
    let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return from + diff * Math.min(1, Math.max(0, t));
  }

  private updateBoxBreakers(dt: number) {
    const bulletMult = this.difficulty === 'VOID-HARD' ? 1.06 : 0.88;
    const safeDt = Math.max(0.001, dt);

    for (let i = this.outerBeams.length - 1; i >= 0; i--) {
      const bm = this.outerBeams[i];
      bm.life -= dt;
      if (!bm.isTelegraph && this.dyingTimer <= 0) {
        if (this.distPointToSegment(this.px, this.py, bm.x1, bm.y1, bm.x2, bm.y2) < 9) {
          this.hitPlayer();
        }
      }
      if (bm.life <= 0) {
        this.outerBeams.splice(i, 1);
      }
    }

    for (let i = this.outerCompanions.length - 1; i >= 0; i--) {
      const c = this.outerCompanions[i];
      c.phase += dt * 3.0;
      if (c.recoil > 0) c.recoil = Math.max(0, c.recoil - dt * 4);
      if (c.flash > 0) c.flash = Math.max(0, c.flash - dt);

      if (c.state === 'entering') {
        c.progress = Math.min(1, c.progress + dt / c.enterDur);
        const u = 1 - Math.pow(1 - c.progress, 3); // cubic ease-out glide
        const omt = 1 - u;
        const nextX = omt * omt * c.startX + 2 * omt * u * c.ctrlX + u * u * c.targetX;
        const nextY = omt * omt * c.startY + 2 * omt * u * c.ctrlY + u * u * c.targetY;

        c.vx = (nextX - c.x) / safeDt;
        c.vy = (nextY - c.y) / safeDt;
        c.x = nextX;
        c.y = nextY;

        if (!c.fixedAngle) {
          c.aimAngle = Math.atan2(this.py - c.y, this.px - c.x);
        }

        const flightAng = Math.hypot(c.vx, c.vy) > 15 ? Math.atan2(c.vy, c.vx) : c.aimAngle;
        const aimBlend = Math.min(1, Math.max(0, (c.progress - 0.45) / 0.5));
        const desiredHeading = this.lerpAngle(flightAng, c.aimAngle, aimBlend);
        const prevHeading = c.heading;
        c.heading = this.lerpAngle(c.heading, desiredHeading, dt * 12);

        let hDiff = ((c.heading - prevHeading + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (hDiff < -Math.PI) hDiff += Math.PI * 2;
        const targetBank = Math.max(-0.9, Math.min(0.9, (hDiff / safeDt) * 0.12));
        c.bank += (targetBank - c.bank) * Math.min(1, dt * 10);

        // Directional thruster exhaust behind tail
        if (Math.random() < 0.65) {
          const tailA = c.heading + Math.PI;
          const jitter = (Math.random() - 0.5) * 0.35;
          this.outerParticles.push({
            x: c.x + Math.cos(tailA) * 14,
            y: c.y + Math.sin(tailA) * 14,
            vx: Math.cos(tailA + jitter) * (95 + Math.random() * 55),
            vy: Math.sin(tailA + jitter) * (95 + Math.random() * 55),
            color: Math.random() < 0.35 ? '#FFFFFF' : c.accentColor,
            size: 2.5,
            life: 0.24,
            maxLife: 0.24,
          });
        }

        if (c.progress >= 1) {
          c.x = c.targetX;
          c.y = c.targetY;
          c.vx = 0;
          c.vy = 0;
          c.state = 'telegraph';
          c.stateTimer = c.telegraphMax;
          this.emitEdgeRipple(
            c.edge,
            c.edge === 'left' || c.edge === 'right' ? c.y / ARENA_HEIGHT : c.x / ARENA_WIDTH,
            c.color
          );
          if (c.weaponKind === 'beam') {
            const endX = c.x + Math.cos(c.aimAngle) * 900;
            const endY = c.y + Math.sin(c.aimAngle) * 900;
            this.outerBeams.push({
              id: this.nextFxId++,
              x1: c.x,
              y1: c.y,
              x2: endX,
              y2: endY,
              color: c.color,
              life: c.telegraphMax,
              maxLife: c.telegraphMax,
              width: 10,
              isTelegraph: true,
            });
          }
          soundEngine.playEnemyAbility(c.weaponKind === 'beam' ? 'laser' : 'split');
        }
      } else if (c.state === 'telegraph') {
        // Gentle aerodynamic micro-hover instead of freezing dead still (locked steady when charging a sniper beam)
        const hoverScale = c.weaponKind === 'beam' ? 0 : 1.0;
        const desiredX = c.targetX + Math.cos(c.phase * 0.9) * 3.5 * hoverScale;
        const desiredY = c.targetY + Math.sin(c.phase * 1.4) * 4.5 * hoverScale;
        const prevX = c.x;
        const prevY = c.y;
        c.x += (desiredX - c.x) * Math.min(1, dt * 8);
        c.y += (desiredY - c.y) * Math.min(1, dt * 8);
        c.vx = (c.x - prevX) / safeDt;
        c.vy = (c.y - prevY) / safeDt;

        if (!c.fixedAngle && c.weaponKind !== 'beam') {
          c.aimAngle = this.lerpAngle(c.aimAngle, Math.atan2(this.py - c.y, this.px - c.x), dt * 9);
        }
        c.heading = this.lerpAngle(c.heading, c.aimAngle, dt * 10);
        c.bank += (0 - c.bank) * Math.min(1, dt * 8);

        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          this.fireOuterCompanionWeapon(c, bulletMult);
          c.state = 'firing';
          c.stateTimer = 0.4;
          c.recoil = 1;
        }
      } else if (c.state === 'firing') {
        c.heading = this.lerpAngle(c.heading, c.aimAngle, dt * 10);
        c.bank += (0 - c.bank) * Math.min(1, dt * 8);
        c.stateTimer -= dt;
        if (c.stateTimer <= 0) {
          c.state = 'exiting';
          c.progress = 0;
          c.stateTimer = c.exitDur;
        }
      } else {
        // Smooth curved peel-away bank offscreen
        c.progress = Math.min(1, c.progress + dt / c.exitDur);
        const u = c.progress * c.progress * (0.35 + 0.65 * c.progress); // accelerate smoothly away
        const omt = 1 - u;
        const nextX = omt * omt * c.targetX + 2 * omt * u * c.exitCtrlX + u * u * c.exitX;
        const nextY = omt * omt * c.targetY + 2 * omt * u * c.exitCtrlY + u * u * c.exitY;

        c.vx = (nextX - c.x) / safeDt;
        c.vy = (nextY - c.y) / safeDt;
        c.x = nextX;
        c.y = nextY;

        if (Math.hypot(c.vx, c.vy) > 12) {
          const prevHeading = c.heading;
          c.heading = this.lerpAngle(c.heading, Math.atan2(c.vy, c.vx), dt * 10);
          let hDiff = ((c.heading - prevHeading + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (hDiff < -Math.PI) hDiff += Math.PI * 2;
          const targetBank = Math.max(-0.9, Math.min(0.9, (hDiff / safeDt) * 0.14));
          c.bank += (targetBank - c.bank) * Math.min(1, dt * 10);
        }

        if (Math.random() < 0.7) {
          const tailA = c.heading + Math.PI;
          this.outerParticles.push({
            x: c.x + Math.cos(tailA) * 14,
            y: c.y + Math.sin(tailA) * 14,
            vx: Math.cos(tailA) * 120 + (Math.random() - 0.5) * 35,
            vy: Math.sin(tailA) * 120 + (Math.random() - 0.5) * 35,
            color: c.accentColor,
            size: 2.5,
            life: 0.22,
            maxLife: 0.22,
          });
        }

        if (c.progress >= 1) {
          this.outerCompanions.splice(i, 1);
        }
      }
    }
  }

  private fireOuterCompanionWeapon(c: OuterCompanion, bulletMult: number) {
    const posNorm = c.edge === 'left' || c.edge === 'right' ? c.y / ARENA_HEIGHT : c.x / ARENA_WIDTH;
    this.emitEdgeRipple(c.edge, posNorm, c.color);
    this.emitOuterBurst(c.x, c.y, c.color, 10);
    this.frameStress = Math.max(this.frameStress, 0.48);

    const a = c.aimAngle;
    const shoot = (ang: number, spd: number, kind: BulletKind, color: string, size = 7, life?: number) => {
      this.bullets.push({
        x: c.x + Math.cos(ang) * 14,
        y: c.y + Math.sin(ang) * 14,
        vx: Math.cos(ang) * spd * bulletMult,
        vy: Math.sin(ang) * spd * bulletMult,
        fromPlayer: false,
        color,
        w: size,
        h: size,
        dmg: 1,
        kind,
        bounces: kind === 'ricochet' ? 2 : 0,
        life,
      });
    };

    switch (c.weaponKind) {
      case 'beam': {
        this.outerBeams.push({
          id: this.nextFxId++,
          x1: c.x,
          y1: c.y,
          x2: c.x + Math.cos(a) * 900,
          y2: c.y + Math.sin(a) * 900,
          color: c.color,
          life: 0.28,
          maxLife: 0.28,
          width: 11,
          isTelegraph: false,
        });
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'fan': {
        for (const off of [-0.22, 0, 0.22]) {
          shoot(a + off, 210, 'standard', c.color, 7);
        }
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'homing': {
        shoot(a - 0.14, 155, 'homing', c.color, 8, 2.8);
        shoot(a + 0.14, 155, 'homing', c.accentColor, 8, 2.8);
        soundEngine.playEnemyAbility('gravity');
        break;
      }
      case 'scythe': {
        for (const off of [-0.18, 0.18]) {
          shoot(a + off, 195, 'boomerang', c.color, 8, 3.2);
        }
        soundEngine.playEnemyAbility('warp');
        break;
      }
      case 'ricochet': {
        for (const off of [-0.16, 0.16]) {
          shoot(a + off, 225, 'ricochet', c.color, 7);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
      case 'mortar': {
        shoot(a, 165, 'mortar', c.color, 10, 1.35);
        soundEngine.playEnemyAbility('mine');
        break;
      }
      case 'cryo': {
        shoot(a, 185, 'cryo', c.color, 9, 1.25);
        soundEngine.playEnemyAbility('shield');
        break;
      }
      case 'hatch': {
        // Fast ambush drone flies in straight from outside the border!
        const spawnX = Math.max(24, Math.min(ARENA_WIDTH - 24, c.x));
        const spawnY = Math.max(24, Math.min(ARENA_HEIGHT - 24, c.y));
        if (this.enemies.length < 5) {
          this.spawnMiniShard(spawnX, spawnY, c.color, c.x < ARENA_WIDTH / 2 ? 1 : -1);
        }
        shoot(a, 190, 'standard', c.accentColor, 6);
        soundEngine.playEnemyAbility('split');
        break;
      }
      case 'hydra-stream': {
        for (const off of [-0.24, -0.08, 0.08, 0.24]) {
          shoot(a + off, 175, 'standard', c.color, 6);
        }
        soundEngine.playEnemyAbility('mine');
        break;
      }
      case 'prism': {
        const cols = ['#EF4444', '#FACC15', '#38E8FF', '#EC4899'];
        for (let k = 0; k < 4; k++) {
          shoot(a + (k - 1.5) * 0.17, 195, 'ricochet', cols[k], 7);
        }
        soundEngine.playEnemyAbility('laser');
        break;
      }
    }
  }

  private spawnBossCompanionWave(boss: BossSpec, enraged: boolean) {
    const app = getCompanionAppearance(boss);
    const sig = boss.signature;

    const addComp = (
      edge: WallEdge,
      along: number, // 0..600 along that edge
      weaponKind: OuterCompanion['weaponKind'],
      fixedHorizontalOrVertical = false
    ) => {
      const distOut = 46;
      const offOut = 215;
      // Sweep inward on an angled flank trajectory and peel away outward cleanly
      const flankDir = along < ARENA_WIDTH / 2 ? -1 : 1;
      const entrySweep = flankDir * 115;
      const exitSweep = -flankDir * 135;
      let startX = 0;
      let startY = 0;
      let targetX = 0;
      let targetY = 0;
      let ctrlX = 0;
      let ctrlY = 0;
      let exitX = 0;
      let exitY = 0;
      let exitCtrlX = 0;
      let exitCtrlY = 0;

      if (edge === 'left') {
        startX = -offOut;
        startY = along + entrySweep;
        targetX = -distOut;
        targetY = along;
        ctrlX = -distOut - 95;
        ctrlY = along + entrySweep * 0.25;
        exitX = -offOut - 20;
        exitY = along + exitSweep;
        exitCtrlX = -distOut - 80;
        exitCtrlY = along + exitSweep * 0.35;
      } else if (edge === 'right') {
        startX = ARENA_WIDTH + offOut;
        startY = along + entrySweep;
        targetX = ARENA_WIDTH + distOut;
        targetY = along;
        ctrlX = ARENA_WIDTH + distOut + 95;
        ctrlY = along + entrySweep * 0.25;
        exitX = ARENA_WIDTH + offOut + 20;
        exitY = along + exitSweep;
        exitCtrlX = ARENA_WIDTH + distOut + 80;
        exitCtrlY = along + exitSweep * 0.35;
      } else if (edge === 'top') {
        startX = along + entrySweep;
        startY = -offOut;
        targetX = along;
        targetY = -distOut;
        ctrlX = along + entrySweep * 0.25;
        ctrlY = -distOut - 95;
        exitX = along + exitSweep;
        exitY = -offOut - 20;
        exitCtrlX = along + exitSweep * 0.35;
        exitCtrlY = -distOut - 80;
      } else {
        startX = along + entrySweep;
        startY = ARENA_HEIGHT + offOut;
        targetX = along;
        targetY = ARENA_HEIGHT + distOut;
        ctrlX = along + entrySweep * 0.25;
        ctrlY = ARENA_HEIGHT + distOut + 95;
        exitX = along + exitSweep;
        exitY = ARENA_HEIGHT + offOut + 20;
        exitCtrlX = along + exitSweep * 0.35;
        exitCtrlY = ARENA_HEIGHT + distOut + 80;
      }

      const aimAngle = fixedHorizontalOrVertical
        ? edge === 'left'
          ? 0
          : edge === 'right'
          ? Math.PI
          : edge === 'top'
          ? Math.PI / 2
          : -Math.PI / 2
        : Math.atan2(this.py - targetY, this.px - targetX);

      const initialHeading = Math.atan2(ctrlY - startY, ctrlX - startX);

      this.outerCompanions.push({
        id: this.nextFxId++,
        signature: sig,
        edge,
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        targetX,
        targetY,
        startX,
        startY,
        ctrlX,
        ctrlY,
        exitX,
        exitY,
        exitCtrlX,
        exitCtrlY,
        progress: 0,
        enterDur: 0.62,
        exitDur: 0.72,
        aimAngle,
        heading: initialHeading,
        bank: 0,
        fixedAngle: fixedHorizontalOrVertical,
        state: 'entering',
        stateTimer: 0.62,
        telegraphMax: enraged ? 0.92 : 1.12,
        phase: Math.random() * Math.PI * 2,
        recoil: 0,
        color: boss.threatColor,
        accentColor: boss.accentColor,
        animStyle: app.animStyle,
        matrix: app.matrix,
        palette: app.palette,
        hp: enraged ? 7 : 5,
        maxHp: enraged ? 7 : 5,
        flash: 0,
        weaponKind,
      });
    };

    const safePy = Math.max(160, Math.min(ARENA_HEIGHT - 75, this.py));
    const safePx = Math.max(85, Math.min(ARENA_WIDTH - 85, this.px));

    switch (sig) {
      case 'vortex-ring':
        addComp('left', safePy - 70, 'fan');
        addComp('right', safePy + 50, 'fan');
        break;
      case 'corona-flare':
        addComp('left', 120, 'beam');
        addComp('right', 120, 'beam');
        break;
      case 'cryo-shatter':
        addComp('left', 220, 'cryo');
        addComp('right', 220, 'cryo');
        break;
      case 'chrono-blink':
        addComp(Math.random() < 0.5 ? 'left' : 'right', safePy, 'beam');
        addComp('top', safePx, 'fan');
        break;
      case 'siege-mortar':
        addComp('left', safePy, 'beam', true);
        if (enraged) addComp('right', Math.max(160, safePy - 110), 'beam', true);
        break;
      case 'hydra-stream':
        addComp('left', 240, 'hydra-stream');
        addComp('right', 360, 'hydra-stream');
        break;
      case 'phantom-scythe':
        addComp('left', safePy - 40, 'scythe');
        addComp('right', safePy - 40, 'scythe');
        break;
      case 'tesla-ricochet':
        addComp('left', 190, 'ricochet');
        addComp('right', 190, 'ricochet');
        if (enraged) addComp('top', 300, 'ricochet');
        break;
      case 'swarm-hatch':
        addComp('left', 140, 'hatch');
        addComp('right', 140, 'hatch');
        break;
      case 'prism-cross':
        addComp('left', 260, 'prism');
        addComp('right', 260, 'prism');
        break;
      case 'bastion-orbs':
        addComp('left', safePy - 50, 'fan');
        addComp('right', safePy + 30, 'fan');
        break;
      case 'magma-cluster':
        addComp('left', 430, 'mortar');
        addComp('right', 430, 'mortar');
        break;
      case 'glitch-grid':
        addComp('left', safePy, 'beam', true);
        addComp('top', safePx, 'beam', true);
        break;
      case 'valkyrie-dive':
        addComp('left', 150, 'fan');
        addComp('right', 150, 'fan');
        break;
      case 'singularity-pull':
        addComp('left', 300, 'homing');
        addComp('right', 300, 'homing');
        break;
      case 'eclipse-spiral':
        addComp('top', 140, 'scythe');
        addComp('top', 460, 'scythe');
        break;
      case 'paradox-cage':
        addComp('left', safePy, 'beam', true);
        addComp('right', Math.max(170, safePy - 105), 'beam', true);
        break;
      case 'starforge-turret':
        addComp('top', 150, 'hatch');
        addComp('right', 250, 'fan');
        break;
      case 'kraken-lash':
        addComp('left', 260, 'hydra-stream');
        addComp('right', 380, 'hydra-stream');
        break;
      case 'soul-shatter':
        addComp('left', safePy, 'beam');
        addComp('right', safePy, 'prism');
        addComp('bottom', safePx, 'homing');
        break;
    }
  }

  private damageOuterCompanion(idx: number, dmg: number) {
    const c = this.outerCompanions[idx];
    if (!c) return;
    c.hp -= dmg;
    c.flash = 0.08;
    this.emitOuterBurst(c.x, c.y, '#FFFFFF', 4);
    if (c.hp <= 0) {
      const dead = c;
      this.outerCompanions.splice(idx, 1);
      this.companionsBroken += 1;
      this.emitOuterBurst(dead.x, dead.y, '#FACC15', 18);
      this.emitEdgeRipple(
        dead.edge,
        dead.edge === 'left' || dead.edge === 'right' ? dead.y / ARENA_HEIGHT : dead.x / ARENA_WIDTH,
        '#FACC15'
      );
      // Cancel any active telegraph laser attached to this companion
      for (let b = this.outerBeams.length - 1; b >= 0; b--) {
        const bm = this.outerBeams[b];
        if (bm.isTelegraph && Math.hypot(bm.x1 - dead.x, bm.y1 - dead.y) < 34) {
          this.outerBeams.splice(b, 1);
        }
      }
      // Drop bonus credit or clutch cyan heart flying inside the arena
      const dropX = Math.max(32, Math.min(ARENA_WIDTH - 32, dead.x));
      const dropY = Math.max(48, Math.min(ARENA_HEIGHT - 80, dead.y));
      const dropHeart = this.hull < this.maxHull * 0.7 && Math.random() < 0.45;
      this.pickups.push({
        x: dropX,
        y: dropY,
        vy: 54,
        kind: dropHeart ? 'repair' : 'credit',
        value: dropHeart ? 2 : 80 + this.sector * 8,
        life: 12,
      });
      this.score += 650 * this.combo;
      this.novaCharge = Math.min(100, this.novaCharge + 14);
      this.addPopup(dropX, dropY, dropHeart ? 'COUNTER! +HEART' : 'COUNTER! +CR', dropHeart ? '#38E8FF' : '#FACC15');
      soundEngine.playEnemyKill(3);
    } else {
      soundEngine.playEnemyHit();
    }
  }

  private fireWeapons() {
    const hasPierce = this.activePerks.has('piercing-bolts');
    const hasBounce = this.activePerks.has('ricochet-bolts');
    const odSpeedMult = this.overdriveTimer > 0 ? 1.15 : 1;
    const spd = 700 * (hasPierce ? 1.1 : 1) * odSpeedMult;
    const isNyan = this.skinId === 'NYAN-50';
    let nyanBonus = 0;
    if (isNyan) {
      this.nyanShotCounter = (this.nyanShotCounter + 1) % 3;
      if (this.nyanShotCounter === 0) nyanBonus = 1;
    }
    const lv = this.upgrades.blasterLevel + nyanBonus;
    const skin = getSkinById(this.skinId);
    const fireFx = getSkinFx(skin).fire;

    this.muzzleFlashLife = 0.09;
    this.muzzleX = this.px;
    this.muzzleY = this.py - 18;
    this.emitMuzzleSparks(this.muzzleX, this.muzzleY, -Math.PI / 2, fireFx.primary, 4, 175);

    const add = (offX: number, spread: number, color: string, dmg = 1, offY = -14) => {
      const a = -Math.PI / 2 + spread;
      this.bullets.push({
        x: this.px + offX,
        y: this.py + offY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        fromPlayer: true,
        color,
        w: 4,
        h: 12,
        dmg,
        piercesLeft: hasPierce ? 1 : 0,
        piercedTargets: hasPierce ? new Set() : undefined,
        bounces: hasBounce ? 1 : 0,
      });
    };

    if (lv <= 1) {
      add(-7, 0, fireFx.primary, 1.0);
      add(7, 0, fireFx.secondary, 1.0);
    } else if (lv === 2) {
      add(-9, -0.07, isNyan ? RAINBOW_FLAME_COLORS[0] : fireFx.primary, 0.82);
      add(0, 0, isNyan ? RAINBOW_FLAME_COLORS[2] : fireFx.core, 0.86);
      add(9, 0.07, isNyan ? RAINBOW_FLAME_COLORS[4] : fireFx.secondary, 0.82);
    } else if (lv === 3) {
      add(-12, -0.11, isNyan ? RAINBOW_FLAME_COLORS[0] : fireFx.secondary, 0.68);
      add(-4, -0.02, isNyan ? RAINBOW_FLAME_COLORS[2] : fireFx.primary, 0.72);
      add(4, 0.02, isNyan ? RAINBOW_FLAME_COLORS[3] : fireFx.primary, 0.72);
      add(12, 0.11, isNyan ? RAINBOW_FLAME_COLORS[5] : fireFx.secondary, 0.68);
    } else {
      add(-14, -0.15, isNyan ? RAINBOW_FLAME_COLORS[0] : fireFx.secondary, 0.6);
      add(-7, -0.05, isNyan ? RAINBOW_FLAME_COLORS[1] : fireFx.primary, 0.64);
      add(0, 0, isNyan ? RAINBOW_FLAME_COLORS[2] : fireFx.core, 0.68);
      add(7, 0.05, isNyan ? RAINBOW_FLAME_COLORS[4] : fireFx.primary, 0.64);
      add(14, 0.15, isNyan ? RAINBOW_FLAME_COLORS[5] : fireFx.secondary, 0.6);
    }

    // Wingman Pods Rogue Perk: twin synced bursts every 2nd volley
    if (this.activePerks.has('wingman-drones')) {
      this.wingmanShotParity = (this.wingmanShotParity + 1) % 2;
      if (this.wingmanShotParity === 0) {
        add(-26, 0, '#4ADE80', 0.55, 0);
        add(26, 0, '#4ADE80', 0.55, 0);
      }
    }

    // 4th-Wall Counter-Bolt: lining up with an outside Left/Right/Bottom companion fires a cross-border counter shot!
    if (this.outerCompanions.length > 0 && this.counterBoltCd <= 0) {
      const aligned = this.outerCompanions.find(
        (c) =>
          (c.edge === 'left' && Math.abs(this.py - c.y) < 72) ||
          (c.edge === 'right' && Math.abs(this.py - c.y) < 72) ||
          (c.edge === 'bottom' && Math.abs(this.px - c.x) < 72)
      );
      if (aligned) {
        this.counterBoltCd = 0.2;
        const ang = Math.atan2(aligned.y - this.py, aligned.x - this.px);
        this.bullets.push({
          x: this.px + Math.cos(ang) * 14,
          y: this.py + Math.sin(ang) * 14,
          vx: Math.cos(ang) * 760,
          vy: Math.sin(ang) * 760,
          fromPlayer: true,
          color: '#38E8FF',
          w: 6,
          h: 12,
          dmg: 1.4,
          isCounterBolt: true,
        });
      }
    }

    soundEngine.playPlayerFire(fireFx.pitchStart, fireFx.pitchEnd, fireFx.wave, lv);
  }

  private spawnWaveEnemy() {
    const isBoss = this.bossRush || this.sector % 3 === 0;
    if (isBoss) {
      const bossSpec = getBossForWave(this.sector, this.bossRush);
      const bossHp = Math.round(
        (bossSpec.baseHp + this.sector * 12) * (this.difficulty === 'VOID-HARD' ? 1.22 : 1)
      );
      this.enemies.push({
        kind: 'boss',
        bossSpec,
        x: ARENA_WIDTH / 2,
        y: -52,
        anchorX: ARENA_WIDTH / 2,
        targetY: 112,
        vx: 95,
        vy: 0,
        hp: bossHp,
        maxHp: bossHp,
        radius: bossSpec.radius,
        fireTimer: 1.0,
        abilityTimer: 2.2,
        telegraphTimer: 0,
        telegraphX: ARENA_WIDTH / 2,
        phase: 0,
        flash: 0,
        patternStep: 0,
        cloaked: false,
        shieldFront: false,
        orbitalCount: bossSpec.signature === 'bastion-orbs' ? 4 : 0,
        animStyle: bossSpec.animStyle,
        matrix: bossSpec.matrix,
        palette: bossSpec.palette,
        dashState: 'idle',
        dashTimer: 0,
        specialTimer: 2.5,
        stance: 0,
        gridCol: 1,
      });
      return;
    }

    const pool = getEnemyPoolForWave(this.sector);
    // Bias toward newer unlocked enemy variants so each wave introduces fresh abilities
    const newer = pool.filter((e) => e.unlockWave >= Math.max(1, this.sector - 3));
    const chosenPool = newer.length > 0 && Math.random() < 0.65 ? newer : pool;
    const variant = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    const hp = Math.round(
      variant.baseHp * (1 + (this.sector - 1) * 0.12) * (this.difficulty === 'VOID-HARD' ? 1.15 : 1)
    );
    const laneX = 56 + Math.random() * (ARENA_WIDTH - 112);
    const targetY =
      variant.movePattern === 'sine-dive'
        ? ARENA_HEIGHT + 40
        : variant.movePattern === 'fortress-anchor'
        ? 85 + Math.random() * 55
        : 92 + Math.random() * 140;

    this.enemies.push({
      kind: 'variant',
      variant,
      x: laneX,
      y: -30,
      anchorX: laneX,
      targetY,
      vx: (Math.random() < 0.5 ? -1 : 1) * variant.speed,
      vy: variant.speed,
      hp,
      maxHp: hp,
      radius: variant.radius,
      fireTimer: 0.65 + Math.random() * 0.75,
      abilityTimer: 2.2 + Math.random() * 1.4,
      telegraphTimer: 0,
      telegraphX: laneX,
      phase: Math.random() * Math.PI * 2,
      flash: 0,
      patternStep: 0,
      cloaked: false,
      shieldFront: variant.ability === 'frontal-shield',
      orbitalCount: variant.ability === 'orbital-guard' ? 2 : 0,
      animStyle: variant.animStyle,
      matrix: variant.matrix,
      palette: variant.palette,
    });
  }

  private spawnMiniShard(x: number, y: number, color: string, vxSign: number) {
    this.enemies.push({
      kind: 'mini',
      x,
      y,
      anchorX: x,
      targetY: y + 40,
      vx: vxSign * 145,
      vy: 135,
      hp: 2,
      maxHp: 2,
      radius: 9,
      fireTimer: 0.9,
      abilityTimer: 99,
      telegraphTimer: 0,
      telegraphX: x,
      phase: Math.random() * Math.PI * 2,
      flash: 0.1,
      patternStep: 0,
      cloaked: false,
      shieldFront: false,
      orbitalCount: 0,
      animStyle: 'spin-core',
      matrix: MINI_MATRIX,
      palette: { W: '#FFFFFF', S: color, C: '#FACC15', D: '#1E293B' },
    });
  }

  private fireEnemyPattern(e: Enemy, bulletMult: number) {
    const ability = e.variant?.ability ?? 'aimed-shot';
    const col = e.variant?.bulletColor ?? '#38E8FF';
    const tier = e.variant?.tier ?? 1;
    const baseA = tier >= 3 ? this.leadAngleToPlayer(e.x, e.y, 230 * bulletMult, 0.65) : Math.atan2(this.py - e.y, this.px - e.x);

    switch (ability) {
      case 'aimed-shot': {
        this.bullets.push({
          x: e.x,
          y: e.y + 8,
          vx: Math.cos(baseA) * 220 * bulletMult,
          vy: Math.sin(baseA) * 220 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 6,
          h: 6,
          dmg: 1,
        });
        break;
      }
      case 'radial-bloom': {
        for (let k = 0; k < 6; k++) {
          const a = e.phase + (k / 6) * Math.PI * 2;
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 155 * bulletMult,
            vy: Math.sin(a) * 155 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      case 'triple-fan':
      case 'frontal-shield':
      case 'orbital-guard':
      case 'splitter': {
        for (let s = -1; s <= 1; s++) {
          const a = baseA + s * 0.24;
          this.bullets.push({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 205 * bulletMult,
            vy: Math.sin(a) * 205 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 7,
            dmg: 1,
          });
        }
        break;
      }
      case 'spiral-stream': {
        e.patternStep += 1;
        for (let arm = 0; arm < 2; arm++) {
          const a = e.patternStep * 0.45 + arm * Math.PI;
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 175 * bulletMult,
            vy: Math.sin(a) * 175 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      case 'homing-orb': {
        this.bullets.push({
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(baseA) * 165 * bulletMult,
          vy: Math.sin(baseA) * 165 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 8,
          h: 8,
          dmg: 1,
          kind: 'homing',
          life: 2.8,
        });
        break;
      }
      case 'mine-layer': {
        soundEngine.playEnemyAbility('mine');
        this.bullets.push({
          x: e.x,
          y: e.y + 12,
          vx: (Math.random() - 0.5) * 35,
          vy: 55,
          fromPlayer: false,
          color: col,
          w: 9,
          h: 9,
          dmg: 1,
          kind: 'mine',
          life: 2.2,
        });
        break;
      }
      case 'boomerang-arc': {
        for (const side of [-1, 1]) {
          this.bullets.push({
            x: e.x + side * 8,
            y: e.y + 8,
            vx: side * 195 * bulletMult,
            vy: 140 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 7,
            h: 7,
            dmg: 1,
            kind: 'boomerang',
            life: 3.0,
          });
        }
        break;
      }
      case 'ricochet-orb': {
        const a = baseA + (Math.random() - 0.5) * 0.5;
        this.bullets.push({
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(a) * 235 * bulletMult,
          vy: Math.sin(a) * 235 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 7,
          h: 7,
          dmg: 1,
          kind: 'ricochet',
          bounces: 2,
        });
        break;
      }
      case 'cryo-burst': {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 160 * bulletMult,
            vy: Math.sin(a) * 160 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
            kind: 'cryo',
          });
        }
        break;
      }
      case 'cross-nova': {
        const rot = e.patternStep++ % 2 === 0 ? 0 : Math.PI / 4;
        for (let k = 0; k < 4; k++) {
          const a = rot + (k * Math.PI) / 2;
          this.bullets.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * 210 * bulletMult,
            vy: Math.sin(a) * 210 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 12,
            dmg: 1,
          });
        }
        break;
      }
      case 'mortar-cluster': {
        this.bullets.push({
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(baseA) * 170 * bulletMult,
          vy: Math.sin(baseA) * 170 * bulletMult,
          fromPlayer: false,
          color: col,
          w: 9,
          h: 9,
          dmg: 1,
          kind: 'mortar',
          life: 0.95,
        });
        break;
      }
      case 'twin-rail': {
        for (const side of [-10, 10]) {
          this.bullets.push({
            x: e.x + side,
            y: e.y + 12,
            vx: 0,
            vy: 340 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 5,
            h: 15,
            dmg: 1,
          });
        }
        break;
      }
      case 'chain-bolt': {
        for (const off of [-0.35, 0, 0.35]) {
          const a = baseA + off;
          this.bullets.push({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 265 * bulletMult,
            vy: Math.sin(a) * 265 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 5,
            h: 13,
            dmg: 1,
            kind: 'ricochet',
            bounces: 1,
          });
        }
        break;
      }
      case 'cloak-ambush':
      case 'regen-siphon':
      case 'gravity-vortex': {
        for (let s = -1; s <= 1; s++) {
          const a = baseA + s * 0.2;
          this.bullets.push({
            x: e.x,
            y: e.y + 10,
            vx: Math.cos(a) * 195 * bulletMult,
            vy: Math.sin(a) * 195 * bulletMult,
            fromPlayer: false,
            color: col,
            w: 6,
            h: 6,
            dmg: 1,
          });
        }
        break;
      }
      default:
        break;
    }

    this.emitMuzzleSparks(e.x, e.y + 8, baseA, col, 3, 145);
  }

  private spawnBossLaser(opts: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    color: string;
    telegraph: number;
    active: number;
    anchorBoss?: boolean;
    angle?: number;
    angularVel?: number;
    length?: number;
    reverseAt?: number;
  }) {
    this.arenaLasers.push({
      id: this.nextFxId++,
      x1: opts.x1,
      y1: opts.y1,
      x2: opts.x2,
      y2: opts.y2,
      width: opts.width,
      color: opts.color,
      telegraphTimer: opts.telegraph,
      activeTimer: opts.active,
      maxActive: opts.active,
      anchorBoss: opts.anchorBoss,
      angle: opts.angle,
      angularVel: opts.angularVel,
      length: opts.length,
      reverseAt: opts.reverseAt,
      reversed: false,
    });
  }

  private leadAngleToPlayer(x: number, y: number, bulletSpeed: number, lead = 0.72): number {
    const dist = Math.hypot(this.px - x, this.py - y);
    const t = Math.min(0.85, dist / Math.max(120, bulletSpeed));
    const tx = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + this.pvx * t * lead));
    const ty = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + this.pvy * t * lead));
    return Math.atan2(ty - y, tx - x);
  }

  private spawnStasisRingAroundPlayer(
    count: number,
    radius: number,
    color: string,
    freezeTime = 0.78,
    bulletMult = 1
  ) {
    const cx = Math.max(radius + 20, Math.min(ARENA_WIDTH - radius - 20, this.px));
    const cy = Math.max(radius + 54, Math.min(ARENA_HEIGHT - radius - 20, this.py));
    const rot = Math.random() * Math.PI * 2;
    const gapIdx = Math.floor(Math.random() * count);
    for (let k = 0; k < count; k++) {
      if (k === gapIdx) continue;
      const a = rot + (k / count) * Math.PI * 2;
      const bx = cx + Math.cos(a) * radius;
      const by = cy + Math.sin(a) * radius;
      const inA = Math.atan2(cy - by, cx - bx);
      this.bullets.push({
        x: bx,
        y: by,
        vx: Math.cos(inA) * 205 * bulletMult,
        vy: Math.sin(inA) * 205 * bulletMult,
        fromPlayer: false,
        color,
        w: 7,
        h: 10,
        dmg: 1,
        kind: 'standard',
        freezeDelay: 0.04,
        freezeTimer: freezeTime,
        snapOnUnfreeze: true,
      });
    }
    this.shockwaves.push({
      x: cx,
      y: cy,
      radius: radius * 0.4,
      maxRadius: radius + 16,
      color,
      life: 0.35,
      maxLife: 0.35,
    });
  }

  private fireBossPattern(e: Enemy, bulletMult: number) {
    const boss = e.bossSpec;
    if (!boss) return;
    const enraged = e.hp < e.maxHp * 0.5;
    const sig = boss.signature;
    const baseA = Math.atan2(this.py - e.y, this.px - e.x);
    e.patternStep = (e.patternStep + 1) % 3;

    const shoot = (
      x: number,
      y: number,
      ang: number,
      spd: number,
      color: string,
      kind: BulletKind = 'standard',
      w = 7,
      h = 7,
      life?: number,
      extra?: Partial<Bullet>
    ) => {
      this.bullets.push({
        x,
        y,
        vx: Math.cos(ang) * spd * bulletMult,
        vy: Math.sin(ang) * spd * bulletMult,
        fromPlayer: false,
        color,
        w,
        h,
        dmg: 1,
        kind,
        bounces: kind === 'ricochet' ? 1 : 0,
        life,
        ...extra,
      });
      if (Math.random() < 0.7) {
        this.emitMuzzleSparks(x, y, ang, color, 1, 130);
      }
    };

    switch (sig) {
      case 'vortex-ring': {
        // Rotating gate ring + predictive Void Spear every 2nd volley
        const cnt = enraged ? 11 : 9;
        const skipIdx = Math.floor(e.phase * 1.7) % cnt;
        const skipIdx2 = (skipIdx + 1) % cnt;
        for (let k = 0; k < cnt; k++) {
          if (k === skipIdx || k === skipIdx2) continue;
          const col = (e.stance ?? 0) === 0 ? boss.threatColor : boss.accentColor;
          shoot(e.x, e.y + 8, e.phase * 0.55 + (k / cnt) * Math.PI * 2, 165, col);
        }
        if (e.patternStep !== 0) {
          const spearA = this.leadAngleToPlayer(e.x, e.y + 12, 260 * bulletMult, 0.75);
          shoot(e.x, e.y + 12, spearA, 260, '#FFFFFF', 'standard', 7, 14);
        }
        e.fireTimer = enraged ? 1.02 : 1.28;
        break;
      }
      case 'corona-flare': {
        // Tight predictive sun-spark burst + flanking flare bolts between cross-lasers
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 240 * bulletMult, 0.72);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 14, leadA + f * 0.19, 235, f === 0 ? '#FFFFFF' : '#FB923C', 'standard', 7, 13);
        }
        if (enraged || e.patternStep === 1) {
          const rot = e.phase * 0.7;
          for (let k = 0; k < 4; k++) {
            shoot(e.x, e.y + 10, rot + (k / 4) * Math.PI * 2, 175, '#FACC15', 'standard', 6, 12);
          }
        }
        e.fireTimer = enraged ? 0.94 : 1.18;
        break;
      }
      case 'cryo-shatter': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 200 * bulletMult, 0.65);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 12, leadA + f * 0.32, 180, boss.threatColor, 'cryo', 9, 9, 1.05);
        }
        if (enraged && e.patternStep === 2) {
          shoot(e.x, e.y + 14, leadA, 275, '#FFFFFF', 'standard', 6, 16);
        }
        e.fireTimer = enraged ? 1.05 : 1.32;
        break;
      }
      case 'chrono-blink': {
        // Corner teleport + player-surrounding stasis ring OR aimed chrono blades
        const corners = [
          { x: 115, y: 96 },
          { x: 485, y: 96 },
          { x: 300, y: 142 },
          { x: 140, y: 185 },
          { x: 460, y: 185 },
        ];
        if (e.patternStep === 1) {
          const pick = corners[Math.floor(Math.random() * corners.length)];
          this.burst(e.x, e.y, boss.accentColor, 10);
          e.x = pick.x;
          e.y = pick.y;
          e.targetY = pick.y;
          this.burst(e.x, e.y, boss.threatColor, 10);
          soundEngine.playEnemyAbility('warp');
          this.spawnStasisRingAroundPlayer(enraged ? 7 : 6, 132, boss.threatColor, enraged ? 0.68 : 0.78, bulletMult);
        } else {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 210 * bulletMult, 0.68);
          const arcCount = enraged ? 5 : 4;
          for (let k = 0; k < arcCount; k++) {
            const off = (k - (arcCount - 1) / 2) * 0.24;
            shoot(e.x, e.y + 12, leadA + off, 195, boss.threatColor, 'standard', 7, 11, undefined, {
              freezeDelay: 0.24,
              freezeTimer: 0.72,
              snapOnUnfreeze: true,
            });
          }
        }
        e.fireTimer = enraged ? 1.22 : 1.5;
        break;
      }
      case 'siege-mortar': {
        // High-velocity twin/triple predictive railguns + mortar shell
        const railA = this.leadAngleToPlayer(e.x, e.y + 18, 325 * bulletMult, 0.78);
        if (enraged) {
          for (let f = -1; f <= 1; f++) {
            shoot(e.x + f * 18, e.y + 18, railA + f * 0.11, 325, boss.accentColor, 'standard', 6, 16);
          }
        } else {
          for (const side of [-24, 24]) {
            shoot(e.x + side, e.y + 18, railA, 315, boss.accentColor, 'standard', 6, 15);
          }
        }
        shoot(e.x, e.y + 14, baseA, 155, boss.threatColor, 'mortar', 10, 10, 0.98);
        e.fireTimer = enraged ? 1.02 : 1.28;
        break;
      }
      case 'hydra-stream': {
        // Criss-crossing Double-Helix Venom Ribbons + central predictive fang
        for (const side of [-1, 1]) {
          const helixA = Math.PI / 2 + Math.sin(e.phase * 2.4) * 0.44 * side;
          shoot(e.x + side * 24, e.y + 14, helixA, 195, side < 0 ? boss.threatColor : boss.accentColor, 'standard', 7, 10);
        }
        if (e.patternStep === 1 || enraged) {
          const fangA = this.leadAngleToPlayer(e.x, e.y + 14, 245 * bulletMult, 0.7);
          shoot(e.x, e.y + 14, fangA, 245, '#FFFFFF', 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 0.76 : 0.96;
        break;
      }
      case 'phantom-scythe': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 220 * bulletMult, 0.65);
        for (const side of [-1, 1]) {
          shoot(e.x + side * 20, e.y + 12, leadA + side * 0.45, 205, boss.threatColor, 'boomerang', 8, 8, 2.35);
        }
        e.fireTimer = enraged ? 0.98 : 1.25;
        break;
      }
      case 'tesla-ricochet': {
        // Fast bank-shot lightning zaps aimed cleanly at side angles + direct lead bolt
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 235 * bulletMult, 0.72);
        shoot(e.x, e.y + 12, leadA, 235, '#FFFFFF', 'standard', 6, 13);
        for (const bankOff of [-0.62, 0.62]) {
          shoot(e.x, e.y + 12, baseA + bankOff, 215, '#38E8FF', 'ricochet', 7, 7, undefined, { bounces: 2 });
        }
        if (enraged) {
          for (const bankOff of [-0.3, 0.3]) {
            shoot(e.x, e.y + 12, baseA + bankOff, 215, '#FACC15', 'ricochet', 7, 7, undefined, { bounces: 2 });
          }
        }
        e.fireTimer = enraged ? 1.06 : 1.32;
        break;
      }
      case 'swarm-hatch': {
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 14, baseA + side * 0.014, 162, boss.threatColor, 'homing', 8, 8, 2.0);
        }
        if (e.patternStep === 2) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 225 * bulletMult, 0.65);
          shoot(e.x, e.y + 14, leadA, 225, '#FACC15', 'standard', 7, 11);
        }
        e.fireTimer = enraged ? 1.08 : 1.34;
        break;
      }
      case 'prism-cross': {
        const cols = ['#EF4444', '#FACC15', '#4ADE80', '#38E8FF', '#EC4899'];
        const count = enraged ? 5 : 4;
        for (let k = 0; k < count; k++) {
          shoot(e.x, e.y, e.phase * 0.72 + (k / count) * Math.PI * 2, 180, cols[k], 'ricochet', 6, 11, undefined, {
            bounces: 2,
          });
        }
        if (e.patternStep === 0) {
          const leadA = this.leadAngleToPlayer(e.x, e.y, 235 * bulletMult, 0.7);
          shoot(e.x, e.y, leadA, 235, '#FFFFFF', 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 1.04 : 1.3;
        break;
      }
      case 'bastion-orbs': {
        // Alternating 5-way / 4-way shockwave + predictive center lance
        const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 215 * bulletMult, 0.7);
        const odd = e.patternStep % 2 === 0;
        const spreadCount = odd ? 5 : 4;
        for (let k = 0; k < spreadCount; k++) {
          const off = (k - (spreadCount - 1) / 2) * 0.24;
          shoot(e.x, e.y + 16, leadA + off, 205, k % 2 === 0 ? boss.threatColor : boss.accentColor);
        }
        e.fireTimer = enraged ? 0.96 : 1.22;
        break;
      }
      case 'magma-cluster': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 165 * bulletMult, 0.6);
        for (const side of [-24, 24]) {
          shoot(e.x + side, e.y + 16, leadA + side * 0.011, 155, boss.threatColor, 'mortar', 10, 10, 1.0);
        }
        if (enraged) {
          shoot(e.x, e.y + 16, leadA, 235, '#FEF08A', 'standard', 7, 13);
        }
        e.fireTimer = enraged ? 1.04 : 1.32;
        break;
      }
      case 'glitch-grid': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 255 * bulletMult, 0.7);
        for (const colOffset of [-32, 0, 32]) {
          shoot(e.x + colOffset, e.y + 14, colOffset === 0 ? leadA : Math.PI / 2, colOffset === 0 ? 255 : 240, boss.threatColor, 'standard', 5, 13);
        }
        e.fireTimer = enraged ? 0.94 : 1.22;
        break;
      }
      case 'valkyrie-dive': {
        // Tight V-chevron lances + horizontal cross-bolts at turnaround edges
        for (let f = -2; f <= 2; f++) {
          shoot(
            e.x + f * 12,
            e.y + 12 + Math.abs(f) * 5,
            Math.PI / 2 + f * 0.13,
            245,
            Math.abs(f) % 2 === 0 ? '#FFFFFF' : boss.threatColor,
            'standard',
            5,
            15
          );
        }
        if (Math.abs(e.vx) < 75 || enraged) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 10, 260 * bulletMult, 0.72);
          shoot(e.x, e.y + 10, leadA, 260, boss.accentColor, 'standard', 6, 14);
        }
        e.fireTimer = enraged ? 0.68 : 0.86;
        break;
      }
      case 'singularity-pull': {
        for (let arm = 0; arm < 2; arm++) {
          for (let s = 0; s < 3; s++) {
            const a = e.phase + arm * Math.PI + s * 0.24;
            shoot(e.x, e.y, a, 165, arm === 0 ? boss.threatColor : boss.accentColor);
          }
        }
        if (enraged && e.patternStep === 1) {
          const leadA = this.leadAngleToPlayer(e.x, e.y, 235 * bulletMult, 0.68);
          shoot(e.x, e.y, leadA, 235, '#F472B6', 'standard', 7, 13);
        }
        e.fireTimer = enraged ? 0.98 : 1.25;
        break;
      }
      case 'eclipse-spiral': {
        if ((e.stance ?? 0) === 0) {
          // Solar Surge: 3-shot predictive golden sniper flares
          const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 250 * bulletMult, 0.75);
          for (let f = -1; f <= 1; f++) {
            shoot(e.x, e.y + 14, leadA + f * 0.16, 245, f === 0 ? '#FFFFFF' : '#FACC15', 'standard', 6, 14);
          }
          e.fireTimer = enraged ? 0.76 : 0.96;
        } else {
          // Total Eclipse: counter-rotating 5-petal crimson blood wheel
          const dir = e.patternStep % 2 === 0 ? 1 : -1;
          for (let k = 0; k < 5; k++) {
            shoot(
              e.x,
              e.y,
              dir * e.phase * 0.95 + (k / 5) * Math.PI * 2,
              168,
              k % 2 === 0 ? '#EF4444' : '#FCA5A5',
              'standard',
              7,
              7
            );
          }
          e.fireTimer = enraged ? 0.56 : 0.72;
        }
        break;
      }
      case 'paradox-cage': {
        const leadA = this.leadAngleToPlayer(e.x, e.y + 12, 220 * bulletMult, 0.7);
        for (let f = -1; f <= 1; f++) {
          shoot(e.x, e.y + 12, leadA + f * 0.25, 215, boss.threatColor, 'ricochet', 7, 10, undefined, {
            quantumBlink: true,
          });
        }
        e.fireTimer = enraged ? 0.98 : 1.24;
        break;
      }
      case 'starforge-turret': {
        const odd = e.patternStep % 2 === 0;
        const n = odd ? 5 : 4;
        const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 210 * bulletMult, 0.65);
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * 0.23;
          shoot(e.x, e.y + 14, leadA + off, 200, '#FACC15', 'standard', 7, 11);
        }
        e.fireTimer = enraged ? 0.95 : 1.22;
        break;
      }
      case 'kraken-lash': {
        for (const side of [-28, 28]) {
          const lashA = Math.PI / 2 + Math.sin(e.phase * 2.2) * 0.45 * Math.sign(side);
          shoot(e.x + side, e.y + 16, lashA, 200, boss.threatColor);
        }
        if (e.patternStep === 1) {
          shoot(e.x, e.y + 18, Math.PI / 2, 78, boss.accentColor, 'mine', 9, 9, 2.0);
        } else if (enraged) {
          const leadA = this.leadAngleToPlayer(e.x, e.y + 16, 240 * bulletMult, 0.7);
          shoot(e.x, e.y + 16, leadA, 240, '#FFFFFF', 'standard', 6, 13);
        }
        e.fireTimer = enraged ? 0.82 : 1.06;
        break;
      }
      case 'soul-shatter': {
        const stance = e.stance ?? 0;
        if (stance === 0) {
          // 4th-Wall Fracture ricochet ring + predictive Omega Lance
          for (let k = 0; k < 8; k++) {
            shoot(e.x, e.y, e.phase + (k / 8) * Math.PI * 2, 185, k % 2 === 0 ? '#38E8FF' : '#EC4899', 'ricochet');
          }
          const lanceA = this.leadAngleToPlayer(e.x, e.y + 10, 285 * bulletMult, 0.78);
          shoot(e.x, e.y + 10, lanceA, 285, '#FFFFFF', 'standard', 7, 16);
          e.fireTimer = enraged ? 0.86 : 1.06;
        } else if (stance === 1) {
          // Soul Stasis: player-surrounding freeze gate ring!
          this.spawnStasisRingAroundPlayer(enraged ? 8 : 7, 134, '#38E8FF', enraged ? 0.66 : 0.76, bulletMult);
          e.fireTimer = enraged ? 1.18 : 1.42;
        } else {
          // Omega Storm: dual spirals + predictive homing seekers
          for (const arm of [0, Math.PI]) {
            shoot(e.x, e.y, e.phase * 1.25 + arm, 175, '#EC4899', 'standard', 7, 7);
            shoot(e.x, e.y, -e.phase * 1.25 + arm + Math.PI / 2, 175, '#38E8FF', 'standard', 7, 7);
          }
          if (e.patternStep === 1) {
            const leadA = this.leadAngleToPlayer(e.x, e.y + 14, 165 * bulletMult, 0.6);
            shoot(e.x - 24, e.y + 14, leadA - 0.22, 165, '#FACC15', 'homing', 8, 8, 2.0);
            shoot(e.x + 24, e.y + 14, leadA + 0.22, 165, '#FACC15', 'homing', 8, 8, 2.0);
          }
          e.fireTimer = enraged ? 0.6 : 0.76;
        }
        break;
      }
    }

    soundEngine.tone(260, 140, 0.05, 'square', 0.018);
  }

  private updateEnemies(dt: number) {
    const bulletMult = this.difficulty === 'VOID-HARD' ? 1.14 : 0.96;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.flash > 0) e.flash -= dt;
      e.phase += dt * 2.6;

      if (e.kind === 'boss' && e.bossSpec) {
        const sig = e.bossSpec.signature;
        const enraged = e.hp < e.maxHp * 0.5;
        let customMoved = false;

        // Custom Boss Movement & Unique Signature Mechanics
        if (sig === 'phantom-scythe') {
          e.dashTimer = (e.dashTimer ?? 0) - dt;
          if (e.dashState === 'telegraph') {
            customMoved = true;
            e.vx *= 0.85;
            e.vy *= 0.85;
            if ((e.dashTimer ?? 0) <= 0) {
              e.dashState = 'dashing';
              e.dashTimer = 0.36;
              e.dashStartX = e.x;
              e.dashStartY = e.y;
              soundEngine.playDash(false);
            }
          } else if (e.dashState === 'dashing') {
            customMoved = true;
            const prog = 1 - Math.max(0, (e.dashTimer ?? 0) / 0.36);
            const sx = e.dashStartX ?? e.x;
            const sy = e.dashStartY ?? e.y;
            const tx = e.dashTargetX ?? this.px;
            const ty = e.dashTargetY ?? 430;
            const nx = sx + (tx - sx) * prog;
            const ny = sy + (ty - sy) * prog;
            e.vx = (nx - e.x) / Math.max(0.001, dt);
            e.vy = (ny - e.y) / Math.max(0.001, dt);
            e.x = nx;
            e.y = ny;
            if ((e.dashTimer ?? 0) <= 0) {
              for (const side of [-1, 1]) {
                this.bullets.push({
                  x: e.x,
                  y: e.y,
                  vx: side * 205 * bulletMult,
                  vy: 95 * bulletMult,
                  fromPlayer: false,
                  color: e.bossSpec.threatColor,
                  w: 8,
                  h: 8,
                  dmg: 1,
                  kind: 'boomerang',
                  life: 2.35,
                });
              }
              if ((e.dashChainLeft ?? 0) > 0) {
                e.dashChainLeft = (e.dashChainLeft ?? 1) - 1;
                e.dashState = 'telegraph';
                e.dashTimer = 0.42;
                e.dashTargetX = Math.max(60, Math.min(ARENA_WIDTH - 60, this.px + this.pvx * 0.2));
                e.dashTargetY = Math.max(250, Math.min(ARENA_HEIGHT - 105, this.py));
                soundEngine.playEnemyAbility('laser');
              } else {
                e.dashState = 'returning';
                e.dashTimer = 0.52;
              }
            }
          } else if (e.dashState === 'returning') {
            customMoved = true;
            const prog = 1 - Math.max(0, (e.dashTimer ?? 0) / 0.52);
            const tx = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.5) * 140;
            const ty = e.targetY;
            e.x += (tx - e.x) * Math.min(1, dt * 6);
            e.y += (ty - e.y) * Math.min(1, dt * 6);
            if (prog >= 1 || (e.dashTimer ?? 0) <= 0) {
              e.dashState = 'idle';
              e.specialTimer = enraged ? 3.1 : 4.0;
            }
          } else if (e.y >= e.targetY - 12) {
            e.specialTimer = (e.specialTimer ?? 3.8) - dt;
            if ((e.specialTimer ?? 0) <= 0) {
              e.dashState = 'telegraph';
              e.dashTimer = 0.62;
              e.dashChainLeft = enraged ? 1 : 0;
              e.dashTargetX = Math.max(65, Math.min(ARENA_WIDTH - 65, this.px + this.pvx * 0.18));
              e.dashTargetY = Math.max(250, Math.min(ARENA_HEIGHT - 115, this.py - 18));
              e.cloaked = false;
              soundEngine.playEnemyAbility('laser');
            }
          }
        }

        if (!customMoved) {
          if (e.y < e.targetY - 2 && sig !== 'chrono-blink') {
            const desiredVy = Math.max(48, (e.targetY - e.y) * 2.2);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 6);
            e.vx += (0 - e.vx) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
            e.x += e.vx * dt;
          } else if (sig === 'glitch-grid') {
            // Snaps across 4 digital columns
            const cols = [90, 230, 370, 510];
            const gx = cols[e.gridCol ?? 1];
            e.vx = (gx - e.x) * 8;
            e.x += e.vx * dt;
            e.y += (e.targetY - e.y) * Math.min(1, dt * 6);
          } else if (sig === 'valkyrie-dive') {
            // Wide supersonic lateral bombing passes diving low across mid-arena
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.78) * 225;
            const desiredY = 175 + Math.sin(e.phase * 1.56) * 76;
            e.vx += ((desiredX - e.x) * 4.5 - e.vx) * Math.min(1, dt * 8);
            e.vy += ((desiredY - e.y) * 4.5 - e.vy) * Math.min(1, dt * 8);
            e.x = Math.max(58, Math.min(ARENA_WIDTH - 58, e.x + e.vx * dt));
            e.y += e.vy * dt;
          } else if (sig === 'hydra-stream') {
            // Tight S-curve serpentine slither
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.88) * 185;
            const desiredY = e.targetY + Math.cos(e.phase * 1.76) * 30;
            e.vx += ((desiredX - e.x) * 4.2 - e.vx) * Math.min(1, dt * 7);
            e.vy += ((desiredY - e.y) * 4.2 - e.vy) * Math.min(1, dt * 7);
            e.x = Math.max(66, Math.min(ARENA_WIDTH - 66, e.x + e.vx * dt));
            e.y += e.vy * dt;
          } else if (sig === 'chrono-blink') {
            // Hover steadily at teleported anchor
            e.vx *= Math.max(0, 1 - dt * 6);
            e.vy *= Math.max(0, 1 - dt * 6);
            e.y += (e.targetY - e.y) * Math.min(1, dt * 5);
          } else {
            const speedMult = sig === 'bastion-orbs' || sig === 'siege-mortar' ? 0.62 : 1.0;
            const ampX = sig === 'swarm-hatch' ? 115 : 168;
            const desiredX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.44 * speedMult) * ampX;
            const desiredY = e.targetY + Math.sin(e.phase * 0.88 * speedMult) * 20;
            e.vx += ((desiredX - e.x) * 3.8 - e.vx) * Math.min(1, dt * 6.5);
            e.vy += ((desiredY - e.y) * 3.8 - e.vy) * Math.min(1, dt * 6.5);
            e.x = Math.max(76, Math.min(ARENA_WIDTH - 76, e.x + e.vx * dt));
            e.y += e.vy * dt;
          }
        }

        // Boss Signature Special Timers & Passive Effects
        if (e.y >= e.targetY - 14) {
          e.specialTimer = (e.specialTimer ?? 2.8) - dt;

          if (sig === 'vortex-ring') {
            // Alternating inward pull & outward push tide every 3.2s
            if ((e.specialTimer ?? 0) <= 0) {
              e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
              e.specialTimer = enraged ? 2.8 : 3.3;
              this.shockwaves.push({
                x: e.x,
                y: e.y,
                radius: 20,
                maxRadius: 210,
                color: e.stance === 1 ? e.bossSpec.accentColor : e.bossSpec.threatColor,
                life: 0.4,
                maxLife: 0.4,
              });
              soundEngine.playEnemyAbility('gravity');
            }
            const dx = e.x - this.px;
            const dy = e.y - this.py;
            const dist = Math.max(45, Math.hypot(dx, dy));
            const tide = (e.stance ?? 0) === 0 ? 28 : -24;
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * tide * dt));
            this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * tide * dt));
          } else if (sig === 'corona-flare' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.8 : 4.6;
            const baseRot = Math.random() * Math.PI;
            const angVel = (Math.random() < 0.5 ? 1 : -1) * (enraged ? 0.72 : 0.52);
            const laserOffsets = enraged ? [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3] : [0, Math.PI / 2];
            for (const off of laserOffsets) {
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 11,
                color: '#FACC15',
                telegraph: 0.75,
                active: 2.35,
                anchorBoss: true,
                angle: baseRot + off,
                angularVel: angVel,
                length: 640,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'cryo-shatter' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.3 : 4.0;
            if (this.bossHazards.filter((h) => h.kind === 'frost-crystal').length < 2) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'frost-crystal',
                x: 90 + Math.random() * (ARENA_WIDTH - 180),
                y: 260 + Math.random() * 190,
                radius: 15,
                hp: 4,
                maxHp: 4,
                flash: 0,
                telegraph: 0.45,
                maxTelegraph: 0.45,
                life: 6.5,
                maxLife: 6.5,
                fireTimer: 99,
                color: '#67E8F9',
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'siege-mortar' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.65 : 3.35;
            for (let z = 0; z < 3; z++) {
              const zx = Math.max(55, Math.min(ARENA_WIDTH - 55, this.px + this.pvx * 0.25 + (z - 1) * 88 + (Math.random() - 0.5) * 28));
              const zy = Math.max(220, Math.min(ARENA_HEIGHT - 55, this.py + this.pvy * 0.2 + (Math.random() - 0.5) * 75));
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'artillery-zone',
                x: zx,
                y: zy,
                radius: 34,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 1.1,
                maxTelegraph: 1.1,
                life: 0.25,
                maxLife: 0.25,
                fireTimer: 99,
                color: '#F97316',
              });
            }
            soundEngine.playEnemyAbility('mine');
          } else if (sig === 'hydra-stream' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.4 : 3.1;
            if (this.bossHazards.filter((h) => h.kind === 'acid-pool').length < 3) {
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'acid-pool',
                x: Math.max(55, Math.min(ARENA_WIDTH - 55, this.px + (Math.random() - 0.5) * 120)),
                y: Math.max(280, Math.min(ARENA_HEIGHT - 50, this.py + (Math.random() - 0.5) * 70)),
                radius: 28,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.65,
                maxTelegraph: 0.65,
                life: 5.0,
                maxLife: 5.0,
                fireTimer: 99,
                color: '#4ADE80',
              });
            }
          } else if (sig === 'phantom-scythe' && e.dashState === 'idle') {
            e.cloaked = Math.sin(e.phase * 0.9) > 0.72;
          } else if (sig === 'tesla-ricochet' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            const activePylons = this.bossHazards.filter((h) => h.kind === 'pylon-node');
            if (activePylons.length === 0) {
              const pairId = this.nextFxId++;
              const py = 260 + Math.random() * 170;
              const x1 = 90 + Math.random() * 150;
              const x2 = Math.min(ARENA_WIDTH - 90, x1 + 190 + Math.random() * 120);
              for (const px of [x1, x2]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'pylon-node',
                  x: px,
                  y: py + (Math.random() - 0.5) * 70,
                  radius: 13,
                  hp: 4,
                  maxHp: 4,
                  flash: 0,
                  telegraph: 0.8,
                  maxTelegraph: 0.8,
                  life: 6.5,
                  maxLife: 6.5,
                  fireTimer: 0.8,
                  color: '#38E8FF',
                  pairId,
                });
              }
              soundEngine.playEnemyAbility('laser');
            }
          } else if (sig === 'swarm-hatch' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.0 : 3.7;
            if (this.bossHazards.filter((h) => h.kind === 'egg-sac').length < 2) {
              for (const side of [-1, 1]) {
                this.bossHazards.push({
                  id: this.nextFxId++,
                  kind: 'egg-sac',
                  x: Math.max(60, Math.min(ARENA_WIDTH - 60, e.x + side * (75 + Math.random() * 70))),
                  y: 220 + Math.random() * 110,
                  radius: 15,
                  hp: 5,
                  maxHp: 5,
                  flash: 0,
                  telegraph: 0.4,
                  maxTelegraph: 0.4,
                  life: 4.3,
                  maxLife: 4.3,
                  fireTimer: 99,
                  color: '#A3E635',
                });
              }
              soundEngine.playEnemyAbility('split');
            }
          } else if (sig === 'prism-cross' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 4.0 : 4.8;
            const startAng = Math.random() * Math.PI * 2;
            const vel = (Math.random() < 0.5 ? 1 : -1) * (enraged ? 0.58 : 0.42);
            const cols = ['#EF4444', '#FACC15', '#38E8FF'];
            for (let k = 0; k < 3; k++) {
              this.spawnBossLaser({
                x1: e.x,
                y1: e.y,
                x2: e.x,
                y2: e.y,
                width: 9,
                color: cols[k],
                telegraph: 0.78,
                active: 2.35,
                anchorBoss: true,
                angle: startAng + (k * Math.PI * 2) / 3,
                angularVel: vel,
                length: 620,
                reverseAt: enraged ? 1.15 : undefined,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'magma-cluster' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 2.85 : 3.5;
            for (let g = 0; g < 2; g++) {
              const gx = g === 0 ? 75 + Math.random() * 180 : 345 + Math.random() * 180;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'lava-geyser',
                x: gx,
                y: ARENA_HEIGHT - 120,
                radius: 26,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.95,
                maxTelegraph: 0.95,
                life: 1.35,
                maxLife: 1.35,
                fireTimer: 99,
                color: '#FB923C',
              });
            }
            soundEngine.playEnemyAbility('mine');
          } else if (sig === 'glitch-grid' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 1.65 : 2.15;
            e.gridCol = ((e.gridCol ?? 0) + 1 + Math.floor(Math.random() * 2)) % 4;
            const cols = [90, 230, 370, 510];
            const gx = cols[e.gridCol];
            this.burst(e.x, e.y, '#4ADE80', 7);
            this.spawnBossLaser({
              x1: gx,
              y1: e.y + 16,
              x2: gx,
              y2: ARENA_HEIGHT,
              width: 24,
              color: '#4ADE80',
              telegraph: 0.65,
              active: 0.45,
            });
            if (enraged) {
              const secondCol = (e.gridCol + 2) % 4;
              const gx2 = cols[secondCol];
              this.spawnBossLaser({
                x1: gx2,
                y1: 0,
                x2: gx2,
                y2: ARENA_HEIGHT,
                width: 22,
                color: '#22C55E',
                telegraph: 0.72,
                active: 0.45,
              });
            }
            soundEngine.playEnemyAbility('warp');
          } else if (sig === 'singularity-pull') {
            // Ensure a mobile black-hole singularity core exists in mid-arena
            const hasHole = this.bossHazards.some((h) => h.kind === 'black-hole');
            if (!hasHole && (e.specialTimer ?? 0) <= 0) {
              e.specialTimer = 1.8;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'black-hole',
                x: ARENA_WIDTH / 2,
                y: 300,
                radius: 22,
                hp: 0,
                maxHp: 0,
                flash: 0,
                telegraph: 0.75,
                maxTelegraph: 0.75,
                life: 8.5,
                maxLife: 8.5,
                fireTimer: 0,
                color: '#818CF8',
              });
              soundEngine.playEnemyAbility('gravity');
            }
          } else if (sig === 'eclipse-spiral' && (e.specialTimer ?? 0) <= 0) {
            e.stance = (e.stance ?? 0) === 0 ? 1 : 0;
            e.specialTimer = 3.5;
            this.shockwaves.push({
              x: e.x,
              y: e.y,
              radius: 22,
              maxRadius: 175,
              color: e.stance === 1 ? '#EF4444' : '#FACC15',
              life: 0.35,
              maxLife: 0.35,
            });
          } else if (sig === 'paradox-cage' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.05 : 3.8;
            const horizY = Math.max(210, Math.min(ARENA_HEIGHT - 80, this.py + (Math.random() - 0.5) * 80));
            const vertX = Math.max(80, Math.min(ARENA_WIDTH - 80, this.px + (Math.random() - 0.5) * 100));
            this.spawnBossLaser({
              x1: 0,
              y1: horizY,
              x2: ARENA_WIDTH,
              y2: horizY,
              width: 10,
              color: '#FDE047',
              telegraph: 0.78,
              active: 1.35,
            });
            this.spawnBossLaser({
              x1: vertX,
              y1: 0,
              x2: vertX,
              y2: ARENA_HEIGHT,
              width: 10,
              color: '#38E8FF',
              telegraph: 0.78,
              active: 1.35,
            });
            if (enraged) {
              this.spawnBossLaser({
                x1: 0,
                y1: Math.max(120, Math.min(ARENA_HEIGHT - 120, this.py - 160)),
                x2: ARENA_WIDTH,
                y2: Math.max(120, Math.min(ARENA_HEIGHT - 120, this.py + 160)),
                width: 9,
                color: '#F472B6',
                telegraph: 0.85,
                active: 1.25,
              });
            }
            soundEngine.playEnemyAbility('laser');
          } else if (sig === 'starforge-turret' && (e.specialTimer ?? 0) <= 0) {
            e.specialTimer = enraged ? 3.5 : 4.3;
            const turrets = this.bossHazards.filter((h) => h.kind === 'anvil-turret');
            if (turrets.length < 2) {
              const sideX = turrets.length === 0 || turrets[0].x > ARENA_WIDTH / 2 ? 95 : ARENA_WIDTH - 95;
              this.bossHazards.push({
                id: this.nextFxId++,
                kind: 'anvil-turret',
                x: sideX,
                y: 190 + Math.random() * 70,
                radius: 15,
                hp: 6,
                maxHp: 6,
                flash: 0,
                telegraph: 0.5,
                maxTelegraph: 0.5,
                life: 14,
                maxLife: 14,
                fireTimer: 1.1,
                color: '#FACC15',
              });
              soundEngine.playEnemyAbility('shield');
            }
          } else if (sig === 'kraken-lash') {
            // Sweeping articulated pixel tentacle collision (longer & faster in Enrage)
            if (this.dyingTimer <= 0 && this.invuln <= 0) {
              const reach = enraged ? 182 : 155;
              const sweepRate = enraged ? 1.85 : 1.45;
              for (const side of [-1, 1]) {
                const bx = e.x + side * 26;
                const by = e.y + 14;
                const tipAng = Math.PI / 2 + side * (0.35 + Math.sin(e.phase * sweepRate + side) * 0.55);
                const tx = bx + Math.cos(tipAng) * reach;
                const ty = by + Math.sin(tipAng) * reach;
                if (this.distPointToSegment(this.px, this.py, bx, by, tx, ty) < 11) {
                  this.hitPlayer();
                }
              }
            }
          } else if (sig === 'soul-shatter' && (e.specialTimer ?? 0) <= 0) {
            e.stance = ((e.stance ?? 0) + 1) % 3;
            e.specialTimer = enraged ? 4.1 : 4.6;
            if (e.stance === 0) {
              // 4th-Wall diagonal X-shatter lasers
              for (const ang of [Math.PI * 0.25, Math.PI * 0.75]) {
                this.spawnBossLaser({
                  x1: e.x,
                  y1: e.y,
                  x2: e.x,
                  y2: e.y,
                  width: 12,
                  color: '#EC4899',
                  telegraph: 0.72,
                  active: 1.25,
                  anchorBoss: true,
                  angle: ang,
                  angularVel: enraged ? 0.24 : 0,
                  length: 660,
                });
              }
            }
            this.addPopup(e.x, e.y - 44, e.stance === 0 ? 'FRACTURE!' : e.stance === 1 ? 'STASIS!' : 'OMEGA STORM!', '#38E8FF');
            soundEngine.playEnemyAbility('warp');
          }
        }

        // Periodic Boss Heart / Overdrive Supply Drop (less frequent so boss damage matters)
        this.bossSupplyTimer -= dt;
        if (this.bossSupplyTimer <= 0) {
          this.bossSupplyTimer = 14.0;
          const needHeal = this.hull <= Math.ceil(this.maxHull * 0.55);
          const isHeartDrop = needHeal && Math.random() < 0.65;
          this.pickups.push({
            x: 80 + Math.random() * (ARENA_WIDTH - 160),
            y: 36,
            vy: 64,
            kind: isHeartDrop ? 'repair' : 'overdrive',
            value: isHeartDrop ? 2 : 25,
            life: 12,
          });
        }

        // Boss Enrage (< 50% HP) rattles frame & drops clutch cyan heart or overdrive
        if (!this.bossEnragedTriggered && e.hp < e.maxHp * 0.5 && e.bossSpec) {
          this.bossEnragedTriggered = true;
          this.frameStress = 0.95;
          if (this.shakeEnabled) this.shakeTime = 0.3;
          const isHeartDrop = this.hull < this.maxHull * 0.65;
          this.pickups.push({
            x: ARENA_WIDTH * (0.3 + Math.random() * 0.4),
            y: e.y + 18,
            vy: 56,
            kind: isHeartDrop ? 'repair' : 'overdrive',
            value: isHeartDrop ? 2 : 30,
            life: 12,
          });
          this.emitEdgeRipple('top', 0.5, e.bossSpec.threatColor);
          this.emitEdgeRipple('bottom', 0.5, e.bossSpec.threatColor);
          this.emitEdgeRipple('left', 0.5, e.bossSpec.accentColor);
          this.emitEdgeRipple('right', 0.5, e.bossSpec.accentColor);
          soundEngine.playEnemyAbility('gravity');
        }

        // 4th-Wall Outside-the-Border Boss Companions enter from offscreen & attack into the box!
        if (e.y >= e.targetY - 12 && e.bossSpec) {
          this.companionSpawnCd -= dt;
          if (this.companionSpawnCd <= 0 && this.outerCompanions.length === 0) {
            this.spawnBossCompanionWave(e.bossSpec, enraged);
            this.companionSpawnCd = enraged ? 3.8 : 4.8;
          }
        }

        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y >= e.targetY - 14 && e.dashState !== 'dashing' && e.dashState !== 'telegraph') {
          this.fireBossPattern(e, bulletMult);
        }
      } else if (e.kind === 'mini') {
        // Smooth curving S-dive instead of hard wall bounce
        const desiredVx = Math.sin(e.phase * 1.45) * 145;
        e.vx += (desiredVx - e.vx) * Math.min(1, dt * 4.5);
        e.x = Math.max(20, Math.min(ARENA_WIDTH - 20, e.x + e.vx * dt));
        e.y += e.vy * dt;
        if (e.y > ARENA_HEIGHT + 24) {
          this.enemies.splice(i, 1);
          continue;
        }
        e.fireTimer -= dt;
        if (e.fireTimer <= 0) {
          const a = Math.atan2(this.py - e.y, this.px - e.x);
          this.bullets.push({
            x: e.x,
            y: e.y + 6,
            vx: Math.cos(a) * 190 * bulletMult,
            vy: Math.sin(a) * 190 * bulletMult,
            fromPlayer: false,
            color: '#FACC15',
            w: 5,
            h: 5,
            dmg: 1,
          });
          e.fireTimer = 1.6;
        }
      } else if (e.variant) {
        const v = e.variant;
        // Smooth aerodynamic flight patterns (zero Pong wall bounces)
        if (v.movePattern === 'sine-dive') {
          const desiredVx = Math.sin(e.phase * 1.35) * 145;
          e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.2);
          e.vy = v.speed + this.sector * 3;
          e.x = Math.max(26, Math.min(ARENA_WIDTH - 26, e.x + e.vx * dt));
          e.y += e.vy * dt;
          if (e.y > ARENA_HEIGHT + 30) {
            e.y = -24;
            e.x = 60 + Math.random() * (ARENA_WIDTH - 120);
          }
        } else if (v.movePattern === 'zigzag-hunter') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const targetX = ARENA_WIDTH / 2 + Math.sin(e.phase * 0.78) * (ARENA_WIDTH / 2 - 48);
            const desiredVx = (targetX - e.x) * 3.1;
            const desiredVy = Math.cos(e.phase * 1.56) * 26;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.5);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 5.5);
            e.x = Math.max(32, Math.min(ARENA_WIDTH - 32, e.x + e.vx * dt));
            e.y = Math.min(ARENA_HEIGHT * 0.56, Math.max(52, e.y + e.vy * dt));
          }
        } else if (v.movePattern === 'figure-eight') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const targetX = Math.max(38, Math.min(ARENA_WIDTH - 38, e.anchorX + Math.sin(e.phase * 0.85) * 95));
            const targetY = e.targetY + Math.sin(e.phase * 1.7) * 28;
            e.vx += ((targetX - e.x) * 4.2 - e.vx) * Math.min(1, dt * 6);
            e.vy += ((targetY - e.y) * 4.2 - e.vy) * Math.min(1, dt * 6);
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }
        } else if (v.movePattern === 'helix-sway') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const desiredVx = Math.cos(e.phase * 1.4) * 110;
            const desiredVy = Math.sin(e.phase * 1.4) * 42;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 5.5);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 5.5);
            e.x = Math.max(34, Math.min(ARENA_WIDTH - 34, e.x + e.vx * dt));
            e.y = Math.max(50, Math.min(ARENA_HEIGHT * 0.62, e.y + e.vy * dt));
          }
        } else if (v.movePattern === 'blink-skirmisher') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.2);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            e.vx += (Math.sin(e.phase * 0.9) * 35 - e.vx) * Math.min(1, dt * 4);
            e.x += e.vx * dt;
            e.abilityTimer -= dt;
            if (e.abilityTimer <= 0) {
              this.burst(e.x, e.y, v.bulletColor, 7);
              e.x = 50 + Math.random() * (ARENA_WIDTH - 100);
              e.y = 72 + Math.random() * 145;
              this.burst(e.x, e.y, '#FFFFFF', 7);
              soundEngine.playEnemyAbility('warp');
              e.abilityTimer = 2.6 + Math.random() * 1.2;
            }
          }
        } else if (v.movePattern === 'dash-rammer') {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.2);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const desiredVx = Math.max(-135, Math.min(135, (this.px - e.x) * 1.35));
            const desiredVy = Math.sin(e.phase * 1.8) * 36;
            e.vx += (desiredVx - e.vx) * Math.min(1, dt * 4.2);
            e.vy += (desiredVy - e.vy) * Math.min(1, dt * 4.5);
            e.x = Math.max(30, Math.min(ARENA_WIDTH - 30, e.x + e.vx * dt));
            e.y = Math.max(50, Math.min(ARENA_HEIGHT * 0.65, e.y + e.vy * dt));
          }
        } else {
          if (e.y < e.targetY - 6) {
            const diveVy = Math.max(55, (e.targetY - e.y) * 2.1);
            e.vy += (diveVy - e.vy) * Math.min(1, dt * 5);
            e.y += e.vy * dt;
          } else {
            const span = v.movePattern === 'fortress-anchor' ? 75 : 155;
            const center = Math.max(span + 40, Math.min(ARENA_WIDTH - span - 40, e.anchorX));
            const targetX = center + Math.sin(e.phase * 0.72) * span;
            const targetY = e.targetY + Math.sin(e.phase * 1.35) * 16;
            e.vx += ((targetX - e.x) * 2.8 - e.vx) * Math.min(1, dt * 4.8);
            e.vy += ((targetY - e.y) * 3.0 - e.vy) * Math.min(1, dt * 4.8);
            e.x = Math.max(36, Math.min(ARENA_WIDTH - 36, e.x + e.vx * dt));
            e.y += e.vy * dt;
          }
        }

        // Special Passive Abilities
        if (v.ability === 'cloak-ambush') {
          e.cloaked = Math.sin(e.phase * 1.1) > 0.45;
        } else if (v.ability === 'regen-siphon') {
          if (e.hp < e.maxHp && Math.floor(e.phase * 2) !== Math.floor((e.phase - dt * 2.6) * 2)) {
            e.hp = Math.min(e.maxHp, e.hp + 1);
          }
        } else if (v.ability === 'gravity-vortex') {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const dist = Math.max(45, Math.hypot(dx, dy));
          if (dist < 260) {
            this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * 28 * dt));
            this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * 28 * dt));
          }
        }

        if (v.ability === 'telegraph-laser') {
          if (e.telegraphTimer > 0) {
            e.telegraphTimer -= dt;
            if (e.telegraphTimer <= 0) {
              this.bullets.push({
                x: e.x,
                y: e.y + 12,
                vx: 0,
                vy: 420 * bulletMult,
                fromPlayer: false,
                color: v.bulletColor,
                w: 5,
                h: 18,
                dmg: 1,
              });
              e.fireTimer = v.fireCd;
            }
          } else {
            e.fireTimer -= dt;
            if (e.fireTimer <= 0 && e.y >= Math.min(e.targetY - 15, 70)) {
              e.telegraphTimer = 0.55;
              e.telegraphX = e.x;
              soundEngine.playEnemyAbility('laser');
            }
          }
        } else {
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && e.y > 42 && e.y < ARENA_HEIGHT * 0.72) {
            this.fireEnemyPattern(e, bulletMult);
            e.fireTimer = v.fireCd * (this.difficulty === 'VOID-HARD' ? 0.95 : 1.18);
          }
        }
      }

      if (!e.cloaked && Math.hypot(this.px - e.x, this.py - e.y) < e.radius + 6) {
        this.hitPlayer();
        if (e.kind !== 'boss') {
          this.killEnemy(i, false);
        }
      }
    }
  }

  private updateBossHazardsAndLasers(dt: number) {
    const boss = this.enemies.find((e) => e.kind === 'boss');
    const nowSec = performance.now() / 1000;

    // Update Arena Lasers (rotating solar/prism beams, glitch columns, paradox cages, fracture beams)
    for (let i = this.arenaLasers.length - 1; i >= 0; i--) {
      const l = this.arenaLasers[i];
      if (l.anchorBoss && boss) {
        l.x1 = boss.x;
        l.y1 = boss.y;
        if (typeof l.angle === 'number' && typeof l.angularVel === 'number' && l.telegraphTimer <= 0) {
          l.angle += l.angularVel * dt;
        }
        const ang = l.angle ?? Math.PI / 2;
        const len = l.length ?? 620;
        l.x2 = l.x1 + Math.cos(ang) * len;
        l.y2 = l.y1 + Math.sin(ang) * len;
      }

      if (l.telegraphTimer > 0) {
        l.telegraphTimer -= dt;
      } else {
        l.activeTimer -= dt;
        if (
          typeof l.reverseAt === 'number' &&
          !l.reversed &&
          l.activeTimer <= l.maxActive - l.reverseAt &&
          typeof l.angularVel === 'number'
        ) {
          l.reversed = true;
          l.angularVel *= -1;
        }
        if (this.dyingTimer <= 0 && this.distPointToSegment(this.px, this.py, l.x1, l.y1, l.x2, l.y2) < l.width * 0.5 + 4) {
          this.hitPlayer();
        }
        if (l.activeTimer <= 0) {
          this.arenaLasers.splice(i, 1);
        }
      }
    }

    // Update Boss Hazards
    for (let i = this.bossHazards.length - 1; i >= 0; i--) {
      const h = this.bossHazards[i];
      if (h.flash > 0) h.flash = Math.max(0, h.flash - dt);

      if (h.telegraph > 0) {
        h.telegraph -= dt;
        if (h.telegraph <= 0) {
          if (h.kind === 'artillery-zone') {
            soundEngine.playEnemyAbility('mine');
            this.burst(h.x, h.y, '#F97316', 14);
            for (let k = 0; k < 4; k++) {
              const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
              this.bullets.push({
                x: h.x,
                y: h.y,
                vx: Math.cos(a) * 145,
                vy: Math.sin(a) * 145,
                fromPlayer: false,
                color: '#FB923C',
                w: 6,
                h: 6,
                dmg: 1,
              });
            }
          } else if (h.kind === 'pylon-node' && h.pairId) {
            const partner = this.bossHazards.find((other) => other !== h && other.pairId === h.pairId);
            if (partner && h.id < partner.id) {
              this.spawnBossLaser({
                x1: h.x,
                y1: h.y,
                x2: partner.x,
                y2: partner.y,
                width: 9,
                color: '#38E8FF',
                telegraph: 0.65,
                active: 1.85,
              });
            }
          }
        }
        continue;
      }

      h.life -= dt;

      if (h.kind === 'artillery-zone') {
        if (this.dyingTimer <= 0 && Math.hypot(this.px - h.x, this.py - h.y) < h.radius) {
          this.hitPlayer();
        }
      } else if (h.kind === 'acid-pool') {
        if (this.dyingTimer <= 0 && Math.hypot(this.px - h.x, this.py - h.y) < h.radius - 3) {
          this.hitPlayer();
        }
      } else if (h.kind === 'lava-geyser') {
        if (this.dyingTimer <= 0 && Math.abs(this.px - h.x) < h.radius * 0.72 && this.py > ARENA_HEIGHT - 230) {
          this.hitPlayer();
        }
      } else if (h.kind === 'frost-crystal') {
        if (Math.hypot(this.px - h.x, this.py - h.y) < 105) {
          this.chilledTimer = Math.max(this.chilledTimer, 0.25);
        }
      } else if (h.kind === 'black-hole') {
        h.x = ARENA_WIDTH / 2 + Math.cos(nowSec * 0.85) * 95;
        h.y = 300 + Math.sin(nowSec * 1.1) * 48;
        const dx = h.x - this.px;
        const dy = h.y - this.py;
        const dist = Math.max(36, Math.hypot(dx, dy));
        if (dist < 245) {
          this.px = Math.max(24, Math.min(ARENA_WIDTH - 24, this.px + (dx / dist) * 44 * dt));
          this.py = Math.max(64, Math.min(ARENA_HEIGHT - 28, this.py + (dy / dist) * 44 * dt));
        }
        if (this.dyingTimer <= 0 && dist < h.radius + 3) {
          this.hitPlayer();
        }
      } else if (h.kind === 'anvil-turret') {
        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          h.fireTimer = 1.45;
          const a = this.leadAngleToPlayer(h.x, h.y, 200, 0.7);
          this.bullets.push({
            x: h.x,
            y: h.y,
            vx: Math.cos(a) * 200,
            vy: Math.sin(a) * 200,
            fromPlayer: false,
            color: '#FACC15',
            w: 7,
            h: 7,
            dmg: 1,
          });
        }
      }

      if (h.life <= 0) {
        if (h.kind === 'frost-crystal') {
          soundEngine.playEnemyAbility('shield');
          this.burst(h.x, h.y, '#BAE6FD', 8);
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            this.bullets.push({
              x: h.x,
              y: h.y,
              vx: Math.cos(a) * 145,
              vy: Math.sin(a) * 145,
              fromPlayer: false,
              color: '#BAE6FD',
              w: 6,
              h: 6,
              dmg: 1,
              kind: 'ricochet',
              bounces: 1,
            });
          }
        } else if (h.kind === 'egg-sac') {
          soundEngine.playEnemyAbility('split');
          this.burst(h.x, h.y, '#A3E635', 10);
          if (this.enemies.length < 7) {
            this.spawnMiniShard(h.x - 8, h.y, '#A3E635', -1);
            this.spawnMiniShard(h.x + 8, h.y, '#A3E635', 1);
          }
        }
        this.bossHazards.splice(i, 1);
      }
    }
  }

  private updateBullets(dt: number) {
    const skin = getSkinById(this.skinId);
    const fireFx = getSkinFx(skin).fire;
    const blackHoles = this.bossHazards.filter((h) => h.kind === 'black-hole' && h.telegraph <= 0);

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.age = (b.age ?? 0) + dt;

      if (typeof b.life === 'number') {
        b.life -= dt;
        if (b.life <= 0) {
          // Exploding Mines, Mortar Clusters, & Cryo Shatter crystals split mid-arena!
          if (!b.fromPlayer && (b.kind === 'mine' || b.kind === 'mortar' || b.kind === 'cryo')) {
            const count = b.kind === 'cryo' ? 6 : b.kind === 'mortar' ? 5 : 4;
            soundEngine.playEnemyAbility(b.kind === 'cryo' ? 'shield' : 'mine');
            for (let k = 0; k < count; k++) {
              const a = (k / count) * Math.PI * 2;
              this.bullets.push({
                x: b.x,
                y: b.y,
                vx: Math.cos(a) * 145,
                vy: Math.sin(a) * 145,
                fromPlayer: false,
                color: b.kind === 'cryo' ? '#BAE6FD' : b.color,
                w: 5,
                h: 5,
                dmg: 1,
                kind: b.kind === 'cryo' ? 'ricochet' : 'standard',
                bounces: b.kind === 'cryo' ? 1 : 0,
              });
            }
            this.burst(b.x, b.y, b.color, 6);
          }
          this.bullets.splice(i, 1);
          continue;
        }
      }

      // Chrono Weaver / Omega Stasis: freezeDelay -> freezeTimer -> snapOnUnfreeze
      let frozen = false;
      if (!b.fromPlayer) {
        if (typeof b.freezeDelay === 'number' && b.freezeDelay > 0) {
          b.freezeDelay -= dt;
        } else if (typeof b.freezeTimer === 'number' && b.freezeTimer > 0) {
          b.freezeTimer -= dt;
          frozen = true;
          if (b.freezeTimer <= 0 && b.snapOnUnfreeze) {
            const spd = Math.max(210, Math.hypot(b.vx, b.vy) * 1.15);
            const snapA = Math.atan2(this.py - b.y, this.px - b.x);
            b.vx = Math.cos(snapA) * spd;
            b.vy = Math.sin(snapA) * spd;
            b.snapOnUnfreeze = false;
            this.burst(b.x, b.y, '#FFFFFF', 4);
            soundEngine.playEnemyAbility('warp');
          }
        }
      }

      // Quantum Sphinx sideways blink
      if (!b.fromPlayer && b.quantumBlink && (b.age ?? 0) > 0.55) {
        b.quantumBlink = false;
        const shift = (Math.random() < 0.5 ? -1 : 1) * 72;
        b.x = Math.max(20, Math.min(ARENA_WIDTH - 20, b.x + shift));
        this.burst(b.x, b.y, '#38E8FF', 4);
      }

      // Special Bullet Trajectories
      if (!b.fromPlayer && !frozen) {
        if (b.kind === 'homing' && (b.age ?? 0) < 1.15) {
          const desiredA = Math.atan2(this.py - b.y, this.px - b.x);
          const curSpd = Math.max(115, Math.hypot(b.vx, b.vy));
          const curA = Math.atan2(b.vy, b.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + Math.max(-1.35 * dt, Math.min(1.35 * dt, diff));
          b.vx = Math.cos(nextA) * curSpd;
          b.vy = Math.sin(nextA) * curSpd;
        } else if (b.kind === 'boomerang') {
          b.vx -= Math.sign(b.vx || 1) * 140 * dt;
          b.vy += 80 * dt;
        }

        // Graviton Titan Black Hole orbital bullet curve
        for (const hole of blackHoles) {
          const hdx = hole.x - b.x;
          const hdy = hole.y - b.y;
          const hd = Math.hypot(hdx, hdy);
          if (hd > 18 && hd < 190) {
            const curve = 260 * (1 - hd / 190);
            b.vx += ((-hdy / hd) * curve + (hdx / hd) * curve * 0.35) * dt;
            b.vy += ((hdx / hd) * curve + (hdy / hd) * curve * 0.35) * dt;
          }
        }
      }

      const prevX = b.x;
      const prevY = b.y;
      if (!frozen) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }

      // Border Entry Ripple when an outside-companion shot pierces the arena box!
      if (!b.fromPlayer) {
        if (prevX < 0 && b.x >= 0) this.emitEdgeRipple('left', b.y / ARENA_HEIGHT, b.color);
        else if (prevX > ARENA_WIDTH && b.x <= ARENA_WIDTH)
          this.emitEdgeRipple('right', b.y / ARENA_HEIGHT, b.color);
        else if (prevY < 0 && b.y >= 0) this.emitEdgeRipple('top', b.x / ARENA_WIDTH, b.color);
        else if (prevY > ARENA_HEIGHT && b.y <= ARENA_HEIGHT)
          this.emitEdgeRipple('bottom', b.x / ARENA_WIDTH, b.color);
      }

      // Wall Ricochet (enemy ricochet OR player Border Bounce perk)
      const insideX = b.x >= 0 && b.x <= ARENA_WIDTH;
      const insideY = b.y >= 0 && b.y <= ARENA_HEIGHT;
      if (!b.fromPlayer && b.kind === 'ricochet' && (b.bounces ?? 0) > 0 && (b.age ?? 0) > 0.35 && insideX && insideY) {
        if (b.x < 10 || b.x > ARENA_WIDTH - 10) {
          const hitEdge = b.x < 10 ? 'left' : 'right';
          this.emitEdgeRipple(hitEdge, b.y / ARENA_HEIGHT, b.color);
          b.vx *= -1;
          b.x = Math.max(10, Math.min(ARENA_WIDTH - 10, b.x));
          b.bounces = (b.bounces ?? 1) - 1;
        } else if (b.y < 10) {
          this.emitEdgeRipple('top', b.x / ARENA_WIDTH, b.color);
          b.vy *= -1;
          b.y = 10;
          b.bounces = (b.bounces ?? 1) - 1;
        }
      } else if (b.fromPlayer && !b.isCounterBolt && (b.bounces ?? 0) > 0 && this.outerCompanions.length === 0) {
        if (b.x < 6 || b.x > ARENA_WIDTH - 6) {
          b.vx *= -1;
          b.x = Math.max(6, Math.min(ARENA_WIDTH - 6, b.x));
          b.bounces = (b.bounces ?? 1) - 1;
          b.dmg *= 0.75;
        } else if (b.y < 6) {
          b.vy *= -1;
          b.y = 6;
          b.bounces = (b.bounces ?? 1) - 1;
          b.dmg *= 0.75;
        }
      }

      const margin = b.fromPlayer
        ? this.outerCompanions.length > 0
          ? 135
          : 6
        : (b.age ?? 0) < 0.75
        ? 210
        : 18;
      if (
        b.x < -margin ||
        b.x > ARENA_WIDTH + margin ||
        b.y < -margin ||
        b.y > ARENA_HEIGHT + margin
      ) {
        this.bullets.splice(i, 1);
        continue;
      }

      if (b.fromPlayer) {
        if (b.kind !== 'rainbow-trail' && Math.random() < Math.max(0.28, fireFx.trailRate * 0.5)) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 3,
            y: b.y + 5,
            vx: (Math.random() - 0.5) * 26,
            vy: 38 + Math.random() * 22,
            color:
              fireFx.style === 'rainbow-star'
                ? RAINBOW_FLAME_COLORS[Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length)]
                : Math.random() < 0.5
                ? fireFx.primary
                : fireFx.secondary,
            size: 2.5,
            life: 0.14,
            maxLife: 0.14,
            shape: 'diamond',
            glow: true,
            shrink: true,
            drag: 4,
          });
        }

        // Hit Outside-the-Border Boss Companions!
        let hitOuter = false;
        if (
          this.outerCompanions.length > 0 &&
          (b.x < 4 || b.x > ARENA_WIDTH - 4 || b.y < 4 || b.y > ARENA_HEIGHT - 4)
        ) {
          for (let k = this.outerCompanions.length - 1; k >= 0; k--) {
            const c = this.outerCompanions[k];
            if (Math.hypot(b.x - c.x, b.y - c.y) <= 23) {
              this.damageOuterCompanion(k, b.dmg);
              hitOuter = true;
              break;
            }
          }
        }
        if (hitOuter) {
          this.bullets.splice(i, 1);
          continue;
        }

        // Hit Shootable Boss Hazards (Egg Sacs, Anvil Turrets, Frost Crystals, Pylon Nodes)
        let hitHazard = false;
        for (let h = this.bossHazards.length - 1; h >= 0; h--) {
          const hz = this.bossHazards[h];
          if (hz.maxHp <= 0) continue;
          if (Math.hypot(b.x - hz.x, b.y - hz.y) <= hz.radius + 5) {
            hz.hp -= b.dmg;
            hz.flash = 0.08;
            this.burst(b.x, b.y, hz.color, 3);
            if (hz.hp <= 0) {
              this.burst(hz.x, hz.y, '#FFFFFF', 10);
              this.score += 180 * this.combo;
              this.addPopup(hz.x, hz.y - 10, 'CLEARED!', hz.color);
              if (hz.kind === 'pylon-node' && hz.pairId) {
                // Remove partner pylon fence if one node is destroyed
                for (let li = this.arenaLasers.length - 1; li >= 0; li--) {
                  const l = this.arenaLasers[li];
                  if (!l.anchorBoss && Math.hypot(l.x1 - hz.x, l.y1 - hz.y) < 12) {
                    this.arenaLasers.splice(li, 1);
                  }
                }
              }
              this.bossHazards.splice(h, 1);
              soundEngine.playEnemyKill(2);
            } else {
              soundEngine.playEnemyHit();
            }
            hitHazard = true;
            break;
          }
        }
        if (hitHazard) {
          this.bullets.splice(i, 1);
          continue;
        }

        // Obsidian Colossus Bastion Orbs physically block non-piercing shots
        let deflectedByOrb = false;
        if ((b.piercesLeft ?? 0) <= 0 && !b.isCounterBolt) {
          for (const boss of this.enemies) {
            if (boss.kind === 'boss' && boss.bossSpec?.signature === 'bastion-orbs' && boss.orbitalCount > 0) {
              const enraged = boss.hp < boss.maxHp * 0.5;
              const orbitR = boss.radius + 14 + (enraged ? Math.sin(boss.phase * 1.6) * 14 : 0);
              for (let k = 0; k < boss.orbitalCount; k++) {
                const oa = boss.phase * 1.4 + (k / boss.orbitalCount) * Math.PI * 2;
                const ox = boss.x + Math.cos(oa) * orbitR;
                const oy = boss.y + Math.sin(oa) * orbitR;
                if (Math.hypot(b.x - ox, b.y - oy) <= 11) {
                  this.burst(b.x, b.y, '#94A3B8', 3);
                  soundEngine.playEnemyAbility('shield');
                  deflectedByOrb = true;
                  break;
                }
              }
              if (deflectedByOrb) break;
            }
          }
        }
        if (deflectedByOrb) {
          this.bullets.splice(i, 1);
          continue;
        }

        let hit = false;
        let consumed = true;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (e.cloaked) continue;
          if (b.piercedTargets?.has(e)) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + 6) {
            let finalDmg = b.dmg;
            if (e.shieldFront && b.y > e.y && Math.abs(b.x - e.x) < e.radius * 0.7) {
              finalDmg = Math.max(0.5, b.dmg * 0.5);
              soundEngine.playEnemyAbility('shield');
            }
            e.hp -= finalDmg;
            e.flash = 0.07;
            hit = true;
            this.emitMuzzleSparks(b.x, b.y, Math.atan2(-b.vy, -b.vx), b.color, 4, 155);

            // Tesla Coils Rogue Perk: arc lightning every 3rd hit
            if (this.activePerks.has('chain-arc')) {
              this.chainArcHitCounter = (this.chainArcHitCounter + 1) % 3;
              if (this.chainArcHitCounter === 0) {
                let bestIdx = -1;
                let bestDist = 145;
                for (let m = this.enemies.length - 1; m >= 0; m--) {
                  if (m === j || this.enemies[m].cloaked) continue;
                  const d = Math.hypot(this.enemies[m].x - e.x, this.enemies[m].y - e.y);
                  if (d < bestDist) {
                    bestDist = d;
                    bestIdx = m;
                  }
                }
                if (bestIdx >= 0) {
                  const target = this.enemies[bestIdx];
                  target.hp -= 0.65;
                  target.flash = 0.06;
                  this.lightningArcs.push({
                    x1: e.x,
                    y1: e.y,
                    x2: target.x,
                    y2: target.y,
                    color: '#FACC15',
                    life: 0.12,
                    maxLife: 0.12,
                  });
                  if (target.hp <= 0) {
                    this.killEnemy(bestIdx, true);
                    if (bestIdx < j) j -= 1;
                  }
                }
              }
            }

            if (e.hp <= 0) {
              this.killEnemy(j, true);
            } else {
              soundEngine.playEnemyHit();
            }

            if ((b.piercesLeft ?? 0) > 0) {
              b.piercesLeft = (b.piercesLeft ?? 1) - 1;
              b.piercedTargets?.add(e);
              b.dmg *= 0.65;
              consumed = false;
            }
            break;
          }
        }
        if (hit && consumed) this.bullets.splice(i, 1);
      } else if (this.dyingTimer <= 0) {
        // Subtle luminous wake motes on special/high-speed enemy shots
        if (
          !frozen &&
          insideX &&
          insideY &&
          (b.kind === 'homing' ||
            b.kind === 'cryo' ||
            b.kind === 'mortar' ||
            b.kind === 'boomerang' ||
            b.kind === 'ricochet' ||
            Math.hypot(b.vx, b.vy) > 220) &&
          Math.random() < 0.32
        ) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 2,
            y: b.y + (Math.random() - 0.5) * 2,
            vx: -b.vx * 0.08 + (Math.random() - 0.5) * 18,
            vy: -b.vy * 0.08 + (Math.random() - 0.5) * 18,
            color: b.color,
            size: 2.2,
            life: 0.13,
            maxLife: 0.13,
            shape: 'diamond',
            glow: true,
            shrink: true,
            drag: 4,
          });
        }

        const distToPlayer = Math.hypot(b.x - this.px, b.y - this.py);
        if (distToPlayer < 7) {
          this.bullets.splice(i, 1);
          this.hitPlayer();
        } else if (!b.grazed) {
          const grazeRadius = this.activePerks.has('graze-magnet') ? 34 : 24;
          if (distToPlayer < grazeRadius) {
            b.grazed = true;
            this.grazeCount += 1;
            const prevNova = this.novaCharge;
            this.novaCharge = Math.min(100, this.novaCharge + 9);
            this.score += 15 * this.combo;
            this.credits += 2;
            this.runCreditsEarned += 2;
            this.comboTimer = Math.max(this.comboTimer, 2.2);
            const gx = (this.px + b.x) * 0.5;
            const gy = (this.py + b.y) * 0.5;
            for (let gp = 0; gp < 4; gp++) {
              const ga = Math.random() * Math.PI * 2;
              const gs = 60 + Math.random() * 85;
              this.particles.push({
                x: gx,
                y: gy,
                vx: Math.cos(ga) * gs,
                vy: Math.sin(ga) * gs,
                color: '#38E8FF',
                size: 2.8,
                life: 0.2,
                maxLife: 0.2,
                shape: gp === 0 ? 'plus' : 'spark',
                drag: 6,
                glow: true,
                hotCore: true,
                shrink: true,
              });
            }
            soundEngine.tone(980, 1460, 0.04, 'triangle', 0.025);
            if (prevNova < 100 && this.novaCharge >= 100) {
              this.addPopup(this.px, this.py - 28, 'NOVA READY [Q]', '#FACC15');
              soundEngine.playWaveStart();
            } else if (this.grazePopupCd <= 0) {
              this.grazePopupCd = 0.45;
              this.addPopup(this.px, this.py - 22, 'GRAZE +2CR', '#38E8FF');
            }
          }
        }
      }
    }
  }

  private killEnemy(idx: number, rewardPlayer: boolean) {
    const e = this.enemies[idx];
    this.enemies.splice(idx, 1);
    const isBoss = e.kind === 'boss';

    if (isBoss) {
      soundEngine.playBossDefeat();
      this.burst(e.x, e.y, '#FACC15', 42);
      for (const c of this.outerCompanions) {
        this.emitOuterBurst(c.x, c.y, '#FACC15', 14);
      }
      this.outerCompanions = [];
      this.outerBeams = [];
      this.bossHazards = [];
      this.arenaLasers = [];
      this.chilledTimer = 0;
      this.frameStress = 1.0;
      this.emitEdgeRipple('top', 0.5, '#FACC15');
      this.emitEdgeRipple('bottom', 0.5, '#FACC15');
      if (this.shakeEnabled) this.shakeTime = 0.45;
      this.pendingPerkAfterBoss = true;
    } else {
      soundEngine.playEnemyKill(e.variant?.tier ?? 1);
      this.burst(e.x, e.y, e.variant?.bulletColor ?? '#FB923C', 12);
      if (e.x < 65) this.emitEdgeRipple('left', e.y / ARENA_HEIGHT, e.variant?.bulletColor ?? '#38E8FF');
      else if (e.x > ARENA_WIDTH - 65)
        this.emitEdgeRipple('right', e.y / ARENA_HEIGHT, e.variant?.bulletColor ?? '#38E8FF');
    }

    // Splitter ability spawns 2 mini shards (does not count toward waveKills)
    if (rewardPlayer && e.kind === 'variant' && e.variant?.ability === 'splitter') {
      soundEngine.playEnemyAbility('split');
      this.spawnMiniShard(e.x - 10, e.y, e.variant.bulletColor, -1);
      this.spawnMiniShard(e.x + 10, e.y, e.variant.bulletColor, 1);
    }

    if (e.kind !== 'mini') {
      this.waveKills += 1;
    }

    if (rewardPlayer) {
      this.runKills += 1;
      if (isBoss) this.runBosses += 1;
      this.combo = Math.min(8, this.combo + 1);
      this.comboTimer = 3.6;
      const basePts = isBoss ? 2500 + this.sector * 350 : 120 + (e.variant?.tier ?? 1) * 45 + this.sector * 25;
      this.score += basePts * this.combo;

      // Soul Siphon Rogue Perk: heal +1/2 Heart every 14 kills
      if (this.activePerks.has('vampire-hull')) {
        this.killSiphonCount += 1;
        if (this.killSiphonCount >= 14) {
          this.killSiphonCount = 0;
          if (this.hull < this.maxHull) {
            this.hull = Math.min(this.maxHull, this.hull + 1);
            this.addPopup(this.px, this.py - 24, 'SIPHON +1/2 HEART', '#38E8FF');
            soundEngine.playPickup('repair');
          }
        }
      }

      const roll = Math.random();
      const dropKind: Pickup['kind'] =
        isBoss || roll < 0.13
          ? 'repair'
          : roll < 0.24
          ? 'overdrive'
          : 'credit';

      this.pickups.push({
        x: e.x,
        y: e.y,
        vy: 58,
        kind: dropKind,
        value: dropKind === 'repair' ? (isBoss ? 2 : 1) : isBoss ? 180 + this.sector * 20 : 20 + (e.variant?.tier ?? 1) * 5 + this.sector * 3,
        life: 11,
      });

      if (isBoss) {
        this.pickups.push({
          x: Math.max(40, Math.min(ARENA_WIDTH - 40, e.x + 26)),
          y: e.y + 6,
          vy: 56,
          kind: 'credit',
          value: 180 + this.sector * 20,
          life: 11,
        });
        this.flushProgress(this.sector + 1);
      } else if (this.waveKills >= this.waveTotal) {
        this.flushProgress(this.sector);
      }
    }
  }

  public flushProgress(sectorOverride?: number) {
    const dCoins = Math.max(0, this.runCreditsEarned - this.syncedCredits);
    const dKills = Math.max(0, this.runKills - this.syncedKills);
    const dBosses = Math.max(0, this.runBosses - this.syncedBosses);
    this.syncedCredits += dCoins;
    this.syncedKills += dKills;
    this.syncedBosses += dBosses;
    this.onProgress?.(sectorOverride ?? this.sector, this.score, dCoins, dKills, dBosses);
  }

  private hitPlayer() {
    if (this.invuln > 0 || this.dyingTimer > 0 || this.gameOver) return;
    // 1 internal unit = 0.5 Heart damage per hit
    this.hull = Math.max(0, this.hull - 1);
    this.combo = 1;
    this.invuln = 0.78;
    if (this.shakeEnabled) this.shakeTime = 0.2;

    // SOUL-40 Special Ability: DETERMINATION (once per run at <= 1.5 Hearts, restores 2 Hearts)
    if (
      this.skinId === 'SOUL-40' &&
      !this.determinationUsed &&
      this.hull > 0 &&
      this.hull <= 3
    ) {
      this.determinationUsed = true;
      this.hull = Math.min(this.maxHull, this.hull + 4);
      this.overdriveTimer = Math.max(this.overdriveTimer, 3.5);
      this.invuln = 1.5;
      this.waveBanner = 'BUT IT REFUSED. // +2 HEARTS!';
      this.waveBannerTimer = 2.2;
      this.emitEdgeRipple('bottom', this.px / ARENA_WIDTH, '#EF4444');
      this.emitEdgeRipple('left', 0.5, '#FACC15');
      this.emitEdgeRipple('right', 0.5, '#FACC15');
      this.shockwaves.push({
        x: this.px,
        y: this.py,
        radius: 10,
        maxRadius: 190,
        color: '#EF4444',
        life: 0.45,
        maxLife: 0.45,
      });
      soundEngine.playDetermination();
      this.burst(this.px, this.py, '#FACC15', 22);
      return;
    }

    const fx = getSkinFx(getSkinById(this.skinId));
    if (this.hull <= 0) {
      this.dyingTimer = 1.25;
      if (this.shakeEnabled) this.shakeTime = 0.48;
      soundEngine.playPlayerDeath();
      this.burst(this.px, this.py, fx.death.colors[0], 18);
      this.burst(this.px, this.py, fx.death.colors[1], 14);
    } else {
      soundEngine.playPlayerHit();
      this.emitEdgeRipple('bottom', this.px / ARENA_WIDTH, '#EF4444');
      this.burst(this.px, this.py, '#EF4444', 12);
    }
  }

  private updatePickups(dt: number) {
    const isDoge = this.skinId === 'DOGE-30';
    const baseRange = (isDoge ? 215 : 130) + this.permUpgrades.magnet * 32;
    const magnetRange = this.activePerks.has('graze-magnet') ? baseRange * 1.4 : baseRange;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      if (p.life <= 0 || p.y > ARENA_HEIGHT + 20) {
        this.pickups.splice(i, 1);
        continue;
      }
      const d = Math.hypot(this.px - p.x, this.py - p.y);
      if (d < magnetRange && d > 1) {
        p.x += ((this.px - p.x) / d) * (isDoge ? 380 : 320) * dt;
        p.y += ((this.py - p.y) / d) * (isDoge ? 380 : 320) * dt;
      }
      if (d < 22) {
        if (p.kind === 'repair') {
          const healUnits = p.value >= 2 ? 2 : 1;
          this.hull = Math.min(this.maxHull, this.hull + healUnits);
          const gain = isDoge ? 17 : 15;
          this.credits += gain;
          this.runCreditsEarned += gain;
          this.addPopup(
            this.px,
            this.py - 24,
            healUnits >= 2 ? '+1 HEART' : '+1/2 HEART',
            '#38E8FF'
          );
          soundEngine.playPickup('repair');
        } else if (p.kind === 'overdrive') {
          this.overdriveTimer = 4.5;
          soundEngine.playPickup('overdrive');
        } else {
          const gain = isDoge ? Math.round(p.value * 1.15) : p.value;
          this.credits += gain;
          this.runCreditsEarned += gain;
          soundEngine.playPickup('credit');
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private emitMuzzleSparks(x: number, y: number, ang: number, color: string, count: number, speed = 150) {
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.95;
      const a = ang + spread;
      const spd = speed * (0.55 + Math.random() * 0.65);
      const life = 0.12 + Math.random() * 0.1;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 2.6 + Math.random() * 1.1,
        life,
        maxLife: life,
        shape: 'spark',
        drag: 7.2,
        glow: true,
        hotCore: true,
        shrink: true,
      });
    }
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }
  }

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const isSpark = i % 2 === 0;
      const spd = isSpark ? 75 + Math.random() * 155 : 30 + Math.random() * 105;
      const life = isSpark ? 0.18 + Math.random() * 0.22 : 0.22 + Math.random() * 0.28;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: isSpark ? 3 : i % 3 === 0 ? 3.8 : 2.8,
        life,
        maxLife: life,
        shape: isSpark ? 'spark' : i % 3 === 0 ? 'diamond' : 'square',
        drag: isSpark ? 5.5 : 3.2,
        glow: isSpark || i % 3 === 0,
        hotCore: isSpark,
        shrink: true,
      });
    }
    if (this.particles.length > 260) {
      this.particles.splice(0, this.particles.length - 260);
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.drag) {
        const d = Math.max(0, 1 - p.drag * dt);
        p.vx *= d;
        p.vy *= d;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    const scale = ctx.canvas.width > 0 ? ctx.canvas.width / ARENA_WIDTH : 1;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (this.shakeEnabled && this.shakeTime > 0) {
      const mag = 5 * (this.shakeTime / 0.2);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    ctx.fillStyle = '#06080F';
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

    const parallaxX = (ARENA_WIDTH * 0.5 - this.px) * 0.1;

    // Deep-space crater basins drifting in perspective
    for (const cr of this.craters) {
      const pScale = 0.72 + (Math.max(0, Math.min(ARENA_HEIGHT, cr.y)) / ARENA_HEIGHT) * 0.45;
      const rx = (cr.sz * pScale) * 0.5;
      const ry = (cr.sz * 0.68 * pScale) * 0.5;
      const cx = cr.baseX + parallaxX * (0.35 + pScale * 0.25);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cr.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 14, 24, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(28, 52, 82, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Perspective vertical rails radiating into the abyss
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 56, 88, 0.24)';
    ctx.lineWidth = 1;
    const vanishX = ARENA_WIDTH * 0.5 + parallaxX * 0.45;
    const vanishY = -220;
    for (const deg of [-32, -21, -10, 0, 10, 21, 32]) {
      const rad = (deg * Math.PI) / 180;
      const dx = Math.sin(rad) * 1150;
      const dy = Math.cos(rad) * 1150;
      ctx.beginPath();
      ctx.moveTo(vanishX, vanishY);
      ctx.lineTo(vanishX + dx, vanishY + dy);
      ctx.stroke();
    }

    // Receding 1/z horizontal depth scan lines
    const minInv = 1 / 4.2;
    const maxInv = 1 / 0.8;
    for (const z of this.pHorizZ) {
      const yNorm = ((1 / z) - minInv) / (maxInv - minInv);
      const yPos = Math.round(yNorm * ARENA_HEIGHT);
      const alpha = Math.max(0.06, Math.min(0.32, 0.08 + yNorm * 0.22));
      ctx.fillStyle = `rgba(36, 72, 110, ${alpha.toFixed(2)})`;
      ctx.fillRect(0, yPos, ARENA_WIDTH, 1);
    }
    ctx.restore();

    // 3-layer parallax starfield
    for (const s of this.stars) {
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.layer === 3 ? 3 : 2);
      ctx.restore();
    }

    // Shockwave Rings (Barrel Roll Pulse / Determination)
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Pickups (Iconic Cyan Pixel Heart for heart drops)
    const pickupNow = performance.now() / 1000;
    for (const p of this.pickups) {
      if (p.kind === 'repair') {
        const fullHeart = p.value >= 2;
        const unit = fullHeart ? 2 : 1.65;
        const pulse = 1 + Math.sin(pickupNow * 8 + p.x) * 0.08;
        const pw = unit * pulse;
        const ox = p.x - (CYAN_HEART_MATRIX[0].length * pw) / 2;
        const oy = p.y - (CYAN_HEART_MATRIX.length * pw) / 2;
        for (let r = 0; r < CYAN_HEART_MATRIX.length; r++) {
          for (let c = 0; c < CYAN_HEART_MATRIX[r].length; c++) {
            if (CYAN_HEART_MATRIX[r][c] === '0') continue;
            ctx.fillStyle = r === 1 && c === 2 ? '#FFFFFF' : '#38E8FF';
            ctx.fillRect(
              Math.round(ox + c * pw),
              Math.round(oy + r * pw),
              Math.ceil(pw),
              Math.ceil(pw)
            );
          }
        }
      } else {
        const col = p.kind === 'overdrive' ? '#38E8FF' : '#FACC15';
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(p.x - 5), Math.round(p.y - 5), 10, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 2), 4, 4);
      }
    }

    // Soul Dash pixel heart afterimages
    for (const g of this.dashGhosts) {
      ctx.save();
      ctx.globalAlpha = (g.life / g.maxLife) * 0.65;
      for (let r = 0; r < HEART_GHOST.length; r++) {
        for (let c = 0; c < HEART_GHOST[0].length; c++) {
          if (HEART_GHOST[r][c] === '.') continue;
          ctx.fillStyle = '#38E8FF';
          ctx.fillRect(Math.round(g.x - 12 + c * 3), Math.round(g.y - 9 + r * 3), 3, 3);
        }
      }
      ctx.restore();
    }

    const skin = getSkinById(this.skinId);
    const fx = getSkinFx(skin);
    const nowSec = performance.now() / 1000;

    // Boss Floor & Mid-Arena Hazards (Artillery Zones, Acid Pools, Lava Geysers, Black Holes, Pylons, Egg Sacs, Turrets, Crystals)
    for (const h of this.bossHazards) {
      ctx.save();
      if (h.kind === 'artillery-zone') {
        const blink = Math.floor(nowSec * 18) % 2 === 0;
        ctx.strokeStyle = h.telegraph > 0 ? (blink ? '#F97316' : '#FEF08A') : '#EF4444';
        ctx.lineWidth = h.telegraph > 0 ? 2 : 3;
        ctx.globalAlpha = h.telegraph > 0 ? 0.65 : 0.9;
        ctx.setLineDash(h.telegraph > 0 ? [5, 5] : []);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.stroke();
        if (h.telegraph > 0) {
          const fillRatio = 1 - h.telegraph / h.maxTelegraph;
          ctx.globalAlpha = 0.2;
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius * fillRatio, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = '#EF4444';
          ctx.fill();
        }
      } else if (h.kind === 'acid-pool') {
        ctx.globalAlpha = Math.min(0.45, h.life * 0.35);
        ctx.fillStyle = h.telegraph > 0 ? '#166534' : '#4ADE80';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = '#A3E635';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (h.kind === 'lava-geyser') {
        if (h.telegraph > 0) {
          ctx.fillStyle = Math.floor(nowSec * 16) % 2 === 0 ? '#FB923C' : '#FACC15';
          ctx.globalAlpha = 0.35;
          ctx.fillRect(Math.round(h.x - h.radius * 0.72), ARENA_HEIGHT - 230, Math.round(h.radius * 1.44), 230);
          ctx.globalAlpha = 0.9;
          ctx.fillRect(Math.round(h.x - h.radius * 0.72), ARENA_HEIGHT - 10, Math.round(h.radius * 1.44), 10);
        } else {
          ctx.fillStyle = '#F97316';
          ctx.globalAlpha = 0.78;
          ctx.fillRect(Math.round(h.x - h.radius * 0.72), ARENA_HEIGHT - 230, Math.round(h.radius * 1.44), 230);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(Math.round(h.x - h.radius * 0.3), ARENA_HEIGHT - 230, Math.round(h.radius * 0.6), 230);
        }
      } else if (h.kind === 'black-hole') {
        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 18 + Math.sin(nowSec * 6) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        // Shootable constructs: frost-crystal, pylon-node, egg-sac, anvil-turret
        const col = h.flash > 0 ? '#FFFFFF' : h.color;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(h.x - 10), Math.round(h.y - 10), 20, 20);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(Math.round(h.x - 12), Math.round(h.y - 12), 24, 24);
        if (h.kind === 'frost-crystal') {
          ctx.globalAlpha = 0.16;
          ctx.strokeStyle = '#67E8F9';
          ctx.beginPath();
          ctx.arc(h.x, h.y, 105, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (h.maxHp > 0 && h.hp < h.maxHp) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(Math.round(h.x - 12), Math.round(h.y - 18), 24, 3);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(Math.round(h.x - 12), Math.round(h.y - 18), Math.max(2, Math.round((h.hp / h.maxHp) * 24)), 3);
        }
      }
      ctx.restore();
    }

    // 4th-Wall Cross-Border Beams & Telegraphs inside the square playfield
    renderInnerFourthWallBeams(ctx, this.outerBeams, nowSec);

    // Arena Boss Lasers (Solar Cross, Prism Beams, Glitch Columns, Pylon Fences, Paradox Cages, Soul Fractures)
    for (const l of this.arenaLasers) {
      ctx.save();
      if (l.telegraphTimer > 0) {
        ctx.strokeStyle = Math.floor(l.telegraphTimer * 22) % 2 === 0 ? l.color : '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = l.color;
        ctx.lineWidth = l.width;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, l.width * 0.38);
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Telegraphed enemy & Reaper dash beams
    for (const e of this.enemies) {
      if (e.telegraphTimer > 0) {
        ctx.save();
        ctx.strokeStyle = Math.floor(e.telegraphTimer * 24) % 2 === 0 ? '#EF4444' : '#FCA5A5';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y + 12);
        ctx.lineTo(e.x, ARENA_HEIGHT);
        ctx.stroke();
        ctx.restore();
      }
      if (e.kind === 'boss' && e.dashState === 'telegraph' && typeof e.dashTargetX === 'number' && typeof e.dashTargetY === 'number') {
        ctx.save();
        ctx.strokeStyle = Math.floor(nowSec * 24) % 2 === 0 ? '#F43F5E' : '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.dashTargetX, e.dashTargetY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Projectiles
    for (const b of this.bullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === 'rainbow-trail') {
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = b.color;
        ctx.fillRect(-5, -5, 10, 10);
        ctx.globalAlpha = 1;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
        continue;
      }
      if (!b.fromPlayer && typeof b.freezeTimer === 'number' && b.freezeTimer > 0 && (b.freezeDelay ?? 0) <= 0) {
        ctx.strokeStyle = '#38E8FF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (b.fromPlayer) {
        ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
        renderSkinProjectile(ctx, fx.fire, nowSec, 1.05);
      } else {
        this.renderEnemyBullet(ctx, b, nowSec);
      }
      ctx.restore();
    }

    // Complex Animated Enemies & Bosses (with velocity-driven banking & thrusters)
    for (const e of this.enemies) {
      const bank =
        e.kind === 'boss'
          ? Math.max(-0.22, Math.min(0.22, e.vx / 480))
          : Math.max(-0.38, Math.min(0.38, e.vx / 260));
      const tilt = bank + Math.sin(e.phase * 0.7) * (e.kind === 'boss' ? 0.02 : 0.035);
      const scalePx = e.kind === 'boss' ? 4 : e.kind === 'mini' ? 2.5 : 3;
      const alpha = e.cloaked ? 0.25 : 1;

      // Subtle aerodynamic engine thruster wisps behind active enemies & bosses
      if (!e.cloaked && e.kind !== 'mini') {
        const thrustCol = e.bossSpec?.accentColor ?? e.variant?.bulletColor ?? '#38E8FF';
        const jetLen = (e.kind === 'boss' ? 11 : 7) + Math.sin(nowSec * 32 + e.phase) * 2.5;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(tilt);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = thrustCol;
        if (e.kind === 'boss') {
          ctx.fillRect(-14, -e.radius - Math.round(jetLen * 0.6), 5, Math.round(jetLen));
          ctx.fillRect(9, -e.radius - Math.round(jetLen * 0.6), 5, Math.round(jetLen));
        } else {
          ctx.fillRect(-2, -e.radius - Math.round(jetLen * 0.4), 4, Math.round(jetLen));
        }
        ctx.restore();
      }

      // Gravity well / Eclipse / Vortex aura ring
      if (
        e.variant?.ability === 'gravity-vortex' ||
        e.bossSpec?.signature === 'vortex-ring' ||
        e.bossSpec?.signature === 'singularity-pull' ||
        e.bossSpec?.signature === 'eclipse-spiral'
      ) {
        ctx.save();
        const auraCol =
          e.bossSpec?.signature === 'eclipse-spiral' && (e.stance ?? 0) === 1
            ? '#EF4444'
            : e.bossSpec?.threatColor ?? '#C084FC';
        ctx.strokeStyle = auraCol;
        ctx.globalAlpha = 0.28 + Math.sin(e.phase * 2) * 0.12;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 14 + Math.sin(e.phase * 3) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Cyber Kraken Articulated Pixel Tentacle Whips
      if (e.kind === 'boss' && e.bossSpec?.signature === 'kraken-lash') {
        const krakenEnraged = e.hp < e.maxHp * 0.5;
        const reach = krakenEnraged ? 182 : 155;
        const sweepRate = krakenEnraged ? 1.85 : 1.45;
        for (const side of [-1, 1]) {
          const bx = e.x + side * 26;
          const by = e.y + 14;
          const tipAng = Math.PI / 2 + side * (0.35 + Math.sin(e.phase * sweepRate + side) * 0.55);
          for (let seg = 1; seg <= 9; seg++) {
            const frac = seg / 9;
            const wiggle = Math.sin(e.phase * 3 + seg * 0.7) * 8 * frac;
            const sx = bx + Math.cos(tipAng) * (reach * frac) + wiggle;
            const sy = by + Math.sin(tipAng) * (reach * frac);
            const sz = seg >= 8 ? 8 : 6;
            ctx.fillStyle = seg % 2 === 0 ? '#2DD4BF' : '#EC4899';
            ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), sz, sz);
          }
        }
      }

      // Frontal Armor Shield Arc
      if (e.shieldFront) {
        ctx.save();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y + 4, e.radius + 5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      drawAnimatedMatrix(
        ctx,
        e.matrix,
        e.x,
        e.y,
        scalePx,
        tilt,
        e.flash > 0,
        e.palette,
        e.animStyle,
        e.phase,
        alpha,
        bank
      );

      // Orbital Shield Satellites (Obsidian Colossus Bastion Orbs breathe in/out when enraged)
      if (e.orbitalCount > 0) {
        const isBastion = e.bossSpec?.signature === 'bastion-orbs';
        const bastionEnraged = isBastion && e.hp < e.maxHp * 0.5;
        const orbitR = isBastion
          ? e.radius + 14 + (bastionEnraged ? Math.sin(e.phase * 1.6) * 14 : 0)
          : e.radius + 10;
        const orbSz = isBastion ? 12 : 6;
        for (let k = 0; k < e.orbitalCount; k++) {
          const oa = e.phase * 1.4 + (k / e.orbitalCount) * Math.PI * 2;
          const ox = e.x + Math.cos(oa) * orbitR;
          const oy = e.y + Math.sin(oa) * orbitR;
          ctx.fillStyle = e.bossSpec?.accentColor ?? '#38E8FF';
          ctx.fillRect(Math.round(ox - orbSz / 2), Math.round(oy - orbSz / 2), orbSz, orbSz);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(Math.round(ox - 2), Math.round(oy - 2), 4, 4);
        }
      }

      if (e.hp < e.maxHp && e.kind !== 'boss') {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(Math.round(e.x - 14), Math.round(e.y - 22), 28, 3);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(
          Math.round(e.x - 14),
          Math.round(e.y - 22),
          Math.max(2, Math.round((e.hp / e.maxHp) * 28)),
          3
        );
      }
    }

    // Player Ship (or 1.25s Death Sequence)
    if (this.dyingTimer > 0) {
      const deathProgress = 1 - this.dyingTimer / 1.25;
      renderSkinDeathSequence(ctx, skin, this.px, this.py, 3.2, deathProgress);
    } else if (!this.gameOver) {
      const flickerHide = this.invuln > 0 && this.skinId !== 'SUS-10' && Math.floor(this.invuln * 20) % 2 === 0;
      if (!flickerHide) {
        // Ground-plane aerospace shadow beneath the fighter
        ctx.save();
        ctx.translate(
          Math.round(this.px + 9 - this.bank * 18),
          Math.round(this.py + 22)
        );
        ctx.rotate(this.bank * 0.35);
        ctx.fillStyle = 'rgba(2, 3, 7, 0.52)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const squash = 1 - Math.abs(this.bank) * 0.25;
        ctx.save();
        ctx.translate(this.px, this.py);
        ctx.rotate(this.bank * 0.6);
        ctx.scale(squash, 1);
        renderSkinFlame(
          ctx,
          skin,
          nowSec,
          3.2,
          skin.matrix.length,
          this.dashTimer > 0 ? 1.55 : this.keys.has('KeyW') ? 1.2 : 0.95
        );
        ctx.restore();

        drawAnimatedMatrix(
          ctx,
          skin.matrix,
          this.px,
          this.py,
          3.2,
          this.bank * 0.6,
          false,
          skin.palette as unknown as Record<string, string>,
          'hover-bob',
          nowSec * 3,
          1
        );

        // Wingman Pods Flanking Drones
        if (this.activePerks.has('wingman-drones')) {
          for (const side of [-26, 26]) {
            const dx = this.px + side;
            const dy = this.py + 4 + Math.sin(nowSec * 5 + side) * 2;
            ctx.fillStyle = '#4ADE80';
            ctx.fillRect(Math.round(dx - 4), Math.round(dy - 4), 8, 8);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(Math.round(dx - 2), Math.round(dy - 5), 4, 3);
          }
        }

        // Cryo Chill Frost Aura around Player
        if (this.chilledTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#67E8F9';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(this.px, this.py, 21, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // SUS-10 Visible Ejection Bubble Shield
        if (this.invuln > 0 && this.skinId === 'SUS-10') {
          ctx.save();
          ctx.strokeStyle = '#38E8FF';
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(this.px, this.py, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (this.muzzleFlashLife > 0) {
          renderSkinMuzzleFlash(
            ctx,
            fx.fire,
            this.muzzleX,
            this.muzzleY,
            -Math.PI / 2,
            this.muzzleFlashLife / 0.09
          );
        }

        // Crisp Dash Charge Bar directly under the pilot
        const dashReady = this.dashCharge >= 1;
        const barW = 28;
        const barH = 4;
        const bx = Math.round(this.px - barW * 0.5);
        const by = Math.round(this.py + 28);
        ctx.fillStyle = '#050814';
        ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
        ctx.strokeStyle = dashReady ? '#38E8FF' : '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 0.5, by - 0.5, barW + 1, barH + 1);
        const fillW = Math.max(0, Math.round(barW * Math.min(1, this.dashCharge)));
        if (fillW > 0) {
          ctx.fillStyle = dashReady ? '#38E8FF' : '#0284C7';
          ctx.fillRect(bx, by, fillW, barH);
          if (dashReady) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx, by, fillW, 1);
          }
        }
      }
    }

    // Tesla Coils Lightning Arcs
    for (const arc of this.lightningArcs) {
      ctx.save();
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = Math.max(0.2, arc.life / arc.maxLife);
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo((arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 14, (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 14);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      const ratio = Math.max(0, Math.min(1, p.life / p.maxLife));
      const sz = p.shrink ? Math.max(1.2, p.size * (0.35 + ratio * 0.75)) : p.size;
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.shape === 'spark') {
        const ang = Math.atan2(p.vy, p.vx);
        const spd = Math.hypot(p.vx, p.vy);
        const len = Math.max(sz * 1.4, Math.min(13, spd * 0.045 * (0.4 + ratio * 0.8)));
        ctx.rotate(ang);
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.25;
          ctx.fillStyle = p.color;
          ctx.fillRect(-len * 0.65, -sz * 0.9, len * 1.3, sz * 1.8);
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.fillRect(-len * 0.5, -sz * 0.45, len, sz * 0.9);
        if (p.hotCore && ratio > 0.4) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-len * 0.15, -sz * 0.25, len * 0.5, sz * 0.5);
        }
      } else if (p.shape === 'diamond') {
        ctx.rotate(Math.PI / 4);
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.26;
          ctx.fillStyle = p.color;
          const gsz = sz * 1.9;
          ctx.fillRect(-gsz * 0.5, -gsz * 0.5, gsz, gsz);
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-sz * 0.22, -sz * 0.22, sz * 0.44, sz * 0.44);
        }
      } else if (p.shape === 'plus') {
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.26;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.fillRect(-sz * 1.1, -1, sz * 2.2, 2);
        ctx.fillRect(-1, -sz * 1.1, 2, sz * 2.2);
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-1, -1, 2, 2);
        }
      } else {
        if (p.glow) {
          ctx.globalAlpha = ratio * 0.24;
          ctx.fillStyle = p.color;
          const gsz = sz * 2;
          ctx.fillRect(-gsz * 0.5, -gsz * 0.5, gsz, gsz);
        }
        ctx.globalAlpha = ratio;
        ctx.fillStyle = p.color;
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        if (p.hotCore && ratio > 0.45) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-sz * 0.25, -sz * 0.25, sz * 0.5, sz * 0.5);
        }
      }
      ctx.restore();
    }

    // Crisp Floating Arcade Popups (GRAZE, COUNTER!, NOVA, SIPHON)
    if (this.floatingTexts.length > 0) {
      ctx.save();
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
        ctx.fillStyle = '#000000';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  public renderOuterFourthWallCanvas(outerCtx: CanvasRenderingContext2D) {
    const bossEnemy = this.enemies.find((e) => e.kind === 'boss');
    const activeBoss = bossEnemy?.bossSpec ?? this.bossIntroSpec ?? null;
    const enraged = Boolean(bossEnemy && bossEnemy.hp < bossEnemy.maxHp * 0.5);
    const nowSec = performance.now() / 1000;

    renderOuterFourthWall(outerCtx, {
      boss: activeBoss,
      bossEnraged: enraged,
      companions: this.outerCompanions,
      beams: this.outerBeams,
      ripples: this.edgeRipples,
      particles: this.outerParticles,
      frameStress: this.frameStress,
      nowSec,
    });

    // Also render BOTH enemy shots & player counter-bolts flying outside [0..600]!
    outerCtx.save();
    outerCtx.translate(OUTER_PAD, OUTER_PAD);
    for (const b of this.bullets) {
      if (b.x >= 0 && b.x <= ARENA_WIDTH && b.y >= 0 && b.y <= ARENA_HEIGHT) continue;
      if (b.fromPlayer && this.outerCompanions.length === 0) continue;
      outerCtx.save();
      outerCtx.translate(b.x, b.y);
      if (b.fromPlayer) {
        outerCtx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
        outerCtx.globalAlpha = 0.26;
        outerCtx.fillStyle = '#38E8FF';
        outerCtx.fillRect(-b.w * 0.9, -b.h * 0.75, b.w * 1.8, b.h * 1.5);
        outerCtx.globalAlpha = 1;
        outerCtx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        outerCtx.fillStyle = '#FFFFFF';
        outerCtx.fillRect(-b.w / 4, -b.h / 4, b.w / 2, b.h / 2);
      } else {
        this.renderEnemyBullet(outerCtx, b, nowSec);
      }
      outerCtx.restore();
    }
    outerCtx.restore();
  }

  private renderEnemyBullet(ctx: CanvasRenderingContext2D, b: Bullet, nowSec: number) {
    const bw = b.w;
    const bh = b.h;
    const kind = b.kind ?? 'standard';

    if (kind === 'mine' || kind === 'mortar') {
      const pulse = 1 + Math.sin(nowSec * 16 + b.x * 0.1) * 0.16;
      const r = Math.max(bw, bh) * 0.65 * pulse;
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * (kind === 'mortar' ? 5 : 2.5));
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = Math.floor(nowSec * 14) % 2 === 0 ? b.color : '#FFFFFF';
      ctx.fillRect(-bw * 0.45, -bh * 0.45, bw * 0.9, bh * 0.9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2, -2, 4, 4);
      return;
    }

    if (kind === 'boomerang') {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * 14);
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.95, -2, bw * 1.9, 4);
      ctx.fillRect(-2, -bh * 0.95, 4, bh * 1.9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2.5, -2.5, 5, 5);
      return;
    }

    if (kind === 'cryo') {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(nowSec * 5);
      for (let arm = 0; arm < 3; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI) / 3);
        ctx.fillStyle = b.color;
        ctx.fillRect(-1.5, -bh * 0.85, 3, bh * 1.7);
        ctx.restore();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2, -2, 4, 4);
      return;
    }

    if (kind === 'homing') {
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      const pulse = 1 + Math.sin(nowSec * 18) * 0.14;
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.15 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.55, -bh * 0.45, bw * 1.1, bh * 0.9);
      ctx.fillRect(-bw * 0.3, -bh * 0.85, bw * 0.6, bh * 1.45);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.5, -bh * 0.55, 3, bh * 0.55);
      return;
    }

    if (kind === 'ricochet') {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 1.05, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2 + Math.PI / 4);
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.55, -bw * 0.55, bw * 1.1, bw * 1.1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-bw * 0.28, -bw * 0.28, bw * 0.56, bw * 0.56);
      return;
    }

    // Standard projectile: luminous lance if elongated, glowing octagonal orb if compact
    ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
    if (bh > bw + 1) {
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.85, -bh * 0.72, bw * 1.7, bh * 1.44);

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.5, -bh * 0.38, bw, bh * 0.88);
      ctx.fillRect(-bw * 0.28, -bh * 0.62, bw * 0.56, bh * 1.12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-bw * 0.22, -bh * 0.48, bw * 0.44, bh * 0.62);
    } else {
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(bw, bh) * 0.95, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color;
      ctx.fillRect(-bw * 0.52, -bh * 0.32, bw * 1.04, bh * 0.64);
      ctx.fillRect(-bw * 0.32, -bh * 0.52, bw * 0.64, bh * 1.04);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-bw * 0.25, -bh * 0.25, bw * 0.5, bh * 0.5);
    }
  }
}

export { BOSS_ROSTER, ENEMY_VARIANTS };

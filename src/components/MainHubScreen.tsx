import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DAILY_MISSION_DEFS,
  DifficultyMode,
  getDonatorLeaderboard,
  getMidnightUtcCountdown,
  getScoreLeaderboard,
  getSkinById,
  getSkinCost,
  getUtcDateKey,
  getWaveLeaderboard,
  HUB_UPGRADE_DEFS,
  HubSettings,
  HubStore,
  loadHubStore,
  RAINBOW_FLAME_COLORS,
  saveHubStore,
  SHIP_SKINS,
  ShipSkin,
  SkinId,
  WEEKLY_CALENDAR_REWARDS,
  WeeklyDayReward,
} from '../game/hubState';
import {
  getSkinFx,
  renderSkinDeathSequence,
  renderSkinFlame,
  renderSkinMuzzleFlash,
  renderSkinProjectile,
} from '../game/skinFx';
import { soundEngine } from '../game/soundEngine';
import { PixelBitmapText } from './PixelBitmapText';

export type HubMenuKey =
  | 'SINGLEPLAYER'
  | 'MISSIONS'
  | 'UPGRADES'
  | 'SETTINGS'
  | 'LEADERBOARDS'
  | 'SKINS'
  | 'DONATIONS';

type HubTab = 'HUB' | Exclude<HubMenuKey, 'SINGLEPLAYER'>;
type LbMode = 'SCORE' | 'WAVE' | 'DONATE';
type HangarPreviewMode = 'FLAME' | 'FIRE' | 'DEATH';

const MENU_ITEMS: HubMenuKey[] = [
  'SINGLEPLAYER',
  'MISSIONS',
  'UPGRADES',
  'SETTINGS',
  'LEADERBOARDS',
  'SKINS',
  'DONATIONS',
];

const DONATION_TIERS = [
  { label: '10 R$ TIP', tag: '10 R$', amount: 10 },
  { label: '50 R$ SUPPORTER', tag: '50 R$', amount: 50 },
  { label: '100 R$ VIP', tag: '100 R$', amount: 100 },
  { label: '500 R$ LEGEND', tag: '500 R$', amount: 500 },
] as const;

const CROWN_GRID = [
  '100010001',
  '110111011',
  '111111111',
  '111111111',
  '111111111',
];

interface MainHubScreenProps {
  onPlaySingleplayer: (store: HubStore, bossRush?: boolean) => void;
  onBackToTitle: () => void;
}

const PixelCrownIcon: React.FC<{ className?: string }> = ({ className = 'h-[10px] w-[18px]' }) => (
  <svg viewBox="0 0 9 5" className={`${className} shrink-0`} shapeRendering="crispEdges" aria-hidden="true">
    {CROWN_GRID.map((row, r) =>
      Array.from(row).map((ch, c) =>
        ch === '1' ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#FFD732" /> : null
      )
    )}
  </svg>
);

const COIN_PIXEL_GRID = [
  '..YYYYYY..',
  '.YWWYYYYY.',
  'YWYYYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYWWYYDDYY',
  'YYYYDDDDYY',
  '.YYYYDDYY.',
  '..DDDDDD..',
];

const PixelCoinBadge: React.FC<{ muted?: boolean; className?: string }> = ({
  muted = false,
  className = 'h-[26px] w-[26px]',
}) => {
  const palette: Record<string, string> = muted
    ? { W: '#94A3B8', Y: '#64748B', D: '#334155' }
    : { W: '#FFF8B8', Y: '#FFD741', D: '#C87D16' };

  return (
    <svg viewBox="0 0 10 10" className={`${className} shrink-0`} shapeRendering="crispEdges" aria-hidden="true">
      {COIN_PIXEL_GRID.map((row, r) =>
        Array.from(row).map((ch, c) =>
          ch !== '.' ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={palette[ch] ?? '#FFD741'} />
          ) : null
        )
      )}
    </svg>
  );
};

const CornerBrackets: React.FC<{ color?: string }> = ({ color = '#46EBFF' }) => (
  <>
    <span className="pointer-events-none absolute -top-[2px] -left-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -left-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -right-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -top-[2px] -right-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 h-[2px] w-[12px]" style={{ backgroundColor: color }} />
    <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 h-[12px] w-[2px]" style={{ backgroundColor: color }} />
  </>
);

const MiniShipIcon: React.FC<{ skin: ShipSkin; className?: string; showThrust?: boolean }> = ({
  skin,
  className = 'h-7 w-8',
  showThrust = false,
}) => {
  const rows = skin.matrix.length;
  const cols = skin.matrix[0]?.length ?? 12;
  const paletteMap = skin.palette as unknown as Record<string, string>;

  return (
    <svg
      viewBox={`0 0 ${cols} ${rows + 2}`}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {skin.matrix.map((row, r) =>
        Array.from(row).map((ch, c) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill={paletteMap[ch] ?? '#FFFFFF'}
            />
          );
        })
      )}
      {showThrust &&
        (skin.rainbowThrust ? (
          RAINBOW_FLAME_COLORS.map((col, idx) => (
            <rect
              key={`rb-${idx}`}
              x={3 + idx}
              y={rows}
              width={1}
              height={idx % 2 === 0 ? 2 : 1}
              fill={col}
            />
          ))
        ) : (
          <>
            <rect x={4} y={rows} width={1} height={2} fill={skin.thrusterColor} />
            <rect x={7} y={rows} width={1} height={2} fill={skin.thrusterColor} />
          </>
        ))}
    </svg>
  );
};

// Live animated fighter preview for the Inspection Bay in SKINS
const FighterHangarCanvas: React.FC<{
  skin: ShipSkin;
  mode: HangarPreviewMode;
  fxNonce: number;
}> = ({ skin, mode, fxNonce }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skinRef = useRef<ShipSkin>(skin);
  const modeRef = useRef<HangarPreviewMode>(mode);
  const deathElapsedRef = useRef<number>(0);

  useEffect(() => {
    skinRef.current = skin;
    deathElapsedRef.current = 0;
  }, [skin]);

  useEffect(() => {
    modeRef.current = mode;
    deathElapsedRef.current = 0;
  }, [mode, fxNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string }[] = [];
    const demoBullets: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let fireCd = 0;
    let muzzleLife = 0;
    let time = 0;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      const currentSkin = skinRef.current;
      const currentMode = modeRef.current;
      const currentFx = getSkinFx(currentSkin);
      const pal = currentSkin.palette as unknown as Record<string, string>;
      const matrix = currentSkin.matrix;
      const cx = w * 0.5;
      const cy = (currentMode === 'FIRE' ? h * 0.62 : h * 0.48) + Math.sin(time * 2.4) * 2.2;

      const px = 4.6;
      const rows = matrix.length;
      const cols = matrix[0]?.length ?? 12;
      const ox = cx - (cols * px) / 2;
      const oy = cy - (rows * px) / 2;

      if (currentMode === 'DEATH') {
        deathElapsedRef.current += dt;
        const cycle = 1.65;
        const tInCycle = deathElapsedRef.current % cycle;
        const progress = Math.min(1, tInCycle / 1.25);
        renderSkinDeathSequence(ctx, currentSkin, cx, h * 0.5, px, progress);
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (Math.random() < (currentSkin.rainbowThrust ? 0.92 : 0.72)) {
        if (currentSkin.rainbowThrust) {
          const band = Math.floor(Math.random() * RAINBOW_FLAME_COLORS.length);
          particles.push({
            x: ox + (3 + band + 0.5) * px + (Math.random() - 0.5) * 1.5,
            y: oy + rows * px,
            vx: (Math.random() - 0.5) * 10,
            vy: 60 + Math.random() * 40,
            life: 0.25 + Math.random() * 0.14,
            max: 0.39,
            color: RAINBOW_FLAME_COLORS[band],
          });
        } else {
          const spreadX = (Math.random() - 0.5) * 16 * currentFx.flame.spread;
          particles.push({
            x: cx + spreadX,
            y: oy + rows * px,
            vx: (Math.random() - 0.5) * 14,
            vy: 52 + Math.random() * 38,
            life: 0.22 + Math.random() * 0.12,
            max: 0.34,
            color: Math.random() < 0.6 ? currentFx.flame.primary : currentFx.flame.secondary,
          });
        }
      }

      if (currentMode === 'FIRE') {
        fireCd -= dt;
        if (muzzleLife > 0) muzzleLife = Math.max(0, muzzleLife - dt);
        if (fireCd <= 0) {
          fireCd = 0.24;
          muzzleLife = 0.1;
          demoBullets.push(
            { x: cx - 8, y: oy, vx: -10, vy: -260, life: 0.5 },
            { x: cx + 8, y: oy, vx: 10, vy: -260, life: 0.5 }
          );
        }
      } else {
        demoBullets.length = 0;
        muzzleLife = 0;
      }

      for (let i = demoBullets.length - 1; i >= 0; i--) {
        const b = demoBullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.life <= 0 || b.y < -12) {
          demoBullets.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        renderSkinProjectile(ctx, currentFx.fire, time, 1.05);
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life / p.max) * 0.85;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - 1.5), Math.round(p.y), 3, 4);
      }
      ctx.globalAlpha = 1;

      const bankAngle = currentMode === 'FIRE' ? Math.sin(time * 2.2) * 0.04 : Math.sin(time * 1.5) * 0.07;
      const squash = 1 - Math.abs(bankAngle) * 0.4;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(bankAngle);
      ctx.scale(squash, 1);
      renderSkinFlame(ctx, currentSkin, time, px, rows, 0.95);

      const hw = (cols * px) / 2;
      const hh = (rows * px) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ch = matrix[r][c];
          if (ch === '.') continue;
          ctx.fillStyle = pal[ch] ?? '#FFFFFF';
          ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px), Math.ceil(px), Math.ceil(px));
        }
      }
      ctx.restore();

      if (muzzleLife > 0) {
        renderSkinMuzzleFlash(ctx, currentFx.fire, cx, oy - 3, -Math.PI / 2, muzzleLife / 0.1);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixelated block h-full w-full" />;
};

function trimName(s: string, maxLen: number): string {
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function rankColor(rank: number, isPlayer?: boolean): string {
  if (isPlayer) return '#46F0FF';
  if (rank === 1) return '#FFDC46';
  if (rank === 2) return '#CDDCEB';
  if (rank === 3) return '#DC914B';
  return '#D7E1F0';
}

export const MainHubScreen: React.FC<MainHubScreenProps> = ({
  onPlaySingleplayer,
  onBackToTitle,
}) => {
  const [store, setStore] = useState<HubStore>(() => loadHubStore());
  const [tab, setTab] = useState<HubTab>('HUB');
  const [sel, setSel] = useState<number>(0); // 0..6 for HUB options
  const [sub, setSub] = useState<number>(0); // 0-indexed item inside sub-tabs
  const [bMode, setBMode] = useState<LbMode>('SCORE');
  const [lbPage, setLbPage] = useState<number>(1);
  const [hangarMode, setHangarMode] = useState<HangarPreviewMode>('FLAME');
  const [fxNonce, setFxNonce] = useState<number>(0);
  const [utcCountdown, setUtcCountdown] = useState<string>(() => getMidnightUtcCountdown());
  const [weeklyOpen, setWeeklyOpen] = useState<boolean>(false);
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const [hubScale, setHubScale] = useState<number>(1);

  const todayUtc = getUtcDateKey();
  const effectiveClaimedDays =
    store.weeklyReward.claimedDays >= 7 && store.weeklyReward.lastClaimDate !== todayUtc
      ? 0
      : store.weeklyReward.claimedDays;
  const canClaimToday = store.weeklyReward.lastClaimDate !== todayUtc && effectiveClaimedDays < 7;
  const nextClaimableDay = canClaimToday ? effectiveClaimedDays + 1 : null;

  const playTone = useCallback(
    (f1: number, f2: number, dur = 0.055, vol = 0.035, type: OscillatorType = 'square') => {
      if (!store.settings.sfxEnabled) return;
      soundEngine.tone(f1, f2, dur, type, vol);
    },
    [store.settings.sfxEnabled]
  );

  // Responsive UIScale equivalent for 900x420 Hub stage
  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const next = Math.min(1.18, (vw * 0.94) / 900, (vh * 0.88) / 420);
      setHubScale(Math.max(0.36, next));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Live UTC countdown for Daily Contracts & 7-Day Rewards
  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcCountdown(getMidnightUtcCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(store.settings.sfxEnabled);
    if (store.settings.sfxEnabled) {
      soundEngine.startBgm('hub');
    } else {
      soundEngine.stopBgm();
    }
    return () => {
      soundEngine.stopBgm();
    };
  }, [store.settings.sfxEnabled]);

  const updateStore = useCallback((updater: (prev: HubStore) => HubStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveHubStore(next);
      return next;
    });
  }, []);

  const showFlash = useCallback((msg: string) => {
    setFlashMsg(msg);
    window.setTimeout(() => {
      setFlashMsg((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  const openWeeklyPanel = useCallback(() => {
    playTone(460, 740, 0.06, 0.035, 'triangle');
    setWeeklyOpen(true);
  }, [playTone]);

  const claimCalendarDay = useCallback(
    (dayReward: WeeklyDayReward) => {
      if (dayReward.day <= effectiveClaimedDays) {
        playTone(420, 520, 0.05, 0.025, 'triangle');
        showFlash(`DAY ${dayReward.day} ALREADY CLAIMED`);
        return;
      }
      if (nextClaimableDay === null) {
        playTone(210, 140, 0.06, 0.03, 'sawtooth');
        showFlash(`NEXT REWARD IN ${utcCountdown}`);
        return;
      }
      if (dayReward.day !== nextClaimableDay) {
        playTone(210, 140, 0.06, 0.03, 'sawtooth');
        showFlash(`CLAIM DAY ${nextClaimableDay} FIRST`);
        return;
      }

      const grantsShip = Boolean(dayReward.shipId && !store.unlockedSkins.includes(dayReward.shipId));
      const bonusIfOwned = dayReward.shipId && !grantsShip ? 300 : 0;
      const totalCr = dayReward.coins + bonusIfOwned;

      playTone(540, 1320, 0.16, 0.05, 'triangle');
      updateStore((prev) => ({
        ...prev,
        coins: prev.coins + totalCr,
        weeklyReward: {
          claimedDays: dayReward.day,
          lastClaimDate: todayUtc,
        },
        unlockedSkins:
          dayReward.shipId && !prev.unlockedSkins.includes(dayReward.shipId)
            ? [...prev.unlockedSkins, dayReward.shipId]
            : prev.unlockedSkins,
      }));
      showFlash(grantsShip ? `+${dayReward.coins} CR & SOUL GUARD!` : `DAY ${dayReward.day}: +${totalCr} CR!`);
    },
    [
      effectiveClaimedDays,
      nextClaimableDay,
      playTone,
      showFlash,
      store.unlockedSkins,
      todayUtc,
      updateStore,
      utcCountdown,
    ]
  );

  const claimMission = useCallback(
    (idx: number) => {
      const m = DAILY_MISSION_DEFS[idx];
      if (!m) return;
      const prog = Math.min(m.target, store.missions[m.progKey]);
      const isDone = store.missions.claimed[m.id];
      if (prog >= m.target && !isDone) {
        playTone(520, 1240, 0.12, 0.045, 'triangle');
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins + m.reward,
          missions: {
            ...prev.missions,
            claimed: {
              ...prev.missions.claimed,
              [m.id]: true,
            },
          },
        }));
        showFlash(`CONTRACT COMPLETE: +${m.reward} CR`);
      } else {
        playTone(170, 110, 0.06, 0.025, 'sawtooth');
      }
    },
    [playTone, showFlash, store.missions, updateStore]
  );

  const buyUpgrade = useCallback(
    (idx: number) => {
      const upg = HUB_UPGRADE_DEFS[idx];
      if (!upg) return;
      const curRank = store.upgrades[upg.id];
      if (curRank >= upg.maxRank) {
        playTone(220, 220, 0.05, 0.02, 'square');
        return;
      }
      const nextCost = upg.costs[curRank];
      if (store.coins >= nextCost) {
        playTone(520, 1180, 0.1, 0.045, 'triangle');
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins - nextCost,
          upgrades: {
            ...prev.upgrades,
            [upg.id]: curRank + 1,
          },
        }));
        showFlash(`${upg.title} RANK ${curRank + 1}`);
      } else {
        playTone(170, 110, 0.08, 0.035, 'sawtooth');
        showFlash(`NEED ${nextCost} CR`);
      }
    },
    [playTone, showFlash, store.coins, store.upgrades, updateStore]
  );

  const toggleSettingAt = useCallback(
    (idx: number) => {
      const keys: (keyof HubSettings)[] = [
        'sfxEnabled',
        'crtScanlines',
        'screenShake',
        'autoFire',
        'difficulty',
      ];
      const key = keys[idx];
      if (!key) return;
      playTone(540, 860, 0.06, 0.035, 'triangle');
      updateStore((prev) => {
        if (key === 'difficulty') {
          const nextDiff: DifficultyMode =
            prev.settings.difficulty === 'STANDARD' ? 'VOID-HARD' : 'STANDARD';
          return {
            ...prev,
            settings: { ...prev.settings, difficulty: nextDiff },
          };
        }
        return {
          ...prev,
          settings: {
            ...prev.settings,
            [key]: !prev.settings[key],
          },
        };
      });
    },
    [playTone, updateStore]
  );

  const buyOrEquipSkin = useCallback(
    (skin: ShipSkin) => {
      const isOwned =
        (!skin.weeklyExclusive && skin.price === 0) ||
        store.unlockedSkins.includes(skin.id);
      if (isOwned) {
        playTone(620, 1080, 0.07, 0.04, 'triangle');
        updateStore((prev) => ({ ...prev, selectedSkin: skin.id }));
        return;
      }
      if (skin.weeklyExclusive) {
        openWeeklyPanel();
        return;
      }
      const cost = getSkinCost(skin);
      if (store.coins >= cost) {
        playTone(520, 1160, 0.11, 0.045, 'triangle');
        updateStore((prev) => ({
          ...prev,
          coins: prev.coins - cost,
          unlockedSkins: Array.from(new Set([...prev.unlockedSkins, skin.id])),
          selectedSkin: skin.id,
        }));
        showFlash(`UNLOCKED ${skin.name}`);
      } else {
        playTone(170, 110, 0.09, 0.04, 'sawtooth');
        showFlash(`NEED ${cost} CR`);
      }
    },
    [openWeeklyPanel, playTone, showFlash, store.coins, store.unlockedSkins, updateStore]
  );

  const donateTier = useCallback(
    (idx: number) => {
      const tier = DONATION_TIERS[idx];
      if (!tier) return;
      playTone(540, 1280, 0.12, 0.045, 'triangle');
      updateStore((prev) => ({
        ...prev,
        playerDonated: prev.playerDonated + tier.amount,
      }));
      showFlash(`THANK YOU! +${tier.amount}R$ RECORDED`);
    },
    [playTone, showFlash, updateStore]
  );

  const waveBoard = useMemo(() => getWaveLeaderboard(store), [store]);
  const scoreBoard = useMemo(() => getScoreLeaderboard(store), [store]);
  const donatorBoard = useMemo(() => getDonatorLeaderboard(store), [store]);

  const activeLbRows = useMemo(() => {
    if (bMode === 'SCORE') {
      return scoreBoard.map((r, i) => ({
        rank: i + 1,
        name: r.name,
        valStr: String(r.score),
        isPlayer: r.isPlayer,
      }));
    }
    if (bMode === 'WAVE') {
      return waveBoard.map((r, i) => ({
        rank: i + 1,
        name: r.name,
        valStr: `W${r.wave}`,
        isPlayer: r.isPlayer,
      }));
    }
    return donatorBoard.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      valStr: `${r.amount}R$`,
      isPlayer: r.isPlayer,
    }));
  }, [bMode, donatorBoard, scoreBoard, waveBoard]);

  const myLbRank = useMemo(() => {
    const found = activeLbRows.find((r) => r.isPlayer);
    return found ? found.rank : null;
  }, [activeLbRows]);

  // Keyboard navigation matching SoulbreakerHubUI
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (weeklyOpen) {
        if (e.code === 'Escape' || e.code === 'KeyX' || e.code === 'Backspace') {
          e.preventDefault();
          playTone(260, 180, 0.05, 0.03, 'square');
          setWeeklyOpen(false);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          if (nextClaimableDay !== null) {
            const targetReward = WEEKLY_CALENDAR_REWARDS[nextClaimableDay - 1];
            if (targetReward) claimCalendarDay(targetReward);
          } else {
            playTone(260, 180, 0.05, 0.03, 'square');
            setWeeklyOpen(false);
          }
        }
        return;
      }

      if (tab === 'HUB') {
        if (e.code === 'Escape') {
          e.preventDefault();
          playTone(220, 160, 0.06, 0.03, 'square');
          onBackToTitle();
          return;
        }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSel((prev) => (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSel((prev) => (prev + 1) % MENU_ITEMS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          const opt = MENU_ITEMS[sel];
          if (opt === 'SINGLEPLAYER') {
            playTone(620, 1240, 0.09, 0.045, 'triangle');
            onPlaySingleplayer(store, false);
          } else {
            playTone(480, 720, 0.06, 0.035, 'triangle');
            setTab(opt);
            setSub(0);
            setLbPage(1);
          }
        }
        return;
      }

      // Inside Sub-tabs
      if (e.code === 'KeyX' || e.code === 'Backspace' || e.code === 'Escape') {
        e.preventDefault();
        playTone(260, 180, 0.05, 0.03, 'square');
        setTab('HUB');
        return;
      }

      if (tab === 'MISSIONS') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 1 + DAILY_MISSION_DEFS.length) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 1) % DAILY_MISSION_DEFS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          claimMission(sub);
        }
        return;
      }

      if (tab === 'UPGRADES') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 1 + HUB_UPGRADE_DEFS.length) % HUB_UPGRADE_DEFS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 1) % HUB_UPGRADE_DEFS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          buyUpgrade(sub);
        }
        return;
      }

      if (tab === 'SETTINGS') {
        const count = 5;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev - 1 + count) % count);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((prev) => (prev + 1) % count);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          toggleSettingAt(sub);
        }
        return;
      }

      if (tab === 'LEADERBOARDS') {
        const maxPages = Math.max(1, Math.ceil(Math.min(100, activeLbRows.length) / 8));
        if (e.code === 'Tab') {
          e.preventDefault();
          playTone(440, 660, 0.04, 0.025, 'triangle');
          setBMode((m) => (m === 'SCORE' ? 'WAVE' : m === 'WAVE' ? 'DONATE' : 'SCORE'));
          setLbPage(1);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          setLbPage((p) => Math.max(1, p - 1));
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          setLbPage((p) => Math.min(maxPages, p + 1));
        }
        return;
      }

      if (tab === 'SKINS') {
        const SKINS_PER_PAGE = 8;
        const totalPages = Math.ceil(SHIP_SKINS.length / SKINS_PER_PAGE);
        const curPage = Math.floor(sub / SKINS_PER_PAGE) + 1;

        if (e.code === 'KeyQ') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = ((curPage - 2 + totalPages) % totalPages) + 1;
          setSub((nextPage - 1) * SKINS_PER_PAGE);
        } else if (e.code === 'KeyE') {
          e.preventDefault();
          playTone(380, 500, 0.04, 0.025, 'square');
          const nextPage = (curPage % totalPages) + 1;
          setSub((nextPage - 1) * SKINS_PER_PAGE);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 1));
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 1));
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.max(0, p - 4));
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(340, 440, 0.035, 0.02, 'square');
          setSub((p) => Math.min(SHIP_SKINS.length - 1, p + 4));
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          const sk = SHIP_SKINS[sub];
          if (sk) buyOrEquipSkin(sk);
        }
        return;
      }

      if (tab === 'DONATIONS') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((p) => (p - 1 + DONATION_TIERS.length) % DONATION_TIERS.length);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          playTone(360, 480, 0.04, 0.025, 'square');
          setSub((p) => (p + 1) % DONATION_TIERS.length);
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyZ') {
          e.preventDefault();
          donateTier(sub);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeLbRows.length,
    buyUpgrade,
    buyOrEquipSkin,
    claimCalendarDay,
    claimMission,
    donateTier,
    nextClaimableDay,
    onBackToTitle,
    onPlaySingleplayer,
    playTone,
    sel,
    store,
    sub,
    tab,
    toggleSettingAt,
    weeklyOpen,
  ]);

  const headerTitle =
    tab === 'HUB'
      ? 'SOULBREAKER // COMMAND'
      : tab === 'MISSIONS'
      ? 'COMMAND // DAILY CONTRACTS'
      : tab === 'UPGRADES'
      ? 'TECH LAB // PERMANENT SYSTEMS'
      : tab === 'SETTINGS'
      ? 'SYSTEMS // OPTIONS'
      : tab === 'LEADERBOARDS'
      ? 'COMMAND // LEADERBOARDS'
      : tab === 'SKINS'
      ? `HANGAR // ${SHIP_SKINS.length}-PILOT SHIP MATRIX`
      : 'SUPPORT // DONATIONS';

  const headerColor = tab === 'DONATIONS' ? '#FFD741' : '#46EBFF';

  // Skins pagination calculations
  const SKINS_PER_PAGE = 8;
  const totalSkinPages = Math.ceil(SHIP_SKINS.length / SKINS_PER_PAGE);
  const clampedSubSkin = Math.min(SHIP_SKINS.length - 1, Math.max(0, sub));
  const curSkinPage = Math.floor(clampedSubSkin / SKINS_PER_PAGE) + 1;
  const startSkinIdx = (curSkinPage - 1) * SKINS_PER_PAGE;
  const pageSkins = SHIP_SKINS.slice(startSkinIdx, startSkinIdx + SKINS_PER_PAGE);
  const selSkin = SHIP_SKINS[clampedSubSkin] ?? SHIP_SKINS[0];
  const isSelOwned =
    (!selSkin.weeklyExclusive && selSkin.price === 0) ||
    store.unlockedSkins.includes(selSkin.id);
  const isSelEq = store.selectedSkin === selSkin.id;

  // Leaderboard pagination
  const totalLbEntries = Math.min(100, activeLbRows.length);
  const maxLbPages = Math.max(1, Math.ceil(totalLbEntries / 8));
  const safeLbPage = Math.min(maxLbPages, Math.max(1, lbPage));
  const lbSlice = activeLbRows.slice((safeLbPage - 1) * 8, safeLbPage * 8);

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#04050A] select-none">
      {store.settings.crtScanlines && (
        <div className="crt-scanlines pointer-events-none fixed inset-0 z-50 opacity-25" />
      )}

      {/* Centered 900x420 Hub Stage matching SoulbreakerHubUI proportions */}
      <div
        className="relative shrink-0"
        style={{
          width: 900,
          height: 420,
          transform: `scale(${hubScale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Main Left / Centered Command Panel (540x420) */}
        <section
          className="absolute top-0 border-2 border-[#2882AF] bg-[#070A12]"
          style={{
            width: 540,
            height: 420,
            left: tab === 'HUB' ? 0 : 180,
          }}
        >
          <CornerBrackets color="#46EBFF" />

          {/* Header Bar (536x44) */}
          <header className="relative flex h-[44px] w-full items-center justify-between border-b border-[#2878A5] bg-[#0B101C] px-[18px]">
            <PixelBitmapText text={headerTitle} color={headerColor} scale={2} letterGap={1} />
            <div className="flex items-center gap-2">
              {flashMsg && (
                <span
                  style={{ fontFamily: '"DotGothic16", monospace' }}
                  className="bg-[#0E2236] px-1.5 py-0.5 text-[10px] tracking-[0.08em] text-[#82FFAF]"
                >
                  {flashMsg}
                </span>
              )}
              <PixelBitmapText text={`CR:${store.coins}`} color="#FFDC55" scale={2} letterGap={1} />
            </div>
          </header>

          {/* 1. HUB MAIN TAB */}
          {tab === 'HUB' && (
            <div className="relative flex h-[372px] flex-col items-center px-[20px] pt-[8px]">
              {/* Weekly Reward 7-Day Banner (500x24) - Opens 7-Day Calendar once clicked */}
              <button
                type="button"
                onClick={openWeeklyPanel}
                className={`flex h-[24px] w-[500px] cursor-pointer items-center justify-center border transition-colors ${
                  canClaimToday
                    ? 'border-[#FFD741]/70 bg-[#1B150A] hover:bg-[#2B2110]'
                    : 'border-[#2882AF]/45 bg-[#0C232A] hover:bg-[#112F38]'
                }`}
              >
                <PixelBitmapText
                  text={
                    canClaimToday
                      ? `[ WEEKLY REWARD: DAY ${nextClaimableDay}/7 READY // CLICK TO OPEN ]`
                      : `[ 7-DAY REWARDS: ${effectiveClaimedDays}/7 CLAIMED // NEXT IN ${utcCountdown} ]`
                  }
                  color={canClaimToday ? '#FFD741' : '#46F0FF'}
                  scale={1.6}
                  letterGap={1}
                />
              </button>

              {/* 7 Stacked Menu Buttons (420x34, 6px gap -> 40px step) */}
              <div className="mt-[8px] flex flex-col gap-[6px]">
                {MENU_ITEMS.map((name, idx) => {
                  const active = idx === sel;
                  return (
                    <button
                      key={name}
                      type="button"
                      onMouseEnter={() => {
                        if (sel !== idx) {
                          playTone(340, 440, 0.03, 0.02, 'square');
                          setSel(idx);
                        }
                      }}
                      onClick={() => {
                        if (name === 'SINGLEPLAYER') {
                          playTone(620, 1240, 0.09, 0.045, 'triangle');
                          onPlaySingleplayer(store, false);
                        } else {
                          playTone(480, 720, 0.06, 0.035, 'triangle');
                          setTab(name);
                          setSub(0);
                          setLbPage(1);
                        }
                      }}
                      className={`relative flex h-[34px] w-[420px] cursor-pointer items-center justify-center ${
                        active
                          ? 'border-2 border-[#46EBFF] bg-[#0E2236]'
                          : 'border border-[#1C2A41] bg-[#0A0E18] hover:border-[#2882AF]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-0 left-0 h-full w-[4px] bg-[#FFE155]" />
                      )}
                      <PixelBitmapText
                        text={name}
                        color={active ? '#FFF56E' : '#DCE6F5'}
                        scale={2}
                        letterGap={1}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    playTone(240, 160, 0.05, 0.03, 'square');
                    onBackToTitle();
                  }}
                  className="cursor-pointer opacity-75 hover:opacity-100"
                >
                  <PixelBitmapText text="[ESC] TITLE" color="#788CA5" scale={1.4} letterGap={1} />
                </button>
                <PixelBitmapText
                  text="[W/S] NAVIGATE   [ENTER / CLICK] SELECT"
                  color="#788CA5"
                  scale={1.5}
                  letterGap={1}
                />
              </div>
            </div>
          )}

          {/* 2. MISSIONS TAB */}
          {tab === 'MISSIONS' && (
            <div className="relative flex h-[372px] flex-col px-[24px] pt-[10px]">
              <div className="mb-[8px]">
                <PixelBitmapText
                  text={`DAILY ROTATION // RESETS IN: ${utcCountdown}`}
                  color="#91B4D2"
                  scale={1.5}
                  letterGap={1}
                />
              </div>

              <div className="flex flex-col gap-[10px]">
                {DAILY_MISSION_DEFS.map((m, idx) => {
                  const prog = Math.min(m.target, store.missions[m.progKey]);
                  const isDone = store.missions.claimed[m.id];
                  const canClaim = prog >= m.target && !isDone;
                  const active = idx === sub;

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onMouseEnter={() => {
                        if (sub !== idx) setSub(idx);
                      }}
                      onClick={() => claimMission(idx)}
                      className={`relative flex h-[78px] w-[490px] cursor-pointer items-center justify-between px-[16px] text-left ${
                        active ? 'bg-[#0E2034]' : 'bg-[#090D16]'
                      } ${
                        canClaim
                          ? 'border-2 border-[#FFD741]'
                          : active
                          ? 'border-2 border-[#46EBFF]'
                          : 'border border-[#1C2A41]'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-[6px]">
                        <PixelBitmapText
                          text={m.title}
                          color={canClaim ? '#FFF564' : '#FFFFFF'}
                          scale={2}
                          letterGap={1}
                        />
                        <PixelBitmapText text={m.desc} color="#8CA5C3" scale={1.4} letterGap={1} />
                        <div className="mt-[2px] flex items-center gap-[10px]">
                          <div className="h-[6px] w-[280px] bg-[#121826]">
                            <div
                              className="h-full transition-all"
                              style={{
                                width: `${Math.min(100, (prog / m.target) * 100)}%`,
                                backgroundColor: canClaim ? '#FFD741' : '#3CEBFF',
                              }}
                            />
                          </div>
                          <PixelBitmapText
                            text={`${prog}/${m.target}`}
                            color="#A0B9D2"
                            scale={1.4}
                            letterGap={1}
                          />
                        </div>
                      </div>

                      <div
                        className={`flex h-[34px] w-[115px] shrink-0 items-center justify-center border ${
                          canClaim
                            ? 'border-[#50F582] bg-[#16412D]'
                            : isDone
                            ? 'border-[#2D374B] bg-[#121620]'
                            : 'border-[#2D374B] bg-[#0E1420]'
                        }`}
                      >
                        <PixelBitmapText
                          text={isDone ? 'CLAIMED' : `+${m.reward} CR`}
                          color={isDone ? '#788296' : canClaim ? '#82FFAF' : '#A0B4CD'}
                          scale={1.8}
                          letterGap={1}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] CLAIM CONTRACT"
                  color="#788CA5"
                  scale={1.6}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 3. UPGRADES TAB */}
          {tab === 'UPGRADES' && (
            <div className="relative flex h-[372px] flex-col items-center px-[28px] pt-[14px]">
              <div className="flex flex-col gap-[10px]">
                {HUB_UPGRADE_DEFS.map((upg, idx) => {
                  const active = idx === sub;
                  const curRank = store.upgrades[upg.id];
                  const isMax = curRank >= upg.maxRank;
                  const nextCost = isMax ? 0 : upg.costs[curRank];

                  return (
                    <button
                      key={upg.id}
                      type="button"
                      onMouseEnter={() => {
                        if (sub !== idx) setSub(idx);
                      }}
                      onClick={() => {
                        setSub(idx);
                        buyUpgrade(idx);
                      }}
                      className={`flex h-[60px] w-[480px] cursor-pointer items-center justify-between px-[16px] text-left ${
                        active
                          ? 'border-2 border-[#46EBFF] bg-[#0E2034]'
                          : 'border border-[#1C2A41] bg-[#0A0E18]'
                      }`}
                    >
                      <div className="flex flex-col gap-[6px]">
                        <div className="flex items-center gap-[10px]">
                          <PixelBitmapText
                            text={upg.title}
                            color={active ? '#FFF56E' : '#FFFFFF'}
                            scale={2}
                            letterGap={1}
                          />
                          <PixelBitmapText
                            text={`RNK ${curRank}/${upg.maxRank}`}
                            color="#46EBFF"
                            scale={1.4}
                            letterGap={1}
                          />
                        </div>
                        <PixelBitmapText text={upg.desc} color="#829BB9" scale={1.4} letterGap={1} />
                      </div>

                      <div
                        className={`flex h-[32px] w-[130px] shrink-0 items-center justify-center border ${
                          isMax
                            ? 'border-[#374155] bg-[#181C2A]'
                            : store.coins >= nextCost
                            ? 'border-[#46EB8C] bg-[#12382A]'
                            : 'border-[#574B28] bg-[#181512]'
                        }`}
                      >
                        <PixelBitmapText
                          text={isMax ? 'MAX RANK' : `${nextCost} CR`}
                          color={
                            isMax
                              ? '#8C96AA'
                              : store.coins >= nextCost
                              ? '#78FFAA'
                              : '#FFD741'
                          }
                          scale={1.8}
                          letterGap={1}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] UPGRADE"
                  color="#788CA5"
                  scale={1.6}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 4. SETTINGS TAB */}
          {tab === 'SETTINGS' && (
            <div className="relative flex h-[372px] flex-col items-center px-[28px] pt-[12px]">
              <div className="flex flex-col gap-[8px]">
                {[
                  {
                    label: 'SOUND FX',
                    desc: 'AMBIENT DRONE + TERMINAL AUDIO',
                    isOn: store.settings.sfxEnabled,
                    pillText: store.settings.sfxEnabled ? 'ON' : 'OFF',
                  },
                  {
                    label: 'CRT FILTER',
                    desc: 'RETRO SCANLINE OVERLAY',
                    isOn: store.settings.crtScanlines,
                    pillText: store.settings.crtScanlines ? 'ON' : 'OFF',
                  },
                  {
                    label: 'SCREEN SHAKE',
                    desc: 'IMPACT + KILL CAMERA SHUDDER',
                    isOn: store.settings.screenShake,
                    pillText: store.settings.screenShake ? 'ON' : 'OFF',
                  },
                  {
                    label: 'AUTO-FIRE',
                    desc: 'CONTINUOUS WEAPON DISCHARGE',
                    isOn: store.settings.autoFire,
                    pillText: store.settings.autoFire ? 'ON' : 'OFF',
                  },
                  {
                    label: 'DIFFICULTY',
                    desc: 'COMBAT INTENSITY PRESET',
                    isOn: store.settings.difficulty === 'VOID-HARD',
                    pillText: store.settings.difficulty === 'VOID-HARD' ? 'VOID-HARD' : 'STD',
                  },
                ].map((item, idx) => {
                  const active = idx === sub;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onMouseEnter={() => {
                        if (sub !== idx) setSub(idx);
                      }}
                      onClick={() => {
                        setSub(idx);
                        toggleSettingAt(idx);
                      }}
                      className={`flex h-[52px] w-[480px] cursor-pointer items-center justify-between px-[16px] text-left ${
                        active
                          ? 'border-2 border-[#46EBFF] bg-[#0E1E30]'
                          : 'border border-[#1C2A41] bg-[#0A0E18]'
                      }`}
                    >
                      <div className="flex flex-col gap-[4px]">
                        <PixelBitmapText
                          text={item.label}
                          color={active ? '#FFF56E' : '#FFFFFF'}
                          scale={2}
                          letterGap={1}
                        />
                        <PixelBitmapText text={item.desc} color="#829BB9" scale={1.3} letterGap={1} />
                      </div>

                      <div
                        className={`flex h-[28px] min-w-[78px] shrink-0 items-center justify-center border px-2 ${
                          item.isOn
                            ? 'border-[#41F0D2] bg-[#124144]'
                            : 'border-[#414B5F] bg-[#181C2A]'
                        }`}
                      >
                        <PixelBitmapText
                          text={item.pillText}
                          color={item.isOn ? '#91FFE6' : '#8791A5'}
                          scale={1.8}
                          letterGap={1}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] TOGGLE"
                  color="#788CA5"
                  scale={1.6}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 5. LEADERBOARDS TAB */}
          {tab === 'LEADERBOARDS' && (
            <div className="relative flex h-[372px] flex-col px-[18px] pt-[10px]">
              {/* 3 Leaderboard Mode Tabs */}
              <div className="flex items-center justify-between gap-[9px]">
                {(
                  [
                    { key: 'SCORE', label: 'TOP 100 SCORE' },
                    { key: 'WAVE', label: 'WAVES' },
                    { key: 'DONATE', label: 'DONATORS' },
                  ] as const
                ).map((m) => {
                  const active = bMode === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        playTone(440, 660, 0.04, 0.025, 'triangle');
                        setBMode(m.key);
                        setLbPage(1);
                      }}
                      className={`flex h-[28px] w-[162px] cursor-pointer items-center justify-center ${
                        active
                          ? 'border-[1.5px] border-[#46EBFF] bg-[#10283E]'
                          : 'border-[1.5px] border-[#1C2C44] bg-[#0A0E18] hover:border-[#2882AF]'
                      }`}
                    >
                      <PixelBitmapText
                        text={m.label}
                        color={active ? '#FFFFFF' : '#8296AF'}
                        scale={1.6}
                        letterGap={1}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-[10px] mb-[8px] px-[4px]">
                <PixelBitmapText
                  text={`YOUR RANK: ${myLbRank ? `#${myLbRank}` : 'UNRANKED'}`}
                  color="#FFD741"
                  scale={1.8}
                  letterGap={1}
                />
              </div>

              {/* 8 Rows Table */}
              <div className="flex flex-col gap-[4px]">
                {lbSlice.length === 0 ? (
                  <div className="flex h-[200px] items-center justify-center">
                    <PixelBitmapText text="NO RECORDS YET" color="#FFFFFF" scale={2} letterGap={1} />
                  </div>
                ) : (
                  lbSlice.map((it, idx) => {
                    const col = rankColor(it.rank, it.isPlayer);
                    return (
                      <div
                        key={`${bMode}-${it.rank}-${it.name}`}
                        className={`flex h-[24px] w-[500px] items-center justify-between px-[10px] ${
                          it.isPlayer
                            ? 'bg-[#0E2234]'
                            : idx % 2 === 0
                            ? 'bg-[#0B101C]'
                            : 'bg-[#080B14]'
                        }`}
                      >
                        <div className="flex items-center gap-[14px]">
                          <div className="w-[46px]">
                            <PixelBitmapText text={`#${it.rank}`} color={col} scale={1.7} letterGap={1} />
                          </div>
                          <div className="w-[20px]">
                            {it.isPlayer ? <PixelCrownIcon /> : null}
                          </div>
                          <PixelBitmapText
                            text={trimName(it.name, 14)}
                            color={col}
                            scale={1.7}
                            letterGap={1}
                          />
                        </div>
                        <PixelBitmapText
                          text={it.valStr}
                          color={bMode === 'DONATE' ? '#FFD741' : col}
                          scale={1.7}
                          letterGap={1}
                        />
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pagination Footer */}
              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <button
                  type="button"
                  onClick={() => setLbPage((p) => Math.max(1, p - 1))}
                  className="flex h-[24px] w-[72px] cursor-pointer items-center justify-center bg-[#0E1626] hover:bg-[#172640]"
                >
                  <PixelBitmapText text="< [A]" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
                <div className="flex items-center gap-3">
                  <PixelBitmapText
                    text={`PAGE ${safeLbPage}/${maxLbPages}`}
                    color="#91A0B9"
                    scale={1.6}
                    letterGap={1}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playTone(260, 180, 0.05, 0.03, 'square');
                      setTab('HUB');
                    }}
                    className="cursor-pointer bg-[#0E1626] px-2 py-0.5 hover:bg-[#172640]"
                  >
                    <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setLbPage((p) => Math.min(maxLbPages, p + 1))}
                  className="flex h-[24px] w-[72px] cursor-pointer items-center justify-center bg-[#0E1626] hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[D] >" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 6. SKINS TAB (4x2 Matrix Left + Inspection Bay Right) */}
          {tab === 'SKINS' && (
            <div className="relative flex h-[372px] flex-col px-[14px] pt-[10px]">
              <div className="flex gap-[8px]">
                {/* Left 4x2 Paginated Grid (280x290) */}
                <div className="relative flex h-[290px] w-[280px] flex-col justify-between border border-[#1E3C5A] bg-[#080B14] p-[10px]">
                  <div className="grid grid-cols-4 gap-x-[7px] gap-y-[10px]">
                    {pageSkins.map((sk, idx) => {
                      const absIdx = startSkinIdx + idx;
                      const isOwned =
                        (!sk.weeklyExclusive && sk.price === 0) ||
                        store.unlockedSkins.includes(sk.id);
                      const isEquipped = store.selectedSkin === sk.id;
                      const isSelected = clampedSubSkin === absIdx;
                      const isTribute = Boolean(sk.tribute);

                      const tagTxt = isEquipped
                        ? 'EQ'
                        : isTribute
                        ? 'LEGEND'
                        : isOwned
                        ? 'OWN'
                        : sk.weeklyExclusive
                        ? 'WEEKLY'
                        : sk.price >= 1000
                        ? `${Math.floor(sk.price / 1000)}K`
                        : String(sk.price);

                      const tagCol = isEquipped
                        ? '#3CEBFF'
                        : isOwned
                        ? '#50F58C'
                        : '#FFD741';

                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => {
                            playTone(340, 440, 0.035, 0.02, 'square');
                            setSub(absIdx);
                          }}
                          className={`flex h-[112px] w-[60px] cursor-pointer flex-col items-center justify-between px-[4px] py-[8px] ${
                            isSelected
                              ? 'border-2 border-[#FFE155] bg-[#122A44]'
                              : isTribute
                              ? 'border border-[#FFD741] bg-[#0B101C]'
                              : isEquipped
                              ? 'border border-[#3CEBFF] bg-[#0B101C]'
                              : 'border border-[#1C2C44] bg-[#0B101C] hover:border-[#2882AF]'
                          }`}
                        >
                          <MiniShipIcon skin={sk} className="h-[34px] w-[36px]" showThrust />
                          <div className="w-full overflow-hidden flex justify-center">
                            <PixelBitmapText
                              text={trimName(sk.name, 7)}
                              color={isSelected ? '#FFF564' : '#AFC3DC'}
                              scale={1.05}
                              letterGap={1}
                            />
                          </div>
                          <PixelBitmapText text={tagTxt} color={tagCol} scale={1.15} letterGap={1} />
                        </button>
                      );
                    })}
                  </div>

                  {/* Grid Footer (< [Q] PG X/Y [E] >) */}
                  <div className="flex items-center justify-between pt-[2px]">
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = ((curSkinPage - 2 + totalSkinPages) % totalSkinPages) + 1;
                        setSub((nextPage - 1) * SKINS_PER_PAGE);
                      }}
                      className="flex h-[24px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="< [Q]" color="#8CC3E1" scale={1.35} letterGap={1} />
                    </button>
                    <PixelBitmapText
                      text={`PG ${curSkinPage}/${totalSkinPages}`}
                      color="#91A0B9"
                      scale={1.35}
                      letterGap={1}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playTone(380, 500, 0.04, 0.025, 'square');
                        const nextPage = (curSkinPage % totalSkinPages) + 1;
                        setSub((nextPage - 1) * SKINS_PER_PAGE);
                      }}
                      className="flex h-[24px] w-[64px] cursor-pointer items-center justify-center bg-[#0C1220] hover:bg-[#172640]"
                    >
                      <PixelBitmapText text="[E] >" color="#8CC3E1" scale={1.35} letterGap={1} />
                    </button>
                  </div>
                </div>

                {/* Right Active Showcase Bay (215x290) */}
                <div className="relative flex h-[290px] w-[214px] flex-col items-center justify-between border border-[#2882AF] bg-[#080B14] px-[12px] py-[12px]">
                  <CornerBrackets color={selSkin.tribute ? '#FFD741' : '#46EBFF'} />

                  <div className="flex w-full items-center justify-between">
                    <PixelBitmapText
                      text={selSkin.tribute ? 'TRIBUTE LEGEND' : 'INSPECTION BAY'}
                      color={selSkin.tribute ? '#FFD741' : '#46EBFF'}
                      scale={1.45}
                      letterGap={1}
                    />
                    <PixelBitmapText
                      text={`#${String(selSkin.index).padStart(2, '0')}`}
                      color="#91A5C3"
                      scale={1.45}
                      letterGap={1}
                    />
                  </div>

                  {/* Animated Ship Showcase Canvas */}
                  <div className="relative h-[106px] w-full">
                    <FighterHangarCanvas skin={selSkin} mode={hangarMode} fxNonce={fxNonce} />
                    <div className="absolute right-0 bottom-0 flex gap-1">
                      {(['FLAME', 'FIRE', 'DEATH'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            playTone(460, 680, 0.04, 0.02, 'triangle');
                            setHangarMode(m);
                            setFxNonce((n) => n + 1);
                          }}
                          style={{ fontFamily: '"DotGothic16", monospace' }}
                          className={`cursor-pointer border px-1 text-[9px] leading-[14px] ${
                            hangarMode === m
                              ? 'border-[#46EBFF] bg-[#0E2236] text-[#46EBFF]'
                              : 'border-[#1C2A41] bg-[#0A0E18] text-slate-400 hover:text-white'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-[5px] text-center">
                    <PixelBitmapText
                      text={trimName(selSkin.name, 15)}
                      color={selSkin.palette.W}
                      scale={1.7}
                      letterGap={1}
                    />
                    <PixelBitmapText
                      text={`TYPE: ${
                        selSkin.tribute
                          ? 'RETRO TRIBUTE'
                          : selSkin.rainbowThrust
                          ? 'COSMIC'
                          : selSkin.chassis
                      }`}
                      color="#8CA5C3"
                      scale={1.1}
                      letterGap={1}
                    />
                    {selSkin.specialAbility && (
                      <span
                        style={{ fontFamily: '"DotGothic16", monospace' }}
                        className="line-clamp-2 text-[9px] leading-tight text-[#46F0FF]"
                      >
                        {selSkin.specialAbility.name}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => buyOrEquipSkin(selSkin)}
                    className={`flex h-[40px] w-[186px] cursor-pointer items-center justify-center border ${
                      isSelEq
                        ? 'border-[#46F0DC] bg-[#12343E]'
                        : isSelOwned
                        ? 'border-[#50F582] bg-[#12382A] hover:bg-[#194A38]'
                        : 'border-[#FFD741] bg-[#101A2C] hover:bg-[#192842]'
                    }`}
                  >
                    <PixelBitmapText
                      text={
                        isSelEq
                          ? 'EQUIPPED'
                          : isSelOwned
                          ? 'EQUIP [ENTER]'
                          : selSkin.weeklyExclusive
                          ? 'WEEKLY DROP'
                          : `UNLOCK ${selSkin.price} CR`
                      }
                      color={isSelEq ? '#82FFEB' : isSelOwned ? '#78FFAA' : '#FFEB5F'}
                      scale={1.65}
                      letterGap={1}
                    />
                  </button>
                </div>
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <PixelBitmapText
                  text="[CLICK / WASD] SELECT   [Q/E] PAGE"
                  color="#788CA5"
                  scale={1.55}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.55} letterGap={1} />
                </button>
              </div>
            </div>
          )}

          {/* 7. DONATIONS TAB */}
          {tab === 'DONATIONS' && (
            <div className="relative flex h-[372px] flex-col items-center px-[28px] pt-[16px]">
              <div className="flex flex-col gap-[12px]">
                {DONATION_TIERS.map((d, idx) => {
                  const active = idx === sub;
                  return (
                    <button
                      key={d.label}
                      type="button"
                      onMouseEnter={() => {
                        if (sub !== idx) setSub(idx);
                      }}
                      onClick={() => {
                        setSub(idx);
                        donateTier(idx);
                      }}
                      className={`flex h-[52px] w-[440px] cursor-pointer items-center justify-between px-[24px] ${
                        active
                          ? 'border-2 border-[#FFD741] bg-[#201A0E]'
                          : 'border border-[#2D3241] bg-[#0A0E18] hover:border-[#FFD741]/60'
                      }`}
                    >
                      <PixelBitmapText
                        text={d.label}
                        color={active ? '#FFF578' : '#FFFFFF'}
                        scale={2}
                        letterGap={1}
                      />
                      <PixelBitmapText text={d.tag} color="#FFD741" scale={2} letterGap={1} />
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto flex w-full items-center justify-between pb-[12px]">
                <PixelBitmapText
                  text="[ENTER / CLICK] SUPPORT"
                  color="#788CA5"
                  scale={1.6}
                  letterGap={1}
                />
                <button
                  type="button"
                  onClick={() => {
                    playTone(260, 180, 0.05, 0.03, 'square');
                    setTab('HUB');
                  }}
                  className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                >
                  <PixelBitmapText text="[X] BACK" color="#8CC3E1" scale={1.6} letterGap={1} />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right Feed Panel (340x420) - Only visible on HUB tab */}
        {tab === 'HUB' && (
          <aside
            className="absolute top-0 border-2 border-[#2882AF] bg-[#070A12]"
            style={{
              width: 340,
              height: 420,
              left: 560,
            }}
          >
            <CornerBrackets color="#46EBFF" />

            {/* Top Half: MOST WAVES SURVIVED */}
            <div className="flex h-[36px] w-full items-center justify-center bg-[#0C1220]">
              <PixelBitmapText
                text="MOST WAVES SURVIVED"
                color="#46EBFF"
                scale={1.9}
                letterGap={1}
              />
            </div>

            <div className="flex flex-col gap-[6px] px-[12px] pt-[8px]">
              {waveBoard.slice(0, 5).map((it, idx) => {
                const rank = idx + 1;
                const col = rankColor(rank, it.isPlayer);
                return (
                  <div
                    key={it.id}
                    className={`flex h-[24px] w-[314px] items-center justify-between px-[8px] ${
                      idx % 2 === 0 ? 'bg-[#0B101C]' : 'bg-[#080B14]'
                    }`}
                  >
                    <PixelBitmapText
                      text={`#${rank} ${trimName(it.name, 11)}`}
                      color={col}
                      scale={1.7}
                      letterGap={1}
                    />
                    <PixelBitmapText
                      text={`W${it.wave}`}
                      color="#FFEB6E"
                      scale={1.7}
                      letterGap={1}
                    />
                  </div>
                );
              })}
            </div>

            {/* Bottom Half: TOP DONATORS */}
            <div className="mt-[22px] flex h-[36px] w-full items-center justify-center bg-[#0C1220]">
              <PixelBitmapText text="TOP DONATORS" color="#FFD741" scale={1.9} letterGap={1} />
            </div>

            <div className="flex flex-col gap-[6px] px-[12px] pt-[8px]">
              {donatorBoard.slice(0, 5).map((it, idx) => {
                const rank = idx + 1;
                const col = rankColor(rank, it.isPlayer);
                return (
                  <div
                    key={it.id}
                    className={`flex h-[24px] w-[314px] items-center justify-between px-[8px] ${
                      idx % 2 === 0 ? 'bg-[#0B101C]' : 'bg-[#080B14]'
                    }`}
                  >
                    <PixelBitmapText
                      text={`#${rank} ${trimName(it.name, 11)}`}
                      color={col}
                      scale={1.7}
                      letterGap={1}
                    />
                    <PixelBitmapText
                      text={`${it.amount}R$`}
                      color="#FFD741"
                      scale={1.7}
                      letterGap={1}
                    />
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* 7-DAY WEEKLY REWARD CALENDAR MODAL */}
        {weeklyOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#04050A]/85">
            <div className="relative flex h-[364px] w-[690px] flex-col border-2 border-[#46EBFF] bg-[#070A12]">
              <CornerBrackets color={canClaimToday ? '#FFD741' : '#46EBFF'} />

              {/* Modal Header */}
              <div className="flex h-[40px] w-full items-center justify-between border-b border-[#2878A5] bg-[#0B101C] px-[16px]">
                <PixelBitmapText
                  text="COMMAND // 7-DAY WEEKLY REWARDS"
                  color={canClaimToday ? '#FFD741' : '#46EBFF'}
                  scale={1.8}
                  letterGap={1}
                />
                <div className="flex items-center gap-[10px]">
                  <PixelBitmapText text={`CR:${store.coins}`} color="#FFDC55" scale={1.7} letterGap={1} />
                  <button
                    type="button"
                    onClick={() => {
                      playTone(260, 180, 0.05, 0.03, 'square');
                      setWeeklyOpen(false);
                    }}
                    className="cursor-pointer bg-[#0E1626] px-2 py-1 hover:bg-[#172640]"
                  >
                    <PixelBitmapText text="[X]" color="#8CC3E1" scale={1.5} letterGap={1} />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between px-[16px] py-[12px]">
                {/* Top Status Row */}
                <div className="flex w-full items-center justify-between px-[2px]">
                  <PixelBitmapText
                    text={`PROGRESS: ${effectiveClaimedDays}/7 DAYS`}
                    color="#46F0FF"
                    scale={1.55}
                    letterGap={1}
                  />
                  <PixelBitmapText
                    text={
                      canClaimToday
                        ? `DAY ${nextClaimableDay} UNLOCKED // CLICK TO COLLECT`
                        : `NEXT DAY RESET: ${utcCountdown}`
                    }
                    color={canClaimToday ? '#FFD741' : '#91B4D2'}
                    scale={1.45}
                    letterGap={1}
                  />
                </div>

                {/* 7-Day Grid (4 cols x 2 rows; Day 7 spans 2 cols) */}
                <div className="grid grid-cols-4 gap-[10px]">
                  {WEEKLY_CALENDAR_REWARDS.map((item) => {
                    const isClaimed = item.day <= effectiveClaimedDays;
                    const isClaimable = item.day === nextClaimableDay;
                    const isTomorrow = item.day === effectiveClaimedDays + 1 && !canClaimToday;
                    const isGrand = item.day === 7;
                    const shipPreview = item.shipId ? getSkinById(item.shipId) : null;

                    const cardBorder = isClaimable
                      ? 'border-2 border-[#FFD741] bg-[#1D180B] hover:bg-[#2C2410]'
                      : isClaimed
                      ? 'border border-[#2882AF] bg-[#0B1A24]'
                      : 'border border-[#1C2A41] bg-[#0A0E18] hover:border-[#2C4166]';

                    const badgeText = isClaimed
                      ? 'CLAIMED'
                      : isClaimable
                      ? 'COLLECT'
                      : isTomorrow
                      ? 'TOMORROW'
                      : 'LOCKED';

                    const badgeStyle = isClaimed
                      ? 'bg-[#0C232A] text-[#46F0FF]'
                      : isClaimable
                      ? 'bg-[#16412D] text-[#82FFAF]'
                      : 'bg-[#101725] text-[#788CA5]';

                    return (
                      <button
                        key={item.day}
                        type="button"
                        onClick={() => claimCalendarDay(item)}
                        className={`relative flex h-[112px] cursor-pointer flex-col items-center justify-between px-[8px] py-[8px] transition-colors ${cardBorder} ${
                          isGrand ? 'col-span-2' : ''
                        }`}
                      >
                        {/* Day Number Header */}
                        <div className="flex w-full items-center justify-between">
                          <PixelBitmapText
                            text={`DAY ${item.day}`}
                            color={isClaimable ? '#FFF56E' : isClaimed ? '#46F0FF' : '#8CA6C8'}
                            scale={1.45}
                            letterGap={1}
                          />
                          {isGrand && (
                            <PixelBitmapText
                              text="GRAND DROP"
                              color={isClaimable ? '#FFD741' : isClaimed ? '#46F0FF' : '#788CA5'}
                              scale={1.25}
                              letterGap={1}
                            />
                          )}
                        </div>

                        {/* Center Reward Visual */}
                        {isGrand && shipPreview ? (
                          <div className="flex items-center justify-center gap-[14px]">
                            <div className="flex items-center gap-[8px]">
                              <PixelCoinBadge muted={!isClaimable && !isClaimed} className="h-[28px] w-[28px]" />
                              <PixelBitmapText
                                text={`+${item.coins} CR`}
                                color={isClaimable ? '#FFF56E' : isClaimed ? '#9CCCE6' : '#8CA6C8'}
                                scale={1.6}
                                letterGap={1}
                              />
                            </div>
                            <span className="h-[28px] w-[1px] bg-[#2882AF]/40" />
                            <div className="flex items-center gap-[8px]">
                              <MiniShipIcon skin={shipPreview} className="h-[28px] w-[32px]" showThrust />
                              <div className="flex flex-col items-start gap-[3px]">
                                <PixelBitmapText
                                  text="SOUL GUARD"
                                  color={isClaimable ? '#FFD741' : isClaimed ? '#46F0FF' : '#9EB6D4'}
                                  scale={1.3}
                                  letterGap={1}
                                />
                                <PixelBitmapText
                                  text="SHIP HULL"
                                  color="#788CA5"
                                  scale={1.1}
                                  letterGap={1}
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-[6px]">
                            <PixelCoinBadge muted={!isClaimable && !isClaimed} className="h-[26px] w-[26px]" />
                            <PixelBitmapText
                              text={`+${item.coins} CR`}
                              color={isClaimable ? '#FFF56E' : isClaimed ? '#9CCCE6' : '#8CA6C8'}
                              scale={1.55}
                              letterGap={1}
                            />
                          </div>
                        )}

                        {/* Status Pill */}
                        <div className={`flex h-[20px] w-full items-center justify-center ${badgeStyle}`}>
                          <PixelBitmapText
                            text={badgeText}
                            color={isClaimed ? '#46F0FF' : isClaimable ? '#82FFAF' : '#788CA5'}
                            scale={1.25}
                            letterGap={1}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Footer Bar */}
                <div className="flex h-[28px] w-full items-center justify-between pt-[2px]">
                  <PixelBitmapText
                    text={
                      canClaimToday
                        ? '[CLICK GOLD DAY] OR [ENTER] TO COLLECT'
                        : 'CYCLE RESETS AFTER DAY 7'
                    }
                    color="#788CA5"
                    scale={1.3}
                    letterGap={1}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      playTone(260, 180, 0.05, 0.03, 'square');
                      setWeeklyOpen(false);
                    }}
                    className="flex h-[26px] w-[140px] cursor-pointer items-center justify-center border border-[#2882AF] bg-[#0C232A] hover:bg-[#112F38]"
                  >
                    <PixelBitmapText text="CLOSE [X]" color="#46F0FF" scale={1.4} letterGap={1} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

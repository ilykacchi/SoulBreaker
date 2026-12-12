import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ARENA_HEIGHT, ARENA_WIDTH, ArenaEngine, ArenaHud, ArenaUpgrades } from '../game/arenaEngine';
import { BossSpec } from '../game/enemyCatalog';
import { OUTER_CANVAS_SIZE } from '../game/fourthWallBossFx';
import { HubStore, loadHubStore, recordRunProgress } from '../game/hubState';
import { soundEngine } from '../game/soundEngine';
import { PixelBitmapText } from './PixelBitmapText';

interface ArenaScreenProps {
  hubStore?: HubStore;
  bossRush?: boolean;
  onExitToHub: () => void;
  onExitToTitle: () => void;
}

const CYAN_HEART_ROWS = [
  '011000110',
  '111101111',
  '111111111',
  '111111111',
  '011111110',
  '001111100',
  '000111000',
  '000010000',
];

const CyanHeartIcon: React.FC<{ state: 'full' | 'half' | 'empty'; sizeClass?: string }> = ({
  state,
  sizeClass = 'h-3.5 w-4',
}) => (
  <svg
    viewBox="0 0 9 8"
    className={sizeClass}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {CYAN_HEART_ROWS.map((row, r) =>
      Array.from(row).map((ch, c) => {
        if (ch === '0') return null;
        const filled =
          state === 'full' || (state === 'half' && c < 4);
        return (
          <rect
            key={`${r}-${c}`}
            x={c}
            y={r}
            width={1}
            height={1}
            fill={filled ? '#38E8FF' : '#1E293B'}
          />
        );
      })
    )}
  </svg>
);

const BossPixelSprite: React.FC<{ boss: BossSpec }> = ({ boss }) => {
  const rows = boss.matrix.length;
  const cols = boss.matrix[0]?.length ?? 14;

  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      className="h-20 w-32 animate-logo-float sm:h-24 sm:w-36"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {boss.matrix.map((row, r) =>
        Array.from(row).map((ch, c) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill={boss.palette[ch] ?? '#FFFFFF'}
            />
          );
        })
      )}
    </svg>
  );
};

export const ArenaScreen: React.FC<ArenaScreenProps> = ({
  hubStore,
  bossRush = false,
  onExitToHub,
  onExitToTitle,
}) => {
  const initialStore = useMemo(() => hubStore ?? loadHubStore(), [hubStore]);
  const engine = useMemo(
    () =>
      new ArenaEngine({
        skinId: initialStore.selectedSkin,
        sfxEnabled: initialStore.settings.sfxEnabled,
        screenShake: initialStore.settings.screenShake,
        autoFire: initialStore.settings.autoFire,
        permUpgrades: initialStore.upgrades,
        difficulty: initialStore.settings.difficulty,
        bossRush,
        onProgress: (sector, score, deltaCoins, deltaKills, deltaBosses) => {
          recordRunProgress(sector, score, deltaCoins, deltaKills, deltaBosses);
        },
      }),
    [bossRush, initialStore]
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dpadBaseRef = useRef<HTMLDivElement | null>(null);
  const [hud, setHud] = useState<ArenaHud>(() => engine.getHud());
  const [paused, setPaused] = useState(false);
  const [sfxOn, setSfxOn] = useState(initialStore.settings.sfxEnabled);
  const [upgrades, setUpgrades] = useState<ArenaUpgrades>({ ...engine.upgrades });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [touchThumb, setTouchThumb] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
      setIsTouchDevice(hasTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(sfxOn);
    return () => {
      engine.flushProgress();
      soundEngine.stopBgm();
    };
  }, [engine, sfxOn]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        e.preventDefault();
        setSfxOn((prev) => {
          const next = !prev;
          soundEngine.setEnabled(next);
          if (next) soundEngine.playMenuSelect();
          return next;
        });
        return;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        if (engine.gameOver) return;
        engine.paused = !engine.paused;
        engine.clearKeys();
        setPaused(engine.paused);
        if (engine.paused) soundEngine.playMenuBack();
        else soundEngine.playMenuSelect();
        return;
      }
      if (e.code === 'Space' || e.code.startsWith('Arrow')) {
        e.preventDefault();
      }
      engine.setKey(e.code, true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engine.setKey(e.code, false);
    };

    const onBlur = () => engine.clearKeys();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [engine]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTick = 0;

    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      engine.update(dt);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) engine.render(ctx);
      }
      const outerCanvas = outerCanvasRef.current;
      if (outerCanvas) {
        const outerCtx = outerCanvas.getContext('2d');
        if (outerCtx) engine.renderOuterFourthWallCanvas(outerCtx);
      }
      hudTick += dt;
      if (hudTick >= 0.04) {
        hudTick = 0;
        setHud(engine.getHud());
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [engine]);

  const toggleSystems = () => {
    if (engine.gameOver) return;
    engine.paused = !engine.paused;
    engine.clearKeys();
    setPaused(engine.paused);
    if (engine.paused) soundEngine.playMenuBack();
    else soundEngine.playMenuSelect();
  };

  const handleRepair = () => {
    if (engine.repairHull(40)) {
      setHud(engine.getHud());
    }
  };

  const handleUpgrade = (key: keyof ArenaUpgrades, cost: number, maxLv: number) => {
    if (engine.buyUpgrade(key, cost, maxLv)) {
      setUpgrades({ ...engine.upgrades });
      setHud(engine.getHud());
    }
  };

  const handleRestart = () => {
    engine.reset();
    setPaused(false);
    setUpgrades({ ...engine.upgrades });
    setHud(engine.getHud());
  };

  const handleReborn = () => {
    if (engine.reborn()) {
      setPaused(false);
      setHud(engine.getHud());
    }
  };

  const totalHearts = Math.ceil(hud.maxHull / 2);
  const heartsNumLabel = `${Number((hud.hull / 2).toFixed(1))}/${totalHearts}`;

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-[#030409] px-4 py-3 select-none">
      {initialStore.settings.crtScanlines && (
        <div className="crt-scanlines pointer-events-none fixed inset-0 z-40 opacity-25" />
      )}

      {/* Top Row: Audio Toggle & Mode on Left · Gold CR Box on Right */}
      <div className="relative z-30 flex w-full max-w-[1380px] items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSfxOn((prev) => {
                const next = !prev;
                soundEngine.setEnabled(next);
                if (next) soundEngine.playMenuSelect();
                return next;
              });
            }}
            className="relative cursor-pointer border-2 border-[#2882AF] bg-[#070A12] px-3 py-1.5 transition-colors hover:border-[#46EBFF]"
            aria-label="Toggle Sound"
          >
            <span className="pointer-events-none absolute -top-[2px] -left-[2px] h-[6px] w-[6px] border-t-2 border-l-2 border-[#46EBFF]" />
            <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-[6px] w-[6px] border-b-2 border-r-2 border-[#46EBFF]" />
            <PixelBitmapText
              text={sfxOn ? 'SFX:ON [M]' : 'SFX:OFF [M]'}
              color={sfxOn ? '#46EBFF' : '#94A3B8'}
              scale={2}
              letterGap={1}
            />
          </button>
          {bossRush && (
            <span
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="hidden text-xs tracking-[0.14em] text-[#FFD741] sm:inline"
            >
              BOSS RUSH
            </span>
          )}
        </div>

        <div className="relative flex items-center gap-2 border-2 border-[#D4AF37]/85 bg-[#070A12] px-3 py-1.5">
          <span className="pointer-events-none absolute -top-[2px] -left-[2px] h-[6px] w-[6px] border-t-2 border-l-2 border-[#FFD741]" />
          <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-[6px] w-[6px] border-b-2 border-r-2 border-[#FFD741]" />
          <span className="inline-block h-2 w-2 bg-[#FFD741]" aria-hidden="true" />
          <PixelBitmapText text={`CR:${hud.credits}`} color="#FFD741" scale={2} letterGap={1} />
        </div>
      </div>

      {/* Centered Shooter Bezel with 4th-Wall Outside-the-Border Canvas */}
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <div
          className={`relative aspect-square w-[min(82vw,73vh,600px)] shrink-0 border-2 bg-[#06080F] transition-transform duration-75 ${
            hud.frameStress > 0.35
              ? 'animate-frame-rattle border-rose-500 shadow-[0_0_36px_rgba(244,63,94,0.34)]'
              : 'border-[#2D82A5] shadow-[0_0_36px_rgba(45,130,165,0.22),inset_0_0_24px_rgba(6,12,24,0.85)]'
          }`}
        >
          {/* 4th-Wall Outer Canvas: renders offscreen boss companions, border effects & outer projectiles 1:1 */}
          <canvas
            ref={outerCanvasRef}
            width={OUTER_CANVAS_SIZE}
            height={OUTER_CANVAS_SIZE}
            className="pixelated pointer-events-none absolute -inset-[30%] z-20 h-[160%] w-[160%]"
          />

          {/* Shooter Bezel Hardware Brackets & Calibration Notches */}
          <div className="pointer-events-none absolute -top-[2px] -left-[2px] z-20 h-4 w-4 border-t-2 border-l-2 border-[#46EBFF]" />
          <div className="pointer-events-none absolute -top-[2px] -right-[2px] z-20 h-4 w-4 border-t-2 border-r-2 border-[#46EBFF]" />
          <div className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 h-4 w-4 border-b-2 border-l-2 border-[#46EBFF]" />
          <div className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 h-4 w-4 border-b-2 border-r-2 border-[#46EBFF]" />

          {/* Outer Bezel Midpoint Telemetry Ticks */}
          <div className="pointer-events-none absolute -top-[5px] left-1/2 z-20 h-[3px] w-10 -translate-x-1/2 bg-[#46EBFF]/80" />
          <div className="pointer-events-none absolute -bottom-[5px] left-1/2 z-20 h-[3px] w-10 -translate-x-1/2 bg-[#46EBFF]/80" />
          <div className="pointer-events-none absolute top-1/2 -left-[5px] z-20 h-10 w-[3px] -translate-y-1/2 bg-[#2D82A5]" />
          <div className="pointer-events-none absolute top-1/2 -right-[5px] z-20 h-10 w-[3px] -translate-y-1/2 bg-[#2D82A5]" />

          {/* Recessed Top Bezel HUD Bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 overflow-hidden border-b border-[#2D82A5]/40 bg-gradient-to-b from-[#070A12]/95 via-[#070A12]/75 to-transparent px-3 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex items-center gap-1" aria-label={`Hearts: ${heartsNumLabel}`}>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: totalHearts }).map((_, i) => {
                  const units = Math.max(0, Math.min(2, hud.hull - i * 2));
                  const state = units >= 2 ? 'full' : units === 1 ? 'half' : 'empty';
                  return <CyanHeartIcon key={i} state={state} sizeClass="h-3 w-3.5" />;
                })}
              </div>
              <span
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="text-[10px] text-[#46EBFF] tabular-nums"
              >
                {heartsNumLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => engine.triggerNova()}
              className="pointer-events-auto hidden cursor-pointer items-center gap-1 sm:flex"
              aria-label="Trigger Soul Nova"
            >
              <PixelBitmapText
                text={hud.novaCharge >= 100 ? 'NOVA[Q]' : 'NOVA'}
                color={hud.novaCharge >= 100 ? '#FFD741' : '#94A3B8'}
                scale={2}
                letterGap={1}
              />
              <div className="h-2.5 w-10 border border-[#2D82A5]/70 bg-[#070A12] p-[1px]">
                <div
                  className={`h-full transition-all duration-75 ${
                    hud.novaCharge >= 100 ? 'bg-[#FFD741]' : 'bg-purple-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.round(hud.novaCharge))}%` }}
                />
              </div>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <PixelBitmapText text={`SCORE ${hud.score}`} color="#FFFFFF" scale={2} letterGap={1} />
            {hud.combo > 1 && (
              <PixelBitmapText text={`X${hud.combo}`} color="#FFD741" scale={2} letterGap={1} />
            )}
          </div>

          <button
            type="button"
            onClick={toggleSystems}
            className="pointer-events-auto shrink-0 cursor-pointer"
            aria-label="Open Systems"
          >
            <PixelBitmapText
              text={`WAVE-${String(hud.sector).padStart(2, '0')} [P]`}
              color="#46EBFF"
              scale={2}
              letterGap={1}
            />
          </button>
        </div>

        {/* Active Boss HP Bar */}
        {hud.bossMaxHp > 0 && hud.bossHp > 0 && !hud.bossIntro && (
          <div className="pointer-events-none absolute inset-x-8 top-10 z-10 flex flex-col items-center gap-1">
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="flex w-full items-center justify-between text-[11px] tracking-[0.12em] text-rose-300"
            >
              <span>
                {hud.bossName ?? 'SECTOR DREADNOUGHT'}
                {hud.bossAbility ? ` · ${hud.bossAbility}` : ''}
              </span>
              <span className="tabular-nums">
                {hud.bossHp}/{hud.bossMaxHp}
              </span>
            </div>
            <div className="h-2 w-full border border-rose-500/80 bg-black/85">
              <div
                className="h-full bg-rose-500 transition-all duration-100"
                style={{ width: `${Math.max(0, Math.round((hud.bossHp / hud.bossMaxHp) * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Tribute Ability, Overdrive & Rogue Perks Readout */}
        {(hud.activeAbilityLabel || hud.overdriveTimer > 0 || hud.activePerks.length > 0) &&
          !hud.gameOver &&
          !hud.bossIntro &&
          !hud.perkChoices && (
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="pointer-events-none absolute top-11 left-3.5 z-10 flex flex-col gap-0.5 text-[10px] tracking-[0.1em]"
            >
              {hud.activeAbilityLabel && (
                <span className="text-[#FACC15]">★ {hud.activeAbilityLabel}</span>
              )}
              {hud.overdriveTimer > 0 && (
                <span className="text-[#38E8FF]">OVERDRIVE {Math.ceil(hud.overdriveTimer)}S</span>
              )}
              {hud.activePerks.length > 0 && (
                <div className="mt-0.5 flex flex-wrap gap-1.5">
                  {hud.activePerks.map((perk) => (
                    <span
                      key={perk.id}
                      style={{ color: perk.color, borderColor: `${perk.color}66` }}
                      className="border bg-black/75 px-1.5 py-0.5 text-[9px]"
                    >
                      {perk.tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

        {/* Incoming Wave Banner */}
        {hud.waveBanner && !paused && !hud.gameOver && !hud.bossIntro && (
          <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 flex justify-center px-4">
            <div className="border border-[#38E8FF]/60 bg-black/85 px-5 py-2 text-center">
              <span
                style={{ fontFamily: '"Jersey 10", monospace' }}
                className="text-2xl tracking-[0.16em] text-[#FACC15] sm:text-3xl"
              >
                {hud.waveBanner}
              </span>
            </div>
          </div>
        )}

        {/* Styled Boss Introduction Screen */}
        {hud.bossIntro && !paused && !hud.gameOver && (
          <div
            onClick={() => engine.dismissBossIntro()}
            role="button"
            tabIndex={0}
            aria-label={`Boss Introduction: ${hud.bossIntro.name}`}
            className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-black/92 px-6 py-6 text-center"
          >
            {/* Top Hazard Bar */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="w-full border-y border-rose-500/80 bg-rose-950/40 py-1 text-xs tracking-[0.24em] text-rose-300"
            >
              WARNING // BOSS #{String(hud.bossIntro.index).padStart(2, '0')} APPROACHING
            </div>

            {/* Live Pixel Render of Boss */}
            <div className="my-4 flex items-center justify-center">
              <BossPixelSprite boss={hud.bossIntro} />
            </div>

            {/* Boss Title & Name */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-xs tracking-[0.18em] text-slate-400"
            >
              {hud.bossIntro.title}
            </div>
            <h2
              style={{
                fontFamily: '"Jersey 10", monospace',
                color: hud.bossIntro.threatColor,
                textShadow: `0 3px 0 #090D16, 0 0 22px ${hud.bossIntro.threatColor}66`,
              }}
              className="mt-1 text-4xl tracking-[0.14em] sm:text-5xl"
            >
              {hud.bossIntro.name}
            </h2>

            {/* Special Ability Block */}
            <div
              className="mt-4 w-full max-w-md border bg-[#060913] px-4 py-3"
              style={{ borderColor: hud.bossIntro.accentColor }}
            >
              <div
                style={{
                  fontFamily: '"Jersey 10", monospace',
                  color: hud.bossIntro.accentColor,
                }}
                className="text-xl tracking-[0.14em]"
              >
                ABILITY: {hud.bossIntro.abilityName}
              </div>
              <p
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="mt-1 text-xs leading-relaxed tracking-[0.06em] text-slate-200"
              >
                {hud.bossIntro.abilityDesc}
              </p>
              <div
                style={{ fontFamily: '"DotGothic16", monospace' }}
                className="mt-2.5 border-t border-white/15 pt-2 text-[10px] tracking-[0.12em] text-slate-300"
              >
                OUTER UNITS: {hud.bossIntro.companionName} · FX: {hud.bossIntro.fourthWallEffectName}
              </div>
            </div>

            {/* Bottom Prompt */}
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="mt-5 w-full border-t border-white/15 pt-3 text-[11px] tracking-[0.18em] text-[#FACC15]"
            >
              [SPACE OR CLICK] ENGAGE BOSS
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={ARENA_WIDTH}
          height={ARENA_HEIGHT}
          onMouseDown={(e) => {
            if (hud.bossIntro) {
              engine.dismissBossIntro();
              return;
            }
            if (e.button === 0) engine.setMouseFire(true);
            else if (e.button === 2) engine.triggerDash();
          }}
          onMouseUp={() => engine.setMouseFire(false)}
          onMouseLeave={() => engine.setMouseFire(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="pixelated block h-full w-full cursor-crosshair"
        />

        {/* Bottom recessed cyan wave progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1.5 border-t border-[#2D82A5]/45 bg-[#070A12]">
          <div
            className="h-full bg-[#46EBFF] transition-all duration-150"
            style={{ width: `${Math.round(hud.sectorProgress * 100)}%` }}
          />
        </div>

        {/* Between-Wave Rogue Perk Draft Modal */}
        {hud.perkChoices && !paused && !hud.gameOver && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/92 px-5 py-6 text-center">
            <div
              style={{ fontFamily: '"DotGothic16", monospace' }}
              className="text-xs tracking-[0.22em] text-[#FACC15]"
            >
              BOSS DEFEATED // SELECT SHIP MODIFIER
            </div>
            <h3
              style={{ fontFamily: '"Jersey 10", monospace' }}
              className="mt-1 text-3xl tracking-[0.14em] text-[#38E8FF]"
            >
              CHOOSE 1 ROGUE PERK
            </h3>

            <div className="mt-4 grid w-full max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-3">
              {hud.perkChoices.map((perk, idx) => (
                <button
                  key={perk.id}
                  type="button"
                  onClick={() => {
                    engine.choosePerk(perk.id);
                    setHud(engine.getHud());
                  }}
                  style={{ borderColor: perk.color }}
                  className="flex cursor-pointer flex-col justify-between border bg-[#050814] p-3 text-left transition-colors hover:bg-white/10"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>[{idx + 1}]</span>
                      <span style={{ color: perk.color }}>{perk.tag}</span>
                    </div>
                    <div
                      style={{ fontFamily: '"Jersey 10", monospace', color: perk.color }}
                      className="mt-1 text-xl tracking-[0.1em]"
                    >
                      {perk.name}
                    </div>
                    <p
                      style={{ fontFamily: '"DotGothic16", monospace' }}
                      className="mt-1.5 text-[11px] leading-snug text-slate-200"
                    >
                      {perk.desc}
                    </p>
                  </div>
                  <div
                    style={{ fontFamily: '"DotGothic16", monospace', color: perk.color }}
                    className="mt-3 border-t border-white/10 pt-1.5 text-[10px] tracking-[0.12em]"
                  >
                    SELECT [{idx + 1}]
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Systems Shop Modal */}
        {paused && !hud.gameOver && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-5">
            <div className="w-full max-w-sm border border-[#22D3EE] bg-[#040711] p-5 font-mono text-xs text-slate-200">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="font-bold text-[#38E8FF]">SYSTEMS</span>
                <span className="text-[#FACC15] tabular-nums">CR:{hud.credits}</span>
              </div>

              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  disabled={hud.credits < 40 || hud.hull >= hud.maxHull}
                  onClick={handleRepair}
                  className="flex w-full cursor-pointer items-center justify-between border border-slate-800 bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>RESTORE HEARTS (+2)</span>
                  <span className="text-[#FACC15]">40 CR</span>
                </button>
                <button
                  type="button"
                  disabled={hud.credits < 120 || upgrades.blasterLevel >= 3}
                  onClick={() => handleUpgrade('blasterLevel', 120, 3)}
                  className="flex w-full cursor-pointer items-center justify-between border border-slate-800 bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>BLASTER SPREAD (LV {upgrades.blasterLevel}/3)</span>
                  <span className="text-[#FACC15]">
                    {upgrades.blasterLevel >= 3 ? 'MAX' : '120 CR'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={hud.credits < 90 || upgrades.fireRateLevel >= 4}
                  onClick={() => handleUpgrade('fireRateLevel', 90, 4)}
                  className="flex w-full cursor-pointer items-center justify-between border border-slate-800 bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>FIRE RATE (LV {upgrades.fireRateLevel}/4)</span>
                  <span className="text-[#FACC15]">
                    {upgrades.fireRateLevel >= 4 ? 'MAX' : '90 CR'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={hud.credits < 80 || upgrades.thrusterLevel >= 4}
                  onClick={() => handleUpgrade('thrusterLevel', 80, 4)}
                  className="flex w-full cursor-pointer items-center justify-between border border-slate-800 bg-black px-3 py-2 hover:border-[#38E8FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>THRUSTERS & DASH (LV {upgrades.thrusterLevel}/4)</span>
                  <span className="text-[#FACC15]">
                    {upgrades.thrusterLevel >= 4 ? 'MAX' : '80 CR'}
                  </span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      recordRunProgress(hud.sector, hud.score);
                      onExitToHub();
                    }}
                    className="cursor-pointer border border-slate-700 px-3 py-1.5 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                  >
                    HUB
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuBack();
                      recordRunProgress(hud.sector, hud.score);
                      onExitToTitle();
                    }}
                    className="cursor-pointer border border-slate-800 px-2.5 py-1.5 text-slate-400 hover:border-white hover:text-white"
                  >
                    TITLE
                  </button>
                </div>
                <button
                  type="button"
                  onClick={toggleSystems}
                  className="cursor-pointer border border-[#38E8FF] bg-[#38E8FF]/15 px-4 py-1.5 font-bold text-[#38E8FF] hover:bg-[#38E8FF]/30"
                >
                  RESUME [P]
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over & Reborn */}
        {hud.gameOver && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 p-5">
            <div className="w-full max-w-xs border border-rose-500 bg-[#050711] p-5 text-center font-mono text-xs">
              <div className="flex justify-center">
                <CyanHeartIcon state="empty" sizeClass="h-6 w-7" />
              </div>
              <div className="mt-2 text-base font-bold text-rose-400">SOUL SHATTERED</div>
              <div className="mt-2 text-slate-300 tabular-nums">SCORE: {hud.score}</div>
              <div className="mt-1 text-slate-400 tabular-nums">
                WAVE REACHED: {String(hud.sector).padStart(2, '0')}
              </div>

              {hud.rebornsLeft > 0 && (
                <button
                  type="button"
                  onClick={handleReborn}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-[#38E8FF] bg-[#38E8FF]/20 px-4 py-2 font-bold text-[#38E8FF] hover:bg-[#38E8FF]/35"
                >
                  <CyanHeartIcon state="full" sizeClass="h-3.5 w-4" />
                  <span>REBORN [R] ({hud.rebornsLeft}/{hud.rebornsMax})</span>
                </button>
              )}

              <div className="mt-3 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuBack();
                    onExitToHub();
                  }}
                  className="cursor-pointer border border-slate-700 px-3 py-1.5 text-slate-300 hover:border-[#38E8FF] hover:text-white"
                >
                  MAIN HUB
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuSelect();
                    handleRestart();
                  }}
                  className="cursor-pointer border border-slate-600 bg-white/5 px-4 py-1.5 font-bold text-white hover:border-[#38E8FF]"
                >
                  RETRY
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Touch Controls Overlay for Mobile/Tablet Devices (inspired by SoulbreakerShooterUI) */}
      {isTouchDevice && !paused && !hud.gameOver && (
        <div className="pointer-events-none fixed inset-0 z-30">
          {/* Touch D-Pad */}
          <div
            ref={dpadBaseRef}
            onTouchStart={(e) => {
              const t = e.touches[0];
              const el = dpadBaseRef.current;
              if (!t || !el) return;
              const rect = el.getBoundingClientRect();
              const dx = t.clientX - (rect.left + rect.width / 2);
              const dy = t.clientY - (rect.top + rect.height / 2);
              const dist = Math.min(42, Math.hypot(dx, dy));
              const ang = Math.atan2(dy, dx);
              const nx = Math.cos(ang) * (dist / 42);
              const ny = Math.sin(ang) * (dist / 42);
              setTouchThumb({ x: Math.cos(ang) * dist, y: Math.sin(ang) * dist });
              engine.setTouchMove(nx, ny);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              const el = dpadBaseRef.current;
              if (!t || !el) return;
              const rect = el.getBoundingClientRect();
              const dx = t.clientX - (rect.left + rect.width / 2);
              const dy = t.clientY - (rect.top + rect.height / 2);
              const dist = Math.min(42, Math.hypot(dx, dy));
              const ang = Math.atan2(dy, dx);
              const nx = Math.cos(ang) * (dist / 42);
              const ny = Math.sin(ang) * (dist / 42);
              setTouchThumb({ x: Math.cos(ang) * dist, y: Math.sin(ang) * dist });
              engine.setTouchMove(nx, ny);
            }}
            onTouchEnd={() => {
              setTouchThumb({ x: 0, y: 0 });
              engine.setTouchMove(0, 0);
            }}
            className="pointer-events-auto absolute bottom-7 left-6 h-[120px] w-[120px] touch-none rounded-full border-2 border-[#46EBFF]/75 bg-[#0C121E]/60"
          >
            <div
              className="absolute top-1/2 left-1/2 h-11 w-11 rounded-full bg-[#46EBFF]/45"
              style={{
                transform: `translate(calc(-50% + ${touchThumb.x}px), calc(-50% + ${touchThumb.y}px))`,
              }}
            />
          </div>

          {/* Touch Dash & Fire Buttons */}
          <div className="pointer-events-auto absolute right-6 bottom-7 flex items-end gap-3">
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                engine.triggerDash();
              }}
              onClick={() => engine.triggerDash()}
              className="flex h-[56px] w-[56px] items-center justify-center rounded-full border-2 border-[#46EBFF] bg-[#2D82A5]/45 text-xs font-mono font-bold text-white"
            >
              DASH
            </button>
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                engine.setTouchFire(true);
              }}
              onTouchEnd={() => engine.setTouchFire(false)}
              onTouchCancel={() => engine.setTouchFire(false)}
              className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-[#FF788C] bg-[#F54155]/45 text-sm font-mono font-bold text-white"
            >
              FIRE
            </button>
          </div>
        </div>
      )}

      {/* Bottom Controls Legend (Synchronized Glow) */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-5 py-1 sm:gap-7">
        <PixelBitmapText
          text="[WASD] STRAFE"
          color="#BAE6FD"
          scale={2}
          letterGap={1}
          className="animate-control-glow"
        />
        <PixelBitmapText
          text="[SPACE] FIRE"
          color="#BAE6FD"
          scale={2}
          letterGap={1}
          className="animate-control-glow"
        />
        <PixelBitmapText
          text="[SHIFT] DASH"
          color="#BAE6FD"
          scale={2}
          letterGap={1}
          className="animate-control-glow"
        />
        <PixelBitmapText
          text="[Q] NOVA"
          color={hud.novaCharge >= 100 ? '#FFD741' : '#BAE6FD'}
          scale={2}
          letterGap={1}
          className="animate-control-glow"
        />
        <button type="button" onClick={toggleSystems} className="cursor-pointer">
          <PixelBitmapText
            text="[P] SYSTEMS"
            color="#BAE6FD"
            scale={2}
            letterGap={1}
            className="animate-control-glow"
          />
        </button>
      </div>
    </div>
  );
};

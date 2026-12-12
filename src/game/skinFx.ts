import { RAINBOW_FLAME_COLORS, ShipSkin } from './hubState';

export type FlameStyle =
  | 'twin-lance'
  | 'solar-ribbon'
  | 'stealth-split'
  | 'heavy-core'
  | 'needle-spike'
  | 'trident-triple'
  | 'void-helix'
  | 'halo-ring'
  | 'magma-drip'
  | 'cryo-shatter'
  | 'acid-drip'
  | 'synth-bars'
  | 'sakura-petals'
  | 'binary-stream'
  | 'rainbow-nyan'
  | 'tribute-sus'
  | 'tribute-arwing'
  | 'tribute-doge'
  | 'tribute-soul';

export type FireStyle =
  | 'twin-bolt'
  | 'solar-orb'
  | 'stealth-dart'
  | 'crimson-lance'
  | 'venom-fang'
  | 'trident-wave'
  | 'void-singularity'
  | 'halo-disc'
  | 'magma-meteor'
  | 'cryo-icicle'
  | 'lightning-arc'
  | 'sakura-shuriken'
  | 'binary-pulse'
  | 'rainbow-star'
  | 'sus-knife'
  | 'arwing-laser'
  | 'doge-bark'
  | 'soul-spear';

export type MuzzleStyle = 'star' | 'ring' | 'cross' | 'chevron' | 'burst' | 'heart' | 'rainbow';

export type DeathStyle =
  | 'vaporize-beam'
  | 'solar-supernova'
  | 'phantom-glitch'
  | 'crimson-detonation'
  | 'emerald-dissolve'
  | 'cobalt-shockwave'
  | 'obsidian-implosion'
  | 'halo-shatter'
  | 'magma-eruption'
  | 'cryo-freeze-shatter'
  | 'arcade-1981'
  | 'sakura-scatter'
  | 'binary-crash'
  | 'tribute-eject'
  | 'tribute-barrel-roll'
  | 'tribute-bonk'
  | 'tribute-soul-break'
  | 'tribute-nyan-boom';

export interface FlameFxSpec {
  style: FlameStyle;
  label: string;
  primary: string;
  secondary: string;
  core: string;
  frequency: number;
  spread: number;
  length: number;
  particleShape: 'square' | 'diamond' | 'bar' | 'ring' | 'heart' | 'rainbow';
}

export interface FireFxSpec {
  style: FireStyle;
  label: string;
  muzzleStyle: MuzzleStyle;
  primary: string;
  secondary: string;
  core: string;
  spinSpeed: number;
  trailRate: number;
  pitchStart: number;
  pitchEnd: number;
  wave: OscillatorType;
}

export interface DeathFxSpec {
  style: DeathStyle;
  label: string;
  colors: [string, string, string];
  ringCount: number;
  shards: number;
  banner?: string;
}

export interface SkinFxProfile {
  flame: FlameFxSpec;
  fire: FireFxSpec;
  death: DeathFxSpec;
}

export const SKIN_FX_MAP: Record<string, SkinFxProfile> = {
  // #01 CLASSIC
  CLASSIC: {
    flame: { style: 'twin-lance', label: 'ION LANCE', primary: '#38E8FF', secondary: '#0284C7', core: '#FFFFFF', frequency: 28, spread: 1.0, length: 1.05, particleShape: 'square' },
    fire: { style: 'twin-bolt', label: 'PLASMA PULSE', muzzleStyle: 'cross', primary: '#38E8FF', secondary: '#A855F7', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.35, pitchStart: 680, pitchEnd: 220, wave: 'square' },
    death: { style: 'vaporize-beam', label: 'ION VAPORIZE', colors: ['#38E8FF', '#FFFFFF', '#0284C7'], ringCount: 2, shards: 24 },
  },
  // #02 SOLAR
  SOLAR: {
    flame: { style: 'solar-ribbon', label: 'CORONA RIBBON', primary: '#FACC15', secondary: '#EF4444', core: '#FEF9C3', frequency: 22, spread: 1.25, length: 1.2, particleShape: 'diamond' },
    fire: { style: 'solar-orb', label: 'FLARE ORBS', muzzleStyle: 'star', primary: '#FACC15', secondary: '#F97316', core: '#FFFFFF', spinSpeed: 5, trailRate: 0.75, pitchStart: 540, pitchEnd: 160, wave: 'sawtooth' },
    death: { style: 'solar-supernova', label: 'SOLAR SUPERNOVA', colors: ['#FDE047', '#F97316', '#EF4444'], ringCount: 3, shards: 32 },
  },
  // #03 PHANTOM
  PHANTOM: {
    flame: { style: 'stealth-split', label: 'WHISPER JETS', primary: '#EC4899', secondary: '#22D3EE', core: '#FBCFE8', frequency: 34, spread: 1.4, length: 0.9, particleShape: 'bar' },
    fire: { style: 'stealth-dart', label: 'PHASE NEEDLES', muzzleStyle: 'chevron', primary: '#EC4899', secondary: '#22D3EE', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.5, pitchStart: 920, pitchEnd: 340, wave: 'triangle' },
    death: { style: 'phantom-glitch', label: 'SIGNAL GLITCH', colors: ['#EC4899', '#22D3EE', '#FFFFFF'], ringCount: 2, shards: 26 },
  },
  // #04 CRIMSON
  CRIMSON: {
    flame: { style: 'heavy-core', label: 'SIEGE AFTERBURN', primary: '#EF4444', secondary: '#FACC15', core: '#FFFFFF', frequency: 19, spread: 1.3, length: 1.25, particleShape: 'square' },
    fire: { style: 'crimson-lance', label: 'BREACH LANCE', muzzleStyle: 'burst', primary: '#EF4444', secondary: '#FACC15', core: '#FEF08A', spinSpeed: 0, trailRate: 0.65, pitchStart: 420, pitchEnd: 110, wave: 'sawtooth' },
    death: { style: 'crimson-detonation', label: 'CHAIN BLAST', colors: ['#EF4444', '#FACC15', '#FB923C'], ringCount: 3, shards: 34 },
  },
  // #05 EMERALD
  EMERALD: {
    flame: { style: 'needle-spike', label: 'MANTIS JET', primary: '#34D399', secondary: '#059669', core: '#ECFDF5', frequency: 36, spread: 0.7, length: 1.35, particleShape: 'diamond' },
    fire: { style: 'venom-fang', label: 'VIPER FANGS', muzzleStyle: 'chevron', primary: '#34D399', secondary: '#FACC15', core: '#ECFDF5', spinSpeed: 7, trailRate: 0.55, pitchStart: 780, pitchEnd: 290, wave: 'triangle' },
    death: { style: 'emerald-dissolve', label: 'ION DISSOLVE', colors: ['#34D399', '#A7F3D0', '#059669'], ringCount: 2, shards: 28 },
  },
  // #06 COBALT
  COBALT: {
    flame: { style: 'trident-triple', label: 'TRIPLE HYDRO', primary: '#60A5FA', secondary: '#1D4ED8', core: '#FFFFFF', frequency: 26, spread: 1.35, length: 1.1, particleShape: 'square' },
    fire: { style: 'trident-wave', label: 'ARC CRESCENT', muzzleStyle: 'ring', primary: '#38BDF8', secondary: '#2563EB', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.45, pitchStart: 620, pitchEnd: 260, wave: 'square' },
    death: { style: 'cobalt-shockwave', label: 'AZURE PULSE', colors: ['#60A5FA', '#FFFFFF', '#1D4ED8'], ringCount: 4, shards: 24 },
  },
  // #07 OBSIDIAN
  OBSIDIAN: {
    flame: { style: 'void-helix', label: 'DARK HELIX', primary: '#A855F7', secondary: '#38E8FF', core: '#F5D0FE', frequency: 20, spread: 1.15, length: 1.15, particleShape: 'ring' },
    fire: { style: 'void-singularity', label: 'GRAV ORBS', muzzleStyle: 'ring', primary: '#C084FC', secondary: '#38E8FF', core: '#090D16', spinSpeed: 9, trailRate: 0.7, pitchStart: 360, pitchEnd: 95, wave: 'sine' },
    death: { style: 'obsidian-implosion', label: 'VOID COLLAPSE', colors: ['#A855F7', '#38E8FF', '#F5D0FE'], ringCount: 3, shards: 30 },
  },
  // #08 ORBITAL
  ORBITAL: {
    flame: { style: 'halo-ring', label: 'GYRO RINGS', primary: '#818CF8', secondary: '#F472B6', core: '#FFFFFF', frequency: 24, spread: 1.1, length: 1.05, particleShape: 'ring' },
    fire: { style: 'halo-disc', label: 'AETHER CHAKRAM', muzzleStyle: 'star', primary: '#818CF8', secondary: '#F472B6', core: '#FFFFFF', spinSpeed: 12, trailRate: 0.5, pitchStart: 820, pitchEnd: 410, wave: 'triangle' },
    death: { style: 'halo-shatter', label: 'RING SHATTER', colors: ['#818CF8', '#F472B6', '#FFFFFF'], ringCount: 3, shards: 28 },
  },
  // #09 MAGMA
  MAGMA: {
    flame: { style: 'magma-drip', label: 'LAVA PLUME', primary: '#FB923C', secondary: '#DC2626', core: '#FEF08A', frequency: 17, spread: 1.2, length: 1.2, particleShape: 'square' },
    fire: { style: 'magma-meteor', label: 'SLAG METEOR', muzzleStyle: 'burst', primary: '#F97316', secondary: '#DC2626', core: '#FEF08A', spinSpeed: 6, trailRate: 0.85, pitchStart: 320, pitchEnd: 85, wave: 'sawtooth' },
    death: { style: 'magma-eruption', label: 'CALDERA ERUPT', colors: ['#FB923C', '#EF4444', '#FEF08A'], ringCount: 2, shards: 34 },
  },
  // #10 SUS-10 (AMONG US TRIBUTE)
  'SUS-10': {
    flame: { style: 'tribute-sus', label: 'JETPACK VENT', primary: '#FB923C', secondary: '#38E8FF', core: '#FEF08A', frequency: 30, spread: 1.15, length: 1.1, particleShape: 'square' },
    fire: { style: 'sus-knife', label: 'IMPOSTOR BLADE', muzzleStyle: 'cross', primary: '#EF4444', secondary: '#38E8FF', core: '#FFFFFF', spinSpeed: 14, trailRate: 0.55, pitchStart: 740, pitchEnd: 180, wave: 'square' },
    death: { style: 'tribute-eject', label: 'AIRLOCK EJECT', colors: ['#EF4444', '#38E8FF', '#FFFFFF'], ringCount: 2, shards: 20, banner: 'NOT THE IMPOSTOR' },
  },
  // #11 FROST
  FROST: {
    flame: { style: 'cryo-shatter', label: 'CRYO SHARDS', primary: '#7DD3FC', secondary: '#0EA5E9', core: '#FFFFFF', frequency: 32, spread: 1.0, length: 1.15, particleShape: 'diamond' },
    fire: { style: 'cryo-icicle', label: 'FROST SPEARS', muzzleStyle: 'star', primary: '#BAE6FD', secondary: '#22D3EE', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 1080, pitchEnd: 460, wave: 'triangle' },
    death: { style: 'cryo-freeze-shatter', label: 'ICE SHATTER', colors: ['#BAE6FD', '#38BDF8', '#FFFFFF'], ringCount: 2, shards: 32 },
  },
  // #12 VENOM
  VENOM: {
    flame: { style: 'acid-drip', label: 'BIO-ACID JET', primary: '#A3E635', secondary: '#D946EF', core: '#ECFCCB', frequency: 25, spread: 1.35, length: 1.05, particleShape: 'diamond' },
    fire: { style: 'venom-fang', label: 'TOXIN BOLTS', muzzleStyle: 'burst', primary: '#A3E635', secondary: '#D946EF', core: '#ECFCCB', spinSpeed: 10, trailRate: 0.75, pitchStart: 620, pitchEnd: 170, wave: 'sawtooth' },
    death: { style: 'emerald-dissolve', label: 'ACID MELTDOWN', colors: ['#A3E635', '#D946EF', '#ECFCCB'], ringCount: 3, shards: 30 },
  },
  // #13 AMETHYST
  AMETHYST: {
    flame: { style: 'void-helix', label: 'CRYSTAL HELIX', primary: '#C084FC', secondary: '#FACC15', core: '#FAF5FF', frequency: 23, spread: 1.1, length: 1.1, particleShape: 'diamond' },
    fire: { style: 'halo-disc', label: 'GEM SHARDS', muzzleStyle: 'star', primary: '#E879F9', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 11, trailRate: 0.6, pitchStart: 880, pitchEnd: 330, wave: 'triangle' },
    death: { style: 'halo-shatter', label: 'PRISM BREAK', colors: ['#C084FC', '#FACC15', '#FAF5FF'], ringCount: 3, shards: 30 },
  },
  // #14 GOLD-99
  'GOLD-99': {
    flame: { style: 'heavy-core', label: 'SOVEREIGN GOLD', primary: '#FACC15', secondary: '#38E8FF', core: '#FFFFFF', frequency: 21, spread: 1.2, length: 1.3, particleShape: 'diamond' },
    fire: { style: 'crimson-lance', label: 'GILDED LANCE', muzzleStyle: 'star', primary: '#FDE047', secondary: '#38E8FF', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.7, pitchStart: 760, pitchEnd: 320, wave: 'square' },
    death: { style: 'solar-supernova', label: 'MIDAS FLARE', colors: ['#FDE047', '#FFFFFF', '#38E8FF'], ringCount: 4, shards: 36 },
  },
  // #15 CORAL
  CORAL: {
    flame: { style: 'halo-ring', label: 'REEF BUBBLES', primary: '#FB7185', secondary: '#2DD4BF', core: '#FFF1F2', frequency: 27, spread: 1.25, length: 1.0, particleShape: 'ring' },
    fire: { style: 'solar-orb', label: 'TIDAL PEARLS', muzzleStyle: 'ring', primary: '#FB7185', secondary: '#2DD4BF', core: '#FFF1F2', spinSpeed: 6, trailRate: 0.6, pitchStart: 700, pitchEnd: 350, wave: 'sine' },
    death: { style: 'sakura-scatter', label: 'CORAL BLOOM', colors: ['#FB7185', '#2DD4BF', '#FFF1F2'], ringCount: 2, shards: 30 },
  },
  // #16 SYNTH
  SYNTH: {
    flame: { style: 'synth-bars', label: 'OUTRUN EQ', primary: '#EC4899', secondary: '#22D3EE', core: '#FDE047', frequency: 30, spread: 1.45, length: 1.2, particleShape: 'bar' },
    fire: { style: 'trident-wave', label: 'GRID SCANNER', muzzleStyle: 'chevron', primary: '#EC4899', secondary: '#22D3EE', core: '#FDE047', spinSpeed: 0, trailRate: 0.6, pitchStart: 580, pitchEnd: 240, wave: 'sawtooth' },
    death: { style: 'phantom-glitch', label: 'VHS STATIC', colors: ['#EC4899', '#22D3EE', '#FDE047'], ringCount: 3, shards: 28 },
  },
  // #17 TITAN
  TITAN: {
    flame: { style: 'heavy-core', label: 'FORGE THRUST', primary: '#F97316', secondary: '#94A3B8', core: '#FED7AA', frequency: 16, spread: 1.35, length: 1.25, particleShape: 'square' },
    fire: { style: 'magma-meteor', label: 'SIEGE SHELLS', muzzleStyle: 'burst', primary: '#F97316', secondary: '#EF4444', core: '#FFFFFF', spinSpeed: 4, trailRate: 0.65, pitchStart: 280, pitchEnd: 70, wave: 'sawtooth' },
    death: { style: 'crimson-detonation', label: 'REACTOR BREACH', colors: ['#F97316', '#EF4444', '#CBD5E1'], ringCount: 3, shards: 32 },
  },
  // #18 SPECTRE
  SPECTRE: {
    flame: { style: 'stealth-split', label: 'GHOST EXHAUST', primary: '#5EEAD4', secondary: '#38E8FF', core: '#FFFFFF', frequency: 35, spread: 1.15, length: 0.95, particleShape: 'bar' },
    fire: { style: 'stealth-dart', label: 'WRAITH DARTS', muzzleStyle: 'cross', primary: '#5EEAD4', secondary: '#94A3B8', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.45, pitchStart: 960, pitchEnd: 380, wave: 'triangle' },
    death: { style: 'vaporize-beam', label: 'PHASE VANISH', colors: ['#5EEAD4', '#FFFFFF', '#64748B'], ringCount: 3, shards: 22 },
  },
  // #19 BLOODMOON
  BLOODMOON: {
    flame: { style: 'solar-ribbon', label: 'ECLIPSE FLARE', primary: '#EF4444', secondary: '#FACC15', core: '#FCA5A5', frequency: 24, spread: 1.3, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'crimson-lance', label: 'REAPER SCYTHE', muzzleStyle: 'chevron', primary: '#DC2626', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 480, pitchEnd: 130, wave: 'sawtooth' },
    death: { style: 'obsidian-implosion', label: 'BLOOD ECLIPSE', colors: ['#EF4444', '#FACC15', '#7F1D1D'], ringCount: 3, shards: 30 },
  },
  // #20 ARWING-20 (STAR FOX TRIBUTE)
  'ARWING-20': {
    flame: { style: 'tribute-arwing', label: 'G-DIFFUSER JET', primary: '#38E8FF', secondary: '#FACC15', core: '#FFFFFF', frequency: 32, spread: 1.2, length: 1.3, particleShape: 'diamond' },
    fire: { style: 'arwing-laser', label: 'HYPER TWIN LASER', muzzleStyle: 'chevron', primary: '#22C55E', secondary: '#38E8FF', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.6, pitchStart: 880, pitchEnd: 240, wave: 'square' },
    death: { style: 'tribute-barrel-roll', label: 'SPIRAL CRASH', colors: ['#38E8FF', '#FACC15', '#EF4444'], ringCount: 3, shards: 28, banner: 'DO A BARREL ROLL!' },
  },
  // #21 PLASMA
  PLASMA: {
    flame: { style: 'needle-spike', label: 'ARC DISCHARGE', primary: '#38E8FF', secondary: '#FACC15', core: '#FFFFFF', frequency: 40, spread: 1.0, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'lightning-arc', label: 'TESLA BOLTS', muzzleStyle: 'star', primary: '#67E8F9', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.7, pitchStart: 1020, pitchEnd: 280, wave: 'sawtooth' },
    death: { style: 'cobalt-shockwave', label: 'ARC OVERLOAD', colors: ['#38E8FF', '#FACC15', '#FFFFFF'], ringCount: 4, shards: 28 },
  },
  // #22 SAKURA
  SAKURA: {
    flame: { style: 'sakura-petals', label: 'PETAL DRIFT', primary: '#F472B6', secondary: '#FBCFE8', core: '#FFFFFF', frequency: 19, spread: 1.45, length: 1.15, particleShape: 'diamond' },
    fire: { style: 'sakura-shuriken', label: 'BLOSSOM STARS', muzzleStyle: 'star', primary: '#F472B6', secondary: '#38E8FF', core: '#FFF1F2', spinSpeed: 10, trailRate: 0.7, pitchStart: 860, pitchEnd: 420, wave: 'triangle' },
    death: { style: 'sakura-scatter', label: 'PETAL STORM', colors: ['#F472B6', '#FBCFE8', '#FFFFFF'], ringCount: 2, shards: 36 },
  },
  // #23 MINT
  MINT: {
    flame: { style: 'cryo-shatter', label: 'CYBER FROST', primary: '#2DD4BF', secondary: '#99F6E4', core: '#FFFFFF', frequency: 33, spread: 0.8, length: 1.2, particleShape: 'diamond' },
    fire: { style: 'cryo-icicle', label: 'MINT DARTS', muzzleStyle: 'cross', primary: '#2DD4BF', secondary: '#FACC15', core: '#F0FDFA', spinSpeed: 0, trailRate: 0.5, pitchStart: 940, pitchEnd: 410, wave: 'triangle' },
    death: { style: 'cryo-freeze-shatter', label: 'FROST BURST', colors: ['#2DD4BF', '#99F6E4', '#FFFFFF'], ringCount: 2, shards: 26 },
  },
  // #24 INFERNO
  INFERNO: {
    flame: { style: 'magma-drip', label: 'SOLAR FURNACE', primary: '#F97316', secondary: '#FACC15', core: '#FFFFFF', frequency: 22, spread: 1.4, length: 1.3, particleShape: 'square' },
    fire: { style: 'solar-orb', label: 'HELLFIRE ORB', muzzleStyle: 'burst', primary: '#F97316', secondary: '#EF4444', core: '#FEF08A', spinSpeed: 8, trailRate: 0.85, pitchStart: 390, pitchEnd: 90, wave: 'sawtooth' },
    death: { style: 'magma-eruption', label: 'INFERNO NOVA', colors: ['#F97316', '#FEF08A', '#B91C1C'], ringCount: 3, shards: 36 },
  },
  // #25 LIMEWIRE
  LIMEWIRE: {
    flame: { style: 'binary-stream', label: 'CRT DATA JET', primary: '#4ADE80', secondary: '#15803D', core: '#DCFCE7', frequency: 36, spread: 1.1, length: 1.1, particleShape: 'bar' },
    fire: { style: 'binary-pulse', label: 'PACKET BEAM', muzzleStyle: 'cross', primary: '#4ADE80', secondary: '#86EFAC', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.6, pitchStart: 780, pitchEnd: 310, wave: 'square' },
    death: { style: 'binary-crash', label: 'STACK OVERFLOW', colors: ['#4ADE80', '#DCFCE7', '#15803D'], ringCount: 2, shards: 28 },
  },
  // #26 GALAXY
  GALAXY: {
    flame: { style: 'void-helix', label: 'COSMIC SPIRAL', primary: '#818CF8', secondary: '#E879F9', core: '#FDE047', frequency: 21, spread: 1.3, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'void-singularity', label: 'NEBULA CORE', muzzleStyle: 'star', primary: '#E879F9', secondary: '#38E8FF', core: '#FDE047', spinSpeed: 10, trailRate: 0.75, pitchStart: 640, pitchEnd: 220, wave: 'sine' },
    death: { style: 'obsidian-implosion', label: 'STAR COLLAPSE', colors: ['#E879F9', '#38E8FF', '#FDE047'], ringCount: 4, shards: 34 },
  },
  // #27 BRONZE
  BRONZE: {
    flame: { style: 'heavy-core', label: 'STEAM BOILER', primary: '#F59E0B', secondary: '#92400E', core: '#FEF3C7', frequency: 15, spread: 1.3, length: 1.1, particleShape: 'ring' },
    fire: { style: 'halo-disc', label: 'BRASS GEARS', muzzleStyle: 'burst', primary: '#F59E0B', secondary: '#22D3EE', core: '#FEF3C7', spinSpeed: 9, trailRate: 0.55, pitchStart: 410, pitchEnd: 130, wave: 'triangle' },
    death: { style: 'crimson-detonation', label: 'BOILER BLAST', colors: ['#F59E0B', '#22D3EE', '#FEF3C7'], ringCount: 3, shards: 28 },
  },
  // #28 VALKYRIE
  VALKYRIE: {
    flame: { style: 'twin-lance', label: 'PEARL WINGS', primary: '#FEF08A', secondary: '#38E8FF', core: '#FFFFFF', frequency: 29, spread: 1.05, length: 1.2, particleShape: 'diamond' },
    fire: { style: 'trident-wave', label: 'SERAPH ARCS', muzzleStyle: 'star', primary: '#FFFFFF', secondary: '#38E8FF', core: '#FACC15', spinSpeed: 0, trailRate: 0.5, pitchStart: 900, pitchEnd: 380, wave: 'triangle' },
    death: { style: 'halo-shatter', label: 'VALKYRIE FALL', colors: ['#FFFFFF', '#FACC15', '#38E8FF'], ringCount: 3, shards: 30 },
  },
  // #29 ULTRAVIOLET
  ULTRAVIOLET: {
    flame: { style: 'synth-bars', label: 'UV PULSE', primary: '#D946EF', secondary: '#22D3EE', core: '#F5D0FE', frequency: 31, spread: 1.35, length: 1.15, particleShape: 'bar' },
    fire: { style: 'lightning-arc', label: 'BLACKLIGHT ARC', muzzleStyle: 'ring', primary: '#E879F9', secondary: '#22D3EE', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 840, pitchEnd: 250, wave: 'sawtooth' },
    death: { style: 'phantom-glitch', label: 'UV TEAR', colors: ['#D946EF', '#22D3EE', '#F5D0FE'], ringCount: 3, shards: 28 },
  },
  // #30 DOGE-30 (DOGE MEME TRIBUTE)
  'DOGE-30': {
    flame: { style: 'tribute-doge', label: 'MUCH ZOOMIES', primary: '#FACC15', secondary: '#F59E0B', core: '#FFFFFF', frequency: 28, spread: 1.35, length: 1.2, particleShape: 'diamond' },
    fire: { style: 'doge-bark', label: 'WOW SONIC BARK', muzzleStyle: 'ring', primary: '#FACC15', secondary: '#F59E0B', core: '#FFFFFF', spinSpeed: 8, trailRate: 0.7, pitchStart: 560, pitchEnd: 310, wave: 'triangle' },
    death: { style: 'tribute-bonk', label: 'MUCH BONK', colors: ['#FACC15', '#F59E0B', '#FFFFFF'], ringCount: 3, shards: 26, banner: 'SUCH EXPLOSION' },
  },
  // #31 HAZARD
  HAZARD: {
    flame: { style: 'heavy-core', label: 'CAUTION VENT', primary: '#FACC15', secondary: '#52525B', core: '#FFFFFF', frequency: 20, spread: 1.25, length: 1.2, particleShape: 'bar' },
    fire: { style: 'crimson-lance', label: 'HAZARD RODS', muzzleStyle: 'cross', primary: '#FACC15', secondary: '#EF4444', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.6, pitchStart: 460, pitchEnd: 140, wave: 'square' },
    death: { style: 'arcade-1981', label: 'CORE MELTDOWN', colors: ['#FACC15', '#EF4444', '#FFFFFF'], ringCount: 3, shards: 30 },
  },
  // #32 NEON-NOIR
  'NEON-NOIR': {
    flame: { style: 'stealth-split', label: 'RAIN VAPOR', primary: '#F43F5E', secondary: '#38E8FF', core: '#FFFFFF', frequency: 26, spread: 1.3, length: 1.0, particleShape: 'bar' },
    fire: { style: 'stealth-dart', label: 'NEON RAZORS', muzzleStyle: 'chevron', primary: '#38E8FF', secondary: '#F43F5E', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.55, pitchStart: 880, pitchEnd: 290, wave: 'sawtooth' },
    death: { style: 'phantom-glitch', label: 'NOIR BLACKOUT', colors: ['#F43F5E', '#38E8FF', '#CBD5E1'], ringCount: 2, shards: 24 },
  },
  // #33 HORIZON
  HORIZON: {
    flame: { style: 'solar-ribbon', label: 'SUNSET WAKE', primary: '#FB7185', secondary: '#FACC15', core: '#FEF08A', frequency: 24, spread: 1.2, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'twin-bolt', label: 'DAWN LANCES', muzzleStyle: 'chevron', primary: '#FB7185', secondary: '#9333EA', core: '#FEF08A', spinSpeed: 0, trailRate: 0.65, pitchStart: 720, pitchEnd: 260, wave: 'triangle' },
    death: { style: 'solar-supernova', label: 'DUSK SUPERNOVA', colors: ['#FB7185', '#FACC15', '#9333EA'], ringCount: 3, shards: 30 },
  },
  // #34 ARCTIC
  ARCTIC: {
    flame: { style: 'trident-triple', label: 'GLACIAL TRI-JET', primary: '#38E8FF', secondary: '#BAE6FD', core: '#FFFFFF', frequency: 29, spread: 1.25, length: 1.15, particleShape: 'diamond' },
    fire: { style: 'cryo-icicle', label: 'BLIZZARD SPIKES', muzzleStyle: 'star', primary: '#38E8FF', secondary: '#E0F2FE', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.6, pitchStart: 980, pitchEnd: 430, wave: 'triangle' },
    death: { style: 'cryo-freeze-shatter', label: 'PERMAFROST', colors: ['#38E8FF', '#E0F2FE', '#0284C7'], ringCount: 3, shards: 32 },
  },
  // #35 PRISM
  PRISM: {
    flame: { style: 'halo-ring', label: 'SPECTRUM HALOS', primary: '#EC4899', secondary: '#38E8FF', core: '#FDE047', frequency: 26, spread: 1.3, length: 1.1, particleShape: 'ring' },
    fire: { style: 'halo-disc', label: 'PRISM DISCS', muzzleStyle: 'rainbow', primary: '#FDE047', secondary: '#06B6D4', core: '#EC4899', spinSpeed: 14, trailRate: 0.75, pitchStart: 920, pitchEnd: 460, wave: 'sine' },
    death: { style: 'halo-shatter', label: 'REFRACT BURST', colors: ['#FDE047', '#06B6D4', '#EC4899'], ringCount: 4, shards: 32 },
  },
  // #36 SHARK
  SHARK: {
    flame: { style: 'twin-lance', label: 'HYDRO TURBINE', primary: '#38BDF8', secondary: '#EF4444', core: '#FFFFFF', frequency: 27, spread: 1.15, length: 1.15, particleShape: 'square' },
    fire: { style: 'crimson-lance', label: 'TORPEDO JAWS', muzzleStyle: 'chevron', primary: '#EF4444', secondary: '#94A3B8', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.55, pitchStart: 440, pitchEnd: 120, wave: 'sawtooth' },
    death: { style: 'cobalt-shockwave', label: 'DEPTH CHARGE', colors: ['#38BDF8', '#EF4444', '#CBD5E1'], ringCount: 3, shards: 26 },
  },
  // #37 SUNBURST
  SUNBURST: {
    flame: { style: 'solar-ribbon', label: 'AMBER CORONA', primary: '#FDE047', secondary: '#EA580C', core: '#FFFFFF', frequency: 25, spread: 1.35, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'solar-orb', label: 'SOLSTICE FLARE', muzzleStyle: 'star', primary: '#FB923C', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 7, trailRate: 0.75, pitchStart: 590, pitchEnd: 190, wave: 'sawtooth' },
    death: { style: 'magma-eruption', label: 'SOLAR BURST', colors: ['#FDE047', '#EA580C', '#FFFFFF'], ringCount: 3, shards: 32 },
  },
  // #38 MATRIX
  MATRIX: {
    flame: { style: 'binary-stream', label: 'CODE STREAM', primary: '#22C55E', secondary: '#022C22', core: '#BBF7D0', frequency: 38, spread: 1.1, length: 1.25, particleShape: 'bar' },
    fire: { style: 'binary-pulse', label: 'CIPHER SHOTS', muzzleStyle: 'cross', primary: '#4ADE80', secondary: '#15803D', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.7, pitchStart: 860, pitchEnd: 290, wave: 'square' },
    death: { style: 'binary-crash', label: 'KERNEL PANIC', colors: ['#22C55E', '#BBF7D0', '#15803D'], ringCount: 2, shards: 32 },
  },
  // #39 STARLIGHT
  STARLIGHT: {
    flame: { style: 'trident-triple', label: 'OMEGA TRI-ARC', primary: '#FACC15', secondary: '#7C3AED', core: '#FFFFFF', frequency: 28, spread: 1.3, length: 1.25, particleShape: 'diamond' },
    fire: { style: 'trident-wave', label: 'NOVA CRESCENT', muzzleStyle: 'star', primary: '#FACC15', secondary: '#38E8FF', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 780, pitchEnd: 260, wave: 'triangle' },
    death: { style: 'vaporize-beam', label: 'OMEGA ASCEND', colors: ['#FACC15', '#7C3AED', '#38E8FF'], ringCount: 4, shards: 34 },
  },
  // #40 SOUL-40 (UNDERTALE TRIBUTE)
  'SOUL-40': {
    flame: { style: 'tribute-soul', label: 'COURAGE EMBERS', primary: '#EF4444', secondary: '#FACC15', core: '#FFFFFF', frequency: 20, spread: 1.25, length: 1.15, particleShape: 'heart' },
    fire: { style: 'soul-spear', label: 'SOUL BOLTS', muzzleStyle: 'heart', primary: '#EF4444', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 660, pitchEnd: 330, wave: 'square' },
    death: { style: 'tribute-soul-break', label: 'SOUL SHATTER', colors: ['#EF4444', '#FFFFFF', '#FACC15'], ringCount: 2, shards: 8, banner: 'STAY DETERMINED' },
  },
  // #41 ABYSS
  ABYSS: {
    flame: { style: 'void-helix', label: 'TRENCH HELIX', primary: '#38BDF8', secondary: '#1D4ED8', core: '#E0F2FE', frequency: 24, spread: 1.15, length: 1.2, particleShape: 'ring' },
    fire: { style: 'void-singularity', label: 'ABYSSAL DEPTH', muzzleStyle: 'ring', primary: '#38BDF8', secondary: '#818CF8', core: '#090E2A', spinSpeed: 8, trailRate: 0.65, pitchStart: 380, pitchEnd: 110, wave: 'sine' },
    death: { style: 'cobalt-shockwave', label: 'ABYSS IMPLODE', colors: ['#38BDF8', '#818CF8', '#E0F2FE'], ringCount: 4, shards: 28 },
  },
  // #42 NECTAR
  NECTAR: {
    flame: { style: 'sakura-petals', label: 'NECTAR SPARKS', primary: '#FDBA74', secondary: '#FB7185', core: '#FFFBEB', frequency: 22, spread: 1.35, length: 1.1, particleShape: 'diamond' },
    fire: { style: 'sakura-shuriken', label: 'CITRUS STARS', muzzleStyle: 'star', primary: '#FDBA74', secondary: '#F472B6', core: '#FFFFFF', spinSpeed: 9, trailRate: 0.65, pitchStart: 800, pitchEnd: 390, wave: 'triangle' },
    death: { style: 'sakura-scatter', label: 'NECTAR BLOOM', colors: ['#FDBA74', '#FB7185', '#FACC15'], ringCount: 2, shards: 32 },
  },
  // #43 EDGE-77
  'EDGE-77': {
    flame: { style: 'synth-bars', label: 'CYBER BOOST', primary: '#38E8FF', secondary: '#FACC15', core: '#EC4899', frequency: 34, spread: 1.35, length: 1.25, particleShape: 'bar' },
    fire: { style: 'lightning-arc', label: 'NETRUNNER ARC', muzzleStyle: 'chevron', primary: '#FACC15', secondary: '#38E8FF', core: '#EC4899', spinSpeed: 0, trailRate: 0.7, pitchStart: 920, pitchEnd: 240, wave: 'sawtooth' },
    death: { style: 'binary-crash', label: 'FLATLINED', colors: ['#FACC15', '#38E8FF', '#EC4899'], ringCount: 3, shards: 30, banner: 'FLATLINED' },
  },
  // #44 KRAKEN
  KRAKEN: {
    flame: { style: 'acid-drip', label: 'BIO-PLUME', primary: '#2DD4BF', secondary: '#0F766E', core: '#CCFBF1', frequency: 21, spread: 1.35, length: 1.15, particleShape: 'ring' },
    fire: { style: 'venom-fang', label: 'TENTACLE BOLT', muzzleStyle: 'ring', primary: '#5EEAD4', secondary: '#38BDF8', core: '#CCFBF1', spinSpeed: 11, trailRate: 0.7, pitchStart: 510, pitchEnd: 160, wave: 'sawtooth' },
    death: { style: 'emerald-dissolve', label: 'INK CLOUD', colors: ['#2DD4BF', '#38BDF8', '#0F766E'], ringCount: 3, shards: 30 },
  },
  // #45 NOSFERATU
  NOSFERATU: {
    flame: { style: 'stealth-split', label: 'CRIMSON MIST', primary: '#DC2626', secondary: '#334155', core: '#FCA5A5', frequency: 29, spread: 1.3, length: 1.05, particleShape: 'diamond' },
    fire: { style: 'crimson-lance', label: 'FANG SPIKES', muzzleStyle: 'cross', primary: '#DC2626', secondary: '#F8FAFC', core: '#FCA5A5', spinSpeed: 0, trailRate: 0.6, pitchStart: 610, pitchEnd: 150, wave: 'sawtooth' },
    death: { style: 'sakura-scatter', label: 'BAT SCATTER', colors: ['#DC2626', '#E2E8F0', '#334155'], ringCount: 2, shards: 28 },
  },
  // #46 GALAXIA
  GALAXIA: {
    flame: { style: 'twin-lance', label: '8-BIT COIN JET', primary: '#EF4444', secondary: '#FACC15', core: '#FFFFFF', frequency: 24, spread: 1.1, length: 1.1, particleShape: 'square' },
    fire: { style: 'twin-bolt', label: 'RETRO VECTOR', muzzleStyle: 'cross', primary: '#FACC15', secondary: '#3B82F6', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.4, pitchStart: 780, pitchEnd: 260, wave: 'square' },
    death: { style: 'arcade-1981', label: 'GAME OVER 1981', colors: ['#EF4444', '#FACC15', '#FFFFFF'], ringCount: 2, shards: 24 },
  },
  // #47 NOMAD
  NOMAD: {
    flame: { style: 'magma-drip', label: 'SANDSTORM WAKE', primary: '#EAB308', secondary: '#FB923C', core: '#FEF3C7', frequency: 23, spread: 1.4, length: 1.1, particleShape: 'square' },
    fire: { style: 'magma-meteor', label: 'DUNE SLUGS', muzzleStyle: 'chevron', primary: '#EAB308', secondary: '#38E8FF', core: '#FEF3C7', spinSpeed: 5, trailRate: 0.6, pitchStart: 480, pitchEnd: 165, wave: 'triangle' },
    death: { style: 'magma-eruption', label: 'SAND VORTEX', colors: ['#EAB308', '#FB923C', '#38E8FF'], ringCount: 2, shards: 30 },
  },
  // #48 BOREALIS
  BOREALIS: {
    flame: { style: 'needle-spike', label: 'AURORA STREAM', primary: '#34D399', secondary: '#C084FC', core: '#ECFDF5', frequency: 34, spread: 0.85, length: 1.35, particleShape: 'diamond' },
    fire: { style: 'cryo-icicle', label: 'SOLAR NEEDLES', muzzleStyle: 'star', primary: '#6EE7B7', secondary: '#C084FC', core: '#FFFFFF', spinSpeed: 0, trailRate: 0.65, pitchStart: 960, pitchEnd: 410, wave: 'sine' },
    death: { style: 'vaporize-beam', label: 'AURORA RIBBON', colors: ['#34D399', '#C084FC', '#FFFFFF'], ringCount: 3, shards: 30 },
  },
  // #49 CHRONO
  CHRONO: {
    flame: { style: 'halo-ring', label: 'TEMPORAL RINGS', primary: '#FACC15', secondary: '#38E8FF', core: '#FFFFFF', frequency: 22, spread: 1.2, length: 1.15, particleShape: 'ring' },
    fire: { style: 'halo-disc', label: 'CHRONO DIALS', muzzleStyle: 'ring', primary: '#FDE68A', secondary: '#3B82F6', core: '#FFFFFF', spinSpeed: 13, trailRate: 0.6, pitchStart: 840, pitchEnd: 420, wave: 'sine' },
    death: { style: 'obsidian-implosion', label: 'TIME REWIND', colors: ['#FACC15', '#3B82F6', '#FFFFFF'], ringCount: 4, shards: 28 },
  },
  // #50 NYAN-50 (NYAN CAT TRIBUTE WITH RAINBOW FLAMES)
  'NYAN-50': {
    flame: { style: 'rainbow-nyan', label: 'RAINBOW TRAIL', primary: '#F472B6', secondary: '#38BDF8', core: '#FFFFFF', frequency: 28, spread: 1.35, length: 1.4, particleShape: 'rainbow' },
    fire: { style: 'rainbow-star', label: 'NYAN STARS', muzzleStyle: 'rainbow', primary: '#F472B6', secondary: '#FACC15', core: '#FFFFFF', spinSpeed: 12, trailRate: 0.9, pitchStart: 980, pitchEnd: 520, wave: 'square' },
    death: { style: 'tribute-nyan-boom', label: 'NYAN NOVA', colors: ['#EF4444', '#FACC15', '#38BDF8'], ringCount: 3, shards: 36, banner: 'NYA NYA BOOOM!' },
  },
};

export function getSkinFx(skin: ShipSkin): SkinFxProfile {
  return SKIN_FX_MAP[skin.id] ?? SKIN_FX_MAP.CLASSIC;
}

function drawPixelFlameColumn(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  len: number,
  primary: string,
  secondary: string,
  core: string
) {
  if (len <= 1 || w <= 0.4) return;
  const cw = Math.max(2, Math.round(w));
  const ch = Math.max(2, Math.round(len));
  ctx.fillStyle = secondary;
  ctx.fillRect(Math.round(cx - cw * 0.5), Math.round(topY), cw, ch);
  ctx.fillStyle = primary;
  ctx.fillRect(Math.round(cx - cw * 0.5), Math.round(topY), cw, Math.max(2, Math.round(ch * 0.65)));
  ctx.fillStyle = core;
  ctx.fillRect(Math.round(cx - cw * 0.25), Math.round(topY), Math.max(1, Math.round(cw * 0.5)), Math.max(1, Math.round(ch * 0.35)));
}

export function renderSkinFlame(
  ctx: CanvasRenderingContext2D,
  skin: ShipSkin,
  time: number,
  px: number,
  rows: number,
  intensity = 1
) {
  const fx = getSkinFx(skin).flame;
  const sy = -(rows * px) / 2;
  const baseY = sy + rows * px;
  const lenScale = fx.length * intensity;

  if (fx.style === 'rainbow-nyan' || skin.rainbowThrust) {
    RAINBOW_FLAME_COLORS.forEach((col, i) => {
      const bandH = px * (1.8 + Math.sin(time * fx.frequency + i * 1.1) * 0.55) * lenScale;
      const bx = (-2.5 + i) * px;
      drawPixelFlameColumn(ctx, bx, baseY, px, bandH, col, col, '#FFFFFF');
    });
    return;
  }

  const flickerA = 1.0 + Math.sin(time * fx.frequency) * 0.36;
  const flickerB = 1.0 + Math.cos(time * fx.frequency * 1.13) * 0.36;

  switch (fx.style) {
    case 'solar-ribbon': {
      for (const side of [-1, 1]) {
        const sway = Math.sin(time * 16 + side) * px * 0.4;
        drawPixelFlameColumn(
          ctx,
          side * 1.5 * px + sway * 0.35,
          baseY,
          px * 1.35,
          px * 2.4 * flickerA * lenScale,
          fx.primary,
          fx.secondary,
          fx.core
        );
      }
      break;
    }
    case 'stealth-split': {
      const hA = px * 1.9 * flickerA * lenScale;
      const hB = px * 1.9 * flickerB * lenScale;
      drawPixelFlameColumn(ctx, -3.8 * px, baseY - px * 0.5, px * 0.9, hA, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 3.8 * px, baseY - px * 0.5, px * 0.9, hB, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, -1.4 * px, baseY, px * 0.9, hA * 0.8, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 1.4 * px, baseY, px * 0.9, hB * 0.8, fx.primary, fx.secondary, fx.core);
      break;
    }
    case 'heavy-core': {
      const centerH = px * 2.6 * flickerA * lenScale;
      const sideH = px * 1.6 * flickerB * lenScale;
      drawPixelFlameColumn(ctx, 0, baseY, px * 2.4, centerH, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, -3.0 * px, baseY, px, sideH, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 3.0 * px, baseY, px, sideH, fx.primary, fx.secondary, fx.core);
      break;
    }
    case 'needle-spike': {
      drawPixelFlameColumn(ctx, 0, baseY, px * 1.2, px * 3.0 * flickerA * lenScale, fx.primary, fx.secondary, fx.core);
      break;
    }
    case 'trident-triple': {
      const midH = px * 2.4 * flickerA * lenScale;
      const wingH = px * 1.65 * flickerB * lenScale;
      drawPixelFlameColumn(ctx, 0, baseY, px * 1.3, midH, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, -2.7 * px, baseY, px * 0.95, wingH, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 2.7 * px, baseY, px * 0.95, wingH, fx.primary, fx.secondary, fx.core);
      break;
    }
    case 'void-helix': {
      drawPixelFlameColumn(ctx, 0, baseY, px * 1.6, px * 2.3 * flickerA * lenScale, fx.primary, fx.secondary, fx.core);
      for (let i = 0; i < 6; i++) {
        const phase = time * 18 - i * 0.75;
        const x1 = Math.sin(phase) * px * 1.45;
        const y = baseY + i * px * 0.46 * lenScale;
        ctx.fillStyle = i % 2 === 0 ? fx.primary : fx.secondary;
        ctx.fillRect(Math.round(x1 - px * 0.35), Math.round(y), Math.ceil(px * 0.7), Math.ceil(px * 0.7));
        ctx.fillRect(Math.round(-x1 - px * 0.35), Math.round(y), Math.ceil(px * 0.7), Math.ceil(px * 0.7));
      }
      break;
    }
    case 'halo-ring': {
      drawPixelFlameColumn(ctx, 0, baseY, px * 1.4, px * 1.8 * flickerA * lenScale, fx.primary, fx.secondary, fx.core);
      for (let i = 0; i < 3; i++) {
        const frac = (time * 2.4 + i / 3) % 1;
        const y = Math.round(baseY + frac * px * 2.7 * lenScale);
        const rw = Math.max(4, Math.round((3.8 - frac * 2.0) * px));
        ctx.save();
        ctx.globalAlpha = Math.max(0.2, 1 - frac);
        ctx.fillStyle = i % 2 === 0 ? fx.primary : fx.secondary;
        ctx.fillRect(Math.round(-rw * 0.5), y, rw, Math.max(2, Math.round(px * 0.45)));
        ctx.restore();
      }
      break;
    }
    case 'magma-drip':
    case 'acid-drip': {
      const h1 = px * 2.1 * flickerA * lenScale;
      drawPixelFlameColumn(ctx, -1.55 * px, baseY, px * 1.2, h1, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 1.55 * px, baseY, px * 1.2, h1, fx.primary, fx.secondary, fx.core);
      const dripY = ((time * 40) % (px * 2.6)) * lenScale;
      ctx.fillStyle = fx.core;
      ctx.fillRect(Math.round(Math.sin(time * 8) * px * 1.3), Math.round(baseY + dripY), Math.ceil(px * 0.6), Math.ceil(px * 0.6));
      break;
    }
    case 'synth-bars': {
      for (let b = -2; b <= 2; b++) {
        const bh = px * (1.2 + Math.abs(Math.sin(time * 22 + b * 1.3)) * 1.65) * lenScale;
        drawPixelFlameColumn(ctx, b * px * 1.15, baseY, px * 0.85, bh, b === 0 ? fx.core : fx.primary, fx.secondary, '#FFFFFF');
      }
      break;
    }
    case 'sakura-petals': {
      drawPixelFlameColumn(ctx, -1.3 * px, baseY, px, px * 1.7 * flickerA * lenScale, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 1.3 * px, baseY, px, px * 1.7 * flickerB * lenScale, fx.primary, fx.secondary, fx.core);
      for (let p = 0; p < 4; p++) {
        const frac = (time * 1.9 + p * 0.25) % 1;
        const pxOff = Math.sin(time * 7 + p * 2) * px * 2.1;
        const pyOff = baseY + frac * px * 2.7 * lenScale;
        ctx.save();
        ctx.globalAlpha = Math.max(0.25, 1 - frac);
        ctx.fillStyle = p % 2 === 0 ? fx.primary : fx.secondary;
        ctx.fillRect(Math.round(pxOff), Math.round(pyOff), Math.ceil(px * 0.65), Math.ceil(px * 0.55));
        ctx.restore();
      }
      break;
    }
    case 'binary-stream': {
      for (let col = -1; col <= 1; col++) {
        const bh = px * (1.5 + Math.abs(Math.sin(time * 22 + col * 2)) * 1.3) * lenScale;
        drawPixelFlameColumn(ctx, col * px * 1.35, baseY, px * 0.8, bh, fx.primary, fx.secondary, fx.core);
      }
      break;
    }
    default: {
      const fA = px * 2.15 * flickerA * lenScale;
      const fB = px * 2.15 * flickerB * lenScale;
      drawPixelFlameColumn(ctx, -1.55 * px, baseY, px * 1.1, fA, fx.primary, fx.secondary, fx.core);
      drawPixelFlameColumn(ctx, 1.55 * px, baseY, px * 1.1, fB, fx.primary, fx.secondary, fx.core);
      break;
    }
  }
}

/**
 * Shared projectile renderer centered at (0,0) rotated so -Y is forward travel direction.
 */
export function renderSkinProjectile(
  ctx: CanvasRenderingContext2D,
  fire: FireFxSpec,
  time: number,
  scale = 1
) {
  ctx.save();
  if (fire.spinSpeed !== 0) {
    ctx.rotate(time * fire.spinSpeed);
  }
  const s = scale;

  // Soft outer energy halo behind crisp pixel silhouette
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = fire.style === 'rainbow-star'
    ? RAINBOW_FLAME_COLORS[Math.floor(time * 18) % RAINBOW_FLAME_COLORS.length]
    : fire.primary;
  if (
    fire.style === 'solar-orb' ||
    fire.style === 'magma-meteor' ||
    fire.style === 'void-singularity' ||
    fire.style === 'halo-disc' ||
    fire.style === 'sakura-shuriken' ||
    fire.style === 'rainbow-star'
  ) {
    ctx.beginPath();
    ctx.arc(0, 0, 7.2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (fire.style === 'trident-wave' || fire.style === 'doge-bark') {
    ctx.fillRect(-7.5 * s, -5 * s, 15 * s, 9 * s);
  } else {
    ctx.fillRect(-4 * s, -9.5 * s, 8 * s, 19 * s);
  }
  ctx.restore();

  switch (fire.style) {
    case 'rainbow-star': {
      const idx = Math.floor(time * 18) % RAINBOW_FLAME_COLORS.length;
      ctx.fillStyle = RAINBOW_FLAME_COLORS[idx];
      ctx.fillRect(-5 * s, -2 * s, 10 * s, 4 * s);
      ctx.fillStyle = RAINBOW_FLAME_COLORS[(idx + 2) % RAINBOW_FLAME_COLORS.length];
      ctx.fillRect(-2 * s, -5 * s, 4 * s, 10 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2 * s, -2 * s, 4 * s, 4 * s);
      break;
    }
    case 'solar-orb':
    case 'magma-meteor': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-4 * s, -4 * s, 8 * s, 8 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-3 * s, -3 * s, 6 * s, 6 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.5 * s, -1.5 * s, 3 * s, 3 * s);
      break;
    }
    case 'stealth-dart':
    case 'cryo-icicle': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-2 * s, -7 * s, 4 * s, 13 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-1 * s, -8 * s, 2 * s, 14 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * s, -7 * s, 2 * s, 5 * s);
      break;
    }
    case 'crimson-lance': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-3 * s, -6 * s, 6 * s, 12 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-2 * s, -8 * s, 4 * s, 15 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * s, -6 * s, 2 * s, 6 * s);
      break;
    }
    case 'venom-fang': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-3 * s, -5 * s, 3 * s, 6 * s);
      ctx.fillRect(0, -1 * s, 3 * s, 6 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-1.5 * s, -6 * s, 3 * s, 10 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * s, -4 * s, 2 * s, 3 * s);
      break;
    }
    case 'trident-wave': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-6 * s, -2 * s, 12 * s, 4 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-5 * s, -4 * s, 10 * s, 3 * s);
      ctx.fillRect(-6 * s, -1 * s, 2 * s, 4 * s);
      ctx.fillRect(4 * s, -1 * s, 2 * s, 4 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-3 * s, -4 * s, 6 * s, 2 * s);
      break;
    }
    case 'void-singularity': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-4 * s, -4 * s, 8 * s, 8 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-3 * s, -3 * s, 6 * s, 6 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.5 * s, -1.5 * s, 3 * s, 3 * s);
      break;
    }
    case 'halo-disc':
    case 'sakura-shuriken': {
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-5 * s, -1.5 * s, 10 * s, 3 * s);
      ctx.fillRect(-1.5 * s, -5 * s, 3 * s, 10 * s);
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-3 * s, -3 * s, 2 * s, 2 * s);
      ctx.fillRect(1 * s, 1 * s, 2 * s, 2 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.5 * s, -1.5 * s, 3 * s, 3 * s);
      break;
    }
    case 'lightning-arc': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-3 * s, -7 * s, 3 * s, 5 * s);
      ctx.fillRect(0, -3 * s, 3 * s, 5 * s);
      ctx.fillRect(-2 * s, 1 * s, 3 * s, 5 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * s, -6 * s, 2 * s, 11 * s);
      break;
    }
    case 'binary-pulse': {
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-2 * s, -7 * s, 4 * s, 3 * s);
      ctx.fillRect(-2 * s, -2 * s, 4 * s, 3 * s);
      ctx.fillRect(-2 * s, 3 * s, 4 * s, 3 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1 * s, -6 * s, 2 * s, 2 * s);
      break;
    }
    case 'sus-knife': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-1.5 * s, -6 * s, 3 * s, 7 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-3 * s, 1 * s, 6 * s, 2 * s);
      ctx.fillRect(-1.5 * s, 3 * s, 3 * s, 3 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-0.5 * s, -5 * s, 1.5 * s, 4 * s);
      break;
    }
    case 'arwing-laser': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-2.5 * s, -8 * s, 5 * s, 15 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-1.5 * s, -8 * s, 3 * s, 15 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-0.8 * s, -7 * s, 1.6 * s, 7 * s);
      break;
    }
    case 'doge-bark': {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-5 * s, -2 * s, 10 * s, 4 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-4 * s, -4 * s, 8 * s, 3 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2 * s, -3 * s, 4 * s, 2 * s);
      break;
    }
    case 'soul-spear': {
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-3 * s, -4 * s, 2 * s, 3 * s);
      ctx.fillRect(1 * s, -4 * s, 2 * s, 3 * s);
      ctx.fillRect(-4 * s, -2 * s, 8 * s, 3 * s);
      ctx.fillRect(-2 * s, 1 * s, 4 * s, 3 * s);
      ctx.fillRect(-1 * s, 4 * s, 2 * s, 2 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.5 * s, -2 * s, 3 * s, 2 * s);
      break;
    }
    case 'twin-bolt':
    default: {
      ctx.fillStyle = fire.secondary;
      ctx.fillRect(-2.5 * s, -5 * s, 5 * s, 10 * s);
      ctx.fillStyle = fire.primary;
      ctx.fillRect(-1.5 * s, -6 * s, 3 * s, 11 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-0.8 * s, -5 * s, 1.6 * s, 5 * s);
      break;
    }
  }
  ctx.restore();
}

export function renderSkinMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  fire: FireFxSpec,
  x: number,
  y: number,
  angle: number,
  lifeRatio: number
) {
  if (lifeRatio <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  const alpha = Math.min(1, lifeRatio * 1.25);
  const r = 6 + (1 - lifeRatio) * 14;

  // Soft outer bloom halo
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = fire.primary;
  ctx.beginPath();
  ctx.arc(0, -2, r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Radiating diagonal barrel sparks
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = fire.secondary;
  const sparkDist = 4 + (1 - lifeRatio) * 13;
  ctx.fillRect(Math.round(-sparkDist - 1), Math.round(-sparkDist * 0.7 - 1), 3, 3);
  ctx.fillRect(Math.round(sparkDist - 2), Math.round(-sparkDist * 0.7 - 1), 3, 3);

  ctx.globalAlpha = alpha;
  if (fire.muzzleStyle === 'rainbow') {
    RAINBOW_FLAME_COLORS.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(-9 + i * 3, -r * 0.6, 3, 5);
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-3, -4, 6, 4);
  } else if (fire.muzzleStyle === 'ring') {
    ctx.strokeStyle = fire.primary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-2, -2, 4, 4);
  } else if (fire.muzzleStyle === 'heart') {
    ctx.fillStyle = fire.primary;
    ctx.fillRect(-5, -4, 4, 4);
    ctx.fillRect(1, -4, 4, 4);
    ctx.fillRect(-3, 0, 6, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-2, -2, 4, 3);
  } else if (fire.muzzleStyle === 'chevron') {
    ctx.fillStyle = fire.primary;
    ctx.fillRect(-r * 0.65, -2, r * 0.45, 3);
    ctx.fillRect(r * 0.2, -2, r * 0.45, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-2, -r * 0.75, 4, 6);
  } else {
    ctx.fillStyle = fire.primary;
    ctx.fillRect(-r, -1.5, r * 2, 3);
    ctx.fillRect(-1.5, -r, 3, r * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-3, -3, 6, 6);
  }
  ctx.restore();
}

/**
 * Shared 1.25s multi-stage skin Death Animation for both Arena & Hangar Preview.
 * `progress` runs 0 -> 1 over the death sequence.
 */
function drawDeathMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  pal: Record<string, string>,
  ox: number,
  oy: number,
  px: number,
  angle = 0,
  flashWhite = false,
  alpha = 1
) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 12;
  const hw = (cols * px) / 2;
  const hh = (rows * px) / 2;
  const step = Math.ceil(px);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = matrix[r][c];
      if (ch === '.') continue;
      ctx.fillStyle = flashWhite ? '#FFFFFF' : pal[ch] ?? '#FFFFFF';
      ctx.fillRect(Math.round(-hw + c * px), Math.round(-hh + r * px), step, step);
    }
  }
  ctx.restore();
}

export function renderSkinDeathSequence(
  ctx: CanvasRenderingContext2D,
  skin: ShipSkin,
  x: number,
  y: number,
  px: number,
  progress: number
) {
  const fx = getSkinFx(skin).death;
  const pal = skin.palette as unknown as Record<string, string>;
  const matrix = skin.matrix;
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 12;
  const [c1, c2, c3] = fx.colors;

  ctx.save();
  ctx.translate(x, y);

  // Stage 1: Classic pixel hull distortion / freeze / eject / flash (0..0.42)
  if (progress < 0.42) {
    const localT = progress / 0.42;
    if (fx.style === 'phantom-glitch') {
      drawDeathMatrix(ctx, matrix, pal, Math.sin(progress * 60) * (4 + localT * 10), 0, px, 0, false, 0.9);
    } else if (fx.style === 'cryo-freeze-shatter') {
      drawDeathMatrix(ctx, matrix, pal, 0, 0, px, 0, localT > 0.55);
    } else if (fx.style === 'obsidian-implosion') {
      const shrink = Math.max(0.15, 1 - localT * 0.85);
      ctx.save();
      ctx.scale(shrink, shrink);
      drawDeathMatrix(ctx, matrix, pal, 0, 0, px, localT * 4.2, localT > 0.72);
      ctx.restore();
    } else if (fx.style === 'tribute-eject') {
      ctx.save();
      ctx.translate(localT * 95, -localT * 45);
      const sc = 1 - localT * 0.55;
      ctx.scale(sc, sc);
      drawDeathMatrix(ctx, matrix, pal, 0, 0, px, localT * 7.5);
      ctx.restore();
    } else if (fx.style === 'tribute-barrel-roll') {
      const sc = 1 - localT * 0.45;
      ctx.save();
      ctx.scale(sc, sc);
      drawDeathMatrix(ctx, matrix, pal, 0, 0, px, localT * Math.PI * 5, Math.floor(localT * 10) % 2 === 0);
      ctx.restore();
    } else if (fx.style === 'tribute-soul-break') {
      const crackOffset = localT > 0.4 ? (localT - 0.4) * 14 : Math.sin(localT * 40) * 1.5;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-cols * px, -rows * px, cols * px, rows * px * 2);
      ctx.clip();
      drawDeathMatrix(ctx, matrix, pal, -crackOffset, 0, px);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, -rows * px, cols * px, rows * px * 2);
      ctx.clip();
      drawDeathMatrix(ctx, matrix, pal, crackOffset, 0, px);
      ctx.restore();
    } else {
      const jitter = (1 - localT) * 3;
      const jx = Math.sin(progress * 65) * jitter;
      const jy = Math.cos(progress * 55) * jitter;
      drawDeathMatrix(ctx, matrix, pal, jx, jy, px, 0, Math.floor(progress * 24) % 2 === 0);
    }
  }

  // Stage 2: Unique explosion / shatter / ring / confetti burst (0.18..1.0)
  if (progress >= 0.18) {
    const bt = Math.min(1, (progress - 0.18) / 0.82);
    const fade = Math.max(0, 1 - bt);

    // Expanding shock rings
    for (let ring = 0; ring < fx.ringCount; ring++) {
      const rt = Math.max(0, Math.min(1, bt * 1.35 - ring * 0.22));
      if (rt <= 0 || rt >= 1) continue;
      ctx.globalAlpha = (1 - rt) * 0.9;
      ctx.strokeStyle = ring === 0 ? c1 : ring === 1 ? c2 : c3;
      ctx.lineWidth = Math.max(1.5, 4 * (1 - rt));
      ctx.beginPath();
      ctx.arc(0, 0, rt * (52 + ring * 18), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Specialized center FX per death style
    if (fx.style === 'vaporize-beam') {
      ctx.globalAlpha = fade;
      const beamW = Math.max(2, (1 - bt) * 28);
      ctx.fillStyle = c2;
      ctx.fillRect(-beamW / 2, -140, beamW, 280);
      ctx.fillStyle = c1;
      ctx.fillRect(-beamW / 4, -140, beamW / 2, 280);
    } else if (fx.style === 'arcade-1981') {
      ctx.globalAlpha = fade;
      const arm = 12 + bt * 58;
      ctx.fillStyle = Math.floor(bt * 12) % 2 === 0 ? c2 : c1;
      ctx.fillRect(Math.round(-arm), -2, Math.round(arm * 2), 4);
      ctx.fillRect(-2, Math.round(-arm), 4, Math.round(arm * 2));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-4, -4, 8, 8);
    } else if (fx.style === 'tribute-nyan-boom') {
      RAINBOW_FLAME_COLORS.forEach((col, i) => {
        const ang = (i / RAINBOW_FLAME_COLORS.length) * Math.PI * 2 + bt * 1.6;
        const dist = bt * 68;
        ctx.globalAlpha = fade;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(Math.cos(ang) * dist - 3), Math.round(Math.sin(ang) * dist - 3), 6, 6);
      });
    }

    // Crisp pixel hull fragments
    ctx.globalAlpha = fade;
    for (let s = 0; s < fx.shards; s++) {
      const seed = (s + 1) * 1.6180339;
      const angle = (s / fx.shards) * Math.PI * 2 + Math.sin(seed * 7) * 0.25;
      const speed = 42 + ((s * 29) % 52);
      const dist = bt * speed * (fx.style === 'sakura-scatter' ? 0.95 : 1.15);
      const sx = Math.cos(angle) * dist;
      const sy =
        Math.sin(angle) * dist +
        (fx.style === 'sakura-scatter' ? bt * 24 : 0) +
        (fx.style === 'binary-crash' ? ((s % 2) * 2 - 1) * bt * 18 : 0);

      if (fx.style === 'tribute-nyan-boom') {
        ctx.fillStyle = RAINBOW_FLAME_COLORS[s % RAINBOW_FLAME_COLORS.length];
      } else {
        ctx.fillStyle = s % 3 === 0 ? c1 : s % 3 === 1 ? c2 : c3;
      }

      const sz = fx.style === 'arcade-1981' ? 5 : 4;
      ctx.fillRect(Math.round(sx - sz * 0.5), Math.round(sy - sz * 0.5), sz, sz);
    }

    // Tribute banner text during peak explosion
    if (fx.banner && bt < 0.85) {
      ctx.globalAlpha = Math.min(1, (1 - bt) * 1.4);
      ctx.font = 'bold 12px "DotGothic16", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(fx.banner, 1, -35);
      ctx.fillStyle = c2 === '#FFFFFF' ? c1 : '#FACC15';
      ctx.fillText(fx.banner, 0, -36);
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

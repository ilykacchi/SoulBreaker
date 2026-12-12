export type SkinId = string;
export type DifficultyMode = 'STANDARD' | 'VOID-HARD';

export interface HubSettings {
  sfxEnabled: boolean;
  crtScanlines: boolean;
  screenShake: boolean;
  autoFire: boolean;
  difficulty: DifficultyMode;
}

export interface HubUpgrades {
  magnet: number;   // 0..4
  hull: number;     // 0..3
  fireRate: number; // 0..4
  shield: number;   // 0..1
}

export interface DailyMissionsState {
  resetDate: string; // YYYY-MM-DD in UTC
  kills: number;
  coinsCollected: number;
  bossesDefeated: number;
  claimed: {
    m1: boolean;
    m2: boolean;
    m3: boolean;
  };
}

export interface WaveRecord {
  id: string;
  name: string;
  wave: number;
  score?: number;
  isPlayer?: boolean;
}

export interface ScoreRecord {
  id: string;
  name: string;
  score: number;
  wave: number;
  isPlayer?: boolean;
}

export interface DonatorRecord {
  id: string;
  name: string;
  amount: number;
  isPlayer?: boolean;
}

export interface ShipPalette {
  W: string; // specular ridge / bright accent
  S: string; // upper armor
  G: string; // shaded flank
  D: string; // deep outline / underside
  K: string; // cockpit sheen / secondary eye
  C: string; // core / thruster / visor energy
  P: string; // wingtip / faction accent
}

export const RAINBOW_FLAME_COLORS = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#38BDF8',
  '#A855F7',
] as const;

export interface ShipSkin {
  index: number;
  id: SkinId;
  name: string;
  subtitle: string;
  chassis: string;
  tribute?: string;
  weeklyExclusive?: boolean;
  rainbowThrust?: boolean;
  matrix: string[];
  palette: ShipPalette;
  thrusterColor: string;
  price: number;
  robuxPrice?: number;
  specialAbility?: { name: string; desc: string };
}

// 8 Distinct Standard Hull Archetypes (12 cols x 10 rows)
const HULL_INTERCEPTOR = [
  '.....WW.....',
  '....SWWS....',
  '....WWWW....',
  '...SWKCCW...',
  '...GWCCWG...',
  '..SSWPPWSS..',
  '..PWWGGWWP..',
  '.PPWWD.DWWP.',
  '.P.DWW.WWD.P',
  '...GDD.DDG..',
];

const HULL_TWINBLADE = [
  '..WW....WW..',
  '..WS....SW..',
  '..WW.KK.WW..',
  '..SSWCCWSS..',
  '.PWWCCCCWWP.',
  '.PPWSSSSWPP.',
  'PPGGWWWWGGPP',
  'D.GGWDDWGG.D',
  '..DDW..WDD..',
  '...CC..CC...',
];

const HULL_STEALTH = [
  '.....WW.....',
  '....WWWW....',
  '...SWCCWS...',
  '..SSWKCCWS..',
  '.SSGGGGGGSS.',
  'PPWWPPPPWWPP',
  'PGGDDDDDDGGP',
  'D..DDWWDD..D',
  '....D..D....',
  '...CC..CC...',
];

const HULL_NEEDLE = [
  '.....WW.....',
  '.....WW.....',
  '....SWWS....',
  '....WKKW....',
  '....WCCW....',
  '...SSCCSS...',
  '..PWWPPWWP..',
  '..GGWDDWGG..',
  '.P.DD..DD.P.',
  '...CC..CC...',
];

const HULL_VANGUARD = [
  '....WWWW....',
  '...SWWWWS...',
  '..PPWKCCPP..',
  '..GGWCCWGG..',
  '.SSWWWWWWSS.',
  'PPWWWWWWWWPP',
  'DDGGWDDWGGDD',
  'DD.GW..WG.DD',
  '....D..D....',
  '...CC..CC...',
];

const HULL_TRIDENT = [
  'P....WW....P',
  'P...SWWS...P',
  'W..SSCCSS..W',
  'S..WWKKWW..S',
  'GGSWWPPWWSSG',
  '.PWWWWWWWWP.',
  '..GGWDDWGG..',
  '..DDW..WDD..',
  '...DD..DD...',
  '...CC..CC...',
];

const HULL_DELTA = [
  '.....WW.....',
  '....WWWW....',
  '...WWCCWW...',
  '...SWKKWS...',
  '..SSWWWWSS..',
  '..GGPPPPGG..',
  '.PWWDDDDWWP.',
  'PPGGW..WGGPP',
  'D...D..D...D',
  '...CC..CC...',
];

const HULL_HALO = [
  '...PPPPPP...',
  '..PWW..WWP..',
  '.PW..WW..WP.',
  '.P..WKCC..P.',
  '.P.SWCCWS.P.',
  '.P.GWWWWG.P.',
  '..PGGDDGGP..',
  '..DDW..WDD..',
  '...DW..WD...',
  '...CC..CC...',
];

// 4 Dedicated 10th-Slot Game / Meme Tribute Hulls (12 cols x 10 rows)
const HULL_CREWMATE = [
  '...DDDDDD...',
  '..DSSSSSSD..',
  '.DSWKKKKSSD.',
  '.DSKCCCCCSD.',
  'DDSDDDDDDSDD',
  'DDSSSSSSSSDD',
  'DDSSSPPSSSDD',
  '.DSSSSSSSSDD',
  '..DSS..SSD..',
  '..DDD..DDD..',
];

const HULL_ARWING = [
  '.....WW.....',
  '....SWWS....',
  '....WCCW....',
  '...SWKKWS...',
  'P..SWPPWS..P',
  'PP.WWWWWW.PP',
  'PPGGWCCWGGPP',
  'PGGGWDDWGGGP',
  'D..DD..DD..D',
  '...CC..CC...',
];

const HULL_DOGE = [
  '.PP......PP.',
  '.PSS....SSP.',
  '.DSSSSSSSSDD',
  'DSSDWWWWSSSD',
  'DSKSSSSSSKSD',
  'DSSWWDDWWSSD',
  '.DSSDDDDSSD.',
  '..DSSSSSSD..',
  '..PPW..WPP..',
  '...CC..CC...',
];

const HULL_SOUL = [
  '..CC....CC..',
  '.CCCC..CCCC.',
  'CCCCCC.CCCCC',
  'CKCCCCCCCCWC',
  '.CCCCCCCCCC.',
  '.PPCCCCCCPP.',
  '..PWWCCWWP..',
  '...DWWWWDD..',
  '...GW..WG...',
  '...CC..CC...',
];

const HULL_NYANCAT = [
  '..D......D..',
  '.DGD....DGD.',
  '.DGGGGGGGGD.',
  '.DGWDGGDWGD.',
  '.DGCDDDDCGD.',
  '.DKKKKKKKKD.',
  'DKPSSWSSSPKD',
  'DKSSPSSWSSKD',
  'DKSSWSSPSSKD',
  '.DKDKKKKDKD.',
];

interface SkinSpec {
  id: string;
  name: string;
  subtitle: string;
  chassis: string;
  tribute?: string;
  weeklyExclusive?: boolean;
  rainbowThrust?: boolean;
  matrix: string[];
  palette: ShipPalette;
  thrusterColor: string;
  price: number;
  robuxPrice?: number;
  specialAbility?: { name: string; desc: string };
}

const RAW_SKINS: SkinSpec[] = [
  // #01 - #09 (Starter / Tier 1)
  {
    id: 'CLASSIC',
    name: 'VOID INTERCEPTOR',
    subtitle: 'STANDARD ISSUE MK-I',
    chassis: 'INTERCEPTOR',
    matrix: HULL_INTERCEPTOR,
    palette: { W: '#FFFFFF', S: '#CBD5E1', G: '#64748B', D: '#1E293B', K: '#BAE6FD', C: '#38E8FF', P: '#A855F7' },
    thrusterColor: '#38E8FF',
    price: 0,
  },
  {
    id: 'SOLAR',
    name: 'SOLAR FLARE',
    subtitle: 'CORONA STRIKE CHASSIS',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#FEF9C3', S: '#FDE047', G: '#D97706', D: '#78350F', K: '#FED7AA', C: '#FB923C', P: '#EF4444' },
    thrusterColor: '#FACC15',
    price: 150,
  },
  {
    id: 'PHANTOM',
    name: 'NEBULA PHANTOM',
    subtitle: 'STEALTH RECON FRAME',
    chassis: 'STEALTH',
    matrix: HULL_STEALTH,
    palette: { W: '#F1F5F9', S: '#94A3B8', G: '#475569', D: '#1E1B4B', K: '#FBCFE8', C: '#EC4899', P: '#22D3EE' },
    thrusterColor: '#EC4899',
    price: 250,
  },
  {
    id: 'CRIMSON',
    name: 'CRIMSON VANGUARD',
    subtitle: 'HEAVY ASSAULT VARIANT',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#F8FAFC', S: '#FDA4AF', G: '#BE123C', D: '#4C0519', K: '#FEF08A', C: '#EF4444', P: '#FACC15' },
    thrusterColor: '#F87171',
    price: 350,
  },
  {
    id: 'EMERALD',
    name: 'JADEVIPER',
    subtitle: 'IONIC MANTIS DART',
    chassis: 'NEEDLE',
    matrix: HULL_NEEDLE,
    palette: { W: '#ECFDF5', S: '#6EE7B7', G: '#059669', D: '#064E3B', K: '#FEF08A', C: '#34D399', P: '#FACC15' },
    thrusterColor: '#34D399',
    price: 400,
  },
  {
    id: 'COBALT',
    name: 'AZURE TRIDENT',
    subtitle: 'THREE-PRONG FLEET',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#EFF6FF', S: '#93C5FD', G: '#2563EB', D: '#1E3A8A', K: '#E0F2FE', C: '#38BDF8', P: '#FFFFFF' },
    thrusterColor: '#60A5FA',
    price: 450,
  },
  {
    id: 'OBSIDIAN',
    name: 'DARK MATTER',
    subtitle: 'STEALTH CARBON DELTA',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#94A3B8', S: '#475569', G: '#1E293B', D: '#090D16', K: '#F0ABFC', C: '#C084FC', P: '#38E8FF' },
    thrusterColor: '#A855F7',
    price: 550,
  },
  {
    id: 'ORBITAL',
    name: 'AETHER RING',
    subtitle: 'GYRO-CORE CRUISER',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FFFFFF', S: '#E0E7FF', G: '#6366F1', D: '#312E81', K: '#BAE6FD', C: '#38E8FF', P: '#F472B6' },
    thrusterColor: '#818CF8',
    price: 650,
  },
  {
    id: 'MAGMA',
    name: 'CALDERA LANCE',
    subtitle: 'VOLCANIC FORGE HULL',
    chassis: 'NEEDLE',
    matrix: HULL_NEEDLE,
    palette: { W: '#FED7AA', S: '#FB923C', G: '#C2410C', D: '#431407', K: '#FEF08A', C: '#F97316', P: '#FACC15' },
    thrusterColor: '#FB923C',
    price: 800,
  },

  // #10 TRIBUTE 1: AMONG US CREWMATE
  {
    id: 'SUS-10',
    name: 'RED CREWMATE',
    subtitle: 'EJECTED INTO VOID-09',
    chassis: 'TRIBUTE #10',
    tribute: 'AMONG US',
    matrix: HULL_CREWMATE,
    palette: { W: '#FFFFFF', S: '#EF4444', G: '#B91C1C', D: '#450A0A', K: '#E0F2FE', C: '#38E8FF', P: '#991B1B' },
    thrusterColor: '#FB923C',
    price: 5000,
    robuxPrice: 15,
    specialAbility: {
      name: 'EJECTION SHIELD',
      desc: 'Starts arena runs & boss waves with a brief 1.8s invulnerability energy shield.',
    },
  },

  // #11 - #19
  {
    id: 'FROST',
    name: 'CRYO GLACIER',
    subtitle: 'SUBZERO CRYO WING',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#FFFFFF', S: '#E0F2FE', G: '#7DD3FC', D: '#0C4A6E', K: '#FFFFFF', C: '#22D3EE', P: '#38BDF8' },
    thrusterColor: '#BAE6FD',
    price: 350,
  },
  {
    id: 'VENOM',
    name: 'TOXIN FANG',
    subtitle: 'ACIDIC BIO-INTERCEPTOR',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#ECFCCB', S: '#A3E635', G: '#4D7C0F', D: '#1A2E05', K: '#F5D0FE', C: '#D946EF', P: '#84CC16' },
    thrusterColor: '#A3E635',
    price: 400,
  },
  {
    id: 'AMETHYST',
    name: 'ROYAL AMETHYST',
    subtitle: 'STAR-CRYSTAL WING',
    chassis: 'INTERCEPTOR',
    matrix: HULL_INTERCEPTOR,
    palette: { W: '#FAF5FF', S: '#D8B4FE', G: '#7E22CE', D: '#3B0764', K: '#FEF08A', C: '#FACC15', P: '#E879F9' },
    thrusterColor: '#C084FC',
    price: 500,
  },
  {
    id: 'GOLD-99',
    name: 'MIDAS SOVEREIGN',
    subtitle: 'GILDED VICTORY FRAME',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#FFFFFF', S: '#FDE047', G: '#CA8A04', D: '#422006', K: '#E0F2FE', C: '#38E8FF', P: '#FEF08A' },
    thrusterColor: '#FACC15',
    price: 1200,
  },
  {
    id: 'CORAL',
    name: 'REEF RUNNER',
    subtitle: 'HYPER-CORAL SKIFF',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FFF1F2', S: '#FDA4AF', G: '#F43F5E', D: '#4C0519', K: '#CCFBF1', C: '#2DD4BF', P: '#FB7185' },
    thrusterColor: '#FB7185',
    price: 450,
  },
  {
    id: 'SYNTH',
    name: 'OUTRUN 84',
    subtitle: 'MIAMI GRID CRUISER',
    chassis: 'STEALTH',
    matrix: HULL_STEALTH,
    palette: { W: '#FDE047', S: '#EC4899', G: '#7E22CE', D: '#1E1B4B', K: '#A5F3FC', C: '#22D3EE', P: '#FACC15' },
    thrusterColor: '#EC4899',
    price: 700,
  },
  {
    id: 'TITAN',
    name: 'IRON BASTION',
    subtitle: 'ARMORED SIEGE HULL',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#F1F5F9', S: '#94A3B8', G: '#475569', D: '#0F172A', K: '#FED7AA', C: '#F97316', P: '#EF4444' },
    thrusterColor: '#F97316',
    price: 600,
  },
  {
    id: 'SPECTRE',
    name: 'GHOST SIGNAL',
    subtitle: 'PHASE-SHIFT RECON',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#FFFFFF', S: '#E2E8F0', G: '#64748B', D: '#1E293B', K: '#F0FDFA', C: '#5EEAD4', P: '#38E8FF' },
    thrusterColor: '#5EEAD4',
    price: 550,
  },
  {
    id: 'BLOODMOON',
    name: 'ECLIPSE REAPER',
    subtitle: 'CRIMSON CORONA DELTA',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#FCA5A5', S: '#DC2626', G: '#7F1D1D', D: '#180505', K: '#FFFFFF', C: '#F87171', P: '#FACC15' },
    thrusterColor: '#EF4444',
    price: 650,
  },

  // #20 TRIBUTE 2: STAR FOX ARWING
  {
    id: 'ARWING-20',
    name: 'CORNERIA ARWING',
    subtitle: 'DO A BARREL ROLL!',
    chassis: 'TRIBUTE #20',
    tribute: 'STAR FOX',
    matrix: HULL_ARWING,
    palette: { W: '#FFFFFF', S: '#E2E8F0', G: '#2563EB', D: '#1E3A8A', K: '#FEF08A', C: '#38E8FF', P: '#3B82F6' },
    thrusterColor: '#FACC15',
    price: 5000,
    robuxPrice: 15,
    specialAbility: {
      name: 'BARREL ROLL PULSE',
      desc: 'Dashing emits a 120px shockwave that clears nearby bullets & grazes close foes.',
    },
  },

  // #21 - #29
  {
    id: 'PLASMA',
    name: 'ARC DISCHARGE',
    subtitle: 'TESLA COIL INTERCEPTOR',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#FFFFFF', S: '#67E8F9', G: '#0284C7', D: '#082F49', K: '#FEF9C3', C: '#FACC15', P: '#38E8FF' },
    thrusterColor: '#38E8FF',
    price: 500,
  },
  {
    id: 'SAKURA',
    name: 'SAKURA DRIFT',
    subtitle: 'BLOSSOM PETAL WING',
    chassis: 'INTERCEPTOR',
    matrix: HULL_INTERCEPTOR,
    palette: { W: '#FFF1F2', S: '#FBCFE8', G: '#F472B6', D: '#831843', K: '#FFFFFF', C: '#38E8FF', P: '#F9A8D4' },
    thrusterColor: '#F472B6',
    price: 450,
  },
  {
    id: 'MINT',
    name: 'HYPER MINT',
    subtitle: 'CYBER-SPEARMINT DART',
    chassis: 'NEEDLE',
    matrix: HULL_NEEDLE,
    palette: { W: '#F0FDFA', S: '#99F6E4', G: '#14B8A6', D: '#134E4A', K: '#FFFFFF', C: '#2DD4BF', P: '#FACC15' },
    thrusterColor: '#2DD4BF',
    price: 400,
  },
  {
    id: 'INFERNO',
    name: 'HELLFIRE CORE',
    subtitle: 'THERMAL BREACH WING',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#FEF08A', S: '#F97316', G: '#B91C1C', D: '#450A0A', K: '#FFFFFF', C: '#FACC15', P: '#EF4444' },
    thrusterColor: '#F97316',
    price: 700,
  },
  {
    id: 'LIMEWIRE',
    name: 'ACID MATRIX',
    subtitle: 'PHOSPHOR CRT TERMINAL',
    chassis: 'STEALTH',
    matrix: HULL_STEALTH,
    palette: { W: '#DCFCE7', S: '#4ADE80', G: '#15803D', D: '#052E16', K: '#FFFFFF', C: '#86EFAC', P: '#22C55E' },
    thrusterColor: '#4ADE80',
    price: 600,
  },
  {
    id: 'GALAXY',
    name: 'DEEP COSMOS',
    subtitle: 'STARLIGHT RING FRAME',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FDE047', S: '#A5B4FC', G: '#4338CA', D: '#1E1B4B', K: '#F0ABFC', C: '#E879F9', P: '#38E8FF' },
    thrusterColor: '#818CF8',
    price: 800,
  },
  {
    id: 'BRONZE',
    name: 'STEAMPUNK BRASS',
    subtitle: 'AETHER CLOCKWORK',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#FEF3C7', S: '#D97706', G: '#92400E', D: '#451A03', K: '#A5F3FC', C: '#22D3EE', P: '#F59E0B' },
    thrusterColor: '#F59E0B',
    price: 550,
  },
  {
    id: 'VALKYRIE',
    name: 'WHITE VALKYRIE',
    subtitle: 'PEARLWING INTERCEPTOR',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#FFFFFF', S: '#F1F5F9', G: '#CBD5E1', D: '#334155', K: '#FEF08A', C: '#FACC15', P: '#38E8FF' },
    thrusterColor: '#FEF08A',
    price: 650,
  },
  {
    id: 'ULTRAVIOLET',
    name: 'UV OVERDRIVE',
    subtitle: 'BLACKLIGHT SPECTRUM',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#F5D0FE', S: '#C084FC', G: '#6B21A8', D: '#2E1065', K: '#A5F3FC', C: '#22D3EE', P: '#E879F9' },
    thrusterColor: '#D946EF',
    price: 900,
  },

  // #30 TRIBUTE 3: DOGE MEME
  {
    id: 'DOGE-30',
    name: 'SHIBA DOGE',
    subtitle: 'MUCH LASER · VERY VOID',
    chassis: 'TRIBUTE #30',
    tribute: 'DOGE MEME',
    matrix: HULL_DOGE,
    palette: { W: '#FEF3C7', S: '#F59E0B', G: '#B45309', D: '#271406', K: '#111827', C: '#FACC15', P: '#D97706' },
    thrusterColor: '#FACC15',
    price: 5000,
    robuxPrice: 15,
    specialAbility: {
      name: 'SUCH COIN MAGNET',
      desc: 'Pulls coin pickups from 1.6x distance & yields +15% bonus credits.',
    },
  },

  // #31 - #39
  {
    id: 'HAZARD',
    name: 'CAUTION STRIPE',
    subtitle: 'INDUSTRIAL REACTOR MK-IV',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#FEF08A', S: '#FACC15', G: '#52525B', D: '#09090B', K: '#FFFFFF', C: '#FACC15', P: '#18181B' },
    thrusterColor: '#FACC15',
    price: 500,
  },
  {
    id: 'NEON-NOIR',
    name: 'CYBER NOIR',
    subtitle: 'RAIN-SLICK NIGHT WING',
    chassis: 'STEALTH',
    matrix: HULL_STEALTH,
    palette: { W: '#E2E8F0', S: '#334155', G: '#1E293B', D: '#020617', K: '#38E8FF', C: '#38E8FF', P: '#F43F5E' },
    thrusterColor: '#F43F5E',
    price: 750,
  },
  {
    id: 'HORIZON',
    name: 'DAWN HORIZON',
    subtitle: 'SUNSET GRADIENT DART',
    chassis: 'NEEDLE',
    matrix: HULL_NEEDLE,
    palette: { W: '#FEF08A', S: '#FB7185', G: '#9333EA', D: '#3B0764', K: '#FFFFFF', C: '#FACC15', P: '#FB923C' },
    thrusterColor: '#FB7185',
    price: 600,
  },
  {
    id: 'ARCTIC',
    name: 'POLAR APEX',
    subtitle: 'TUNDRA SQUADRON',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#FFFFFF', S: '#BAE6FD', G: '#0284C7', D: '#0F172A', K: '#FFFFFF', C: '#38E8FF', P: '#E0F2FE' },
    thrusterColor: '#38E8FF',
    price: 550,
  },
  {
    id: 'PRISM',
    name: 'PRISM SHARD',
    subtitle: 'REFRACTIVE CRYSTAL',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FFFFFF', S: '#FDE047', G: '#06B6D4', D: '#312E81', K: '#F472B6', C: '#38E8FF', P: '#EC4899' },
    thrusterColor: '#FFFFFF',
    price: 950,
  },
  {
    id: 'SHARK',
    name: 'HAMMERHEAD',
    subtitle: 'DEEP TRENCH STRIKER',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#F8FAFC', S: '#94A3B8', G: '#475569', D: '#0F172A', K: '#FCA5A5', C: '#EF4444', P: '#CBD5E1' },
    thrusterColor: '#38BDF8',
    price: 650,
  },
  {
    id: 'SUNBURST',
    name: 'SOLSTICE',
    subtitle: 'AMBER CORONA DELTA',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#FFFBEB', S: '#FCD34D', G: '#EA580C', D: '#7C2D12', K: '#FFFFFF', C: '#FB923C', P: '#FACC15' },
    thrusterColor: '#FDE047',
    price: 800,
  },
  {
    id: 'MATRIX',
    name: 'BINARY CODE',
    subtitle: 'MAINFRAME INTRUDER',
    chassis: 'INTERCEPTOR',
    matrix: HULL_INTERCEPTOR,
    palette: { W: '#BBF7D0', S: '#22C55E', G: '#15803D', D: '#022C22', K: '#FFFFFF', C: '#4ADE80', P: '#86EFAC' },
    thrusterColor: '#22C55E',
    price: 900,
  },
  {
    id: 'STARLIGHT',
    name: 'SUPERNOVA',
    subtitle: 'OMEGA-TIER FIGHTER',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#FFFFFF', S: '#DDD6FE', G: '#7C3AED', D: '#1E1B4B', K: '#FEF08A', C: '#FACC15', P: '#38E8FF' },
    thrusterColor: '#FACC15',
    price: 1250,
  },

  // #40 TRIBUTE 4: UNDERTALE DETERMINATION SOUL
  {
    id: 'SOUL-40',
    name: 'DETERMINATION',
    subtitle: 'IT FILLS YOU WITH COURAGE',
    chassis: 'TRIBUTE #40',
    tribute: 'UNDERTALE',
    matrix: HULL_SOUL,
    palette: { W: '#FFFFFF', S: '#FCA5A5', G: '#991B1B', D: '#450A0A', K: '#FEF08A', C: '#EF4444', P: '#FACC15' },
    thrusterColor: '#EF4444',
    price: 5000,
    robuxPrice: 15,
    specialAbility: {
      name: 'DETERMINATION',
      desc: 'Once per run at <= 1.5 Hearts, restores 2 Hearts & triggers a 3.5s overdrive.',
    },
  },

  // #41 - #49
  {
    id: 'ABYSS',
    name: 'MARIANA TRENCH',
    subtitle: 'HIGH-PRESSURE INTERCEPTOR',
    chassis: 'INTERCEPTOR',
    matrix: HULL_INTERCEPTOR,
    palette: { W: '#E0F2FE', S: '#38BDF8', G: '#1D4ED8', D: '#090E2A', K: '#F5D0FE', C: '#818CF8', P: '#22D3EE' },
    thrusterColor: '#38BDF8',
    price: 600,
  },
  {
    id: 'NECTAR',
    name: 'PEACH NOVA',
    subtitle: 'PASTEL SOLAR ORBITER',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FFFBEB', S: '#FDBA74', G: '#FB7185', D: '#7C2D12', K: '#FEF08A', C: '#FACC15', P: '#F472B6' },
    thrusterColor: '#FDBA74',
    price: 650,
  },
  {
    id: 'EDGE-77',
    name: 'CHROME RUNNER',
    subtitle: 'MEGACITY OVERDRIVE',
    chassis: 'VANGUARD',
    matrix: HULL_VANGUARD,
    palette: { W: '#FEF08A', S: '#FACC15', G: '#0EA5E9', D: '#090D16', K: '#FFFFFF', C: '#38E8FF', P: '#EC4899' },
    thrusterColor: '#38E8FF',
    price: 850,
  },
  {
    id: 'KRAKEN',
    name: 'LEVIATHAN',
    subtitle: 'DEEP SEA TRIDENT',
    chassis: 'TRIDENT',
    matrix: HULL_TRIDENT,
    palette: { W: '#CCFBF1', S: '#2DD4BF', G: '#0F766E', D: '#042F2E', K: '#FEF08A', C: '#5EEAD4', P: '#38BDF8' },
    thrusterColor: '#2DD4BF',
    price: 900,
  },
  {
    id: 'NOSFERATU',
    name: 'CRIMSON FANG',
    subtitle: 'MIDNIGHT TWIN-SCYTHE',
    chassis: 'TWIN-BLADE',
    matrix: HULL_TWINBLADE,
    palette: { W: '#F8FAFC', S: '#E2E8F0', G: '#334155', D: '#09090B', K: '#FCA5A5', C: '#DC2626', P: '#EF4444' },
    thrusterColor: '#DC2626',
    price: 750,
  },
  {
    id: 'GALAXIA',
    name: 'ARCADE 1981',
    subtitle: 'CLASSIC COIN-OP VECTOR',
    chassis: 'DELTA',
    matrix: HULL_DELTA,
    palette: { W: '#FFFFFF', S: '#3B82F6', G: '#1E40AF', D: '#0B1120', K: '#FACC15', C: '#EF4444', P: '#FACC15' },
    thrusterColor: '#EF4444',
    price: 1000,
  },
  {
    id: 'NOMAD',
    name: 'DUNE MIRAGE',
    subtitle: 'DESERT STEALTH SKIFF',
    chassis: 'STEALTH',
    matrix: HULL_STEALTH,
    palette: { W: '#FEF3C7', S: '#EAB308', G: '#A16207', D: '#271705', K: '#E0F2FE', C: '#38E8FF', P: '#FB923C' },
    thrusterColor: '#38E8FF',
    price: 700,
  },
  {
    id: 'BOREALIS',
    name: 'POLAR AURORA',
    subtitle: 'SOLAR WIND NEEDLE',
    chassis: 'NEEDLE',
    matrix: HULL_NEEDLE,
    palette: { W: '#ECFDF5', S: '#6EE7B7', G: '#8B5CF6', D: '#1E1B4B', K: '#FFFFFF', C: '#34D399', P: '#C084FC' },
    thrusterColor: '#34D399',
    price: 800,
  },
  {
    id: 'CHRONO',
    name: 'EPOCH KEEPER',
    subtitle: 'TEMPORAL PARADOX RING',
    chassis: 'HALO',
    matrix: HULL_HALO,
    palette: { W: '#FFFFFF', S: '#FDE68A', G: '#3B82F6', D: '#172554', K: '#E0F2FE', C: '#FACC15', P: '#38E8FF' },
    thrusterColor: '#FACC15',
    price: 1100,
  },

  // #50 TRIBUTE 5: NYAN CAT WITH RAINBOW FLAMES
  {
    id: 'NYAN-50',
    name: 'NYAN CAT',
    subtitle: 'NYA NYA NYA NYA NYA!',
    chassis: 'TRIBUTE #50',
    tribute: 'NYAN CAT',
    rainbowThrust: true,
    matrix: HULL_NYANCAT,
    palette: { W: '#FFFFFF', S: '#F472B6', G: '#94A3B8', D: '#1E293B', K: '#FDE68A', C: '#FB7185', P: '#E11D48' },
    thrusterColor: '#F472B6',
    price: 5000,
    robuxPrice: 15,
    specialAbility: {
      name: 'RAINBOW WARP',
      desc: 'Fires rainbow bolts with a triple prism burst every 3rd shot & a light spark trail.',
    },
  },

  // #51 BONUS WEEKLY SUPPLY DROP SHIP
  {
    id: 'SOUL-GUARD',
    name: 'SOUL GUARD',
    subtitle: 'WEEKLY DROP GUARDIAN',
    chassis: 'HEAVY HULL',
    weeklyExclusive: true,
    matrix: HULL_VANGUARD,
    palette: { W: '#FFFFFF', S: '#91AFCD', G: '#4A688A', D: '#090B10', K: '#BAE6FD', C: '#46F0FF', P: '#FFD741' },
    thrusterColor: '#46F0FF',
    price: 0,
    specialAbility: {
      name: 'SOUL AEGIS',
      desc: 'Unlocked via Weekly Supply Drops. Starts each sector with brief phase shielding.',
    },
  },
];

export const SHIP_SKINS: ShipSkin[] = RAW_SKINS.map((spec, idx) => ({
  index: idx + 1,
  ...spec,
}));

export interface HubUpgradeDef {
  id: keyof HubUpgrades;
  title: string;
  desc: string;
  maxRank: number;
  costs: number[];
}

export const HUB_UPGRADE_DEFS: HubUpgradeDef[] = [
  {
    id: 'magnet',
    title: 'SALVAGE TRACTOR',
    desc: 'WIDER AUTO-COLLECT RADIUS',
    maxRank: 4,
    costs: [250, 600, 1500, 3500],
  },
  {
    id: 'hull',
    title: 'REINFORCED CORE',
    desc: '+1 PERMANENT STARTING HEART',
    maxRank: 3,
    costs: [500, 1500, 4000],
  },
  {
    id: 'fireRate',
    title: 'OVERCLOCK DRIVER',
    desc: '+6% PERMANENT FIRE RATE',
    maxRank: 4,
    costs: [350, 900, 2200, 5000],
  },
  {
    id: 'shield',
    title: 'STARTING AEGIS',
    desc: 'DEPLOY WITH AEGIS SHIELD',
    maxRank: 1,
    costs: [1200],
  },
];

export interface DailyMissionDef {
  id: 'm1' | 'm2' | 'm3';
  progKey: 'kills' | 'coinsCollected' | 'bossesDefeated';
  title: string;
  desc: string;
  target: number;
  reward: number;
}

export const DAILY_MISSION_DEFS: DailyMissionDef[] = [
  {
    id: 'm1',
    progKey: 'kills',
    title: 'COMBAT PATROL',
    desc: 'ELIMINATE 35 ALIEN WARCRAFT',
    target: 35,
    reward: 350,
  },
  {
    id: 'm2',
    progKey: 'coinsCollected',
    title: 'SALVAGE HAUL',
    desc: 'COLLECT 150 CR IN COMBAT',
    target: 150,
    reward: 450,
  },
  {
    id: 'm3',
    progKey: 'bossesDefeated',
    title: 'APEX BOUNTY',
    desc: 'NEUTRALIZE 1 SECTOR BOSS',
    target: 1,
    reward: 750,
  },
];

export function getUtcDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function getMidnightUtcCountdown(now = new Date()): string {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight - now.getTime()) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} UTC`;
}

export interface WeeklyDayReward {
  day: number; // 1..7
  coins: number;
  shipId?: SkinId;
  title: string;
}

export const WEEKLY_CALENDAR_REWARDS: WeeklyDayReward[] = [
  { day: 1, coins: 100, title: 'DAY 1 SUPPLY' },
  { day: 2, coins: 150, title: 'DAY 2 CACHE' },
  { day: 3, coins: 250, title: 'DAY 3 SALVAGE' },
  { day: 4, coins: 350, title: 'DAY 4 BOUNTY' },
  { day: 5, coins: 500, title: 'DAY 5 RESERVE' },
  { day: 6, coins: 750, title: 'DAY 6 VAULT' },
  { day: 7, coins: 1200, shipId: 'SOUL-GUARD', title: 'DAY 7 GRAND DROP' },
];

export interface WeeklyRewardState {
  claimedDays: number;        // 0..7 in current 7-day cycle
  lastClaimDate: string | null; // YYYY-MM-DD UTC of last claimed day
}

export interface HubStore {
  settings: HubSettings;
  upgrades: HubUpgrades;
  missions: DailyMissionsState;
  weeklyReward: WeeklyRewardState;
  selectedSkin: SkinId;
  bestWave: number;
  highScore: number;
  playerDonated: number;
  coins: number;
  unlockedSkins: SkinId[];
}

const STORAGE_KEY = 'soulbreaker_hub_state_v2';

function makeDefaultMissions(): DailyMissionsState {
  return {
    resetDate: getUtcDateKey(),
    kills: 0,
    coinsCollected: 0,
    bossesDefeated: 0,
    claimed: { m1: false, m2: false, m3: false },
  };
}

const DEFAULT_STORE: HubStore = {
  settings: {
    sfxEnabled: true,
    crtScanlines: true,
    screenShake: true,
    autoFire: false,
    difficulty: 'STANDARD',
  },
  upgrades: {
    magnet: 0,
    hull: 0,
    fireRate: 0,
    shield: 0,
  },
  missions: makeDefaultMissions(),
  weeklyReward: {
    claimedDays: 0,
    lastClaimDate: null,
  },
  selectedSkin: 'CLASSIC',
  bestWave: 0,
  highScore: 0,
  playerDonated: 0,
  coins: 250, // starting welcome bonus coins
  unlockedSkins: ['CLASSIC'],
};

export function getSkinCost(skin: ShipSkin): number {
  return skin.price ?? 200;
}

export function loadHubStore(): HubStore {
  if (typeof window === 'undefined') return { ...DEFAULT_STORE, missions: makeDefaultMissions() };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE, missions: makeDefaultMissions() };
    const parsed = JSON.parse(raw) as Partial<HubStore> & { groupPerkClaimed?: boolean };
    const unlocked = Array.isArray(parsed.unlockedSkins)
      ? Array.from(new Set(['CLASSIC', ...parsed.unlockedSkins]))
      : ['CLASSIC'];
    if (parsed.groupPerkClaimed && !unlocked.includes('SOUL-GUARD')) {
      unlocked.push('SOUL-GUARD');
    }

    const todayUtc = getUtcDateKey();
    const rawMissions = parsed.missions;
    const missions: DailyMissionsState =
      rawMissions && rawMissions.resetDate === todayUtc
        ? {
            resetDate: todayUtc,
            kills: typeof rawMissions.kills === 'number' ? Math.max(0, rawMissions.kills) : 0,
            coinsCollected:
              typeof rawMissions.coinsCollected === 'number'
                ? Math.max(0, rawMissions.coinsCollected)
                : 0,
            bossesDefeated:
              typeof rawMissions.bossesDefeated === 'number'
                ? Math.max(0, rawMissions.bossesDefeated)
                : 0,
            claimed: {
              m1: Boolean(rawMissions.claimed?.m1),
              m2: Boolean(rawMissions.claimed?.m2),
              m3: Boolean(rawMissions.claimed?.m3),
            },
          }
        : makeDefaultMissions();

    let claimedDays =
      typeof parsed.weeklyReward?.claimedDays === 'number'
        ? Math.min(7, Math.max(0, Math.floor(parsed.weeklyReward.claimedDays)))
        : 0;
    const lastClaimDate =
      typeof parsed.weeklyReward?.lastClaimDate === 'string'
        ? parsed.weeklyReward.lastClaimDate
        : null;
    if (claimedDays >= 7 && lastClaimDate !== todayUtc) {
      claimedDays = 0;
    }

    const weeklyReward: WeeklyRewardState = {
      claimedDays,
      lastClaimDate,
    };

    return {
      settings: {
        ...DEFAULT_STORE.settings,
        ...(parsed.settings ?? {}),
      },
      upgrades: {
        magnet: Math.min(4, Math.max(0, parsed.upgrades?.magnet ?? 0)),
        hull: Math.min(3, Math.max(0, parsed.upgrades?.hull ?? 0)),
        fireRate: Math.min(4, Math.max(0, parsed.upgrades?.fireRate ?? 0)),
        shield: Math.min(1, Math.max(0, parsed.upgrades?.shield ?? 0)),
      },
      missions,
      weeklyReward,
      selectedSkin: SHIP_SKINS.some((s) => s.id === parsed.selectedSkin)
        ? (parsed.selectedSkin as SkinId)
        : 'CLASSIC',
      bestWave: typeof parsed.bestWave === 'number' ? Math.max(0, parsed.bestWave) : 0,
      highScore: typeof parsed.highScore === 'number' ? Math.max(0, parsed.highScore) : 0,
      playerDonated:
        typeof parsed.playerDonated === 'number' ? Math.max(0, parsed.playerDonated) : 0,
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : 250,
      unlockedSkins: unlocked,
    };
  } catch {
    return { ...DEFAULT_STORE, missions: makeDefaultMissions() };
  }
}

export function saveHubStore(store: HubStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function recordRunProgress(
  wave: number,
  score: number,
  earnedCoins = 0,
  killsDelta = 0,
  bossesDelta = 0
): HubStore {
  const current = loadHubStore();
  const safeCoins = Math.max(0, Math.round(earnedCoins));
  const safeKills = Math.max(0, Math.round(killsDelta));
  const safeBosses = Math.max(0, Math.round(bossesDelta));

  const next: HubStore = {
    ...current,
    bestWave: Math.max(current.bestWave, wave),
    highScore: Math.max(current.highScore, score),
    coins: current.coins + safeCoins,
    missions: {
      ...current.missions,
      kills: current.missions.kills + safeKills,
      coinsCollected: current.missions.coinsCollected + safeCoins,
      bossesDefeated: current.missions.bossesDefeated + safeBosses,
    },
  };
  saveHubStore(next);
  return next;
}

export function getSkinById(id: SkinId): ShipSkin {
  return SHIP_SKINS.find((s) => s.id === id) ?? SHIP_SKINS[0];
}

export function getWaveLeaderboard(store: HubStore): WaveRecord[] {
  const base: WaveRecord[] = [
    { id: '1nonlyvon', name: '1NONLYV0N', wave: 14, score: 86400 },
    { id: '304souls', name: '304SOULS', wave: 9, score: 42800 },
    { id: 'nyanpilot', name: 'NYANPILOT', wave: 7, score: 29400 },
    { id: 'voidace', name: 'VOIDACE77', wave: 5, score: 18500 },
    { id: 'arwing', name: 'CORNERIA', wave: 3, score: 9200 },
  ];

  if (store.bestWave > 0 || store.highScore > 0) {
    base.push({
      id: 'local-pilot',
      name: 'SIGNAL-01',
      wave: Math.max(1, store.bestWave),
      score: store.highScore,
      isPlayer: true,
    });
  }

  return base.sort((a, b) => b.wave - a.wave || (b.score ?? 0) - (a.score ?? 0));
}

export function getScoreLeaderboard(store: HubStore): ScoreRecord[] {
  const base: ScoreRecord[] = [
    { id: '1nonlyvon', name: '1NONLYV0N', score: 86400, wave: 14 },
    { id: '304souls', name: '304SOULS', score: 42800, wave: 9 },
    { id: 'nyanpilot', name: 'NYANPILOT', score: 29400, wave: 7 },
    { id: 'voidace', name: 'VOIDACE77', score: 18500, wave: 5 },
    { id: 'arwing', name: 'CORNERIA', score: 9200, wave: 3 },
  ];

  if (store.highScore > 0 || store.bestWave > 0) {
    base.push({
      id: 'local-pilot',
      name: 'SIGNAL-01',
      score: store.highScore,
      wave: Math.max(1, store.bestWave),
      isPlayer: true,
    });
  }

  return base.sort((a, b) => b.score - a.score || b.wave - a.wave);
}

export function getDonatorLeaderboard(store: HubStore): DonatorRecord[] {
  const base: DonatorRecord[] = [
    { id: '1nonlyvon', name: '1NONLYV0N', amount: 500 },
    { id: '304souls', name: '304SOULS', amount: 150 },
    { id: 'nyanpilot', name: 'NYANPILOT', amount: 100 },
    { id: 'voidace', name: 'VOIDACE77', amount: 50 },
    { id: 'arwing', name: 'CORNERIA', amount: 10 },
  ];

  if (store.playerDonated > 0) {
    base.push({
      id: 'local-pilot',
      name: 'SIGNAL-01',
      amount: store.playerDonated,
      isPlayer: true,
    });
  }

  return base.sort((a, b) => b.amount - a.amount);
}

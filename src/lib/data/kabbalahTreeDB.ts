/**
 * Complete Interactive Kabbalah Tree of Life × Lurianic Kabbalah × Liber 777 Database (v2.0)
 *
 * Synthesized & cross-verified against classical sources and GitHub SOTA references:
 * - Athanasius Kircher (1652) & Hermetic Order of the Golden Dawn (Book T / Liber 777)
 * - Sefer Yetzirah (32 Paths of Wisdom: 10 Sephiroth + 3 Mother / 7 Double / 12 Simple Hebrew Letters)
 * - Rabbi Isaac Luria (Tzimtzum 收縮 / Shevirat ha-Kelim 器皿破碎 / Tikkun Olam 修復 / Partzufim 面相)
 * - GitHub open-source Kabbalah ecosystems:
 *   · marcoshermeticum/interactive-kabbalah-front (10 Sephiroth + 22 Paths + Qliphoth Tree of Death + Veils)
 *   · mdnm/kaabalah (Tree of Life graph model, Hebrew Gematria, Tarot trumps)
 *   · gloriaowowo/esoteric-tarot-3d (Liber 777 King/Queen scales & 3D Tarot correspondences)
 *   · ctrlaltjakub/Toth-Tarot-Handbook (Astrological decans & planetary-path crosslinks)
 */

import type { DrawnTarotCard } from "../types";

export type TarotElement = "Fire" | "Water" | "Air" | "Earth";

export type SephirahId =
  | "kether"
  | "chokhmah"
  | "binah"
  | "daath"
  | "chesed"
  | "geburah"
  | "tiphareth"
  | "netzach"
  | "hod"
  | "yesod"
  | "malkuth";

export type KabbalahWorldKey = "atziluth" | "briah" | "yetzirah" | "assiah";
export type KabbalahPillarKey = "severity" | "equilibrium" | "mercy";
export type HebrewLetterType = "母字母（3元素）" | "雙字母（7行星）" | "單字母（12星座）";

export interface SephirahNode {
  id: SephirahId;
  number: number; // 1–10 (0 for Da'at hidden abyss)
  name: string;
  zhName: string;
  hebrew: string;
  transliteration: string;
  pillar: KabbalahPillarKey;
  pillarLabel: string;
  world: KabbalahWorldKey;
  planetOrElement: string;
  divineName: string;
  archangel: string;
  angelicChoir: string;
  partzuf: string; // Lurianic Divine Countenance
  tarotGroup: string;
  essence: string;
  virtue: string;
  vice: string;
  qliphothName: string;
  qliphothShadow: string;
  lurianicNote: string;
  /** 2D SVG coordinates on 460 x 676 canvas */
  x: number;
  y: number;
  /** 3D Temple Prism coordinates (Three.js world units) */
  x3d: number;
  y3d: number;
  z3d: number;
  /** Default UI badge/fill color (readable on parchment & dark space) */
  colorHex: string;
  /** Liber 777 King Scale (Atziluth glowing aura color) */
  kingScaleHex: string;
  /** Liber 777 Queen Scale (Briah crystal core color) */
  queenScaleHex: string;
  isHidden?: boolean;
}

export interface KabbalahPathDef {
  pathNumber: number; // 11–32 (Sefer Yetzirah 32 Paths of Wisdom)
  majorNumber: number; // 0–21 (Rider-Waite-Smith / Golden Dawn Major Arcana)
  cardId: string; // e.g., "major_0"
  tarotRoman: string;
  tarotName: string;
  tarotZhName: string;
  hebrewLetter: string;
  letterName: string;
  letterMeaning: string;
  letterType: HebrewLetterType;
  gematria: number; // 1..400 (sum of all 22 letters = 1,495)
  astroAttribution: string; // Exact Golden Dawn / Liber 777 Element, Planet, or Zodiac
  wisdomTitle: string; // Sefer Yetzirah 32 Paths of Wisdom designation
  from: SephirahId;
  to: SephirahId;
  element: TarotElement;
  kingScaleHex: string;
  /** Parameter t in [0,1] along from→to segment for 2D SVG pill badge (collision-verified!) */
  labelT: number;
  /** 3D QuadraticBezier midpoint Z-offset so long diagonal/vertical paths never clip in 3D */
  arcZ: number;
  keyPhrase: string;
  affirmation: string;
  lurianicTikkun: string;
}

export interface KabbalahWorldDef {
  key: KabbalahWorldKey;
  name: string;
  zhName: string;
  hebrewLetter: string;
  element: TarotElement;
  suitLabel: string;
  spheres: SephirahId[];
  meaning: string;
  practicalLens: string;
}

export interface HermeticVeilDef {
  id: "abyss" | "paroketh" | "qesheth";
  order: number;
  name: string;
  zhName: string;
  /** 2D SVG Y coordinate (460 x 676 canvas) */
  y: number;
  /** 3D Y coordinate (Three.js world units) */
  y3d: number;
  radius3d: number;
  strokeColor: string;
  meaning: string;
}

export interface LurianicDiagnosis {
  phase: "tzimtzum" | "shevirah" | "tikkun";
  phaseTitle: string;
  hebrewTerm: string;
  summary: string;
  actionGuide: string;
  severityScore: number; // 0–100 tension indicator
}

export interface KabbalahSpreadReport {
  activeSpheres: Record<SephirahId, number>;
  sphereCardMap: Partial<Record<SephirahId, string[]>>;
  activePaths: number[];
  pathCardMap: Record<number, DrawnTarotCard>;
  worldCounts: Array<{ world: KabbalahWorldDef; count: number; pct: number }>;
  pillarCounts: Array<{ key: KabbalahPillarKey; label: string; count: number; pct: number }>;
  dominantWorld: KabbalahWorldDef;
  dominantPillarVerdict: string;
  lurianic: LurianicDiagnosis;
  flowRoute: {
    mode: "lightning" | "serpent";
    label: string;
    summary: string;
  };
}

/** Canonical 2D SVG canvas dimensions */
export const KABBALAH_SVG_WIDTH = 460;
export const KABBALAH_SVG_HEIGHT = 688;

/**
 * Canonical Lightning Flash of Creation (閃電之徑 · 1 → 10)
 * Descends sequentially through all 10 Sephiroth from Kether to Malkuth.
 * Note: Binah (3) → Chesed (4) leaps across The Abyss (no direct Hebrew path).
 */
export const LIGHTNING_FLASH_SEQUENCE: SephirahId[] = [
  "kether",
  "chokhmah",
  "binah",
  "chesed",
  "geburah",
  "tiphareth",
  "netzach",
  "hod",
  "yesod",
  "malkuth",
];

/**
 * Authentic Serpent of Wisdom (智慧之蛇 · Nehushtan)
 * Ascends smoothly from Malkuth (10) to Kether (1) along REAL canonical Hebrew paths
 * without breaking connectivity across The Abyss:
 * Malkuth —(32 Tav)→ Yesod —(30 Resh)→ Hod —(27 Peh)→ Netzach —(24 Nun)→
 * Tiphareth —(22 Lamed)→ Geburah —(19 Teth)→ Chesed —(16 Vav)→
 * Chokhmah —(14 Daleth)→ Binah —(12 Beth)→ Kether
 */
export const SERPENT_OF_WISDOM_NODES: SephirahId[] = [
  "malkuth",
  "yesod",
  "hod",
  "netzach",
  "tiphareth",
  "geburah",
  "chesed",
  "chokhmah",
  "binah",
  "kether",
];

export const SERPENT_OF_WISDOM_PATHS: number[] = [32, 30, 27, 24, 22, 19, 16, 14, 12];

/**
 * 3 Hermetic Veils on the Tree of Life (shown together with Da'at in Advanced Veils mode)
 */
export const HERMETIC_THREE_VEILS: HermeticVeilDef[] = [
  {
    id: "abyss",
    order: 1,
    name: "The Abyss (with Da'at)",
    zhName: "第一層紗 · 深淵帷幕（含隱秘知識 Da'at）",
    y: 200,
    y3d: 2.25,
    radius3d: 3.15,
    strokeColor: "#8b5cf6",
    meaning:
      "分隔至高神聖三一（王冠／智慧／理解）與顯化世界之深淵；唯有放下我執執念，方能穿越隱秘知識 Da'at 抵達靈性統覺。",
  },
  {
    id: "paroketh",
    order: 2,
    name: "Veil of Paroketh",
    zhName: "第二層紗 · 聖殿布幔（Paroketh）",
    y: 400,
    y3d: -0.68,
    radius3d: 3.15,
    strokeColor: "#d97706",
    meaning:
      "分隔核心自性（美 Tiphareth）與星光情緒層（勝利／榮耀／基礎）；象徵從日常情緒反應覺醒至高階自我中心之門檻。",
  },
  {
    id: "qesheth",
    order: 3,
    name: "Veil of Qesheth",
    zhName: "第三層紗 · 彩虹之弓帷幕（Qesheth）",
    y: 562,
    y3d: -3.45,
    radius3d: 2.55,
    strokeColor: "#0ea5e9",
    meaning:
      "分隔潛意識星光層（基礎 Yesod）與物質現實界（王國 Malkuth）；象徵將靈感、夢境與意圖具象化為物理行動的最後一道濾鏡。",
  },
];

/**
 * 10 Canonical Sephiroth + Hidden Da'at (11 nodes total)
 * World attributions verified 100% consistent with FOUR_WORLDS below:
 * - Atziluth (原型界): Kether, Chokhmah, Binah (+ Da'at bridge)
 * - Briah (創造界): Chesed, Geburah, Tiphareth
 * - Yetzirah (形成界): Netzach, Hod, Yesod
 * - Assiah (物質界): Malkuth
 */
export const SEPHIROTH_NODES: SephirahNode[] = [
  {
    id: "kether",
    number: 1,
    name: "Kether",
    zhName: "王冠",
    hebrew: "כתר",
    transliteration: "Kether",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "atziluth",
    planetOrElement: "原始渦動 · Primum Mobile",
    divineName: "Eheieh（我是即我是）",
    archangel: "Metatron 梅塔特隆",
    angelicChoir: "聖活物 Chayot ha-Qodesh",
    partzuf: "Arich Anpin（無限慈悲之容）",
    tarotGroup: "四張王牌（Aces）· 純粹起源",
    essence: "神聖起源、最高純粹意念、超越二元對立的單一光點。",
    virtue: "圓滿成就（Attainment）· 萬法歸一",
    vice: "極端抽離現實或陷入精神虛無",
    qliphothName: "Thaumiel（雙神分裂）",
    qliphothShadow: "統一意志碎裂為無止盡的內耗與二元對立。",
    lurianicNote: "對應「收縮 Tzimtzum」後第一道穿透虛空的無限光線（Kav），代表最純粹的初心與靈感種子。",
    x: 230,
    y: 56,
    x3d: 0,
    y3d: 4.45,
    z3d: 0.35,
    colorHex: "#f4ede0",
    kingScaleHex: "#ffffff",
    queenScaleHex: "#e2e8f0",
  },
  {
    id: "chokhmah",
    number: 2,
    name: "Chokhmah",
    zhName: "智慧",
    hebrew: "חכמה",
    transliteration: "Chokhmah",
    pillar: "mercy",
    pillarLabel: "慈悲右柱（Jachin）",
    world: "atziluth",
    planetOrElement: "黃道星海 · Zodiac / 天王星",
    divineName: "Yah（雅）",
    archangel: "Raziel 拉吉爾",
    angelicChoir: "座天使 Ophanim（光輪）",
    partzuf: "Abba（至高之父）",
    tarotGroup: "四張二號牌（2s）與四位騎士（Knights）",
    essence: "原初動能、直覺閃光、創造性的陽性推力與靈感爆發。",
    virtue: "奉獻與開創（Devotion）",
    vice: "缺乏容器承接的盲目衝動",
    qliphothName: "Ghagiel（阻礙之網）",
    qliphothShadow: "失控的創造衝動反成混亂阻力，想法四散卻無法落地。",
    lurianicNote: "在盧里亞體系中，Abba（智慧）與 Imma（理解）永恆對望，為宇宙提供持續不墜的生機流。",
    x: 372,
    y: 134,
    x3d: 2.35,
    y3d: 3.18,
    z3d: -0.45,
    colorHex: "#b8c2cc",
    kingScaleHex: "#93c5fd",
    queenScaleHex: "#94a3b8",
  },
  {
    id: "binah",
    number: 3,
    name: "Binah",
    zhName: "理解",
    hebrew: "בינה",
    transliteration: "Binah",
    pillar: "severity",
    pillarLabel: "嚴厲左柱（Boaz）",
    world: "atziluth",
    planetOrElement: "土星 ♄ · Saturn",
    divineName: "YHVH Elohim",
    archangel: "Tzaphkiel 札夫基爾",
    angelicChoir: "寶座天使 Aralim（大能者）",
    partzuf: "Imma（至高之母）",
    tarotGroup: "四張三號牌（3s）與四位皇后（Queens）",
    essence: "結構、孕育容器、時間法則、深度洞察與邊界成型。",
    virtue: "靜默與沉澱（Silence）",
    vice: "貪婪執著或冷酷僵化的宿命感",
    qliphothName: "Satariel（隱匿之幕）",
    qliphothShadow: "將結構異化為封閉高牆，以悲觀與隱瞞逃避真相。",
    lurianicNote: "「母性容器」若過窄則器皿破碎；透過理解與包容，方能將 Chokhmah 的靈感轉為可承載的秩序。",
    x: 88,
    y: 134,
    x3d: -2.35,
    y3d: 3.18,
    z3d: -0.45,
    colorHex: "#3a3846",
    kingScaleHex: "#dc2626",
    queenScaleHex: "#312e81",
  },
  {
    id: "daath",
    number: 0,
    name: "Da'at",
    zhName: "隱秘知識",
    hebrew: "דעת",
    transliteration: "Da'at",
    pillar: "equilibrium",
    pillarLabel: "深淵之橋",
    world: "atziluth",
    planetOrElement: "深淵門戶 · The Abyss / 冥王星",
    divineName: "隱藏於智慧與理解之交會",
    archangel: "跨越深淵之無形見證",
    angelicChoir: "深淵守門者（無形階位）",
    partzuf: "智慧與理解合而為一的統覺門戶",
    tarotGroup: "重大轉折、跨越舊我之深淵考驗",
    essence: "非標準十質點之一，而是十質點合一的隱藏洞見入口；代表徹底放下執念後的頓悟。",
    virtue: "超越二元之靈性統覺（Gnosis）",
    vice: "智識傲慢或被虛無焦慮吞噬",
    qliphothName: "Abyss / Choronzon（散亂深淵）",
    qliphothShadow: "未準備好卻強行跨界時，自我碎裂為混亂雜音。",
    lurianicNote: "當 Chokhmah（靈感）與 Binah（結構）深度共振，Da'at 便在深淵中顯現為真正內化的智慧。",
    x: 230,
    y: 200,
    x3d: 0,
    y3d: 2.25,
    z3d: 0.95,
    colorHex: "#8b5cf6",
    kingScaleHex: "#a78bfa",
    queenScaleHex: "#6d28d9",
    isHidden: true,
  },
  {
    id: "chesed",
    number: 4,
    name: "Chesed",
    zhName: "慈悲",
    hebrew: "חסד",
    transliteration: "Chesed",
    pillar: "mercy",
    pillarLabel: "慈悲右柱（Jachin）",
    world: "briah",
    planetOrElement: "木星 ♃ · Jupiter",
    divineName: "El（全能者）",
    archangel: "Tzadkiel 札德基爾",
    angelicChoir: "主天使 Chashmalim（光輝者）",
    partzuf: "Zeir Anpin 之右臂（擴張之愛）",
    tarotGroup: "四張四號牌（4s）· 穩定與豐盛",
    essence: "無條件的擴張、慈愛、寬容、資源分享與制度建立。",
    virtue: "仁慈與服從高階秩序（Obedience）",
    vice: "盲目縱容、過度膨脹與偽善",
    qliphothName: "Gamchicoth（吞噬貪婪）",
    qliphothShadow: "無止盡的佔有欲與好大喜功，將豐盛消耗為空洞奢華。",
    lurianicNote: "深淵之下第一個顯化質點；若無 Geburah（節制）平衡，慈悲將流於無界限的過度承諾。",
    x: 372,
    y: 266,
    x3d: 2.35,
    y3d: 1.25,
    z3d: -0.45,
    colorHex: "#3b6ea5",
    kingScaleHex: "#6366f1",
    queenScaleHex: "#2563eb",
  },
  {
    id: "geburah",
    number: 5,
    name: "Geburah",
    zhName: "嚴厲",
    hebrew: "גבורה",
    transliteration: "Geburah",
    pillar: "severity",
    pillarLabel: "嚴厲左柱（Boaz）",
    world: "briah",
    planetOrElement: "火星 ♂ · Mars",
    divineName: "Elohim Gibor（大能審判者）",
    archangel: "Khamael 卡麥爾",
    angelicChoir: "熾天使 Seraphim（焚燒之火）",
    partzuf: "Zeir Anpin 之左臂（紀律之劍）",
    tarotGroup: "四張五號牌（5s）· 衝突、修剪與重組",
    essence: "勇氣、果斷斷捨離、邊界防衛、正義與去蕪存菁。",
    virtue: "剛毅能量與果敢勇氣（Energy & Courage）",
    vice: "殘酷好鬥、自我批判與破壞性憤怒",
    qliphothName: "Golachab（焚毀怒火）",
    qliphothShadow: "失去慈悲導向的懲罰執念，連同珍貴根基一起焚毀。",
    lurianicNote: "五號牌常象徵「器皿破碎」的壓力點——但修剪朽木正是為了讓新芽在 Tiphareth 獲得空間。",
    x: 88,
    y: 266,
    x3d: -2.35,
    y3d: 1.25,
    z3d: -0.45,
    colorHex: "#b63e36",
    kingScaleHex: "#f97316",
    queenScaleHex: "#dc2626",
  },
  {
    id: "tiphareth",
    number: 6,
    name: "Tiphareth",
    zhName: "美／和諧",
    hebrew: "תפארת",
    transliteration: "Tiphareth",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱（心臟核心）",
    world: "briah", // Fixed! Matches FOUR_WORLDS[1].spheres ("briah") 100%
    planetOrElement: "太陽 ☉ · Sun",
    divineName: "YHVH Eloah Va-Daath",
    archangel: "Raphael 拉斐爾",
    angelicChoir: "能天使 Malakhim（諸王使者）",
    partzuf: "Zeir Anpin 核心（神聖心臟）",
    tarotGroup: "四張六號牌（6s）與四位國王（Kings）",
    essence: "整棵生命之樹的心臟！調和慈悲與嚴厲、靈性與物質的黃金樞紐。",
    virtue: "忠於真實自性（Devotion to the Great Work）",
    vice: "虛榮傲慢與討好他人的假面完美",
    qliphothName: "Thagiriron（爭辯虛榮）",
    qliphothShadow: "將太陽中心扭曲為自戀炫耀，失去真誠的共鳴與謙卑。",
    lurianicNote: "生命之樹中連接最多路徑（8 條）的樞紐！回到真實自性與核心價值，便能自動化解左右兩柱衝突。",
    x: 230,
    y: 344,
    x3d: 0,
    y3d: 0.12,
    z3d: 0.72,
    colorHex: "#d49b38",
    kingScaleHex: "#fb7185",
    queenScaleHex: "#facc15",
  },
  {
    id: "netzach",
    number: 7,
    name: "Netzach",
    zhName: "勝利",
    hebrew: "נצח",
    transliteration: "Netzach",
    pillar: "mercy",
    pillarLabel: "慈悲右柱（Jachin）",
    world: "yetzirah",
    planetOrElement: "金星 ♀ · Venus",
    divineName: "YHVH Tzabaoth（萬軍之主）",
    archangel: "Haniel 漢尼爾",
    angelicChoir: "權天使 Elohim",
    partzuf: "Zeir Anpin 之右腿（熱情持久力）",
    tarotGroup: "四張七號牌（7s）· 願望、藝術與考驗",
    essence: "情感、美感、藝術創造、直覺渴望、自然韻律與持久熱忱。",
    virtue: "無私之愛與熱忱（Unselfishness）",
    vice: "沉溺感官慾望、嫉妒與情緒失控",
    qliphothName: "A'arab Zaraq（散逸之鴉）",
    qliphothShadow: "慾望四處飛散而無法聚焦，陷入無止盡的情感匱乏。",
    lurianicNote: "代表情緒與審美的原動力；需與 Hod（理性分析）協作，避免陷入感官執迷或衝動決策。",
    x: 372,
    y: 456,
    x3d: 2.35,
    y3d: -1.48,
    z3d: -0.45,
    colorHex: "#2e8b6a",
    kingScaleHex: "#f59e0b",
    queenScaleHex: "#10b981",
  },
  {
    id: "hod",
    number: 8,
    name: "Hod",
    zhName: "榮耀",
    hebrew: "הוד",
    transliteration: "Hod",
    pillar: "severity",
    pillarLabel: "嚴厲左柱（Boaz）",
    world: "yetzirah",
    planetOrElement: "水星 ☿ · Mercury",
    divineName: "Elohim Tzabaoth",
    archangel: "Michael 米迦勒",
    angelicChoir: "大天使 Beni Elohim",
    partzuf: "Zeir Anpin 之左腿（語言與思維）",
    tarotGroup: "四張八號牌（8s）· 思考、速度與規則",
    essence: "邏輯、溝通、文字、科學分析、系統方法與細節校準。",
    virtue: "真誠與明晰（Truthfulness）",
    vice: "狡詐虛偽、過度腦內反芻與精神內耗",
    qliphothName: "Samael（毒舌詭辯）",
    qliphothShadow: "把聰明才智用於合理化自我欺騙與挑剔批評。",
    lurianicNote: "代表心智編碼能力；若單獨過重易陷入過度反芻，須借 Netzach 的熱情與身體感受落地。",
    x: 88,
    y: 456,
    x3d: -2.35,
    y3d: -1.48,
    z3d: -0.45,
    colorHex: "#d17232",
    kingScaleHex: "#a855f7",
    queenScaleHex: "#f97316",
  },
  {
    id: "yesod",
    number: 9,
    name: "Yesod",
    zhName: "基礎",
    hebrew: "יסוד",
    transliteration: "Yesod",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱",
    world: "yetzirah",
    planetOrElement: "月亮 ☽ · Moon",
    divineName: "Shaddai El Chai（永生全能者）",
    archangel: "Gabriel 加百列",
    angelicChoir: "基路伯 Cherubim（守護靈）",
    partzuf: "Zeir Anpin 能量匯流樞紐",
    tarotGroup: "四張九號牌（9s）· 潛意識與能量沉澱",
    essence: "潛意識、夢境、習慣迴路、星光乙太體與顯化前的藍圖聚焦。",
    virtue: "清明獨立（Independence）",
    vice: "懶散拖延、沉溺幻想與被舊習慣操控",
    qliphothName: "Gamaliel（淫穢幻象）",
    qliphothShadow: "被扭曲的潛意識投射與恐懼幻影困住，不敢踏入現實。",
    lurianicNote: "所有上方質點的能量都先匯聚於 Yesod 過濾，再注入 Malkuth——調整日常習慣與信念即改變現實。",
    x: 230,
    y: 530,
    x3d: 0,
    y3d: -2.58,
    z3d: 0.45,
    colorHex: "#7b5ea7",
    kingScaleHex: "#6366f1",
    queenScaleHex: "#9333ea",
  },
  {
    id: "malkuth",
    number: 10,
    name: "Malkuth",
    zhName: "王國",
    hebrew: "מלכות",
    transliteration: "Malkuth",
    pillar: "equilibrium",
    pillarLabel: "平衡中柱（大地收束）",
    world: "assiah",
    planetOrElement: "地球 ⊕ · 四元素匯聚",
    divineName: "Adonai Ha-Aretz（大地之主）",
    archangel: "Sandalphon 聖達爾豐",
    angelicChoir: "聖靈群 Ashim（火焰靈魂）",
    partzuf: "Nukva / Shekhinah（神聖臨在）",
    tarotGroup: "四張十號牌（10s）與四位侍者（Pages）",
    essence: "物質現實、身體健康、財務成果、具體行動與圓滿落地。",
    virtue: "明辨與踏實（Discrimination）",
    vice: "物質貪婪、遲鈍麻木與遺忘靈性根源",
    qliphothName: "Nahemoth（物質沉淪）",
    qliphothShadow: "只看見眼前得失與匱乏恐懼，失去對生命整體意義的連結。",
    lurianicNote: "Shekhinah 居於王國之中——靈性不在遠方，而在你今天完成的每一件具體小事裡（Tikkun Olam）。",
    x: 230,
    y: 636,
    x3d: 0,
    y3d: -4.35,
    z3d: 0.15,
    colorHex: "#6e5a3e",
    kingScaleHex: "#eab308",
    queenScaleHex: "#854d0e",
  },
];

export const SEPHIROTH_MAP: Record<SephirahId, SephirahNode> = Object.fromEntries(
  SEPHIROTH_NODES.map((n) => [n.id, n]),
) as Record<SephirahId, SephirahNode>;

/**
 * 22 Paths (Sefer Yetzirah Paths 11–32 ↔ Rider-Waite-Smith / Golden Dawn Major Arcana 0–21)
 *
 * Verified:
 * - 3 Mother Letters (א Air, מ Water, ש Fire)
 * - 7 Double Letters (ב Mercury, ג Moon, ד Venus, כ Jupiter, פ Mars, ר Sun, ת Saturn)
 * - 12 Simple Letters (ה Aries .. ק Pisces)
 * - Total Gematria sum = 1,495
 * - All 22 `labelT` values mathematically spaced for ZERO overlap with spheres, veils, or neighboring badges.
 * - `arcZ` curves prevent 3D tube intersections on long spans (Paths 13, 15, 17, 25, 29, 31).
 */
export const KABBALAH_22_PATHS: KabbalahPathDef[] = [
  {
    pathNumber: 11,
    majorNumber: 0,
    cardId: "major-0",
    tarotRoman: "0",
    tarotName: "The Fool",
    tarotZhName: "愚者",
    hebrewLetter: "א",
    letterName: "Aleph",
    letterMeaning: "公牛／神聖氣息",
    letterType: "母字母（3元素）",
    gematria: 1,
    astroAttribution: "風元素 🜁 · Air",
    wisdomTitle: "第 11 徑 · 閃耀智慧（Scintillating Intelligence）",
    from: "kether",
    to: "chokhmah",
    element: "Air",
    kingScaleHex: "#fef08a",
    labelT: 0.52,
    arcZ: 0.12,
    keyPhrase: "從無限純粹（王冠）躍入第一道創造火花（智慧）的信任之躍。",
    affirmation: "我帶著清零的勇氣與敞開，踏出探索未知的第一步。",
    lurianicTikkun: "放下對過往經驗的預設框架，讓新氣象流入系統。",
  },
  {
    pathNumber: 12,
    majorNumber: 1,
    cardId: "major-1",
    tarotRoman: "I",
    tarotName: "The Magician",
    tarotZhName: "魔術師",
    hebrewLetter: "ב",
    letterName: "Beth",
    letterMeaning: "居所／容器",
    letterType: "雙字母（7行星）",
    gematria: 2,
    astroAttribution: "水星 ☿ · Mercury",
    wisdomTitle: "第 12 徑 · 透明智慧（Intelligence of Transparency）",
    from: "kether",
    to: "binah",
    element: "Air",
    kingScaleHex: "#fde047",
    labelT: 0.52,
    arcZ: 0.12,
    keyPhrase: "將最高意志（王冠）轉譯為清晰結構與工具（理解）的顯化橋樑。",
    affirmation: "我已備齊四元素資源，能將抽象意圖化為清晰行動。",
    lurianicTikkun: "專注整合現有工具而非四處分散，以精準語言定義目標。",
  },
  {
    pathNumber: 13,
    majorNumber: 2,
    cardId: "major-2",
    tarotRoman: "II",
    tarotName: "The High Priestess",
    tarotZhName: "女祭司",
    hebrewLetter: "ג",
    letterName: "Gimel",
    letterMeaning: "駱駝／穿越荒漠者",
    letterType: "雙字母（7行星）",
    gematria: 3,
    astroAttribution: "月亮 ☽ · Moon",
    wisdomTitle: "第 13 徑 · 統合智慧（Uniting Intelligence）",
    from: "kether",
    to: "tiphareth",
    element: "Water",
    kingScaleHex: "#60a5fa",
    labelT: 0.86, // Placed cleanly at (230, 304) — completely clear of Da'at (200), Abyss (200), Path 14 (134), and Path 19 (266)!
    arcZ: 0.55, // Arches slightly forward in 3D so it glides cleanly past Paths 14 & 19
    keyPhrase: "直穿深淵（Da'at）連接最高靈光（王冠）與心靈中心（美）的靜謐直覺。",
    affirmation: "我在靜默與耐心之中，聽見超越雜音的深層真相。",
    lurianicTikkun: "暫停急於操控答案的焦慮，允許內在記憶與潛意識自然浮現。",
  },
  {
    pathNumber: 14,
    majorNumber: 3,
    cardId: "major-3",
    tarotRoman: "III",
    tarotName: "The Empress",
    tarotZhName: "皇后",
    hebrewLetter: "ד",
    letterName: "Daleth",
    letterMeaning: "門扉／孕育入口",
    letterType: "雙字母（7行星）",
    gematria: 4,
    astroAttribution: "金星 ♀ · Venus",
    wisdomTitle: "第 14 徑 · 照耀智慧（Illuminating Intelligence）",
    from: "chokhmah",
    to: "binah",
    element: "Earth",
    kingScaleHex: "#34d399",
    labelT: 0.25, // (301, 134) — clear of Chokhmah & center Path 13
    arcZ: -0.15,
    keyPhrase: "橫跨至高陽性（智慧）與至高陰性（理解）之間的生命創造門戶。",
    affirmation: "我滋養自己與所創造之物，讓豐盛依循自然節奏熟成。",
    lurianicTikkun: "停止過度苛求效率，為創意與關係保留滋養、等待與感受的空間。",
  },
  {
    pathNumber: 15,
    majorNumber: 4,
    cardId: "major-4",
    tarotRoman: "IV",
    tarotName: "The Emperor",
    tarotZhName: "皇帝",
    hebrewLetter: "ה",
    letterName: "Heh",
    letterMeaning: "窗戶／視野",
    letterType: "單字母（12星座）",
    gematria: 5,
    astroAttribution: "牡羊座 ♈ · Aries",
    wisdomTitle: "第 15 徑 · 建構智慧（Constituting Intelligence）",
    from: "chokhmah",
    to: "tiphareth",
    element: "Fire",
    kingScaleHex: "#ef4444",
    labelT: 0.45, // (308, 229) — clear of Abyss (200) & Path 19 (266)
    arcZ: 0.32,
    keyPhrase: "將原初遠見（智慧）落實為穩固秩序與自我統御（美）。",
    affirmation: "我為重要之事建立清楚的邊界、責任與執行架構。",
    lurianicTikkun: "以穩健領導取代控制焦慮，先管好可控變數再擴張版圖。",
  },
  {
    pathNumber: 16,
    majorNumber: 5,
    cardId: "major-5",
    tarotRoman: "V",
    tarotName: "The Hierophant",
    tarotZhName: "教皇",
    hebrewLetter: "ו",
    letterName: "Vav",
    letterMeaning: "釘子／連結鉤",
    letterType: "單字母（12星座）",
    gematria: 6,
    astroAttribution: "金牛座 ♉ · Taurus",
    wisdomTitle: "第 16 徑 · 凱旋永恆智慧（Triumphal & Eternal Intelligence）",
    from: "chokhmah",
    to: "chesed",
    element: "Earth",
    kingScaleHex: "#f97316",
    labelT: 0.30, // (372, 174) — clear above Abyss (200)
    arcZ: -0.08,
    keyPhrase: "把高維洞見（智慧）傳承為社群制度與慈悲智慧（慈悲）。",
    affirmation: "我尊重經典經驗的根基，同時保留獨立辨識的清明。",
    lurianicTikkun: "向可靠導師或成熟方法論請益，避免獨自閉門造車。",
  },
  {
    pathNumber: 17,
    majorNumber: 6,
    cardId: "major-6",
    tarotRoman: "VI",
    tarotName: "The Lovers",
    tarotZhName: "戀人",
    hebrewLetter: "ז",
    letterName: "Zayin",
    letterMeaning: "寶劍／辨識與選擇",
    letterType: "單字母（12星座）",
    gematria: 7,
    astroAttribution: "雙子座 ♊ · Gemini",
    wisdomTitle: "第 17 徑 · 稟賦智慧（Disposing Intelligence）",
    from: "binah",
    to: "tiphareth",
    element: "Air",
    kingScaleHex: "#fb923c",
    labelT: 0.45, // (152, 229) — symmetric mirror of Path 15
    arcZ: 0.32,
    keyPhrase: "從深度理解（理解）走向心靈整合（美）的價值承諾與真實選擇。",
    affirmation: "我忠於內在核心價值，做出誠實而不分裂的選擇。",
    lurianicTikkun: "不再試圖討好所有選項，明確選出一個值得投入全心的方向。",
  },
  {
    pathNumber: 18,
    majorNumber: 7,
    cardId: "major-7",
    tarotRoman: "VII",
    tarotName: "The Chariot",
    tarotZhName: "戰車",
    hebrewLetter: "ח",
    letterName: "Cheth",
    letterMeaning: "圍籬／防護盔甲",
    letterType: "單字母（12星座）",
    gematria: 8,
    astroAttribution: "巨蟹座 ♋ · Cancer",
    wisdomTitle: "第 18 徑 · 影響力居所智慧（Intelligence of the House of Influence）",
    from: "binah",
    to: "geburah",
    element: "Water",
    kingScaleHex: "#f59e0b",
    labelT: 0.30, // (88, 174) — symmetric mirror of Path 16
    arcZ: -0.08,
    keyPhrase: "在結構（理解）與紀律（嚴厲）之間駕馭黑白兩極拉力的意志推進。",
    affirmation: "我穩握情緒與理性之韁繩，朝既定目標專注前行。",
    lurianicTikkun: "把分散的矛盾壓力轉化為單一清晰的短期里程碑。",
  },
  {
    pathNumber: 19,
    majorNumber: 8,
    cardId: "major-8",
    tarotRoman: "VIII",
    tarotName: "Strength",
    tarotZhName: "力量",
    hebrewLetter: "ט",
    letterName: "Teth",
    letterMeaning: "靈蛇／溫柔馴服",
    letterType: "單字母（12星座）",
    gematria: 9,
    astroAttribution: "獅子座 ♌ · Leo",
    wisdomTitle: "第 19 徑 · 隱秘靈性活動智慧（Intelligence of Secret Spiritual Activities）",
    from: "chesed",
    to: "geburah",
    element: "Fire",
    kingScaleHex: "#eab308",
    labelT: 0.84, // (133, 266) — FIXED! Completely clear of Path 17 (x=177) & Geburah (x=88)!
    arcZ: -0.18,
    keyPhrase: "橫跨慈悲（擴張）與嚴厲（紀律）的黃金橋樑——以柔克剛的內在定力。",
    affirmation: "我無須硬碰硬，穩定的耐心與慈悲本身即是最強大的力量。",
    lurianicTikkun: "先安撫內心的恐懼之獅，再處理外部爭端，切忌在情緒高點硬衝。",
  },
  {
    pathNumber: 20,
    majorNumber: 9,
    cardId: "major-9",
    tarotRoman: "IX",
    tarotName: "The Hermit",
    tarotZhName: "隱者",
    hebrewLetter: "י",
    letterName: "Yod",
    letterMeaning: "聖手／指引光點",
    letterType: "單字母（12星座）",
    gematria: 10,
    astroAttribution: "處女座 ♍ · Virgo",
    wisdomTitle: "第 20 徑 · 意志智慧（Intelligence of Will）",
    from: "chesed",
    to: "tiphareth",
    element: "Earth",
    kingScaleHex: "#84cc16",
    labelT: 0.48, // (304, 303)
    arcZ: 0.14,
    keyPhrase: "將外在豐盛（慈悲）收斂為內在明燈（美）的獨處與智慧萃取。",
    affirmation: "我給自己安靜沉澱的空間，讓真正的洞見浮出水面。",
    lurianicTikkun: "暫時減少無效社交與資訊噪音，寫下最誠實的自我提問。",
  },
  {
    pathNumber: 21,
    majorNumber: 10,
    cardId: "major-10",
    tarotRoman: "X",
    tarotName: "Wheel of Fortune",
    tarotZhName: "命運之輪",
    hebrewLetter: "כ",
    letterName: "Kaph",
    letterMeaning: "掌心／承接命運",
    letterType: "雙字母（7行星）",
    gematria: 20,
    astroAttribution: "木星 ♃ · Jupiter",
    wisdomTitle: "第 21 徑 · 調和獎賞智慧（Intelligence of Conciliation）",
    from: "chesed",
    to: "netzach",
    element: "Fire",
    kingScaleHex: "#8b5cf6",
    labelT: 0.44, // (372, 350) — clear above Paroketh (400)
    arcZ: -0.08,
    keyPhrase: "在豐盛擴張（慈悲）與情感渴求（勝利）之間流轉的週期轉折。",
    affirmation: "我在變動的浪潮中保持中心穩定，順勢抓住轉折契機。",
    lurianicTikkun: "辨認哪些是週期自然起伏而非個人失敗，於低點蓄力、高點佈局。",
  },
  {
    pathNumber: 22,
    majorNumber: 11,
    cardId: "major-11",
    tarotRoman: "XI",
    tarotName: "Justice",
    tarotZhName: "正義",
    hebrewLetter: "ל",
    letterName: "Lamed",
    letterMeaning: "驅牛杖／平衡校正",
    letterType: "單字母（12星座）",
    gematria: 30,
    astroAttribution: "天秤座 ♎ · Libra",
    wisdomTitle: "第 22 徑 · 忠實智慧（Faithful Intelligence）",
    from: "geburah",
    to: "tiphareth",
    element: "Air",
    kingScaleHex: "#10b981",
    labelT: 0.48, // (156, 303) — symmetric mirror of Path 20
    arcZ: 0.14,
    keyPhrase: "把紀律審視（嚴厲）校準為客觀真實與因果清明（美）。",
    affirmation: "我以透明事實與公平尺度做決定，並承擔應有責任。",
    lurianicTikkun: "用白紙黑字核對條款、數據與承諾，移除一廂情願的濾鏡。",
  },
  {
    pathNumber: 23,
    majorNumber: 12,
    cardId: "major-12",
    tarotRoman: "XII",
    tarotName: "The Hanged Man",
    tarotZhName: "倒吊人",
    hebrewLetter: "מ",
    letterName: "Mem",
    letterMeaning: "海洋／深層之水",
    letterType: "母字母（3元素）",
    gematria: 40,
    astroAttribution: "水元素 🜄 · Water",
    wisdomTitle: "第 23 徑 · 穩定智慧（Stable Intelligence）",
    from: "geburah",
    to: "hod",
    element: "Water",
    kingScaleHex: "#2563eb",
    labelT: 0.44, // (88, 350) — symmetric mirror of Path 21
    arcZ: -0.08,
    keyPhrase: "在嚴厲壓力（嚴厲）與思維重構（榮耀）之間主動暫停、翻轉視角。",
    affirmation: "當我放下舊有的固執立場，新的解法便會自動顯現。",
    lurianicTikkun: "刻意採用反向視角檢視卡關點，主動捨棄一個沉沒成本。",
  },
  {
    pathNumber: 24,
    majorNumber: 13,
    cardId: "major-13",
    tarotRoman: "XIII",
    tarotName: "Death",
    tarotZhName: "死神",
    hebrewLetter: "נ",
    letterName: "Nun",
    letterMeaning: "游魚／蛻變再生",
    letterType: "單字母（12星座）",
    gematria: 50,
    astroAttribution: "天蠍座 ♏ · Scorpio",
    wisdomTitle: "第 24 徑 · 想像轉化智慧（Imaginative Intelligence）",
    from: "tiphareth",
    to: "netzach",
    element: "Water",
    kingScaleHex: "#0d9488",
    labelT: 0.72, // (332, 425) — clear below Paroketh (400) & above Path 27 (456)
    arcZ: 0.16,
    keyPhrase: "從核心自性（美）徹底告別過期執著，讓生命力在情感（勝利）重生。",
    affirmation: "我優雅地為已完成的階段劃下句點，迎接真正的蛻變。",
    lurianicTikkun: "與其勉強修補早已枯萎的舊模式，不如乾淨結案騰出新生空間。",
  },
  {
    pathNumber: 25,
    majorNumber: 14,
    cardId: "major-14",
    tarotRoman: "XIV",
    tarotName: "Temperance",
    tarotZhName: "節制",
    hebrewLetter: "ס",
    letterName: "Samekh",
    letterMeaning: "支柱／試煉與調和",
    letterType: "單字母（12星座）",
    gematria: 60,
    astroAttribution: "射手座 ♐ · Sagittarius",
    wisdomTitle: "第 25 徑 · 試煉智慧（Intelligence of Probation）",
    from: "tiphareth",
    to: "yesod",
    element: "Fire",
    kingScaleHex: "#3b82f6",
    labelT: 0.79, // (230, 491) — FIXED! Clear below Path 27 (456) & above Yesod (530)!
    arcZ: 0.42, // Arches slightly forward past Path 27 in 3D
    keyPhrase: "中柱煉金之道——將太陽自性（美）精準調和流入潛意識（基礎）。",
    affirmation: "我在快與慢、感性與理性之間找到最適比例的黃金節奏。",
    lurianicTikkun: "採取漸進式微調與跨界整合，避免極端全有或全無的擺盪。",
  },
  {
    pathNumber: 26,
    majorNumber: 15,
    cardId: "major-15",
    tarotRoman: "XV",
    tarotName: "The Devil",
    tarotZhName: "惡魔",
    hebrewLetter: "ע",
    letterName: "Ayin",
    letterMeaning: "眼睛／看穿幻象",
    letterType: "單字母（12星座）",
    gematria: 70,
    astroAttribution: "摩羯座 ♑ · Capricorn",
    wisdomTitle: "第 26 徑 · 更新智慧（Renewing Intelligence）",
    from: "tiphareth",
    to: "hod",
    element: "Earth",
    kingScaleHex: "#4f46e5",
    labelT: 0.72, // (128, 425) — symmetric mirror of Path 24
    arcZ: 0.16,
    keyPhrase: "照見心智（榮耀）如何為恐懼與慾望編織鎖鏈，從而重奪自性主權（美）。",
    affirmation: "我看見真正困住自己的執念，並意識到解開鎖鏈的鑰匙就在手中。",
    lurianicTikkun: "直視讓你最焦慮或最上癮的依賴來源，設定清楚的界線與停損點。",
  },
  {
    pathNumber: 27,
    majorNumber: 16,
    cardId: "major-16",
    tarotRoman: "XVI",
    tarotName: "The Tower",
    tarotZhName: "高塔",
    hebrewLetter: "פ",
    letterName: "Peh",
    letterMeaning: "口舌／閃電破殼",
    letterType: "雙字母（7行星）",
    gematria: 80,
    astroAttribution: "火星 ♂ · Mars",
    wisdomTitle: "第 27 徑 · 激動自然智慧（Exciting Intelligence）",
    from: "netzach",
    to: "hod",
    element: "Fire",
    kingScaleHex: "#dc2626",
    labelT: 0.25, // (301, 456) — clear of Netzach & center Path 25
    arcZ: -0.18,
    keyPhrase: "橫跨情感（勝利）與思維（榮耀）的真實雷擊——擊碎虛假偽裝的必要解放。",
    affirmation: "倒塌的只是不再真實的外殼，我從瓦礫中拾回最自由的根基。",
    lurianicTikkun: "這正是「器皿破碎 Shevirat ha-Kelim」的經典展現——主動揭露問題，搶在被迫崩盤前重構。",
  },
  {
    pathNumber: 28,
    majorNumber: 17,
    cardId: "major-17",
    tarotRoman: "XVII",
    tarotName: "The Star",
    tarotZhName: "星星",
    hebrewLetter: "צ",
    letterName: "Tzaddi",
    letterMeaning: "魚鉤／希望引導",
    letterType: "單字母（12星座）",
    gematria: 90,
    astroAttribution: "水瓶座 ♒ · Aquarius",
    wisdomTitle: "第 28 徑 · 自然智慧（Natural Intelligence）",
    from: "netzach",
    to: "yesod",
    element: "Air",
    kingScaleHex: "#9333ea",
    labelT: 0.54, // (295, 496) — clean separation from Path 27 & Path 29
    arcZ: 0.14,
    keyPhrase: "把真摯熱忱（勝利）化為療癒星光，靜靜注入潛意識深池（基礎）。",
    affirmation: "經歷風暴後，我重新相信長遠願景並一步步溫柔修復。",
    lurianicTikkun: "每天保留一個滋養身心的療癒儀式，讓希望成為可持續的日常動能。",
  },
  {
    pathNumber: 29,
    majorNumber: 18,
    cardId: "major-18",
    tarotRoman: "XVIII",
    tarotName: "The Moon",
    tarotZhName: "月亮",
    hebrewLetter: "ק",
    letterName: "Qoph",
    letterMeaning: "後腦／深層無意識",
    letterType: "單字母（12星座）",
    gematria: 100,
    astroAttribution: "雙魚座 ♓ · Pisces",
    wisdomTitle: "第 29 徑 · 具象體智慧（Corporeal Intelligence）",
    from: "netzach",
    to: "malkuth",
    element: "Water",
    kingScaleHex: "#be123c",
    labelT: 0.46, // (307, 539) — clean separation 23px above Qesheth (562) & 43px below Path 28 (496)
    arcZ: -0.26,
    keyPhrase: "穿越感官迷霧（勝利）直抵物質現實（王國）的潛意識考驗之路。",
    affirmation: "我溫柔辨識想像與事實的界線，不被暗處的影子嚇退。",
    lurianicTikkun: "在迷霧未散前不押上全部籌碼，先查證資訊並記錄真實直覺。",
  },
  {
    pathNumber: 30,
    majorNumber: 19,
    cardId: "major-19",
    tarotRoman: "XIX",
    tarotName: "The Sun",
    tarotZhName: "太陽",
    hebrewLetter: "ר",
    letterName: "Resh",
    letterMeaning: "頭顱／光明覺察",
    letterType: "雙字母（7行星）",
    gematria: 200,
    astroAttribution: "太陽 ☉ · Sun",
    wisdomTitle: "第 30 徑 · 匯聚智慧（Collecting Intelligence）",
    from: "hod",
    to: "yesod",
    element: "Fire",
    kingScaleHex: "#f97316",
    labelT: 0.54, // (165, 496) — symmetric mirror of Path 28
    arcZ: 0.14,
    keyPhrase: "讓清明思考（榮耀）照亮潛意識（基礎）的喜悅、坦率與生命力。",
    affirmation: "我坦然展現真實才華與溫暖，讓好結果在陽光下自然發酵。",
    lurianicTikkun: "停止過度防衛與複雜化，用最真誠簡明的方式表達與分享。",
  },
  {
    pathNumber: 31,
    majorNumber: 20,
    cardId: "major-20",
    tarotRoman: "XX",
    tarotName: "Judgement",
    tarotZhName: "審判",
    hebrewLetter: "ש",
    letterName: "Shin",
    letterMeaning: "聖火之牙／覺醒號角",
    letterType: "母字母（3元素）",
    gematria: 300,
    astroAttribution: "火元素 🜂 · Fire / 冥王星",
    wisdomTitle: "第 31 徑 · 永恆智慧（Perpetual Intelligence）",
    from: "hod",
    to: "malkuth",
    element: "Fire",
    kingScaleHex: "#ef4444",
    labelT: 0.46, // (153, 539) — symmetric mirror of Path 29, 23px above Qesheth (562)
    arcZ: -0.26,
    keyPhrase: "將過往學習總結（榮耀）化為徹底覺醒與現實重啟（王國）的召喚。",
    affirmation: "我寬恕過去的試錯，回應更高層次的使命召喚，重新出發。",
    lurianicTikkun: "盤點過去一年的核心功課，正式做出一個升級版的人生決定。",
  },
  {
    pathNumber: 32,
    majorNumber: 21,
    cardId: "major-21",
    tarotRoman: "XXI",
    tarotName: "The World",
    tarotZhName: "世界",
    hebrewLetter: "ת",
    letterName: "Tav",
    letterMeaning: "宇宙印記／圓滿十字",
    letterType: "雙字母（7行星）",
    gematria: 400,
    astroAttribution: "土星 ♄ · Saturn",
    wisdomTitle: "第 32 徑 · 行政智慧（Administrative Intelligence）",
    from: "yesod",
    to: "malkuth",
    element: "Earth",
    kingScaleHex: "#6366f1",
    labelT: 0.55, // (230, 588) — cleanly 26px below Qesheth (562) & 48px above Malkuth (636)!
    arcZ: 0.16,
    keyPhrase: "最後一道顯化門戶——將潛意識藍圖（基礎）完美落地為現實成就（王國）。",
    affirmation: "我慶祝每一段完整的循環，把所學智慧紮實落實於當下世界。",
    lurianicTikkun: "收尾、交付並公開成果，讓一個完整的循環成為下一次躍升的起點。",
  },
];

export const PATH_BY_MAJOR_ID: Record<string, KabbalahPathDef> = Object.fromEntries(
  KABBALAH_22_PATHS.map((p) => [p.cardId, p]),
);

export const PATH_BY_NUMBER: Record<number, KabbalahPathDef> = Object.fromEntries(
  KABBALAH_22_PATHS.map((p) => [p.pathNumber, p]),
);

/**
 * Kabbalah Four Worlds (YHVH / 塔羅四牌組顯化層級)
 * Spheres match SEPHIROTH_NODES[i].world 100%!
 */
export const FOUR_WORLDS: KabbalahWorldDef[] = [
  {
    key: "atziluth",
    name: "Atziluth",
    zhName: "原型界",
    hebrewLetter: "י (Yod)",
    element: "Fire",
    suitLabel: "權杖（火）· 純粹靈感與願景",
    spheres: ["kether", "chokhmah", "binah"],
    meaning: "神聖意圖、靈感起點與最高人生願景所在之界。",
    practicalLens: "能量偏重此界時，代表你正處於「起心動念、靈感爆發與方向立意」階段，關鍵在於落地執行。",
  },
  {
    key: "briah",
    name: "Briah",
    zhName: "創造界",
    hebrewLetter: "ה (Heh)",
    element: "Water",
    suitLabel: "聖杯（水）· 情感藍圖與價值核心",
    spheres: ["chesed", "geburah", "tiphareth"],
    meaning: "情感動機、同理心、深度渴望與心靈藍圖成型之界。",
    practicalLens: "能量偏重此界時，關係連結、內在感受與情緒真實度是整個問題的核心鑰匙。",
  },
  {
    key: "yetzirah",
    name: "Yetzirah",
    zhName: "形成界",
    hebrewLetter: "ו (Vav)",
    element: "Air",
    suitLabel: "寶劍（風）· 思維策略與星光構造",
    spheres: ["netzach", "hod", "yesod"],
    meaning: "心智思考、溝通談判、計畫架構與習慣迴路成形之界。",
    practicalLens: "能量偏重此界時，決策邏輯、溝通清晰度與心理模式校準將直接決定成敗。",
  },
  {
    key: "assiah",
    name: "Assiah",
    zhName: "物質界",
    hebrewLetter: "ה (Heh Final)",
    element: "Earth",
    suitLabel: "星幣（土）· 現實行動與資源結果",
    spheres: ["malkuth"],
    meaning: "身體健康、金錢財務、時間管理與具體物質成果之界。",
    practicalLens: "能量偏重此界時，務實行動、財務紀律與身體節律是最具立竿見影效果的切入點。",
  },
];

export type FourWorldDef = KabbalahWorldDef;

export interface LurianicConcept {
  key: "tzimtzum" | "shevirah" | "tikkun" | "partzufim";
  term: string;
  hebrew: string;
  zhTitle: string;
  summary: string;
  tarotApplication: string;
}

export const LURIANIC_CORE_CONCEPTS: LurianicConcept[] = [
  {
    key: "tzimtzum",
    term: "Tzimtzum",
    hebrew: "צמצום",
    zhTitle: "收縮留白（創造始於克制）",
    summary: "拉比伊薩克·盧里亞提出：無限之光（Ein Sof）先主動「自我收縮」騰出空域，有限世界才得以誕生。",
    tarotApplication: "對應牌陣中的隱者、吊人、節制與「逆位內化」牌——暫停與克制不是退縮，而是為新局騰出容器空間。",
  },
  {
    key: "shevirah",
    term: "Shevirat ha-Kelim",
    hebrew: "שבירת הכלים",
    zhTitle: "器皿碎裂（光點散落考驗）",
    summary: "當神聖光流強過既有器皿的承載力時，舊器皿會碎裂，光點（Nitzotzot）散落並被外殼（Kelipot）包覆。",
    tarotApplication: "對應高塔、各組 5 號／10 號高張力牌——崩裂並非厄運，而是舊結構裝不下你成長後的新能量。",
  },
  {
    key: "tikkun",
    term: "Tikkun Olam",
    hebrew: "תיקון עולם",
    zhTitle: "宇宙修復（拾起星火行動）",
    summary: "存在的核心任務是以清醒正念（Kavanot）與具體善行，在日常處境中拾起散落光點、重建更高階的和諧。",
    tarotApplication: "把每次抽牌從「被動預測吉凶」昇華為「主動修復計畫」：針對最痛的那張牌採取一個具體調整。",
  },
  {
    key: "partzufim",
    term: "Partzufim",
    hebrew: "פרצופים",
    zhTitle: "五重神聖面相（人格動態整合）",
    summary: "盧里亞將靜態十質點重組為五個互動生命面相（遠古長容、聖父、聖母、小容、顯化皇后），強調關係中的動態平衡。",
    tarotApplication: "對應宮廷牌與大牌的立體角色——觀察你此刻過度依賴哪一種角色面具、忽略了哪一個面向。",
  },
];

export const SEPHIROTH_10_NODES: SephirahNode[] = SEPHIROTH_NODES.filter((n) => !n.isHidden);

export interface CardKabbalahProfile {
  kind: "path" | "sephirah";
  title: string;
  subtitle: string;
  hebrewTag: string;
  world: FourWorldDef;
  pillarLabel: string;
  partzuf: string;
  spheresInvolved: SephirahId[];
  pathDef?: KabbalahPathDef;
  sephirahNode?: SephirahNode;
  lurianicTikkun: string;
}

const NUMBER_TO_SEPHIRAH: Record<number, SephirahId> = {
  1: "kether",
  2: "chokhmah",
  3: "binah",
  4: "chesed",
  5: "geburah",
  6: "tiphareth",
  7: "netzach",
  8: "hod",
  9: "yesod",
  10: "malkuth",
  11: "malkuth", // Page -> Shekhinah / Assiah
  12: "tiphareth", // Knight -> Ze'ir Anpin / Yetzirah
  13: "binah", // Queen -> Imma / Briah
  14: "chokhmah", // King -> Abba / Atziluth
};

const SUIT_TO_WORLD: Record<"wands" | "cups" | "swords" | "pentacles", FourWorldDef> = {
  wands: FOUR_WORLDS[0],
  cups: FOUR_WORLDS[1],
  swords: FOUR_WORLDS[2],
  pentacles: FOUR_WORLDS[3],
};

function parseCardIdMeta(
  cardId: string,
  suit?: "major" | "wands" | "cups" | "swords" | "pentacles",
  num?: number,
): { suit: "major" | "wands" | "cups" | "swords" | "pentacles"; number: number } {
  if (suit && typeof num === "number") return { suit, number: num };
  const m = /^(major|wands|cups|swords|pentacles)[-_](\d+)$/i.exec(cardId || "");
  if (m) {
    return {
      suit: m[1].toLowerCase() as "major" | "wands" | "cups" | "swords" | "pentacles",
      number: parseInt(m[2], 10),
    };
  }
  return { suit: suit || "major", number: typeof num === "number" ? num : 0 };
}

export function getCardKabbalahProfile(card: {
  id?: string;
  cardId?: string;
  suit?: "major" | "wands" | "cups" | "swords" | "pentacles";
  number?: number;
  element?: "火" | "水" | "風" | "土";
  isReversed?: boolean;
}): CardKabbalahProfile {
  const cid = card.cardId || card.id || `major-${card.number ?? 0}`;
  const parsed = parseCardIdMeta(cid, card.suit, card.number);

  if (parsed.suit === "major") {
    const p =
      PATH_BY_MAJOR_ID[`major-${parsed.number}`] ||
      KABBALAH_22_PATHS[Math.max(0, Math.min(21, parsed.number))];
    const fromN = SEPHIROTH_MAP[p.from];
    const toN = SEPHIROTH_MAP[p.to];
    const world = FOUR_WORLDS.find((w) => w.key === toN.world) || FOUR_WORLDS[0];
    const pillarLabel =
      fromN.pillar === toN.pillar
        ? fromN.pillarLabel
        : `${fromN.pillarLabel} → ${toN.pillarLabel}`;

    const fromP = fromN.partzuf.split("（")[0];
    const toP = toN.partzuf.split("（")[0];
    return {
      kind: "path",
      title: `路徑 ${p.pathNumber} · ${fromN.zhName}(${fromN.name}) ↔ ${toN.zhName}(${toN.name})`,
      subtitle: `${p.keyPhrase}｜${p.affirmation}`,
      hebrewTag: `${p.hebrewLetter} ${p.letterName}（${p.letterMeaning} · ${p.astroAttribution.split("·")[0].trim()}）`,
      world,
      pillarLabel,
      partzuf: fromP === toP ? `${fromP}（同面相內在調和）` : `${fromP} → ${toP}`,
      spheresInvolved: [p.from, p.to],
      pathDef: p,
      lurianicTikkun: card.isReversed
        ? `逆位啟動「收縮反觀（Tzimtzum）」：${p.lurianicTikkun}`
        : p.lurianicTikkun,
    };
  }

  const sephId = NUMBER_TO_SEPHIRAH[parsed.number] || "tiphareth";
  const node = SEPHIROTH_MAP[sephId];
  const world = SUIT_TO_WORLD[parsed.suit] || FOUR_WORLDS[3];
  const isCourt = parsed.number >= 11;
  const courtRole =
    parsed.number === 14
      ? "聖父 Abba・開創主導"
      : parsed.number === 13
      ? "聖母 Imma・承載滋養"
      : parsed.number === 12
      ? "小容 Ze'ir Anpin・推進實踐"
      : "臨在皇后 Nukva・初學顯化";

  return {
    kind: "sephirah",
    title: `第 ${node.number} 質點 · ${node.zhName} ${node.name}（${world.zhName}）`,
    subtitle: isCourt ? `宮廷面相：${courtRole} × ${world.suitLabel}` : node.essence,
    hebrewTag: `${node.hebrew} · ${world.hebrewLetter}`,
    world,
    pillarLabel: node.pillarLabel,
    partzuf: node.partzuf,
    spheresInvolved: [node.id],
    sephirahNode: node,
    lurianicTikkun: card.isReversed
      ? `逆位提醒檢查器皿承載（${node.zhName}）：先做減法留白（Tzimtzum），再落實「${node.lurianicNote}」`
      : node.lurianicNote,
  };
}

/**
 * Deterministic mapping of any Tarot card (78 cards) onto Kabbalah Tree of Life
 */
export function mapCardToKabbalah(card: DrawnTarotCard): {
  spheres: SephirahId[];
  pathNumber?: number;
  world: KabbalahWorldKey;
  parsedSuit: "major" | "wands" | "cups" | "swords" | "pentacles";
  parsedNumber: number;
} {
  const parsed = parseCardIdMeta(card.cardId);
  if (card.isMajor || parsed.suit === "major") {
    const path =
      PATH_BY_MAJOR_ID[`major-${parsed.number}`] ||
      KABBALAH_22_PATHS[Math.max(0, Math.min(21, parsed.number))];
    const worldByEl: Record<TarotElement, KabbalahWorldKey> = {
      Fire: "atziluth",
      Water: "briah",
      Air: "yetzirah",
      Earth: "assiah",
    };
    return {
      spheres: [path.from, path.to],
      pathNumber: path.pathNumber,
      world: worldByEl[path.element],
      parsedSuit: "major",
      parsedNumber: parsed.number,
    };
  }

  const world = (SUIT_TO_WORLD[parsed.suit] || FOUR_WORLDS[3]).key;
  return {
    spheres: [NUMBER_TO_SEPHIRAH[parsed.number] || "malkuth"],
    world,
    parsedSuit: parsed.suit,
    parsedNumber: parsed.number,
  };
}

/**
 * Analyze a full drawn Tarot spread through Kabbalah Tree of Life + Lurianic Kabbalah
 */
export function analyzeKabbalahSpread(cards: DrawnTarotCard[]): KabbalahSpreadReport {
  const activeSpheres: Record<SephirahId, number> = {
    kether: 0,
    chokhmah: 0,
    binah: 0,
    daath: 0,
    chesed: 0,
    geburah: 0,
    tiphareth: 0,
    netzach: 0,
    hod: 0,
    yesod: 0,
    malkuth: 0,
  };
  const sphereCardMap: Partial<Record<SephirahId, string[]>> = {};
  const activePathsSet = new Set<number>();
  const pathCardMap: Record<number, DrawnTarotCard> = {};
  const worldRaw: Record<KabbalahWorldKey, number> = {
    atziluth: 0,
    briah: 0,
    yetzirah: 0,
    assiah: 0,
  };

  let ruptureCount = 0;
  let contractionCount = 0;

  for (const c of cards) {
    const mapped = mapCardToKabbalah(c);
    worldRaw[mapped.world] += 1;
    const label = `${c.positionLabel}：${c.name}${c.isReversed ? "（逆）" : ""}`;

    if (
      (mapped.parsedSuit === "major" && [13, 15, 16].includes(mapped.parsedNumber)) ||
      (mapped.parsedSuit !== "major" && mapped.parsedNumber === 5)
    ) {
      ruptureCount += 1;
    }
    if (
      (mapped.parsedSuit === "major" && [2, 9, 12].includes(mapped.parsedNumber)) ||
      (mapped.parsedSuit !== "major" && (mapped.parsedNumber === 4 || mapped.parsedNumber === 8))
    ) {
      contractionCount += 1;
    }

    for (const s of mapped.spheres) {
      activeSpheres[s] += 1;
      if (!sphereCardMap[s]) sphereCardMap[s] = [];
      sphereCardMap[s]!.push(label);
    }

    if (mapped.pathNumber) {
      activePathsSet.add(mapped.pathNumber);
      if (!pathCardMap[mapped.pathNumber]) {
        pathCardMap[mapped.pathNumber] = c;
      }
      // Path 13 (High Priestess) traverses Da'at across The Abyss
      if (mapped.pathNumber === 13) {
        activeSpheres.daath += 1;
        if (!sphereCardMap.daath) sphereCardMap.daath = [];
        sphereCardMap.daath.push(`${label}（穿越深淵）`);
      }
    }
  }

  // If both Chokhmah & Binah are activated, Da'at awakens as the implicit bridge
  if (activeSpheres.chokhmah > 0 && activeSpheres.binah > 0 && activeSpheres.daath === 0) {
    activeSpheres.daath = 1;
    sphereCardMap.daath = ["智慧與理解共振喚醒深淵洞見"];
  }

  const totalCards = Math.max(cards.length, 1);
  const worldCounts = FOUR_WORLDS.map((world) => ({
    world,
    count: worldRaw[world.key],
    pct: Math.round((worldRaw[world.key] / totalCards) * 100),
  }));
  const dominantWorld = [...worldCounts].sort((a, b) => b.count - a.count)[0].world;

  // Pillar distribution across the 10 canonical Sephiroth
  const pillarRaw: Record<KabbalahPillarKey, number> = {
    severity: activeSpheres.binah + activeSpheres.geburah + activeSpheres.hod,
    equilibrium:
      activeSpheres.kether + activeSpheres.tiphareth + activeSpheres.yesod + activeSpheres.malkuth,
    mercy: activeSpheres.chokhmah + activeSpheres.chesed + activeSpheres.netzach,
  };
  const pillarTotal = Math.max(pillarRaw.severity + pillarRaw.equilibrium + pillarRaw.mercy, 1);
  const pillarMeta: Array<{ key: KabbalahPillarKey; label: string }> = [
    { key: "severity", label: "嚴厲左柱（Boaz・結構邊界）" },
    { key: "equilibrium", label: "平衡中柱（Shekhinah・核心整合）" },
    { key: "mercy", label: "慈悲右柱（Jachin・擴張動能）" },
  ];
  const pillarCounts = pillarMeta.map((p) => ({
    ...p,
    count: pillarRaw[p.key],
    pct: Math.round((pillarRaw[p.key] / pillarTotal) * 100),
  }));

  let dominantPillarVerdict: string;
  if (cards.length === 0) {
    dominantPillarVerdict =
      "目前為「生命之樹聖典探索模式」：自由旋轉 3D 星際光柱，點擊任一質點或 22 條希伯來路徑即可開啟完整彈出詳解。";
  } else if (pillarRaw.mercy > pillarRaw.severity + 1 && pillarRaw.mercy >= pillarRaw.equilibrium) {
    dominantPillarVerdict =
      "能量明顯偏重【慈悲右柱（擴張與感性）】：靈感、熱情與向外推力充沛，但須主動引入嚴厲左柱的界線、排程與檢核機制，避免過度消耗。";
  } else if (pillarRaw.severity > pillarRaw.mercy + 1 && pillarRaw.severity >= pillarRaw.equilibrium) {
    dominantPillarVerdict =
      "能量明顯偏重【嚴厲左柱（結構與收縮）】：分析力、防禦感與自我要求甚高；建議適度鬆開控制，引入慈悲右柱的信任與彈性呼吸空間。";
  } else {
    dominantPillarVerdict =
      "能量聚焦於【平衡中柱（意識整合主軸）】：你正處於自我覺醒與關鍵調頻期，從心靈中心（Tiphareth）出發的決定最具穿透力。";
  }

  // Lurianic Kabbalah 3-Phase Diagnostic (Tzimtzum / Shevirat ha-Kelim / Tikkun Olam)
  const reversedCount = cards.filter((c) => c.isReversed).length;
  const severityScore = Math.min(
    100,
    Math.round(
      (reversedCount / totalCards) * 45 +
        (ruptureCount / totalCards) * 40 +
        (pillarRaw.severity > pillarRaw.mercy + 1 ? 15 : 5),
    ),
  );

  let lurianic: LurianicDiagnosis;
  if (cards.length === 0) {
    lurianic = {
      phase: "tikkun",
      phaseTitle: "盧里亞聖典總覽（Tzimtzum · Shevirah · Tikkun）",
      hebrewTerm: "תיקון עולם",
      summary:
        "生命之樹透過十個質點與二十二條希伯來路徑，描繪能量如何自無限光（Ein Sof）降臨顯化（閃電之徑），又如何由人間覺醒回溯神性（智慧之蛇）。",
      actionGuide:
        "建議先切換「閃電之徑」與「智慧之蛇」3D 光流動畫，再開啟「三層紗＋Da'at」或「逆樹陰影 Qliphoth」視角進行探索。",
      severityScore: 20,
    };
  } else if (ruptureCount > 0 || reversedCount >= Math.ceil(totalCards * 0.5)) {
    lurianic = {
      phase: "shevirah",
      phaseTitle: "器皿破碎期（Shevirat ha-Kelim · 破殼重組）",
      hebrewTerm: "שבירת הכלים",
      summary:
        "牌陣顯示舊有承載結構已無法容納新的能量強度，因此出現張力、卡頓或突發變動——在盧里亞卡巴拉中，這並非懲罰，而是釋放被困靈光火花（Nitzotzot）的必要破殼。",
      actionGuide:
        "先止損並拆除失靈的舊假設，保留仍有價值的核心碎片，再以更務實的新框架承接後續動能。",
      severityScore,
    };
  } else if (contractionCount >= 2 || activeSpheres.binah + activeSpheres.hod >= 3) {
    lurianic = {
      phase: "tzimtzum",
      phaseTitle: "神聖收縮期（Tzimtzum · 留白蓄能）",
      hebrewTerm: "צמצום",
      summary:
        "如同創世前無限光先向內收縮以騰出空間，當前牌陣鼓勵你暫緩盲目外擴，透過邊界整理、資訊沉澱與自我留白，為下一階段的新生創造清淨容器。",
      actionGuide:
        "刪減 30% 低價值承諾與雜訊，專心打磨 1–2 項最核心的基礎能力或關鍵對話。",
      severityScore,
    };
  } else {
    lurianic = {
      phase: "tikkun",
      phaseTitle: "靈光修復期（Tikkun Olam · 整合顯化）",
      hebrewTerm: "תיקון עולם",
      summary:
        "能量流通順暢且具建設性，正是將過往散落的經驗與靈感重新織合、在現實世界（Malkuth）落地成具體成果的黃金修復期。",
      actionGuide:
        "順著已點亮的質點與路徑展開具體交付行動，把內在覺察轉化為他人可感知的實質價值。",
      severityScore,
    };
  }

  // Determine Lightning Flash (descent 1→10) vs Serpent of Wisdom (ascent 10→1)
  const upperWeight = activeSpheres.kether + activeSpheres.chokhmah + activeSpheres.binah + activeSpheres.chesed;
  const lowerWeight = activeSpheres.netzach + activeSpheres.hod + activeSpheres.yesod + activeSpheres.malkuth;
  const flowRoute =
    upperWeight >= lowerWeight
      ? {
          mode: "lightning" as const,
          label: "閃電之徑（Lightning Flash · 1→10 靈感降臨顯化）",
          summary:
            "牌陣高層質點能量較強，主題核心在於「把高維靈感與想法落實到人間行動（Malkuth）」，避免停留在紙上談兵。",
        }
      : {
          mode: "serpent" as const,
          label: "智慧之蛇（Serpent of Wisdom · 32→12 由下而上修煉覺醒）",
          summary:
            "牌陣底層與現實層質點密集點亮，代表你正從具體生活考驗出發，沿著真實希伯來路徑蜿蜒上升、淬鍊更高層次的人生智慧。",
        };

  return {
    activeSpheres,
    sphereCardMap,
    activePaths: Array.from(activePathsSet).sort((a, b) => a - b),
    pathCardMap,
    worldCounts,
    pillarCounts,
    dominantWorld,
    dominantPillarVerdict,
    lurianic,
    flowRoute,
  };
}

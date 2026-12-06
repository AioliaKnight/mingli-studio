/**
 * Nordic Bindrune (Bandrúnir · 盧恩組合護符／刺青印記) × Eastern BaZi Five-Elements Engine (v1.0)
 *
 * Synthesized & verified against live GitHub open-source runic projects & authentic Norse lore:
 * - runafreyjasdottir/runavel (Elder Futhark bindrune composition & SVG rendering concepts)
 * - fbosch/rune-converter (★9 — Elder Futhark phonetic & runic mapping)
 * - ristir/erilaz-runic-font (★6 — authentic historical Elder Futhark U+16A0–U+16FF angular proportions)
 * - dajiaohuang/divination-skills & stscoundrel/elder-futhark (24 Elder Futhark canon)
 *
 * Note on East-West Bridge:
 * Classical Elder Futhark belongs to Proto-Norse/Germanic tradition, while WuXing (木火土金水) belongs
 * to Chinese BaZi metaphysics. This engine transparently bridges them via symbolic energy resonance
 * (e.g., Kenaz/Sowilo → Fire, Berkano/Eihwaz → Wood, Laguz/Ansuz → Water, Tiwaz/Raidho → Metal,
 * Othala/Jera → Earth) and enforces a Tattoo Blessing Safety Filter that keeps crisis/friction runes
 * out of auto-recommended blessing talismans unless manually selected.
 */

import type { ElementName, RuneDefinition } from "../types";
import { ELDER_FUTHARK_24 } from "./runesEngine";

export type BindruneLayout = "stave" | "mirrored" | "stacked" | "shield";
export type BindruneStyle =
  | "tattoo_black"
  | "tattoo_cinnabar"
  | "nordic_gold"
  | "carved_stone"
  | "astral_glow";
export type BindruneFrame = "none" | "sacred_circle" | "futhark_ring" | "wuxing_seal";

/** Normalized line segment [x1, y1, x2, y2] in [-1, 1] space with shared central stave x=0 */
export type RuneSegment = [number, number, number, number];

export interface BindruneRuneMeta {
  id: string;
  wuxing: ElementName;
  secondaryWuxing?: ElementName;
  blessingDomain: string;
  blessingPhrase: string;
  isAuspiciousForTattoo: boolean;
  cautionNote?: string;
  segments: RuneSegment[];
  hasCenterStave: boolean;
}

export interface BindrunePreset {
  id: string;
  title: string;
  subtitle: string;
  targetElements: ElementName[];
  runeIds: string[];
  recommendedLayout: BindruneLayout;
  tattooSpot: string;
  blessingMantra: string;
}

export interface BindruneRecommendation {
  title: string;
  targetElements: ElementName[];
  runeIds: string[];
  runes: RuneDefinition[];
  eastWestRationale: string;
  blessingSummary: string;
  tattooPlacement: string;
  mantra: string;
  cautions: string[];
}

/**
 * All 24 Elder Futhark runes encoded as pure razor-sharp angular vectors centered on x = 0
 * so any 2–4 runes fuse seamlessly into a single Nordic Bindrune sigil!
 */
export const BINDRUNE_RUNE_META: Record<string, BindruneRuneMeta> = {
  fehu: {
    id: "fehu",
    wuxing: "火",
    secondaryWuxing: "金",
    blessingDomain: "正財流動・資源啟動",
    blessingPhrase: "點燃豐盛火種，讓才華與資源持續流動變現",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.34, 0.72, -0.94],
      [0, 0.08, 0.72, -0.52],
    ],
  },
  uruz: {
    id: "uruz",
    wuxing: "土",
    secondaryWuxing: "木",
    blessingDomain: "體魄元氣・堅韌突破",
    blessingPhrase: "注入原牛般的強大生命力與抗壓底氣",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, 0.66, -0.38],
      [0.66, -0.38, 0.66, 0.96],
    ],
  },
  thurisaz: {
    id: "thurisaz",
    wuxing: "火",
    blessingDomain: "荊棘結界・反擊護衛",
    blessingPhrase: "雷神索爾之棘，強力震懾外界干擾",
    isAuspiciousForTattoo: false,
    cautionNote: "ᚦ Thurisaz 屬高張力防禦／破障符文，能量剛烈帶鋒芒；若作日常祝福刺青建議搭配溫和的 ᚹ Wunjo 或 ᛒ Berkano 調和。",
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.44, 0.68, 0],
      [0.68, 0, 0, 0.44],
    ],
  },
  ansuz: {
    id: "ansuz",
    wuxing: "水",
    secondaryWuxing: "木",
    blessingDomain: "靈感口才・貴人啟迪",
    blessingPhrase: "奧丁神諭之息，開啟清晰表達與高階洞見",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.94, 0.7, -0.4],
      [0, -0.42, 0.7, 0.12],
    ],
  },
  raidho: {
    id: "raidho",
    wuxing: "金",
    secondaryWuxing: "火",
    blessingDomain: "順遂正軌・旅途平安",
    blessingPhrase: "掌控人生節律，讓事業與旅途始終行於正道",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, 0.68, -0.46],
      [0.68, -0.46, 0, 0.04],
      [0, 0.04, 0.7, 0.96],
    ],
  },
  kenaz: {
    id: "kenaz",
    wuxing: "火",
    blessingDomain: "啟蒙火炬・才華魅力",
    blessingPhrase: "點亮內在聖火，激發創造力、熱情與吸引目光之光芒",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [0.66, -0.66, 0, 0],
      [0, 0, 0.66, 0.66],
    ],
  },
  gebo: {
    id: "gebo",
    wuxing: "金",
    secondaryWuxing: "水",
    blessingDomain: "正緣契約・雙贏夥伴",
    blessingPhrase: "神聖禮物之交叉，招引對等互惠的伴侶與合夥人",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [-0.66, -0.72, 0.66, 0.72],
      [0.66, -0.72, -0.66, 0.72],
    ],
  },
  wunjo: {
    id: "wunjo",
    wuxing: "土",
    secondaryWuxing: "火",
    blessingDomain: "圓滿喜悅・和諧歸屬",
    blessingPhrase: "招來順心喜樂、情緒安定與美好的人際共振",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, 0.68, -0.44],
      [0.68, -0.44, 0, 0.08],
    ],
  },
  hagalaz: {
    id: "hagalaz",
    wuxing: "水",
    blessingDomain: "冰雹淨化・打破舊局",
    blessingPhrase: "以驟變淨化僵局，徹底清除陳舊阻礙",
    isAuspiciousForTattoo: false,
    cautionNote: "ᚺ Hagalaz 象徵劇烈破局與冰雹試煉，北歐傳統較少單獨刺於身上；僅建議於階段性淨化冥想使用。",
    hasCenterStave: false,
    segments: [
      [-0.56, -0.92, -0.56, 0.92],
      [0.56, -0.92, 0.56, 0.92],
      [-0.56, -0.34, 0.56, 0.34],
    ],
  },
  nauthiz: {
    id: "nauthiz",
    wuxing: "火",
    blessingDomain: "磨練自律・逆境生火",
    blessingPhrase: "在匱乏中磨出內在堅毅與專注",
    isAuspiciousForTattoo: false,
    cautionNote: "ᚾ Nauthiz 帶有「匱乏與磨練」張力，非必要不建議用於永久祝福刺青，補火請改選 ᚲ Kenaz 或 ᛊ Sowilo。",
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [-0.58, -0.34, 0.58, 0.34],
    ],
  },
  isa: {
    id: "isa",
    wuxing: "水",
    blessingDomain: "凝神靜止・冷靜沉澱",
    blessingPhrase: "凍結混亂情緒，專注當下單一軸心",
    isAuspiciousForTattoo: false,
    cautionNote: "ᛁ Isa 帶有「冰封停滯」意象，若八字需流通動能，補水建議優先選用 ᛚ Laguz 或 ᚨ Ansuz。",
    hasCenterStave: true,
    segments: [[0, -1, 0, 1]],
  },
  jera: {
    id: "jera",
    wuxing: "土",
    secondaryWuxing: "木",
    blessingDomain: "豐收複利・耕耘回報",
    blessingPhrase: "春耕秋收的良性循環，讓長期努力開花結果",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [-0.08, -0.84, -0.66, -0.24],
      [-0.66, -0.24, -0.08, 0.36],
      [0.08, -0.36, 0.66, 0.24],
      [0.66, 0.24, 0.08, 0.84],
    ],
  },
  eihwaz: {
    id: "eihwaz",
    wuxing: "木",
    secondaryWuxing: "土",
    blessingDomain: "世界樹軸・韌性長青",
    blessingPhrase: "如古老紫杉深扎大地、直通天際，賦予不屈韌性與守護",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.94, 0.54, -0.44],
      [0, 0.94, -0.54, 0.44],
    ],
  },
  perthro: {
    id: "perthro",
    wuxing: "水",
    blessingDomain: "機運轉折・隱藏貴機",
    blessingPhrase: "開啟意料之外的好運契機與深層直覺洞察",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.92, 0.64, -0.56],
      [0.64, -0.56, 0.36, -0.26],
      [0, 0.92, 0.64, 0.56],
      [0.64, 0.56, 0.36, 0.26],
    ],
  },
  algiz: {
    id: "algiz",
    wuxing: "木",
    secondaryWuxing: "金",
    blessingDomain: "麋鹿護盾・平安避煞",
    blessingPhrase: "北歐最強祝福守護符，如林間枝椏承接高階靈感並擋去消耗",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.18, -0.72, -0.94],
      [0, -0.18, 0.72, -0.94],
    ],
  },
  sowilo: {
    id: "sowilo",
    wuxing: "火",
    blessingDomain: "烈陽勝利・高光榮耀",
    blessingPhrase: "太陽般永恆不熄的勝利之光，帶來自信、健康與突破",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [0.48, -0.94, -0.48, -0.06],
      [-0.48, -0.06, 0.48, 0.06],
      [0.48, 0.06, -0.48, 0.94],
    ],
  },
  tiwaz: {
    id: "tiwaz",
    wuxing: "金",
    secondaryWuxing: "火",
    blessingDomain: "戰神之矛・果敢必勝",
    blessingPhrase: "提爾之正義與專注力，助你斬斷猶豫、直指目標",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, -0.68, -0.34],
      [0, -0.96, 0.68, -0.34],
    ],
  },
  berkano: {
    id: "berkano",
    wuxing: "木",
    blessingDomain: "白樺新生・生發療癒",
    blessingPhrase: "萬物萌芽的溫柔木氣，滋養創意、健康、新計畫與幸福關係",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, 0.66, -0.48],
      [0.66, -0.48, 0, 0],
      [0, 0, 0.66, 0.48],
      [0.66, 0.48, 0, 0.96],
    ],
  },
  ehwaz: {
    id: "ehwaz",
    wuxing: "金",
    secondaryWuxing: "土",
    blessingDomain: "雙駿同行・合作提速",
    blessingPhrase: "凝聚默契搭檔與信任盟友，讓目標雙倍推進",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [-0.56, -0.92, -0.56, 0.92],
      [0.56, -0.92, 0.56, 0.92],
      [-0.56, -0.9, 0, -0.32],
      [0, -0.32, 0.56, -0.9],
    ],
  },
  mannaz: {
    id: "mannaz",
    wuxing: "水",
    secondaryWuxing: "金",
    blessingDomain: "人脈明鏡・清醒協作",
    blessingPhrase: "強化自我覺察與人際共識，吸引同頻貴人",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [-0.56, -0.92, -0.56, 0.92],
      [0.56, -0.92, 0.56, 0.92],
      [-0.56, -0.9, 0.56, -0.14],
      [0.56, -0.9, -0.56, -0.14],
    ],
  },
  laguz: {
    id: "laguz",
    wuxing: "水",
    blessingDomain: "流水順勢・靈感療癒",
    blessingPhrase: "如清泉流水般滋潤身心、喚醒直覺並帶來靈活財流",
    isAuspiciousForTattoo: true,
    hasCenterStave: true,
    segments: [
      [0, -1, 0, 1],
      [0, -0.96, 0.68, -0.34],
    ],
  },
  ingwaz: {
    id: "ingwaz",
    wuxing: "木",
    secondaryWuxing: "土",
    blessingDomain: "豐饒種子・潛能熟成",
    blessingPhrase: "守護內在正在孕育的夢想種子，待時機成熟圓滿綻放",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [0, -0.64, 0.58, 0],
      [0.58, 0, 0, 0.64],
      [0, 0.64, -0.58, 0],
      [-0.58, 0, 0, -0.64],
    ],
  },
  dagaz: {
    id: "dagaz",
    wuxing: "火",
    secondaryWuxing: "金",
    blessingDomain: "破曉曙光・翻轉新局",
    blessingPhrase: "黑夜與白晝的黃金交界，象徵柳暗花明與意識躍升",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [-0.64, -0.78, -0.64, 0.78],
      [0.64, -0.78, 0.64, 0.78],
      [-0.64, -0.78, 0.64, 0.78],
      [0.64, -0.78, -0.64, 0.78],
    ],
  },
  othala: {
    id: "othala",
    wuxing: "土",
    blessingDomain: "家業根基・資產累積",
    blessingPhrase: "凝聚家族底蘊、置產根基與歷久彌新的財富堡壘",
    isAuspiciousForTattoo: true,
    hasCenterStave: false,
    segments: [
      [0, -0.94, 0.6, -0.26],
      [0.6, -0.26, 0, 0.42],
      [0, 0.42, -0.6, -0.26],
      [-0.6, -0.26, 0, -0.94],
      [0, 0.42, 0.6, 0.96],
      [0, 0.42, -0.6, 0.96],
    ],
  },
};

export const RUNE_BY_ID: Record<string, RuneDefinition> = Object.fromEntries(
  ELDER_FUTHARK_24.map((r) => [r.id, r]),
);

/** Ranked auspicious blessing runes for each Chinese Five Element */
export const WUXING_BLESSING_RUNES: Record<ElementName, string[]> = {
  木: ["berkano", "algiz", "eihwaz", "ingwaz"],
  火: ["kenaz", "sowilo", "fehu", "dagaz"],
  土: ["othala", "jera", "uruz", "wunjo"],
  金: ["tiwaz", "raidho", "gebo", "ehwaz"],
  水: ["laguz", "ansuz", "perthro", "mannaz"],
};

export const WUXING_THEME_COLORS: Record<ElementName, { primary: string; glow: string; zhDesc: string }> = {
  木: { primary: "#10b981", glow: "#34d399", zhDesc: "生發成長・創意與貴人滋養" },
  火: { primary: "#f97316", glow: "#fbbf24", zhDesc: "光芒動能・熱情執行與名聲曝光" },
  土: { primary: "#d97706", glow: "#fcd34d", zhDesc: "穩健根基・資產累積與安定承載" },
  金: { primary: "#e2e8f0", glow: "#93c5fd", zhDesc: "果斷秩序・邊界紀律與精準決策" },
  水: { primary: "#0ea5e9", glow: "#67e8f9", zhDesc: "直覺智慧・靈活溝通與順勢財流" },
};

/** 6 Curated Popular Tattoo & Blessing Bindrune Presets */
export const BINDRUNE_PRESETS: BindrunePreset[] = [
  {
    id: "wood_fire_bloom",
    title: "木火通明・熾焰白樺",
    subtitle: "補木補火｜點燃創意生機與破局光芒",
    targetElements: ["木", "火"],
    runeIds: ["berkano", "kenaz", "algiz"],
    recommendedLayout: "mirrored",
    tattooSpot: "內前臂、鎖骨下緣或後頸（細線對稱極具北歐美感）",
    blessingMantra: "木氣生發不息，聖火長明照路，護盾守正前行。",
  },
  {
    id: "wealth_abundance",
    title: "豐盛財流・金土聚寶",
    subtitle: "招財累積｜正財啟動＋複利收成＋家業根基",
    targetElements: ["火", "土"],
    runeIds: ["fehu", "jera", "othala"],
    recommendedLayout: "stave",
    tattooSpot: "手腕內側、虎口側緣或手機鎖屏護符",
    blessingMantra: "財流如火奔騰，歲月複利成倉，家業基石永固。",
  },
  {
    id: "protection_shield",
    title: "北歐光盾・平安避煞",
    subtitle: "貴人防禦｜麋鹿護盾＋戰神之矛＋圓滿喜悅",
    targetElements: ["木", "金"],
    runeIds: ["algiz", "tiwaz", "wunjo"],
    recommendedLayout: "stave",
    tattooSpot: "上臂外側、肩胛骨或脊椎中線",
    blessingMantra: "上承星光守護，正念如矛破障，心歸平靜喜悅。",
  },
  {
    id: "love_harmony",
    title: "心靈共振・正緣和鳴",
    subtitle: "感情人緣｜對等贈禮＋白樺滋養＋喜悅歸屬",
    targetElements: ["金", "木", "土"],
    runeIds: ["gebo", "berkano", "wunjo"],
    recommendedLayout: "mirrored",
    tattooSpot: "鎖骨、耳後或肋骨側邊（溫柔細線款）",
    blessingMantra: "付出與領受等重，溫柔滋養彼此，共築長久喜樂。",
  },
  {
    id: "career_breakthrough",
    title: "烈陽破曉・事業飛躍",
    subtitle: "事業晉升｜奧丁智慧＋順暢航道＋太陽勝利",
    targetElements: ["水", "金", "火"],
    runeIds: ["ansuz", "raidho", "sowilo"],
    recommendedLayout: "stacked",
    tattooSpot: "前臂中線或小腿後側（極簡長柱刺青首選）",
    blessingMantra: "智慧指引航向，節奏分毫不差，所行之處皆見勝利之光。",
  },
  {
    id: "healing_grounding",
    title: "清泉世界樹・身心療癒",
    subtitle: "補水補木｜流水淨化＋紫杉韌性＋野牛元氣",
    targetElements: ["水", "木", "土"],
    runeIds: ["laguz", "eihwaz", "uruz"],
    recommendedLayout: "stacked",
    tattooSpot: "腳踝內側、手腕或脊椎",
    blessingMantra: "如清泉洗去疲憊，如世界樹深扎大地，元氣日日充盈。",
  },
];

const ELEMENT_SYNERGY_TITLES: Record<string, string> = {
  "木+火": "木火通明・熾焰生機印",
  "火+木": "木火通明・熾焰生機印",
  "火+土": "火土生輝・聚財厚土印",
  "土+火": "火土生輝・聚財厚土印",
  "土+金": "土金相生・成器鑄鋒印",
  "金+土": "土金相生・成器鑄鋒印",
  "金+水": "金水相涵・澄明智流印",
  "水+金": "金水相涵・澄明智流印",
  "水+木": "水木清華・靈韻長青印",
  "木+水": "水木清華・靈韻長青印",
};

/**
 * East × West Auto-Recommender:
 * Generates a personalized 3-rune auspicious Bindrune from the user's BaZi missing/favorable elements + optional Birth Rune.
 */
export function recommendBindruneForElements(params: {
  targetElements: ElementName[];
  birthRuneId?: string;
  includeBirthRune?: boolean;
  userName?: string;
}): BindruneRecommendation {
  const uniqueEls: ElementName[] = Array.from(
    new Set(params.targetElements.length > 0 ? params.targetElements : (["木", "火"] as ElementName[])),
  ).slice(0, 3);

  const picked: string[] = [];
  const addUnique = (id: string) => {
    if (!picked.includes(id) && BINDRUNE_RUNE_META[id]) picked.push(id);
  };

  // Pick top auspicious rune for each target Chinese element
  for (const el of uniqueEls) {
    const candidates = WUXING_BLESSING_RUNES[el] || [];
    const firstAvailable = candidates.find((id) => !picked.includes(id));
    if (firstAvailable) addUnique(firstAvailable);
  }

  // Optionally blend in user's personal Nordic Birth Rune (if tattoo-safe!)
  if (
    params.includeBirthRune &&
    params.birthRuneId &&
    BINDRUNE_RUNE_META[params.birthRuneId]?.isAuspiciousForTattoo &&
    picked.length < 3
  ) {
    addUnique(params.birthRuneId);
  }

  // Fill up to 3 runes with harmonious protective rune matching primary target element
  const primaryEl = uniqueEls[0];
  for (const cand of WUXING_BLESSING_RUNES[primaryEl] || []) {
    if (picked.length >= 3) break;
    addUnique(cand);
  }
  if (picked.length < 3) addUnique("algiz");
  if (picked.length < 3) addUnique("wunjo");

  const runes = picked.map((id) => RUNE_BY_ID[id]).filter(Boolean);
  const elKey = uniqueEls.slice(0, 2).join("+");
  const title =
    ELEMENT_SYNERGY_TITLES[elKey] ||
    (uniqueEls.length === 1
      ? `專補「${uniqueEls[0]}」行・北歐靈韻護符`
      : `補${uniqueEls.join("、")}・中西合璧祝福印`);

  const who = params.userName ? `為【${params.userName}】` : "為你的八字氣場";
  const eastWestRationale = `${who}鎖定補強五行【${uniqueEls.join(" ＋ ")}】：${uniqueEls
    .map((e) => `「${e}」對應${WUXING_THEME_COLORS[e].zhDesc}`)
    .join("；")}。系統自動避開高張力考驗符文，精選 ${runes
    .map((r) => `${r.glyph} ${r.nameEn}（${BINDRUNE_RUNE_META[r.id].wuxing}・${BINDRUNE_RUNE_META[r.id].blessingDomain.split("・")[0]}）`)
    .join(" ＋ ")} 共構單一中軸護符。`;

  const blessingSummary = runes
    .map((r) => `${r.glyph} ${r.nameEn}：${BINDRUNE_RUNE_META[r.id].blessingPhrase}`)
    .join("；");

  const tattooPlacement =
    uniqueEls.includes("火") || uniqueEls.includes("木")
      ? "推薦微刺青部位：前臂內側（日常低頭可見、提醒自我動能）、鎖骨下緣或後頸中線；也可下載透明 PNG 作為手機鎖屏護符。"
      : "推薦微刺青部位：手腕內側、肩胛骨、脊椎線條或腳踝內側；亦適合雷射雕刻於銀飾吊墜與個人印章。";

  const mantra = `以${runes.map((r) => r.nameZh.split("（")[0]).join("、")}合印，補我命局${uniqueEls.join("與")}氣，願所行順遂、心定光生。`;

  const cautions = picked
    .map((id) => BINDRUNE_RUNE_META[id]?.cautionNote)
    .filter((v): v is string => Boolean(v));

  return {
    title,
    targetElements: uniqueEls,
    runeIds: picked,
    runes,
    eastWestRationale,
    blessingSummary,
    tattooPlacement,
    mantra,
    cautions,
  };
}

/**
 * Evaluate cautions & combined Five-Element balance of ANY user-customized runeIds list
 */
export function evaluateCustomBindrune(runeIds: string[]): {
  elements: ElementName[];
  cautions: string[];
  blessingLines: Array<{ rune: RuneDefinition; meta: BindruneRuneMeta }>;
} {
  const elementsSet = new Set<ElementName>();
  const cautions: string[] = [];
  const blessingLines: Array<{ rune: RuneDefinition; meta: BindruneRuneMeta }> = [];

  for (const id of runeIds) {
    const rune = RUNE_BY_ID[id];
    const meta = BINDRUNE_RUNE_META[id];
    if (!rune || !meta) continue;
    elementsSet.add(meta.wuxing);
    if (meta.cautionNote) cautions.push(meta.cautionNote);
    blessingLines.push({ rune, meta });
  }

  return {
    elements: Array.from(elementsSet),
    cautions,
    blessingLines,
  };
}

/**
 * Pure Vector SVG Generator for Bindrune Tattoos & Talismans (600×600 viewBox)
 * - Supports 4 architectural layouts (stave, mirrored, stacked, shield)
 * - Supports 4 visual finishes (tattoo_black, nordic_gold, carved_stone, astral_glow)
 * - Supports 4 sacred frames (none, sacred_circle, futhark_ring, wuxing_seal)
 * - Outputs clean standalone SVG suitable for direct download to a tattoo artist or PNG export!
 */
export function buildBindruneSvgString(options: {
  runeIds: string[];
  layout: BindruneLayout;
  style: BindruneStyle;
  frame: BindruneFrame;
  strokeWidth: number;
  accentHex?: string;
  transparentBg?: boolean;
}): string {
  const {
    runeIds,
    layout,
    style,
    frame,
    strokeWidth,
    accentHex = "#f59e0b",
    transparentBg = false,
  } = options;

  const activeIds = runeIds.filter((id) => Boolean(BINDRUNE_RUNE_META[id]));
  const size = 600;
  const cx = 300;
  const cy = 300;

  // Color palette per finish style
  const theme =
    style === "tattoo_black"
      ? {
          bg: transparentBg ? "none" : "#fbf8f1",
          stroke: "#111114",
          frameStroke: "#1f1f24",
          ringText: "#3f3f46",
          glow: false,
        }
      : style === "tattoo_cinnabar"
      ? {
          bg: transparentBg ? "none" : "#fbf6f0",
          stroke: "#b82925",
          frameStroke: "#9e2320",
          ringText: "#a92925",
          glow: false,
        }
      : style === "nordic_gold"
      ? {
          bg: transparentBg ? "none" : "#0b0b12",
          stroke: "url(#bindruneGoldGrad)",
          frameStroke: "#d4a650",
          ringText: "#e9c77b",
          glow: true,
        }
      : style === "carved_stone"
      ? {
          bg: transparentBg ? "none" : "#efe5d2",
          stroke: "#3c2a1e",
          frameStroke: "#785a3d",
          ringText: "#6b4f35",
          glow: false,
        }
      : {
          bg: transparentBg ? "none" : "#090818",
          stroke: "url(#bindruneAstralGrad)",
          frameStroke: accentHex,
          ringText: accentHex,
          glow: true,
        };

  const parts: string[] = [];

  // Build line segments according to layout
  const addLine = (x1: number, y1: number, x2: number, y2: number, w = strokeWidth) => {
    parts.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${theme.stroke}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" />`,
    );
  };

  if (layout === "stave" || layout === "mirrored") {
    const scaleX = frame === "none" ? 132 : 108;
    const scaleY = frame === "none" ? 196 : 158;

    // Unified central vertical spine if any rune has a stave (or always in mirrored/classic for crisp bindrune anchor)
    addLine(cx, cy - scaleY, cx, cy + scaleY, strokeWidth * 1.08);
    // Subtle Nordic diamond tips on top & bottom of central stave
    parts.push(
      `<circle cx="${cx}" cy="${(cy - scaleY - 10).toFixed(1)}" r="${Math.max(2.2, strokeWidth * 0.65).toFixed(1)}" fill="${theme.stroke}" />`,
      `<circle cx="${cx}" cy="${(cy + scaleY + 10).toFixed(1)}" r="${Math.max(2.2, strokeWidth * 0.65).toFixed(1)}" fill="${theme.stroke}" />`,
    );

    activeIds.forEach((id, idx) => {
      const meta = BINDRUNE_RUNE_META[id];
      // Slight vertical stagger on Classic Stave so branches of 3+ runes breathe cleanly without overlapping identically
      const yShift =
        activeIds.length >= 2 && layout === "stave"
          ? ((idx - (activeIds.length - 1) / 2) * 18)
          : 0;
      const localScaleY = activeIds.length >= 3 ? scaleY * 0.88 : scaleY * 0.94;
      const localScaleX = scaleX * (1 - idx * 0.04);

      for (const [x1, y1, x2, y2] of meta.segments) {
        // Skip duplicate center stave line (already drawn cleanly once!)
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;

        const px1 = cx + x1 * localScaleX;
        const py1 = cy + yShift + y1 * localScaleY;
        const px2 = cx + x2 * localScaleX;
        const py2 = cy + yShift + y2 * localScaleY;
        addLine(px1, py1, px2, py2, strokeWidth);

        if (layout === "mirrored" && (x1 !== 0 || x2 !== 0)) {
          // Mirror asymmetrically across x = 0 for breathtaking symmetrical tattoo geometry!
          const mx1 = cx - x1 * localScaleX;
          const mx2 = cx - x2 * localScaleX;
          addLine(mx1, py1, mx2, py2, strokeWidth);
        }
      }
    });
  } else if (layout === "stacked") {
    // Popular minimalist spine / forearm vertical stave composition
    const count = Math.max(activeIds.length, 1);
    const totalH = frame === "none" ? 456 : 344;
    const topY = cy - totalH / 2;
    const slotH = totalH / count;
    const glyphR = Math.min(slotH * 0.38, 66);
    const glyphX = glyphR * 0.85;

    // Continuous sleek spine needle connecting all stacked runes
    addLine(cx, topY - 12, cx, topY + totalH + 12, Math.max(2, strokeWidth * 0.85));
    parts.push(
      `<polygon points="${cx},${(topY - 24).toFixed(1)} ${(cx + 6).toFixed(1)},${(topY - 14).toFixed(1)} ${cx},${(topY - 4).toFixed(1)} ${(cx - 6).toFixed(1)},${(topY - 14).toFixed(1)}" fill="${theme.stroke}" />`,
      `<circle cx="${cx}" cy="${(topY + totalH + 20).toFixed(1)}" r="${Math.max(2.5, strokeWidth * 0.7).toFixed(1)}" fill="${theme.stroke}" />`,
    );

    activeIds.forEach((id, idx) => {
      const meta = BINDRUNE_RUNE_META[id];
      const slotCy = topY + slotH * (idx + 0.5);

      for (const [x1, y1, x2, y2] of meta.segments) {
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;
        addLine(
          cx + x1 * glyphX,
          slotCy + y1 * glyphR,
          cx + x2 * glyphX,
          slotCy + y2 * glyphR,
          strokeWidth,
        );
      }

      // Subtle connecting diamond node between stacked runes
      if (idx < count - 1) {
        const divY = topY + slotH * (idx + 1);
        parts.push(
          `<circle cx="${cx}" cy="${divY.toFixed(1)}" r="${Math.max(3, strokeWidth * 0.85).toFixed(1)}" fill="${theme.stroke}" />`,
        );
      }
    });
  } else {
    // Nordic Shield / Vegvísir-inspired 4- or 8-spoke radial compass!
    const spokes = activeIds.length <= 2 ? 4 : activeIds.length * 2;
    const innerR = 26;
    const outerR = frame === "none" ? 215 : 172;

    // Central compass core
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="none" stroke="${theme.stroke}" stroke-width="${(strokeWidth * 0.9).toFixed(1)}" />`,
      `<circle cx="${cx}" cy="${cy}" r="6" fill="${theme.stroke}" />`,
    );

    for (let s = 0; s < spokes; s++) {
      const angleDeg = (s * 360) / spokes - 90;
      const runeId = activeIds[s % Math.max(activeIds.length, 1)] || "algiz";
      const meta = BINDRUNE_RUNE_META[runeId];
      const segs: string[] = [];

      // Radial arm from innerR to outerR
      segs.push(
        `<line x1="${innerR}" y1="0" x2="${outerR}" y2="0" stroke="${theme.stroke}" stroke-width="${(strokeWidth * 0.85).toFixed(1)}" stroke-linecap="round" />`,
      );
      const midR = innerR + (outerR - innerR) * 0.56;
      const halfSpan = (outerR - innerR) * 0.34;
      const widthSpan = Math.min(34, halfSpan * 0.65);

      for (const [x1, y1, x2, y2] of meta.segments) {
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;
        // Map rune Y (-1..1) along the outward spoke & rune X (-1..1) perpendicular
        const rx1 = midR - y1 * halfSpan;
        const ry1 = x1 * widthSpan;
        const rx2 = midR - y2 * halfSpan;
        const ry2 = x2 * widthSpan;
        segs.push(
          `<line x1="${rx1.toFixed(1)}" y1="${ry1.toFixed(1)}" x2="${rx2.toFixed(1)}" y2="${ry2.toFixed(1)}" stroke="${theme.stroke}" stroke-width="${(strokeWidth * 0.82).toFixed(1)}" stroke-linecap="round" />`,
        );
      }

      parts.push(`<g transform="translate(${cx},${cy}) rotate(${angleDeg.toFixed(2)})">${segs.join("")}</g>`);
    }
  }

  // Optional Sacred Outer Frames
  const frameParts: string[] = [];
  if (frame === "sacred_circle") {
    frameParts.push(
      `<circle cx="${cx}" cy="${cy}" r="248" fill="none" stroke="${theme.frameStroke}" stroke-width="2.2" opacity="0.88" />`,
      `<circle cx="${cx}" cy="${cy}" r="236" fill="none" stroke="${theme.frameStroke}" stroke-width="1.1" stroke-dasharray="6 5" opacity="0.65" />`,
    );
  } else if (frame === "futhark_ring") {
    frameParts.push(
      `<circle cx="${cx}" cy="${cy}" r="266" fill="none" stroke="${theme.frameStroke}" stroke-width="2" opacity="0.85" />`,
      `<circle cx="${cx}" cy="${cy}" r="224" fill="none" stroke="${theme.frameStroke}" stroke-width="1.4" opacity="0.7" />`,
    );
    // All 24 Elder Futhark glyphs inscribed evenly around the sacred perimeter (15° apart)
    ELDER_FUTHARK_24.forEach((r, idx) => {
      const deg = idx * 15 - 90;
      const rad = (deg * Math.PI) / 180;
      const tx = cx + Math.cos(rad) * 245;
      const ty = cy + Math.sin(rad) * 245;
      frameParts.push(
        `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700" fill="${theme.ringText}" transform="rotate(${(deg + 90).toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${r.glyph}</text>`,
      );
    });
  } else if (frame === "wuxing_seal") {
    // East-West Fusion Frame: Delicate octagonal Bagua-inspired geometric ring + 5 Five-Element dots
    const octPts = Array.from({ length: 8 }, (_, i) => {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      return `${(cx + Math.cos(a) * 256).toFixed(1)},${(cy + Math.sin(a) * 256).toFixed(1)}`;
    }).join(" ");
    frameParts.push(
      `<polygon points="${octPts}" fill="none" stroke="${theme.frameStroke}" stroke-width="2" opacity="0.82" />`,
      `<circle cx="${cx}" cy="${cy}" r="226" fill="none" stroke="${theme.frameStroke}" stroke-width="1.2" opacity="0.6" />`,
    );
    const wuLabels: ElementName[] = ["火", "土", "金", "水", "木"];
    wuLabels.forEach((el, i) => {
      const a = ((i * 72 - 90) * Math.PI) / 180;
      const px = cx + Math.cos(a) * 241;
      const py = cy + Math.sin(a) * 241;
      frameParts.push(
        `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" fill="${theme.bg === "none" ? "#111114" : theme.bg}" stroke="${theme.frameStroke}" stroke-width="1.2" />`,
        `<text x="${px.toFixed(1)}" y="${(py + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" fill="${theme.ringText}">${el}</text>`,
      );
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="bindruneGoldGrad" gradientUnits="userSpaceOnUse" x1="60" y1="60" x2="540" y2="540">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="48%" stop-color="#e5b34c" />
      <stop offset="100%" stop-color="#b47622" />
    </linearGradient>
    <linearGradient id="bindruneAstralGrad" gradientUnits="userSpaceOnUse" x1="60" y1="60" x2="540" y2="540">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="45%" stop-color="${accentHex}" />
      <stop offset="100%" stop-color="#a855f7" />
    </linearGradient>
    <filter id="bindruneGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  ${theme.bg !== "none" ? `<rect width="${size}" height="${size}" rx="36" fill="${theme.bg}" />` : ""}
  <g>${frameParts.join("\n  ")}</g>
  <g ${theme.glow ? 'filter="url(#bindruneGlow)"' : ""}>${parts.join("\n  ")}</g>
</svg>`;
}

export interface TransliteratedRuneItem {
  sourceChars: string;
  rune: RuneDefinition;
  meta: BindruneRuneMeta;
}

export interface ElderFutharkNameResult {
  original: string;
  runicText: string;
  items: TransliteratedRuneItem[];
  auspiciousUniqueIds: string[];
}

/**
 * Phonetic Latin / English Name / Pinyin -> Elder Futhark Transliterator
 * Aligned with verified GitHub repository `fbosch/rune-converter` (★9) digraph & letter rules
 */
const DIGRAPH_MAP: Array<[string, string[]]> = [
  ["ing", ["ingwaz"]],
  ["th", ["thurisaz"]],
  ["ng", ["ingwaz"]],
  ["ei", ["eihwaz"]],
  ["ae", ["eihwaz"]],
  ["ch", ["kenaz", "hagalaz"]],
  ["sh", ["sowilo", "hagalaz"]],
  ["qu", ["kenaz", "wunjo"]],
];

const SINGLE_CHAR_MAP: Record<string, string[]> = {
  a: ["ansuz"],
  b: ["berkano"],
  c: ["kenaz"],
  d: ["dagaz"],
  e: ["ehwaz"],
  f: ["fehu"],
  g: ["gebo"],
  h: ["hagalaz"],
  i: ["isa"],
  j: ["jera"],
  k: ["kenaz"],
  l: ["laguz"],
  m: ["mannaz"],
  n: ["nauthiz"],
  o: ["othala"],
  p: ["perthro"],
  q: ["kenaz"],
  r: ["raidho"],
  s: ["sowilo"],
  t: ["tiwaz"],
  u: ["uruz"],
  v: ["fehu"],
  w: ["wunjo"],
  x: ["kenaz", "sowilo"],
  y: ["jera"],
  z: ["algiz"],
};

export function transliterateToElderFuthark(rawText: string): ElderFutharkNameResult {
  const cleaned = (rawText || "").trim();
  const lower = cleaned.toLowerCase();
  const items: TransliteratedRuneItem[] = [];
  const glyphParts: string[] = [];

  let i = 0;
  while (i < lower.length) {
    const ch = lower[i];
    if (/\s/.test(ch)) {
      if (glyphParts.length > 0 && glyphParts[glyphParts.length - 1] !== "᛫") {
        glyphParts.push("᛫");
      }
      i += 1;
      continue;
    }

    let matched = false;
    for (const [dg, ids] of DIGRAPH_MAP) {
      if (lower.startsWith(dg, i)) {
        for (const id of ids) {
          const rune = RUNE_BY_ID[id];
          const meta = BINDRUNE_RUNE_META[id];
          if (rune && meta) {
            items.push({ sourceChars: cleaned.slice(i, i + dg.length), rune, meta });
            glyphParts.push(rune.glyph);
          }
        }
        i += dg.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const singleIds = SINGLE_CHAR_MAP[ch];
    if (singleIds) {
      for (const id of singleIds) {
        const rune = RUNE_BY_ID[id];
        const meta = BINDRUNE_RUNE_META[id];
        if (rune && meta) {
          items.push({ sourceChars: cleaned[i], rune, meta });
          glyphParts.push(rune.glyph);
        }
      }
    }
    i += 1;
  }

  const auspiciousUniqueIds = Array.from(
    new Set(items.filter((it) => it.meta.isAuspiciousForTattoo).map((it) => it.rune.id)),
  );

  return {
    original: cleaned,
    runicText: glyphParts.join(""),
    items,
    auspiciousUniqueIds,
  };
}

function escapeXml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generate a 1080×1920 (9:16) Mobile Lockscreen Wallpaper SVG combining:
 * - Clock-safe celestial top margin (y = 0..450)
 * - Centered Nordic Bindrune talisman
 * - Elder Futhark Name inscription + BaZi Blessing Title & Mantra
 * - Authentic Eastern Cinnabar Red Seal Stamp (朱砂印章)
 */
export function buildLockscreenWallpaperSvgString(options: {
  runeIds: string[];
  layout: BindruneLayout;
  style: BindruneStyle;
  frame: BindruneFrame;
  strokeWidth: number;
  accentHex?: string;
  title: string;
  mantra: string;
  targetElements: ElementName[];
  nameRunesText?: string;
  latinName?: string;
}): string {
  const {
    runeIds,
    layout,
    style,
    frame,
    strokeWidth,
    accentHex = "#f59e0b",
    title,
    mantra,
    targetElements,
    nameRunesText,
    latinName,
  } = options;

  const isLightTheme =
    style === "tattoo_black" || style === "tattoo_cinnabar" || style === "carved_stone";
  const bgTop = isLightTheme ? "#f8f1e4" : "#070712";
  const bgMid = isLightTheme ? "#efe3ce" : "#111026";
  const bgBot = isLightTheme ? "#e4d2b4" : "#06060d";
  const textMain = isLightTheme ? "#221a12" : "#f8e8c8";
  const textSub = isLightTheme ? "#6b5742" : "#a8a2c4";

  // Extract inner elements from a transparent 600x600 bindrune SVG to nest cleanly at (140, 520, scale 1.333 -> 800x800)
  const innerSvg = buildBindruneSvgString({
    runeIds,
    layout,
    style,
    frame,
    strokeWidth,
    accentHex,
    transparentBg: true,
  });

  const sealText =
    targetElements.length >= 2
      ? `補${targetElements[0]}補${targetElements[1]}`
      : `補${targetElements[0] || "火"}開運`;

  // Subtle decorative stars for dark wallpapers
  const starDots = !isLightTheme
    ? Array.from({ length: 42 }, (_, idx) => {
        const sx = ((idx * 197 + 83) % 980) + 50;
        const sy = ((idx * 311 + 61) % 1780) + 60;
        const sr = 1.1 + (idx % 3) * 0.9;
        const op = (0.2 + (idx % 5) * 0.12).toFixed(2);
        return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#fef3c7" opacity="${op}" />`;
      }).join("\n  ")
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <linearGradient id="wpBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${bgTop}" />
      <stop offset="52%" stop-color="${bgMid}" />
      <stop offset="100%" stop-color="${bgBot}" />
    </linearGradient>
    <radialGradient id="wpAura" cx="50%" cy="48%" r="44%">
      <stop offset="0%" stop-color="${accentHex}" stop-opacity="${isLightTheme ? "0.14" : "0.24"}" />
      <stop offset="100%" stop-color="${accentHex}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#wpBg)" />
  <rect width="1080" height="1920" fill="url(#wpAura)" />
  ${starDots}
  <rect x="44" y="44" width="992" height="1832" rx="44" fill="none" stroke="${accentHex}" stroke-opacity="0.28" stroke-width="2" />

  <!-- Centered Bindrune Emblem (Clock-safe below y=480) -->
  <g transform="translate(140, 500) scale(1.3333)">
    ${innerSvg}
  </g>

  <!-- Inscription & East-West Seal Zone -->
  ${
    nameRunesText
      ? `<text x="540" y="1428" text-anchor="middle" font-size="44" font-weight="700" letter-spacing="10" fill="${accentHex}">${escapeXml(nameRunesText)}</text>
  <text x="540" y="1474" text-anchor="middle" font-size="22" font-weight="600" letter-spacing="6" fill="${textSub}">${escapeXml((latinName || "").toUpperCase())}</text>`
      : ""
  }

  <text x="540" y="1560" text-anchor="middle" font-size="38" font-weight="800" letter-spacing="4" fill="${textMain}">${escapeXml(title)}</text>
  <text x="540" y="1622" text-anchor="middle" font-size="24" font-weight="500" fill="${textSub}">${escapeXml(mantra.slice(0, 28))}</text>
  ${
    mantra.length > 28
      ? `<text x="540" y="1658" text-anchor="middle" font-size="24" font-weight="500" fill="${textSub}">${escapeXml(mantra.slice(28, 56))}</text>`
      : ""
  }

  <!-- Authentic Eastern Cinnabar Seal Stamp (朱砂印章) -->
  <g transform="translate(476, 1708)">
    <rect x="0" y="0" width="128" height="44" rx="8" fill="#b82925" opacity="0.92" />
    <rect x="4" y="4" width="120" height="36" rx="5" fill="none" stroke="#fce8d5" stroke-width="1.4" opacity="0.85" />
    <text x="64" y="29" text-anchor="middle" font-size="20" font-weight="800" letter-spacing="3" fill="#fff7ed">${escapeXml(sealText)}</text>
  </g>
  <text x="540" y="1820" text-anchor="middle" font-size="18" letter-spacing="5" fill="${textSub}" opacity="0.65">MINGLI STUDIO · EAST × NORDIC TALISMAN</text>
</svg>`;
}

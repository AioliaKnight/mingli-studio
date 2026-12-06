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
 * Helper: Build a sculpted calligraphic needle-tapered SVG path for a fine-line tattoo stroke.
 * Instead of blunt uniform sticks, strokes subtly swell along the shaft and taper cleanly to razor points.
 */
function buildTaperedStrokePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  taperStart = true,
  taperEnd = true,
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return "";
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const halfW = Math.max(0.85, width * 0.52);
  const tipStartW = taperStart ? Math.max(0.28, halfW * 0.16) : halfW * 0.82;
  const tipEndW = taperEnd ? Math.max(0.28, halfW * 0.16) : halfW * 0.82;

  const shoulderDist = Math.min(len * 0.22, Math.max(10, width * 3.6));
  const sx1 = x1 + ux * shoulderDist;
  const sy1 = y1 + uy * shoulderDist;
  const sx2 = x2 - ux * shoulderDist;
  const sy2 = y2 - uy * shoulderDist;

  // Extended needle tips slightly beyond endpoints for crisp carved silhouette
  const extStart = taperStart ? Math.min(4.5, width * 0.9) : 0;
  const extEnd = taperEnd ? Math.min(4.5, width * 0.9) : 0;
  const ax = x1 - ux * extStart;
  const ay = y1 - uy * extStart;
  const bx = x2 + ux * extEnd;
  const by = y2 + uy * extEnd;

  const pts = [
    [ax + nx * tipStartW, ay + ny * tipStartW],
    [sx1 + nx * halfW, sy1 + ny * halfW],
    [sx2 + nx * halfW, sy2 + ny * halfW],
    [bx + nx * tipEndW, by + ny * tipEndW],
    [bx - nx * tipEndW, by - ny * tipEndW],
    [sx2 - nx * halfW, sy2 - ny * halfW],
    [sx1 - nx * halfW, sy1 - ny * halfW],
    [ax - nx * tipStartW, ay - ny * tipStartW],
  ];

  return `M ${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" L ")} Z`;
}

/** Helper: 4-point celestial star ornament (✦) */
function buildStarSparkle(cx: number, cy: number, rOuter: number, rInner: number, fill: string, opacity = 0.92): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" opacity="${opacity}" />`;
}

/** Helper: Delicate hollowed diamond node */
function buildDiamondNode(cx: number, cy: number, rx: number, ry: number, stroke: string, fill = "none", strokeW = 1.2): string {
  return `<polygon points="${cx.toFixed(1)},${(cy - ry).toFixed(1)} ${(cx + rx).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + ry).toFixed(1)} ${(cx - rx).toFixed(1)},${cy.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW.toFixed(1)}" />`;
}

/**
 * Pure Vector Luxury Fine-Line SVG Generator for Bindrune Tattoos & Talismans (600×600 viewBox)
 * v3.0 Editorial Redesign:
 * - Sculpted needle-tapered calligraphic strokes (zero blunt sticks)
 * - Fine-line dotwork stippling, celestial 4-point starbursts, crescent finials & filigree hairlines
 * - Precision Astrolabe / Engraved 24-Rune Medallion / Imperial Octagonal WuXing frames
 * - Subtle cotton paper / obsidian velvet micro-grain & luxury foil gradients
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
    accentHex = "#d99b43",
    transparentBg = false,
  } = options;

  const activeIds = runeIds.filter((id) => Boolean(BINDRUNE_RUNE_META[id]));
  const size = 600;
  const cx = 300;
  const cy = 300;
  // Refine stroke weight for graceful fine-line proportions
  const refinedW = Math.max(2.0, Math.min(7.5, strokeWidth * 0.86));

  const theme =
    style === "tattoo_black"
      ? {
          bgOuter: "#f2ece0",
          bgInner: "#faf6ee",
          stroke: "#18171c",
          secondaryStroke: "#2f2d36",
          frameStroke: "#232128",
          ringText: "#322f38",
          hairlineOpacity: 0.24,
          glow: false,
          dark: false,
          grainOpacity: 0.045,
          sealBg: "#faf6ee",
        }
      : style === "tattoo_cinnabar"
      ? {
          bgOuter: "#f4ebe1",
          bgInner: "#fbf7f0",
          stroke: "url(#bindruneCinnabarGrad)",
          secondaryStroke: "#a42621",
          frameStroke: "#9d2520",
          ringText: "#8f201c",
          hairlineOpacity: 0.28,
          glow: false,
          dark: false,
          grainOpacity: 0.045,
          sealBg: "#fbf7f0",
        }
      : style === "nordic_gold"
      ? {
          bgOuter: "#07070c",
          bgInner: "#141220",
          stroke: "url(#bindruneGoldGrad)",
          secondaryStroke: "#d8b168",
          frameStroke: "#c99f53",
          ringText: "#e6c886",
          hairlineOpacity: 0.3,
          glow: true,
          dark: true,
          grainOpacity: 0.06,
          sealBg: "#11101b",
        }
      : style === "carved_stone"
      ? {
          bgOuter: "#dfd2bc",
          bgInner: "#efe5d4",
          stroke: "#342419",
          secondaryStroke: "#6b4f39",
          frameStroke: "#6d513b",
          ringText: "#4f3928",
          hairlineOpacity: 0.28,
          glow: false,
          dark: false,
          grainOpacity: 0.065,
          sealBg: "#ece1cd",
        }
      : {
          bgOuter: "#050611",
          bgInner: "#101129",
          stroke: "url(#bindruneAstralGrad)",
          secondaryStroke: accentHex,
          frameStroke: accentHex,
          ringText: "#e9d8fd",
          hairlineOpacity: 0.34,
          glow: true,
          dark: true,
          grainOpacity: 0.055,
          sealBg: "#0c0d20",
        };

  const underLayer: string[] = [];
  const mainParts: string[] = [];
  const ornamentParts: string[] = [];

  // Draw sculpted tapered calligraphic stroke + crisp internal hairline backbone
  const addCalligraphicStroke = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w = refinedW,
    taperStart = true,
    taperEnd = true,
  ) => {
    const d = buildTaperedStrokePath(x1, y1, x2, y2, w, taperStart, taperEnd);
    if (d) {
      mainParts.push(`<path d="${d}" fill="${theme.stroke}" />`);
    }
    // Keep subtle crisp center vector line for sharp thin rendering & plotter precision
    mainParts.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${theme.stroke}" stroke-width="${Math.max(0.8, w * 0.24).toFixed(1)}" stroke-linecap="round" opacity="0.9" />`,
    );
  };

  if (layout === "stave" || layout === "mirrored") {
    // Graceful elongated architectural proportions (elegant vertical silhouette!)
    const scaleX = frame === "none" ? 104 : 86;
    const scaleY = frame === "none" ? 186 : 148;

    // Subtle sacred geometry under-grid diamond & vertical axis hairlines
    underLayer.push(
      buildDiamondNode(cx, cy, scaleX * 0.92, scaleY * 0.72, theme.secondaryStroke, "none", 0.75),
      `<circle cx="${cx}" cy="${cy}" r="${(scaleX * 0.62).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="0.65" stroke-dasharray="2.5 4.5" opacity="0.65" />`,
      `<line x1="${(cx - scaleX * 1.18).toFixed(1)}" y1="${cy}" x2="${(cx + scaleX * 1.18).toFixed(1)}" y2="${cy}" stroke="${theme.secondaryStroke}" stroke-width="0.6" opacity="0.45" />`,
    );

    // Sculpted central spear-spine (elongated needle stave)
    addCalligraphicStroke(cx, cy - scaleY, cx, cy + scaleY, refinedW * 1.12, true, true);

    // Fine-line Tattoo Apex Crown: hollow diamond + celestial 4-point star + stipple dotwork cascade
    const topApex = cy - scaleY;
    const botApex = cy + scaleY;
    ornamentParts.push(
      buildDiamondNode(cx, topApex - 14, 5.5, 9.5, theme.secondaryStroke, theme.sealBg, 1.15),
      buildStarSparkle(cx, topApex - 32, 8.5, 2.2, theme.stroke, 0.95),
      `<circle cx="${cx}" cy="${(topApex - 46).toFixed(1)}" r="1.7" fill="${theme.stroke}" opacity="0.82" />`,
      `<circle cx="${cx}" cy="${(topApex - 55).toFixed(1)}" r="1.15" fill="${theme.stroke}" opacity="0.62" />`,
      `<circle cx="${cx}" cy="${(topApex - 62).toFixed(1)}" r="0.75" fill="${theme.stroke}" opacity="0.44" />`,
      // Delicate crescent halo cupping the upper apex
      `<path d="M ${(cx - 18).toFixed(1)},${(topApex - 8).toFixed(1)} A 20,20 0 0,0 ${(cx + 18).toFixed(1)},${(topApex - 8).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="1.05" stroke-linecap="round" opacity="0.85" />`,
      // Bottom spear finial & graduated dotwork tail
      buildDiamondNode(cx, botApex + 14, 4.8, 8.5, theme.secondaryStroke, theme.stroke, 0.9),
      `<circle cx="${cx}" cy="${(botApex + 29).toFixed(1)}" r="1.9" fill="${theme.stroke}" opacity="0.88" />`,
      `<circle cx="${cx}" cy="${(botApex + 39).toFixed(1)}" r="1.35" fill="${theme.stroke}" opacity="0.68" />`,
      `<circle cx="${cx}" cy="${(botApex + 47).toFixed(1)}" r="0.85" fill="${theme.stroke}" opacity="0.48" />`,
      // Subtle side celestial micro-dots flanking the horizontal axis
      `<circle cx="${(cx - scaleX * 1.08).toFixed(1)}" cy="${cy}" r="1.8" fill="${theme.stroke}" opacity="0.75" />`,
      `<circle cx="${(cx + scaleX * 1.08).toFixed(1)}" cy="${cy}" r="1.8" fill="${theme.stroke}" opacity="0.75" />`,
      `<circle cx="${(cx - scaleX * 1.22).toFixed(1)}" cy="${cy}" r="1.0" fill="${theme.stroke}" opacity="0.45" />`,
      `<circle cx="${(cx + scaleX * 1.22).toFixed(1)}" cy="${cy}" r="1.0" fill="${theme.stroke}" opacity="0.45" />`,
    );

    activeIds.forEach((id, idx) => {
      const meta = BINDRUNE_RUNE_META[id];
      const yShift =
        activeIds.length >= 2 && layout === "stave"
          ? (idx - (activeIds.length - 1) / 2) * 16
          : 0;
      const localScaleY = activeIds.length >= 3 ? scaleY * 0.84 : scaleY * 0.9;
      const localScaleX = scaleX * (1 - idx * 0.055);
      const branchW = refinedW * (idx === 0 ? 0.95 : 0.84);

      for (const [x1, y1, x2, y2] of meta.segments) {
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;

        const px1 = cx + x1 * localScaleX;
        const py1 = cy + yShift + y1 * localScaleY;
        const px2 = cx + x2 * localScaleX;
        const py2 = cy + yShift + y2 * localScaleY;
        addCalligraphicStroke(px1, py1, px2, py2, branchW, x1 !== 0, x2 !== 0);

        // Micro-dot finial at free outer tips for fine-line tattoo elegance
        if (Math.abs(x2) >= 0.72) {
          const tipDx = px2 - px1;
          const tipDy = py2 - py1;
          const tipLen = Math.hypot(tipDx, tipDy) || 1;
          ornamentParts.push(
            `<circle cx="${(px2 + (tipDx / tipLen) * 9).toFixed(1)}" cy="${(py2 + (tipDy / tipLen) * 9).toFixed(1)}" r="1.25" fill="${theme.stroke}" opacity="0.72" />`,
          );
        }

        if (layout === "mirrored" && (x1 !== 0 || x2 !== 0)) {
          const mx1 = cx - x1 * localScaleX;
          const mx2 = cx - x2 * localScaleX;
          addCalligraphicStroke(mx1, py1, mx2, py2, branchW, x1 !== 0, x2 !== 0);
          if (Math.abs(x2) >= 0.72) {
            const tipDx = mx2 - mx1;
            const tipDy = py2 - py1;
            const tipLen = Math.hypot(tipDx, tipDy) || 1;
            ornamentParts.push(
              `<circle cx="${(mx2 + (tipDx / tipLen) * 9).toFixed(1)}" cy="${(py2 + (tipDy / tipLen) * 9).toFixed(1)}" r="1.25" fill="${theme.stroke}" opacity="0.72" />`,
            );
          }
        }
      }
    });

    // Center heart jewel diamond over intersection
    ornamentParts.push(
      buildDiamondNode(cx, cy, 5.2, 8.2, theme.secondaryStroke, theme.sealBg, 1.35),
      `<circle cx="${cx}" cy="${cy}" r="1.8" fill="${theme.stroke}" />`,
    );
  } else if (layout === "stacked") {
    // High-fashion minimalist spine / collarbone vertical totem
    const count = Math.max(activeIds.length, 1);
    const totalH = frame === "none" ? 410 : 318;
    const topY = cy - totalH / 2;
    const slotH = totalH / count;
    const glyphR = Math.min(slotH * 0.34, 56);
    const glyphX = glyphR * 0.76;

    // Fine unbroken central needle
    addCalligraphicStroke(cx, topY - 22, cx, topY + totalH + 22, Math.max(1.8, refinedW * 0.72), true, true);

    // Top celestial star & dotwork tail
    ornamentParts.push(
      buildStarSparkle(cx, topY - 40, 8, 2.0, theme.stroke, 0.94),
      `<circle cx="${cx}" cy="${(topY - 54).toFixed(1)}" r="1.3" fill="${theme.stroke}" opacity="0.65" />`,
      `<path d="M ${(cx - 14).toFixed(1)},${(topY - 22).toFixed(1)} A 15,15 0 0,0 ${(cx + 14).toFixed(1)},${(topY - 22).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="1" opacity="0.8" />`,
      buildDiamondNode(cx, topY + totalH + 34, 4.2, 7.5, theme.secondaryStroke, theme.sealBg, 1.15),
      `<circle cx="${cx}" cy="${(topY + totalH + 49).toFixed(1)}" r="1.4" fill="${theme.stroke}" opacity="0.7" />`,
      `<circle cx="${cx}" cy="${(topY + totalH + 58).toFixed(1)}" r="0.9" fill="${theme.stroke}" opacity="0.45" />`,
    );

    activeIds.forEach((id, idx) => {
      const meta = BINDRUNE_RUNE_META[id];
      const slotCy = topY + slotH * (idx + 0.5);

      // Subtle hairline enclosure halo per stacked rune
      underLayer.push(
        `<circle cx="${cx}" cy="${slotCy.toFixed(1)}" r="${(glyphR * 0.95).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="0.55" opacity="0.45" />`,
      );

      for (const [x1, y1, x2, y2] of meta.segments) {
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;
        addCalligraphicStroke(
          cx + x1 * glyphX,
          slotCy + y1 * glyphR,
          cx + x2 * glyphX,
          slotCy + y2 * glyphR,
          refinedW * 0.84,
          true,
          true,
        );
      }

      if (idx < count - 1) {
        const divY = topY + slotH * (idx + 1);
        ornamentParts.push(
          buildDiamondNode(cx, divY, 4.5, 4.5, theme.secondaryStroke, theme.sealBg, 1.1),
          `<circle cx="${(cx - 14).toFixed(1)}" cy="${divY.toFixed(1)}" r="1.0" fill="${theme.stroke}" opacity="0.6" />`,
          `<circle cx="${(cx + 14).toFixed(1)}" cy="${divY.toFixed(1)}" r="1.0" fill="${theme.stroke}" opacity="0.6" />`,
        );
      }
    });
  } else {
    // Vegvísir-inspired Fine-Line Sacred Compass / Aegishjalmur Shield
    const spokes = activeIds.length <= 2 ? 4 : activeIds.length * 2;
    const innerR = 30;
    const outerR = frame === "none" ? 212 : 168;

    // Fine concentric astrolabe inner geometry
    underLayer.push(
      `<circle cx="${cx}" cy="${cy}" r="${(outerR * 0.54).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.65" />`,
      `<circle cx="${cx}" cy="${cy}" r="${(outerR * 0.86).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="0.6" opacity="0.5" />`,
    );

    ornamentParts.push(
      `<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="none" stroke="${theme.stroke}" stroke-width="${Math.max(1.4, refinedW * 0.5).toFixed(1)}" />`,
      `<circle cx="${cx}" cy="${cy}" r="${(innerR - 6).toFixed(1)}" fill="none" stroke="${theme.secondaryStroke}" stroke-width="0.8" opacity="0.7" />`,
      buildStarSparkle(cx, cy, 13, 3.6, theme.stroke, 0.95),
    );

    for (let s = 0; s < spokes; s++) {
      const angleDeg = (s * 360) / spokes - 90;
      const runeId = activeIds[s % Math.max(activeIds.length, 1)] || "algiz";
      const meta = BINDRUNE_RUNE_META[runeId];
      const segs: string[] = [];

      // Tapered radial spear arm
      const armPath = buildTaperedStrokePath(innerR, 0, outerR, 0, refinedW * 0.78, false, true);
      if (armPath) segs.push(`<path d="${armPath}" fill="${theme.stroke}" />`);
      segs.push(
        `<line x1="${innerR}" y1="0" x2="${outerR}" y2="0" stroke="${theme.stroke}" stroke-width="${Math.max(0.8, refinedW * 0.2).toFixed(1)}" />`,
        `<circle cx="${(outerR + 10).toFixed(1)}" cy="0" r="1.8" fill="${theme.stroke}" opacity="0.82" />`,
        `<circle cx="${(outerR + 18).toFixed(1)}" cy="0" r="1.0" fill="${theme.stroke}" opacity="0.5" />`,
      );

      const midR = innerR + (outerR - innerR) * 0.56;
      const halfSpan = (outerR - innerR) * 0.31;
      const widthSpan = Math.min(28, halfSpan * 0.62);

      for (const [x1, y1, x2, y2] of meta.segments) {
        if (x1 === 0 && x2 === 0 && Math.abs(y1 - y2) > 1.5) continue;
        const rx1 = midR - y1 * halfSpan;
        const ry1 = x1 * widthSpan;
        const rx2 = midR - y2 * halfSpan;
        const ry2 = x2 * widthSpan;
        const p = buildTaperedStrokePath(rx1, ry1, rx2, ry2, refinedW * 0.68, true, true);
        if (p) segs.push(`<path d="${p}" fill="${theme.stroke}" />`);
        segs.push(
          `<line x1="${rx1.toFixed(1)}" y1="${ry1.toFixed(1)}" x2="${rx2.toFixed(1)}" y2="${ry2.toFixed(1)}" stroke="${theme.stroke}" stroke-width="${Math.max(0.7, refinedW * 0.18).toFixed(1)}" />`,
        );
      }

      mainParts.push(`<g transform="translate(${cx},${cy}) rotate(${angleDeg.toFixed(2)})">${segs.join("")}</g>`);
    }
  }

  // Museum-Grade Precision Outer Frames
  const frameParts: string[] = [];
  if (frame === "sacred_circle") {
    // Precision Celestial Astrolabe Ring with 72 degree ticks & 4 cardinal sparkles
    frameParts.push(
      `<circle cx="${cx}" cy="${cy}" r="256" fill="none" stroke="${theme.frameStroke}" stroke-width="1.35" opacity="0.88" />`,
      `<circle cx="${cx}" cy="${cy}" r="248" fill="none" stroke="${theme.frameStroke}" stroke-width="0.65" opacity="0.58" />`,
      `<circle cx="${cx}" cy="${cy}" r="236" fill="none" stroke="${theme.frameStroke}" stroke-width="0.7" stroke-dasharray="1.8 5.2" opacity="0.65" />`,
    );
    for (let i = 0; i < 72; i++) {
      const deg = i * 5 - 90;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 18 === 0;
      const isMed = i % 9 === 0;
      const r1 = isMajor ? 240 : isMed ? 244 : 249;
      const r2 = 256;
      if (isMajor) {
        const sx = cx + Math.cos(rad) * 266;
        const sy = cy + Math.sin(rad) * 266;
        frameParts.push(buildStarSparkle(sx, sy, 6.5, 1.8, theme.frameStroke, 0.9));
      }
      frameParts.push(
        `<line x1="${(cx + Math.cos(rad) * r1).toFixed(1)}" y1="${(cy + Math.sin(rad) * r1).toFixed(1)}" x2="${(cx + Math.cos(rad) * r2).toFixed(1)}" y2="${(cy + Math.sin(rad) * r2).toFixed(1)}" stroke="${theme.frameStroke}" stroke-width="${isMajor ? "1.2" : "0.65"}" opacity="${isMajor ? "0.9" : "0.45"}" />`,
      );
    }
  } else if (frame === "futhark_ring") {
    // Museum Engraved Nordic 24-Rune Medallion Bezel
    frameParts.push(
      `<circle cx="${cx}" cy="${cy}" r="270" fill="none" stroke="${theme.frameStroke}" stroke-width="1.5" opacity="0.88" />`,
      `<circle cx="${cx}" cy="${cy}" r="264" fill="none" stroke="${theme.frameStroke}" stroke-width="0.6" opacity="0.55" />`,
      `<circle cx="${cx}" cy="${cy}" r="224" fill="none" stroke="${theme.frameStroke}" stroke-width="1.2" opacity="0.8" />`,
      `<circle cx="${cx}" cy="${cy}" r="218" fill="none" stroke="${theme.frameStroke}" stroke-width="0.55" stroke-dasharray="2 4" opacity="0.5" />`,
    );
    ELDER_FUTHARK_24.forEach((r, idx) => {
      const deg = idx * 15 - 90;
      const rad = (deg * Math.PI) / 180;
      const tx = cx + Math.cos(rad) * 244;
      const ty = cy + Math.sin(rad) * 244;
      // Subtle radial divider hairline midway between runes
      const sepRad = ((deg + 7.5) * Math.PI) / 180;
      frameParts.push(
        `<line x1="${(cx + Math.cos(sepRad) * 226).toFixed(1)}" y1="${(cy + Math.sin(sepRad) * 226).toFixed(1)}" x2="${(cx + Math.cos(sepRad) * 262).toFixed(1)}" y2="${(cy + Math.sin(sepRad) * 262).toFixed(1)}" stroke="${theme.frameStroke}" stroke-width="0.55" opacity="0.32" />`,
        `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, 'Times New Roman', serif" font-size="16.5" font-weight="600" fill="${theme.ringText}" opacity="0.92" transform="rotate(${(deg + 90).toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${r.glyph}</text>`,
      );
    });
  } else if (frame === "wuxing_seal") {
    // High-Craft East × West Imperial Octagonal Bagua & Five-Element Seal
    const makeOct = (radius: number) =>
      Array.from({ length: 8 }, (_, i) => {
        const a = ((i * 45 + 22.5) * Math.PI) / 180;
        return `${(cx + Math.cos(a) * radius).toFixed(1)},${(cy + Math.sin(a) * radius).toFixed(1)}`;
      }).join(" ");

    frameParts.push(
      `<polygon points="${makeOct(262)}" fill="none" stroke="${theme.frameStroke}" stroke-width="1.45" opacity="0.88" />`,
      `<polygon points="${makeOct(254)}" fill="none" stroke="${theme.frameStroke}" stroke-width="0.65" opacity="0.55" />`,
      `<circle cx="${cx}" cy="${cy}" r="218" fill="none" stroke="${theme.frameStroke}" stroke-width="0.95" opacity="0.68" />`,
    );
    // 8 octagonal vertex corner micro-dots
    for (let i = 0; i < 8; i++) {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      frameParts.push(
        `<circle cx="${(cx + Math.cos(a) * 270).toFixed(1)}" cy="${(cy + Math.sin(a) * 270).toFixed(1)}" r="1.8" fill="${theme.frameStroke}" opacity="0.7" />`,
      );
    }
    const wuLabels: ElementName[] = ["火", "土", "金", "水", "木"];
    wuLabels.forEach((el, i) => {
      const a = ((i * 72 - 90) * Math.PI) / 180;
      const px = cx + Math.cos(a) * 238;
      const py = cy + Math.sin(a) * 238;
      frameParts.push(
        `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13.5" fill="${transparentBg ? theme.sealBg : theme.bgInner}" stroke="${theme.frameStroke}" stroke-width="1.05" />`,
        `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="none" stroke="${theme.frameStroke}" stroke-width="0.45" opacity="0.55" />`,
        `<text x="${px.toFixed(1)}" y="${(py + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="'Noto Serif TC', 'Songti TC', Georgia, serif" font-size="11.5" font-weight="700" fill="${theme.ringText}">${el}</text>`,
      );
    });
  }

  // Subtle editorial border & studio grain background when not transparent
  const bgMarkup = transparentBg
    ? ""
    : `<rect width="${size}" height="${size}" rx="28" fill="url(#bindruneStageBg)" />
  <rect width="${size}" height="${size}" rx="28" fill="url(#bindrunePaperGrain)" opacity="${theme.grainOpacity}" />
  <rect x="16" y="16" width="${size - 32}" height="${size - 32}" rx="20" fill="none" stroke="${theme.frameStroke}" stroke-width="0.75" opacity="0.22" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet">
  <defs>
    <radialGradient id="bindruneStageBg" cx="50%" cy="46%" r="68%">
      <stop offset="0%" stop-color="${theme.bgInner}" />
      <stop offset="100%" stop-color="${theme.bgOuter}" />
    </radialGradient>
    <linearGradient id="bindruneGoldGrad" gradientUnits="userSpaceOnUse" x1="120" y1="80" x2="480" y2="520">
      <stop offset="0%" stop-color="#fff4c4" />
      <stop offset="32%" stop-color="#e7bf6e" />
      <stop offset="68%" stop-color="#c9933c" />
      <stop offset="100%" stop-color="#9c6821" />
    </linearGradient>
    <linearGradient id="bindruneCinnabarGrad" gradientUnits="userSpaceOnUse" x1="140" y1="90" x2="460" y2="510">
      <stop offset="0%" stop-color="#c9352f" />
      <stop offset="50%" stop-color="#a8221e" />
      <stop offset="100%" stop-color="#7c1614" />
    </linearGradient>
    <linearGradient id="bindruneAstralGrad" gradientUnits="userSpaceOnUse" x1="100" y1="70" x2="500" y2="530">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="38%" stop-color="${accentHex}" />
      <stop offset="100%" stop-color="#b794f4" />
    </linearGradient>
    <filter id="bindrunePaperFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <pattern id="bindrunePaperGrain" width="140" height="140" patternUnits="userSpaceOnUse">
      <rect width="140" height="140" filter="url(#bindrunePaperFilter)" />
    </pattern>
    <filter id="bindruneGlow" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="3.4" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  ${bgMarkup}
  <g opacity="${theme.hairlineOpacity}">${underLayer.join("\n  ")}</g>
  <g>${frameParts.join("\n  ")}</g>
  <g ${theme.glow ? 'filter="url(#bindruneGlow)"' : ""}>
    ${mainParts.join("\n    ")}
    ${ornamentParts.join("\n    ")}
  </g>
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
      <stop offset="48%" stop-color="${bgMid}" />
      <stop offset="100%" stop-color="${bgBot}" />
    </linearGradient>
    <radialGradient id="wpAura" cx="50%" cy="46%" r="46%">
      <stop offset="0%" stop-color="${accentHex}" stop-opacity="${isLightTheme ? "0.11" : "0.22"}" />
      <stop offset="65%" stop-color="${accentHex}" stop-opacity="${isLightTheme ? "0.03" : "0.06"}" />
      <stop offset="100%" stop-color="${accentHex}" stop-opacity="0" />
    </radialGradient>
    <filter id="wpSealCarve">
      <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="2" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
    </filter>
  </defs>
  <rect width="1080" height="1920" fill="url(#wpBg)" />
  <rect width="1080" height="1920" fill="url(#wpAura)" />
  ${starDots}
  <!-- Luxury Editorial Double Hairline Border & Corner Filigree -->
  <rect x="44" y="44" width="992" height="1832" rx="40" fill="none" stroke="${accentHex}" stroke-opacity="0.32" stroke-width="1.4" />
  <rect x="58" y="58" width="964" height="1804" rx="32" fill="none" stroke="${accentHex}" stroke-opacity="0.16" stroke-width="0.9" />
  <line x1="540" y1="90" x2="540" y2="440" stroke="${accentHex}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="3 6" />
  <line x1="540" y1="1335" x2="540" y2="1388" stroke="${accentHex}" stroke-opacity="0.28" stroke-width="1" />

  <!-- Centered Bindrune Emblem (Clock-safe below y=480) -->
  <g transform="translate(140, 492) scale(1.3333)">
    ${innerSvg}
  </g>

  <!-- Inscription & East-West Seal Zone -->
  ${
    nameRunesText
      ? `<text x="540" y="1434" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="600" letter-spacing="14" fill="${accentHex}">${escapeXml(nameRunesText)}</text>
  <text x="540" y="1478" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="500" letter-spacing="8" fill="${textSub}">${escapeXml((latinName || "").toUpperCase())}</text>`
      : ""
  }

  <text x="540" y="1560" text-anchor="middle" font-family="'Noto Serif TC', 'Songti TC', Georgia, serif" font-size="38" font-weight="700" letter-spacing="6" fill="${textMain}">${escapeXml(title)}</text>
  <text x="540" y="1620" text-anchor="middle" font-family="'Noto Serif TC', 'Songti TC', Georgia, serif" font-size="23" font-weight="500" letter-spacing="2" fill="${textSub}">${escapeXml(mantra.slice(0, 28))}</text>
  ${
    mantra.length > 28
      ? `<text x="540" y="1656" text-anchor="middle" font-family="'Noto Serif TC', 'Songti TC', Georgia, serif" font-size="23" font-weight="500" letter-spacing="2" fill="${textSub}">${escapeXml(mantra.slice(28, 56))}</text>`
      : ""
  }

  <!-- Hand-Carved Eastern Cinnabar Seal Stamp (古法朱砂篆印) -->
  <g transform="translate(472, 1704)" filter="url(#wpSealCarve)">
    <rect x="0" y="0" width="136" height="48" rx="6" fill="#a8221e" opacity="0.94" />
    <rect x="4.5" y="4.5" width="127" height="39" rx="3.5" fill="none" stroke="#fce8d5" stroke-width="1.3" opacity="0.85" />
    <text x="68" y="31" text-anchor="middle" font-family="'Noto Serif TC', 'Songti TC', serif" font-size="21" font-weight="800" letter-spacing="4" fill="#fff7ed">${escapeXml(sealText)}</text>
  </g>
  <text x="540" y="1822" text-anchor="middle" font-family="Georgia, serif" font-size="16" letter-spacing="7" fill="${textSub}" opacity="0.58">MINGLI ATELIER · EAST × NORDIC EDITION</text>
</svg>`;
}

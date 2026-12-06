/**
 * Western Astrology Deep Classical & Modern Analysis Engine
 *
 * Synthesizes open-source GitHub astrology engines:
 * - mdnm/kaabalah (dignity.ts, reception.ts, lots.ts, firdaria.ts — Essential Dignities,
 *   Mutual Reception, Hellenistic Lots, Firdaria Planetary Periods, Planetary Joys)
 * - g-battaglia/kerykeion (Hemisphere/Quadrant emphasis, Lunar Phase, Aspect geometry)
 * - katelouie/stellium (Traditional Diurnal/Nocturnal Sect, Benefic/Malefic of Sect)
 * - 0xStarcat/circular-natal-horoscope-js & AstroChart (Aspect Matrix & Stellium/Pattern detection)
 */

import type { NatalAspect, NatalChartResult, NatalPlanetPosition } from "../types";
import { getZodiacEditorial } from "../data/editorialCommentaryDB";
import { CHART_RULER_HOUSE_DESC, describeArabicLotDetailed } from "../data/astroLotsAndHousesDB";

export type TraditionalPlanetKey =
  | "Sun"
  | "Moon"
  | "Mercury"
  | "Venus"
  | "Mars"
  | "Jupiter"
  | "Saturn";

const ZODIAC_ORDER = [
  "牡羊座",
  "金牛座",
  "雙子座",
  "巨蟹座",
  "獅子座",
  "處女座",
  "天秤座",
  "天蠍座",
  "射手座",
  "摩羯座",
  "水瓶座",
  "雙魚座",
] as const;

const ZODIAC_SYMBOLS = [
  "♈\uFE0E",
  "♉\uFE0E",
  "♊\uFE0E",
  "♋\uFE0E",
  "♌\uFE0E",
  "♍\uFE0E",
  "♎\uFE0E",
  "♏\uFE0E",
  "♐\uFE0E",
  "♑\uFE0E",
  "♒\uFE0E",
  "♓\uFE0E",
] as const;
const ZODIAC_ELEMENTS: ("火" | "土" | "風" | "水")[] = [
  "火", "土", "風", "水", "火", "土", "風", "水", "火", "土", "風", "水",
];

export const PLANET_ZH_NAME: Record<string, string> = {
  Sun: "太陽",
  Moon: "月亮",
  Mercury: "水星",
  Venus: "金星",
  Mars: "火星",
  Jupiter: "木星",
  Saturn: "土星",
  Uranus: "天王星",
  Neptune: "海王星",
  Pluto: "冥王星",
  NorthNode: "北交點",
  SouthNode: "南交點",
};

export const PLANET_SYMBOL: Record<string, string> = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀\uFE0E",
  Mars: "♂\uFE0E",
  Jupiter: "♃",
  Saturn: "♄",
  Uranus: "♅",
  Neptune: "♆",
  Pluto: "♇",
  NorthNode: "☊",
  SouthNode: "☋",
};

// Traditional 7-planet Domicile Rulers (mdnm/kaabalah dignity.ts)
export const TRADITIONAL_RULER_BY_SIGN: Record<string, TraditionalPlanetKey> = {
  牡羊座: "Mars",
  金牛座: "Venus",
  雙子座: "Mercury",
  巨蟹座: "Moon",
  獅子座: "Sun",
  處女座: "Mercury",
  天秤座: "Venus",
  天蠍座: "Mars",
  射手座: "Jupiter",
  摩羯座: "Saturn",
  水瓶座: "Saturn",
  雙魚座: "Jupiter",
};

// Traditional Exaltation Signs
const EXALTATION_SIGN: Record<TraditionalPlanetKey, string> = {
  Sun: "牡羊座",
  Moon: "金牛座",
  Mercury: "處女座",
  Venus: "雙魚座",
  Mars: "摩羯座",
  Jupiter: "巨蟹座",
  Saturn: "天秤座",
};

// Dorothean Triplicity Rulers (Day / Night)
const TRIPLICITY_RULERS: Record<"火" | "土" | "風" | "水", { day: TraditionalPlanetKey; night: TraditionalPlanetKey; part: TraditionalPlanetKey }> = {
  火: { day: "Sun", night: "Jupiter", part: "Saturn" },
  土: { day: "Venus", night: "Moon", part: "Mars" },
  風: { day: "Saturn", night: "Mercury", part: "Jupiter" },
  水: { day: "Venus", night: "Mars", part: "Moon" },
};

// Hellenistic Planetary Joys (House where each planet rejoices)
const PLANETARY_JOY_HOUSE: Record<TraditionalPlanetKey, number> = {
  Mercury: 1,
  Moon: 3,
  Venus: 5,
  Mars: 6,
  Sun: 9,
  Jupiter: 11,
  Saturn: 12,
};

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function oppositeSign(sign: string): string {
  const idx = ZODIAC_ORDER.indexOf(sign as (typeof ZODIAC_ORDER)[number]);
  if (idx < 0) return sign;
  return ZODIAC_ORDER[(idx + 6) % 12];
}

function lonToSignData(lon: number, ascSignIdx: number) {
  const n = norm360(lon);
  const idx = Math.floor(n / 30);
  const degree = Math.round((n % 30) * 10) / 10;
  const house = ((idx - ascSignIdx + 12) % 12) + 1;
  return {
    longitude: Math.round(n * 100) / 100,
    sign: ZODIAC_ORDER[idx],
    symbol: ZODIAC_SYMBOLS[idx],
    element: ZODIAC_ELEMENTS[idx],
    degree,
    house,
  };
}

export interface PlanetDignityReport {
  key: TraditionalPlanetKey;
  name: string;
  symbol: string;
  sign: string;
  house: number;
  statusTag: "入廟" | "旺相" | "三分" | "遊走" | "失勢" | "落陷";
  score: number;
  inSect: boolean;
  sectLabel: string;
  inJoy: boolean;
  dispositor: TraditionalPlanetKey;
  plainComment: string;
}

export interface MutualReceptionItem {
  planetA: TraditionalPlanetKey;
  planetB: TraditionalPlanetKey;
  label: string;
  insight: string;
}

export interface ArabicLotPoint {
  key: "fortune" | "spirit" | "eros" | "necessity";
  name: string;
  symbol: string;
  formula: string;
  longitude: number;
  sign: string;
  signSymbol: string;
  degree: number;
  house: number;
  meaning: string;
}

export interface ChartPatternItem {
  type: "大三角 Grand Trine" | "T 三角 T-Square" | "大十字 Grand Cross" | "群星聚焦 Stellium";
  planets: string[];
  tone: "harmony" | "tension" | "focus";
  headline: string;
  advice: string;
}

export interface FirdariaPeriodItem {
  planet: string;
  zhName: string;
  symbol: string;
  startAge: number;
  endAge: number;
  years: number;
  isCurrent: boolean;
  theme: string;
}

export interface AstroDeepAnalysis {
  sect: {
    type: "diurnal" | "nocturnal";
    label: string;
    sectLight: string;
    beneficOfSect: string;
    maleficContrary: string;
    summary: string;
  };
  chartRuler: {
    planetKey: TraditionalPlanetKey;
    planetName: string;
    sign: string;
    house: number;
    dignityTag: string;
    summary: string;
  };
  lunarPhase: {
    angle: number;
    name: string;
    archetype: string;
    insight: string;
  };
  hemispheres: {
    eastPct: number;
    westPct: number;
    southPct: number;
    northPct: number;
    verdict: string;
  };
  dignities: PlanetDignityReport[];
  dignityMap: Record<string, PlanetDignityReport>;
  finalDispositor: string | null;
  mutualReceptions: MutualReceptionItem[];
  lots: ArabicLotPoint[];
  patterns: ChartPatternItem[];
  firdaria: {
    sectLabel: string;
    currentMajor: FirdariaPeriodItem;
    currentSub: { planet: string; zhName: string; symbol: string } | null;
    timeline: FirdariaPeriodItem[];
  };
  masterCommentary: {
    archetypeHeadline: string;
    coreIdentity: string;
    careerAndWealth: string;
    tensionAndBreakthrough: string;
    timingGuidance: string;
  };
}

const FIRDARIA_THEMES: Record<string, string> = {
  Sun: "主權確立、名聲曝光、站上核心舞台與自信擴張期",
  Venus: "人際貴人、審美創意、情感滋養與資源變現和諧期",
  Mercury: "學習升級、溝通談判、寫作研發與商業敏捷拓展期",
  Moon: "內在安頓、家庭根基、大眾共鳴與直覺敏銳期",
  Saturn: "結構鍛造、長線護城河建立、責任承擔與去蕪存菁期",
  Jupiter: "格局放大、跨界遠行、導師提攜與豐盛機會擴張期",
  Mars: "果斷破局、競爭突圍、執行爆發與勇氣試煉期",
  NorthNode: "命運加速、走出舒適圈與關鍵際遇轉折期",
  SouthNode: "斷捨離沉澱、舊課題收尾與向內提純智慧期",
};

const DAY_FIRDARIA: { planet: string; years: number }[] = [
  { planet: "Sun", years: 10 },
  { planet: "Venus", years: 8 },
  { planet: "Mercury", years: 13 },
  { planet: "Moon", years: 9 },
  { planet: "Saturn", years: 11 },
  { planet: "Jupiter", years: 12 },
  { planet: "Mars", years: 7 },
  { planet: "NorthNode", years: 3 },
  { planet: "SouthNode", years: 2 },
];

const NIGHT_FIRDARIA: { planet: string; years: number }[] = [
  { planet: "Moon", years: 9 },
  { planet: "Saturn", years: 11 },
  { planet: "Jupiter", years: 12 },
  { planet: "Mars", years: 7 },
  { planet: "NorthNode", years: 3 },
  { planet: "SouthNode", years: 2 },
  { planet: "Sun", years: 10 },
  { planet: "Venus", years: 8 },
  { planet: "Mercury", years: 13 },
];

const CHALDEAN_SUB_ORDER = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];

function computeLunarPhase(sunLon: number, moonLon: number) {
  const angle = Math.round(norm360(moonLon - sunLon) * 10) / 10;
  if (angle < 45)
    return {
      angle,
      name: "新月相（New Moon）",
      archetype: "原初開創者",
      insight: "日月同頻直覺強大，天生帶著拓荒者視角，擅長從零開始點燃新想法，重點是把衝勁落實為長跑。",
    };
  if (angle < 90)
    return {
      angle,
      name: "眉月相（Crescent）",
      archetype: "破土建構者",
      insight: "在舊框架與新願景間尋找突破口，面對早期阻力反而越挫越勇，適合持續迭代打磨代表作。",
    };
  if (angle < 135)
    return {
      angle,
      name: "上弦月（First Quarter）",
      archetype: "危機行動家",
      insight: "天生具備「在壓力下做出果斷決策」的破局力，不怕衝突與轉折，越關鍵的時刻越能展現領導膽識。",
    };
  if (angle < 180)
    return {
      angle,
      name: "盈凸月（Gibbous）",
      archetype: "精煉分析師",
      insight: "追求極致細節與意義感，擅長把半成品打磨至完美，但要避免過度完美主義而延誤上線時機。",
    };
  if (angle < 225)
    return {
      angle,
      name: "滿月相（Full Moon）",
      archetype: "關係與視野放大鏡",
      insight: "日月對望帶來高度客觀視野與強烈人際共鳴，能同時看見事情正反兩面，在合作與公眾表達上極具魅力。",
    };
  if (angle < 270)
    return {
      angle,
      name: "虧凸月（Disseminating）",
      archetype: "智慧傳播者",
      insight: "天生具備教學、分享與影響人群的天賦，擅長把複雜知識轉譯為啟發他人的洞見或內容品牌。",
    };
  if (angle < 315)
    return {
      angle,
      name: "下弦月（Last Quarter）",
      archetype: "體制革新者",
      insight: "對過時規則極為敏銳，擅長拆解舊架構、提出反共識改革方案，是獨立思想者與策略重組專家。",
    };
  return {
    angle,
    name: "殘月相（Balsamic）",
    archetype: "深層預見者",
    insight: "直覺與靈性洞察力深厚，常比市場早一步嗅到週期轉折，適合策略幕僚、深層研究與跨時代遠見佈局。",
  };
}

export function buildAstroDeepAnalysis(
  chart: NatalChartResult,
  currentAge = 30
): AstroDeepAnalysis {
  const ascIdx = Math.max(0, ZODIAC_ORDER.indexOf(chart.ascendantSign as (typeof ZODIAC_ORDER)[number]));
  const ascLon = norm360(ascIdx * 30 + chart.ascendantDegree);

  const planetByKey = new Map<string, NatalPlanetPosition>();
  for (const p of chart.planets) planetByKey.set(p.key, p);

  const sun = planetByKey.get("Sun") || chart.planets[0];
  const moon = planetByKey.get("Moon") || chart.planets[1];
  const venus = planetByKey.get("Venus");

  // 1. Hellenistic Sect (Sun above horizon Houses 7-12 = Diurnal; below Houses 1-6 = Nocturnal)
  const isDiurnal = sun.house >= 7 && sun.house <= 12;
  const sect = isDiurnal
    ? {
        type: "diurnal" as const,
        label: "日生盤（Diurnal Sect · 太陽在地平線上方）",
        sectLight: "☉ 太陽（主導光體）",
        beneficOfSect: "♃ 木星（最順遂大吉星）",
        maleficContrary: "♂ 火星（較易過熱須疏導）",
        summary:
          "太陽落於上半球（第 7–12 宮），屬於「日生盤」。命盤偏好理性展開、宏觀佈局與木星帶來的正向貴人擴張；火星能量較顯性易衝動，遇事以紀律與冷靜降溫最能化險為夷。",
      }
    : {
        type: "nocturnal" as const,
        label: "夜生盤（Nocturnal Sect · 太陽在地平線下方）",
        sectLight: "☽ 月亮（主導光體）",
        beneficOfSect: "♀ 金星（最順遂和諧吉星）",
        maleficContrary: "♄ 土星（壓力考驗感較強）",
        summary:
          "太陽落於下半球（第 1–6 宮），屬於「夜生盤」。命盤以月亮直覺、情感洞察與金星的人際審美資源為最強護城河；土星壓力考驗感較為明顯，宜採分段達標、穩紮穩打化解焦慮。",
      };

  // 2. Essential Dignities, Sect Condition & Planetary Joys for 7 Traditional Planets
  const tradKeys: TraditionalPlanetKey[] = [
    "Sun",
    "Moon",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
  ];

  const dignities: PlanetDignityReport[] = tradKeys.map((k) => {
    const p = planetByKey.get(k);
    const sign = p?.sign || "牡羊座";
    const house = p?.house || 1;
    const el = p?.signElement || "火";
    const ruler = TRADITIONAL_RULER_BY_SIGN[sign] || "Sun";
    const exaltSign = EXALTATION_SIGN[k];
    const fallSign = oppositeSign(exaltSign);
    const isDomicile = ruler === k;
    const isExalt = sign === exaltSign;
    const isDetriment =
      Object.entries(TRADITIONAL_RULER_BY_SIGN).some(
        ([s, r]) => r === k && oppositeSign(s) === sign
      );
    const isFall = sign === fallSign;
    const trip = TRIPLICITY_RULERS[el];
    const isTriplicity =
      (isDiurnal && trip.day === k) || (!isDiurnal && trip.night === k) || trip.part === k;

    let statusTag: PlanetDignityReport["statusTag"] = "遊走";
    let score = 0;
    if (isDomicile) {
      statusTag = "入廟";
      score += 5;
    } else if (isExalt) {
      statusTag = "旺相";
      score += 4;
    } else if (isDetriment) {
      statusTag = "失勢";
      score -= 5;
    } else if (isFall) {
      statusTag = "落陷";
      score -= 4;
    } else if (isTriplicity) {
      statusTag = "三分";
      score += 3;
    }
    if (isTriplicity && (isDomicile || isExalt)) score += 2;

    const inJoy = PLANETARY_JOY_HOUSE[k] === house;
    if (inJoy) score += 2;

    const inSect =
      k === "Mercury"
        ? true
        : isDiurnal
        ? k === "Sun" || k === "Jupiter" || k === "Saturn"
        : k === "Moon" || k === "Venus" || k === "Mars";

    const sectLabel = k === "Mercury" ? "中性雙棲" : inSect ? "得時順流" : "逆時磨練";

    const plainComment =
      statusTag === "入廟"
        ? `在自家主場發揮自如（+${score}），資源自主性與穩定度極高${inJoy ? "，且入喜樂宮事半功倍" : ""}。`
        : statusTag === "旺相"
        ? `如獲貴賓禮遇（+${score}），外在能見度與爆發表現特別突出${inJoy ? "，且入喜樂宮加持" : ""}。`
        : statusTag === "三分"
        ? `獲同象元素奧援（+${score}），在團隊協作與長期運作中展現穩健助力。`
        : statusTag === "失勢" || statusTag === "落陷"
        ? `處於非典型位置（${score}），無法靠慣性躺贏，反而容易鍛鍊出反共識的獨特破局能力；須靠定位星【${PLANET_ZH_NAME[ruler]}】協作接應。`
        : `能量中性靈活（${score}），表現高度仰賴定位星【${PLANET_ZH_NAME[ruler]}】與相位牽引${inJoy ? "（入喜樂宮加分）" : ""}。`;

    return {
      key: k,
      name: PLANET_ZH_NAME[k],
      symbol: PLANET_SYMBOL[k],
      sign,
      house,
      statusTag,
      score,
      inSect,
      sectLabel,
      inJoy,
      dispositor: ruler,
      plainComment,
    };
  });

  const dignityMap: Record<string, PlanetDignityReport> = Object.fromEntries(
    dignities.map((d) => [d.key, d])
  );

  // 3. Final Dispositor & Mutual Receptions (mdnm/kaabalah reception.ts)
  const mutualReceptions: MutualReceptionItem[] = [];
  for (let i = 0; i < dignities.length; i++) {
    for (let j = i + 1; j < dignities.length; j++) {
      const a = dignities[i];
      const b = dignities[j];
      if (a.dispositor === b.key && b.dispositor === a.key) {
        mutualReceptions.push({
          planetA: a.key,
          planetB: b.key,
          label: `${a.symbol}${a.name} ⇄ ${b.symbol}${b.name}（入廟互容）`,
          insight: `${a.name}（第${a.house}宮）與${b.name}（第${b.house}宮）彼此互為主人，即使原落位有壓力也能「互相接應支援」，遇到卡關時常有峰迴路轉的貴人解套！`,
        });
      }
    }
  }

  const domicilePlanets = dignities.filter((d) => d.statusTag === "入廟");
  let finalDispositor: string | null = null;
  if (domicilePlanets.length === 1) {
    finalDispositor = `${domicilePlanets[0].symbol}${domicilePlanets[0].name}（落${domicilePlanets[0].sign}・第${domicilePlanets[0].house}宮）`;
  } else if (domicilePlanets.length > 1) {
    finalDispositor = domicilePlanets.map((d) => `${d.symbol}${d.name}`).join(" × ") + "（雙核心主導）";
  }

  // 4. Chart Ruler (Ascendant Traditional Ruler)
  const chartRulerKey = TRADITIONAL_RULER_BY_SIGN[chart.ascendantSign] || "Mars";
  const crRep = dignityMap[chartRulerKey];
  const chartRulerHouse = crRep?.house || 1;
  const chartRuler = {
    planetKey: chartRulerKey,
    planetName: `${PLANET_SYMBOL[chartRulerKey]}${PLANET_ZH_NAME[chartRulerKey]}`,
    sign: crRep?.sign || chart.ascendantSign,
    house: chartRulerHouse,
    dignityTag: crRep?.statusTag || "遊走",
    summary: `上升${chart.ascendantSign}的古典命主星為【${PLANET_ZH_NAME[chartRulerKey]}】（${crRep?.sign}・${crRep?.statusTag}／${crRep?.sectLabel}）。${CHART_RULER_HOUSE_DESC[chartRulerHouse] || ""}`,
  };

  // 5. Hellenistic Lots / Arabic Parts (mdnm/kaabalah lots.ts + stellium)
  const fortuneLon = isDiurnal
    ? norm360(ascLon + moon.longitude - sun.longitude)
    : norm360(ascLon + sun.longitude - moon.longitude);
  const spiritLon = isDiurnal
    ? norm360(ascLon + sun.longitude - moon.longitude)
    : norm360(ascLon + moon.longitude - sun.longitude);
  const venusLon = venus ? venus.longitude : sun.longitude;
  const erosLon = isDiurnal
    ? norm360(ascLon + venusLon - spiritLon)
    : norm360(ascLon + spiritLon - venusLon);
  const mercuryLon = planetByKey.get("Mercury")?.longitude ?? sun.longitude;
  const necessityLon = isDiurnal
    ? norm360(ascLon + fortuneLon - mercuryLon)
    : norm360(ascLon + mercuryLon - fortuneLon);

  const fData = lonToSignData(fortuneLon, ascIdx);
  const sData = lonToSignData(spiritLon, ascIdx);
  const eData = lonToSignData(erosLon, ascIdx);
  const nData = lonToSignData(necessityLon, ascIdx);

  const lots: ArabicLotPoint[] = [
    {
      key: "fortune",
      name: "福點（Lot of Fortune）",
      symbol: "⊗",
      formula: isDiurnal ? "日生：ASC + ☽ − ☉" : "夜生：ASC + ☉ − ☽",
      longitude: fData.longitude,
      sign: fData.sign,
      signSymbol: fData.symbol,
      degree: fData.degree,
      house: fData.house,
      meaning: describeArabicLotDetailed("fortune", fData.sign, fData.element, fData.house),
    },
    {
      key: "spirit",
      name: "精神點（Lot of Spirit）",
      symbol: "⊙",
      formula: isDiurnal ? "日生：ASC + ☉ − ☽" : "夜生：ASC + ☽ − ☉",
      longitude: sData.longitude,
      sign: sData.sign,
      signSymbol: sData.symbol,
      degree: sData.degree,
      house: sData.house,
      meaning: describeArabicLotDetailed("spirit", sData.sign, sData.element, sData.house),
    },
    {
      key: "eros",
      name: "愛神點（Lot of Eros）",
      symbol: "♡",
      formula: isDiurnal ? "日生：ASC + ♀ − 精神點" : "夜生：ASC + 精神點 − ♀",
      longitude: eData.longitude,
      sign: eData.sign,
      signSymbol: eData.symbol,
      degree: eData.degree,
      house: eData.house,
      meaning: describeArabicLotDetailed("eros", eData.sign, eData.element, eData.house),
    },
    {
      key: "necessity",
      name: "宿命點（Lot of Necessity）",
      symbol: "⧗",
      formula: isDiurnal ? "日生：ASC + 福點 − ☿" : "夜生：ASC + ☿ − 福點",
      longitude: nData.longitude,
      sign: nData.sign,
      signSymbol: nData.symbol,
      degree: nData.degree,
      house: nData.house,
      meaning: describeArabicLotDetailed("necessity", nData.sign, nData.element, nData.house),
    },
  ];

  // 6. Lunar Phase & Hemisphere Emphasis (kerykeion)
  const lunarPhase = computeLunarPhase(sun.longitude, moon.longitude);

  const core10 = chart.planets.slice(0, 10);
  const eastCount = core10.filter((p) => [10, 11, 12, 1, 2, 3].includes(p.house)).length;
  const southCount = core10.filter((p) => p.house >= 7 && p.house <= 12).length;
  const eastPct = Math.round((eastCount / 10) * 100);
  const westPct = 100 - eastPct;
  const southPct = Math.round((southCount / 10) * 100);
  const northPct = 100 - southPct;

  const hemiEW =
    eastPct >= 60
      ? "東半球主導（高度自主開創、自己掌舵決策）"
      : westPct >= 60
      ? "西半球主導（擅長合夥借力、靠人際與平台槓桿放大成果）"
      : "東西均衡（獨立執行與團隊協作收放自如）";
  const hemiSN =
    southPct >= 60
      ? "南半球（上半球）重心偏高，人生主軸偏向公眾舞台、社會成就與外顯影響力"
      : northPct >= 60
      ? "北半球（下半球）重心偏高，注重深耕底層實力、家庭私領域與內在安全感"
      : "南北平衡，兼顧外在事業佈局與內在生活根基";
  const hemispheres = {
    eastPct,
    westPct,
    southPct,
    northPct,
    verdict: `${hemiEW}；${hemiSN}。`,
  };

  // 7. Aspect Patterns & Stellium Detection (Grand Trine, T-Square, Grand Cross, Stellium)
  const patterns: ChartPatternItem[] = [];

  // 7a. Stellium (>= 3 core planets in same sign or house)
  const signBuckets = new Map<string, NatalPlanetPosition[]>();
  for (const p of core10) {
    const arr = signBuckets.get(p.sign) || [];
    arr.push(p);
    signBuckets.set(p.sign, arr);
  }
  for (const [sign, list] of signBuckets.entries()) {
    if (list.length >= 3) {
      patterns.push({
        type: "群星聚焦 Stellium",
        planets: list.map((p) => `${p.symbol}${p.name}`),
        tone: "focus",
        headline: `【${sign}・第 ${list[0].house} 宮】聚集 ${list.length} 顆行星形成超級重力場`,
        advice: `你將大量生命籌碼集中在【${sign}（第 ${list[0].house} 宮）】領域，極易成為該賽道的專家或標竿；注意刻意保留對宮視角以免過度單一投入。`,
      });
    }
  }

  // Build adjacency helper from ALL major aspects (not just truncated top 12)
  const pairAspect = (a: NatalPlanetPosition, b: NatalPlanetPosition): "trine" | "square" | "opp" | null => {
    let diff = Math.abs(a.longitude - b.longitude);
    if (diff > 180) diff = 360 - diff;
    if (Math.abs(diff - 120) <= 7.5) return "trine";
    if (Math.abs(diff - 90) <= 7) return "square";
    if (Math.abs(diff - 180) <= 8) return "opp";
    return null;
  };

  // 7b. Grand Trine (A-B-C all trine)
  let foundTrine = false;
  for (let i = 0; i < core10.length && !foundTrine; i++) {
    for (let j = i + 1; j < core10.length && !foundTrine; j++) {
      if (pairAspect(core10[i], core10[j]) !== "trine") continue;
      for (let k = j + 1; k < core10.length; k++) {
        if (pairAspect(core10[i], core10[k]) === "trine" && pairAspect(core10[j], core10[k]) === "trine") {
          const el = core10[i].signElement;
          patterns.push({
            type: "大三角 Grand Trine",
            planets: [core10[i], core10[j], core10[k]].map((p) => `${p.symbol}${p.name}`),
            tone: "harmony",
            headline: `稀有【${el}象大三角】天賦保護罩（能量自給自足）`,
            advice: `三股行星形成無阻力的循環順流，代表你在${el}象相關領域擁有渾然天成的領悟力與貴人護航；唯一盲點是太順手而安於現狀，主動設定高標目標就能把天賦變現十倍。`,
          });
          foundTrine = true;
          break;
        }
      }
    }
  }

  // 7c. T-Square (A-B opp, C square both A and B)
  let foundTSquare = false;
  for (let i = 0; i < core10.length && !foundTSquare; i++) {
    for (let j = i + 1; j < core10.length && !foundTSquare; j++) {
      if (pairAspect(core10[i], core10[j]) !== "opp") continue;
      for (let k = 0; k < core10.length; k++) {
        if (k === i || k === j) continue;
        if (pairAspect(core10[i], core10[k]) === "square" && pairAspect(core10[j], core10[k]) === "square") {
          const apex = core10[k];
          const releaseSign = oppositeSign(apex.sign);
          const releaseHouse = ((apex.house + 5) % 12) + 1;
          patterns.push({
            type: "T 三角 T-Square",
            planets: [core10[i], core10[j], apex].map((p) => `${p.symbol}${p.name}`),
            tone: "tension",
            headline: `高驅動力【T 三角】格局 · 頂點壓力聚焦於 ${apex.symbol}${apex.name}（第 ${apex.house} 宮）`,
            advice: `對分拉扯全數匯聚到頂點【${apex.name}】，這正是你最強的成就推進引擎！最佳解壓出口在於頂點對宮【${releaseSign}・第 ${releaseHouse} 宮】的行動策略。`,
          });
          foundTSquare = true;
          break;
        }
      }
    }
  }

  // 8. Firdaria Planetary Periods (75-year cycle, mdnm/kaabalah firdaria.ts)
  const seq = isDiurnal ? DAY_FIRDARIA : NIGHT_FIRDARIA;
  const ageMod = ((Math.max(0, currentAge) % 75) + 75) % 75;
  let cursor = 0;
  const timeline: FirdariaPeriodItem[] = seq.map((entry) => {
    const startAge = cursor;
    const endAge = cursor + entry.years;
    cursor = endAge;
    const isCurrent = ageMod >= startAge && ageMod < endAge;
    return {
      planet: entry.planet,
      zhName: PLANET_ZH_NAME[entry.planet] || entry.planet,
      symbol: PLANET_SYMBOL[entry.planet] || "✦",
      startAge,
      endAge,
      years: entry.years,
      isCurrent,
      theme: FIRDARIA_THEMES[entry.planet] || "階段成長週期",
    };
  });
  const currentMajor = timeline.find((t) => t.isCurrent) || timeline[0];
  let currentSub: { planet: string; zhName: string; symbol: string } | null = null;
  if (currentMajor.planet !== "NorthNode" && currentMajor.planet !== "SouthNode") {
    const startIdx = CHALDEAN_SUB_ORDER.indexOf(currentMajor.planet);
    if (startIdx >= 0) {
      const elapsed = Math.max(0, ageMod - currentMajor.startAge);
      const subLen = currentMajor.years / 7;
      const subStep = Math.min(6, Math.floor(elapsed / subLen));
      const subPlanet = CHALDEAN_SUB_ORDER[(startIdx + subStep) % 7];
      currentSub = {
        planet: subPlanet,
        zhName: PLANET_ZH_NAME[subPlanet],
        symbol: PLANET_SYMBOL[subPlanet],
      };
    }
  }

  // 9. Comprehensive 4-Dimension Master Commentary
  const strongestDignity = [...dignities].sort((a, b) => b.score - a.score)[0];
  const tightestTension = chart.aspects.find((a) => a.nature === "張力");
  const tightestHarmony = chart.aspects.find((a) => a.nature === "和諧");
  const retroPlanets = chart.planets.filter((p) => p.name.includes("℞")).map((p) => p.name);

  const moonEd = getZodiacEditorial(chart.moonSign);
  const venusPlanet = chart.planets.find((p) => p.key === "Venus");
  const venusEd = getZodiacEditorial(venusPlanet?.sign || chart.sunSign);
  const weakestDignity = [...dignities].sort((a, b) => a.score - b.score)[0];

  const masterCommentary = {
    archetypeHeadline: `${sect.type === "diurnal" ? "日生" : "夜生"}${chart.sunSign} × ${lunarPhase.archetype}（命主${chartRuler.planetName}落第${chartRuler.house}宮）`,
    coreIdentity: `【優勢明牌】${chart.bigThreeSummary} 本命屬「${lunarPhase.name}」，${lunarPhase.insight} ${chartRuler.summary}${
      finalDispositor ? ` 全盤能量收束於定位核心【${finalDispositor}】，目標感集中。` : ""
    } 【結構硬傷】但月亮落【${chart.moonSign}】，${moonEd.moonTruth} 【直斷結論】你外在形象與內在情緒需求有明顯溫差，先把內在安全感安頓好，外在格局才會真正舒展。`,
    careerAndWealth: `【優勢明牌】天頂落【${chart.midheavenSign} ${chart.midheavenDegree}°】，精神點 ⊙ 落第 ${sData.house} 宮、福點 ⊗ 落第 ${fData.house} 宮；先天尊貴最強的【${strongestDignity.symbol}${strongestDignity.name}（${strongestDignity.statusTag}・第 ${strongestDignity.house} 宮）】${
      tightestHarmony
        ? `配【${tightestHarmony.planetA} ${tightestHarmony.type} ${tightestHarmony.planetB}（容許度 ${tightestHarmony.orb}°）】`
        : ""
    }是你最省力的核心武器。【結構代價】但尊貴偏弱的【${weakestDignity.symbol}${weakestDignity.name}（${weakestDignity.statusTag}・第 ${weakestDignity.house} 宮）】與金星【${venusPlanet?.sign || chart.sunSign}】提醒：${venusEd.venusTruth} 【直斷結論】把主攻火力集中在第 ${sData.house} 宮專業輸出，並從第 ${fData.house} 宮變現，切忌用短板去跟別人硬拚。`,
    tensionAndBreakthrough: `【結構張力】${
      tightestTension
        ? `全盤最真實的摩擦點落在【${tightestTension.planetA} ${tightestTension.type} ${tightestTension.planetB}（容許度 ${tightestTension.orb}°）】，${tightestTension.note}——這不是小毛病，而是你反覆卡關的慣性劇本。`
        : "全盤雖少劇烈刑沖，但反面代價就是容易因太順遂而缺乏危機感與跳出舒適圈的推力。"
    } 【逆行與宗派】${
      retroPlanets.length > 0
        ? `本命帶 ${retroPlanets.length} 顆逆行行星（${retroPlanets.join("、")}），好處是思想獨立不隨波逐流，壞處是前期常因猶豫內耗而慢半拍。`
        : "本命無逆行行星，好處是決斷快、行動直爽，壞處是容易少了二次複核就衝太快。"
    } 依${sect.type === "diurnal" ? "日生盤" : "夜生盤"}宗派法則，【${sect.maleficContrary}】是你最須設停損線的凶星破口。【直斷結論】與其幻想消除張力，不如把刑沖能量導入具挑戰性的高難度專案。`,
    timingGuidance: `【流運定調】依波斯古典「法達星限（Firdaria）」，實歲約 ${currentAge} 歲正行【${currentMajor.symbol}${currentMajor.zhName}主限（${currentMajor.startAge}–${currentMajor.endAge} 歲）】${
      currentSub ? `×【${currentSub.symbol}${currentSub.zhName}次限】` : ""
    }，主旋律為「${currentMajor.theme}」。【好壞對照】當令主星若落強宮即為順風放大期，若逢本命弱勢或逆行則意味著『先修內功、莫急收割』。【直斷結論】務必交叉比對下方希臘歲運與印度吠陀大運，三者同向才重倉加碼，方向分歧就先小步驗證。`,
  };

  return {
    sect,
    chartRuler,
    lunarPhase,
    hemispheres,
    dignities,
    dignityMap,
    finalDispositor,
    mutualReceptions,
    lots,
    patterns,
    firdaria: {
      sectLabel: sect.type === "diurnal" ? "日生盤法達序列（太陽起運）" : "夜生盤法達序列（月亮起運）",
      currentMajor,
      currentSub,
      timeline,
    },
    masterCommentary,
  };
}

/**
 * Helper to look up pairwise aspect between two planets for the classical Aspect Matrix Grid
 */
export function findPairAspect(
  aspects: NatalAspect[],
  pA: NatalPlanetPosition,
  pB: NatalPlanetPosition
): NatalAspect | null {
  const lblA = `${pA.symbol}${pA.name}`;
  const lblB = `${pB.symbol}${pB.name}`;
  return (
    aspects.find(
      (a) =>
        (a.planetA === lblA && a.planetB === lblB) ||
        (a.planetA === lblB && a.planetB === lblA)
    ) || null
  );
}

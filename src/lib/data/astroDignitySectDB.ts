/**
 * Classical Ptolemaic Essential Dignities (先天尊貴度：廟旺陷落),
 * Hellenistic Day/Night Sect (晝夜星盤) & Arabic Lots (希臘福點 / 精神點)
 *
 * Inspired by live verified open-source astrology repos:
 * - g-battaglia/kerykeion (★743)
 * - AstroDraw/AstroChart (★427)
 * - 0xStarcat/CircularNatalHoroscopeJS (★378)
 * - vedika-io/xalen-ephemeris
 */

import type { NatalChartResult } from "@/lib/types";

export type DignityStatus = "入廟 (Domicile)" | "入旺 (Exaltation)" | "失勢 (Detriment)" | "落陷 (Fall)" | "游走 (Peregrine)";

export interface PlanetDignityAudit {
  key: string;
  symbol: string;
  name: string;
  sign: string;
  house: number;
  status: DignityStatus;
  score: number; // +5, +4, 0, -4, -5
  tone: "jade" | "gold" | "cinnabar" | "indigo";
  plainMeaning: string;
}

export interface HellenisticLotReadout {
  name: string;
  nameEn: string;
  longitude: number;
  sign: string;
  degreeInSign: number;
  house: number;
  meaning: string;
}

export interface ClassicalAstroDignityReport {
  sect: "晝生盤 (Day Chart)" | "夜生盤 (Night Chart)";
  sectSummary: string;
  greatestBenefic: string;
  challengingMalefic: string;
  dignities: PlanetDignityAudit[];
  mutualReceptions: string[];
  lotOfFortune: HellenisticLotReadout;
  lotOfSpirit: HellenisticLotReadout;
}

const ZODIAC_ORDER = [
  "牡羊座", "金牛座", "雙子座", "巨蟹座", "獅子座", "處女座",
  "天秤座", "天蠍座", "射手座", "摩羯座", "水瓶座", "雙魚座",
] as const;

const SIGN_RULER: Record<string, string> = {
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

const DIGNITY_TABLE: Record<
  string,
  { domicile: string[]; exaltation: string; detriment: string[]; fall: string; zh: string }
> = {
  Sun: {
    domicile: ["獅子座"],
    exaltation: "牡羊座",
    detriment: ["水瓶座"],
    fall: "天秤座",
    zh: "太陽",
  },
  Moon: {
    domicile: ["巨蟹座"],
    exaltation: "金牛座",
    detriment: ["摩羯座"],
    fall: "天蠍座",
    zh: "月亮",
  },
  Mercury: {
    domicile: ["雙子座", "處女座"],
    exaltation: "處女座",
    detriment: ["射手座", "雙魚座"],
    fall: "雙魚座",
    zh: "水星",
  },
  Venus: {
    domicile: ["金牛座", "天秤座"],
    exaltation: "雙魚座",
    detriment: ["天蠍座", "牡羊座"],
    fall: "處女座",
    zh: "金星",
  },
  Mars: {
    domicile: ["牡羊座", "天蠍座"],
    exaltation: "摩羯座",
    detriment: ["天秤座", "金牛座"],
    fall: "巨蟹座",
    zh: "火星",
  },
  Jupiter: {
    domicile: ["射手座", "雙魚座"],
    exaltation: "巨蟹座",
    detriment: ["雙子座", "處女座"],
    fall: "摩羯座",
    zh: "木星",
  },
  Saturn: {
    domicile: ["摩羯座", "水瓶座"],
    exaltation: "天秤座",
    detriment: ["巨蟹座", "獅子座"],
    fall: "牡羊座",
    zh: "土星",
  },
};

const HOUSE_LOT_FOCUS: Record<number, string> = {
  1: "個人形象、身體能量與開創主體性",
  2: "個人現金流、資產積累與定價能力",
  3: "寫作傳播、短途移動、學習與同儕交流",
  4: "不動產、居家根基與家族底蘊",
  5: "創意作品、投資眼光、浪漫與舞台表現",
  6: "專業技術、日常系統、健康節律與服務口碑",
  7: "合夥結盟、親密伴侶與一對一高端客戶",
  8: "跨界融資、共同資產、心理洞察與資源整合",
  9: "遠行出海、高等教育、哲學出版與跨國視野",
  10: "社會聲望、事業高峰與權威公信力",
  11: "社群人脈、平台紅利、盟友與長期願景",
  12: "幕後策略、心靈修持、海外隱性資源與深度沉澱",
};

function norm360(d: number): number {
  return ((d % 360) + 360) % 360;
}

function buildLot(
  name: string,
  nameEn: string,
  lon: number,
  ascSignIdx: number,
  prefix: string
): HellenisticLotReadout {
  const norm = norm360(lon);
  const signIdx = Math.floor(norm / 30) % 12;
  const sign = ZODIAC_ORDER[signIdx];
  const degreeInSign = Math.round((norm % 30) * 10) / 10;
  const house = ((signIdx - ascSignIdx + 12) % 12) + 1;
  return {
    name,
    nameEn,
    longitude: Math.round(norm * 10) / 10,
    sign,
    degreeInSign,
    house,
    meaning: `${prefix}落於第 ${house} 宮（${sign}）：重點顯化於「${HOUSE_LOT_FOCUS[house]}」。`,
  };
}

export function evaluateClassicalAstroDignities(chart: NatalChartResult): ClassicalAstroDignityReport {
  const classical7 = chart.planets.filter((p) => Boolean(DIGNITY_TABLE[p.key]));
  const sun = chart.planets.find((p) => p.key === "Sun") || chart.planets[0];
  const moon = chart.planets.find((p) => p.key === "Moon") || chart.planets[1];

  // Hellenistic Sect: Sun in Houses 7..12 = above horizon (Day Chart); Houses 1..6 = below horizon (Night Chart)
  const isDayChart = sun ? sun.house >= 7 : true;
  const sect = isDayChart ? "晝生盤 (Day Chart)" : "夜生盤 (Night Chart)";
  const greatestBenefic = isDayChart ? "♃ 木星（晝生第一吉星）" : "♀︎ 金星（夜生第一吉星）";
  const challengingMalefic = isDayChart ? "♂︎ 火星（失時凶星・宜疏導急躁）" : "♄ 土星（失時凶星・宜防過度緊繃）";
  const sectSummary = isDayChart
    ? "太陽落於地平線上方（第 7–12 宮），屬晝生盤：太陽、木星、土星得時順遂，木星為最大貴人助力；火星較易顯露急躁衝動，行動前多留冷靜期即能化險為夷。"
    : "太陽落於地平線下方（第 1–6 宮），屬夜生盤：月亮、金星、火星得時有力，金星為最大福祿與人緣磁場；土星壓力感較明顯，適合用紀律與長期主義轉化考驗。";

  const dignities: PlanetDignityAudit[] = classical7.map((p) => {
    const rule = DIGNITY_TABLE[p.key];
    let status: DignityStatus = "游走 (Peregrine)";
    let score = 0;
    let tone: PlanetDignityAudit["tone"] = "indigo";
    let plainMeaning = "能量中性具高度可塑性，視相位與宮位引導而發揮。";

    if (rule.domicile.includes(p.sign)) {
      status = "入廟 (Domicile)";
      score = 5;
      tone = "jade";
      plainMeaning = "如回自家主場！能量最純粹自主，此星所掌領域天生具備高掌控力與穩定產出。";
    } else if (rule.exaltation === p.sign) {
      status = "入旺 (Exaltation)";
      score = 4;
      tone = "gold";
      plainMeaning = "如貴賓登高台！此星特質容易被看見與放大，極利建立亮眼聲譽與階段突破。";
    } else if (rule.detriment.includes(p.sign)) {
      status = "失勢 (Detriment)";
      score = -5;
      tone = "cinnabar";
      plainMeaning = "如客場作戰，傳統打法較吃力，須改用非典型創意或跨界思維反客為主。";
    } else if (rule.fall === p.sign) {
      status = "落陷 (Fall)";
      score = -4;
      tone = "cinnabar";
      plainMeaning = "早期較易在此課題感到受限或委屈，但經後天刻意修煉後往往形成最深厚的同理與韌性。";
    }

    return {
      key: p.key,
      symbol: p.symbol,
      name: p.name.replace("℞", ""),
      sign: p.sign,
      house: p.house,
      status,
      score,
      tone,
      plainMeaning,
    };
  });

  // Detect Classical Mutual Reception by Domicile (兩星互居對方入廟星座 -> 互容解救)
  const mutualReceptions: string[] = [];
  for (let i = 0; i < classical7.length; i++) {
    for (let j = i + 1; j < classical7.length; j++) {
      const a = classical7[i];
      const b = classical7[j];
      if (SIGN_RULER[a.sign] === b.key && SIGN_RULER[b.sign] === a.key && a.key !== b.key) {
        mutualReceptions.push(
          `${a.symbol}${a.name.replace("℞", "")}（${a.sign}）⇄ ${b.symbol}${b.name.replace("℞", "")}（${b.sign}）入廟互容：兩星互為後盾，逢張力能彼此解圍加分`
        );
      }
    }
  }

  const ascSignIdx = Math.max(0, ZODIAC_ORDER.indexOf(chart.ascendantSign as (typeof ZODIAC_ORDER)[number]));
  const ascLon = ascSignIdx * 30 + (chart.ascendantDegree || 0);
  const sunLon = sun?.longitude ?? 0;
  const moonLon = moon?.longitude ?? 0;

  // Authentic Hellenistic Lot Formulas:
  // Day:   Fortune = ASC + Moon - Sun, Spirit = ASC + Sun - Moon
  // Night: Fortune = ASC + Sun - Moon, Spirit = ASC + Moon - Sun
  const fortuneLon = isDayChart ? ascLon + moonLon - sunLon : ascLon + sunLon - moonLon;
  const spiritLon = isDayChart ? ascLon + sunLon - moonLon : ascLon + moonLon - sunLon;

  const lotOfFortune = buildLot(
    "希臘福點（財富與順流處）",
    "Lot of Fortune",
    fortuneLon,
    ascSignIdx,
    "物質資源與外部機遇"
  );
  const lotOfSpirit = buildLot(
    "希臘精神點（志業與天命處）",
    "Lot of Spirit",
    spiritLon,
    ascSignIdx,
    "主動志業與長線使命"
  );

  return {
    sect,
    sectSummary,
    greatestBenefic,
    challengingMalefic,
    dignities,
    mutualReceptions,
    lotOfFortune,
    lotOfSpirit,
  };
}

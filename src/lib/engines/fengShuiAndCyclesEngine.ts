import type {
  FengShuiAnnualPalace,
  FengShuiProfile,
  HellenisticProfection,
  NatalChartResult,
  NumerologyProfile,
  VedicNakshatraInfo,
} from "../types";
import {
  BAZHAI_KUA_8_DB,
  FLYING_STARS_9_DB,
  HELLENISTIC_PROFECTIONS_12_DB,
  LIFE_PATH_12_DB,
  PERSONAL_YEAR_9_DB,
  VEDIC_NAKSHATRAS_27_DB,
} from "../data/fengShuiAndCyclesDB";

// =============================================================================
// 1. 玄空流年九宮飛星 × 個人本命八宅命卦 (Xuan Kong Flying Stars + BaZhai MingGua)
//    Data sourced from Single Source of Truth: src/lib/data/fengShuiAndCyclesDB.ts
// =============================================================================

// Lo Shu 3x3 grid display order (Traditional Feng Shui South-Top orientation -> SE, S, SW / E, C, W / NE, N, NW)
const LOSHU_GRID_DEF: { dir: FengShuiAnnualPalace["direction"]; palaceName: string; baseNum: number }[] = [
  { dir: "東南", palaceName: "巽四宮", baseNum: 4 },
  { dir: "正南", palaceName: "離九宮", baseNum: 9 },
  { dir: "西南", palaceName: "坤二宮", baseNum: 2 },
  { dir: "正東", palaceName: "震三宮", baseNum: 3 },
  { dir: "中宮", palaceName: "中五宮", baseNum: 5 },
  { dir: "正西", palaceName: "兌七宮", baseNum: 7 },
  { dir: "東北", palaceName: "艮八宮", baseNum: 8 },
  { dir: "正北", palaceName: "坎一宮", baseNum: 1 },
  { dir: "西北", palaceName: "乾六宮", baseNum: 6 },
];

function reduceToSingleDigit(n: number): number {
  let c = Math.abs(Math.floor(n));
  while (c >= 10) {
    c = String(c)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0);
  }
  return c;
}

export function calculateFengShui(
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  gender: "male" | "female",
  targetYear: number
): FengShuiProfile {
  // Traditional LiChun (approx Feb 4) year boundary for MingGua
  const effectiveYear = birthMonth < 2 || (birthMonth === 2 && birthDay < 4) ? birthYear - 1 : birthYear;
  const sumDigits = reduceToSingleDigit(
    String(effectiveYear)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0)
  );
  let kua =
    gender === "male"
      ? ((11 - sumDigits - 1) % 9 + 9) % 9 + 1
      : ((sumDigits + 4 - 1) % 9 + 9) % 9 + 1;
  if (kua === 5) kua = gender === "male" ? 2 : 8;

  const meta = BAZHAI_KUA_8_DB[kua] || BAZHAI_KUA_8_DB[1];

  // Authentic Xuan Kong Annual Center Star: 1900=1, ..., 2024=3, 2025=2, 2026=1, 2027=9...
  const centerStar = ((10 - ((targetYear - 1900) % 9) - 1) % 9 + 9) % 9 + 1;

  // Forward Lo Shu flight: offset from center (5) -> palace star = ((centerStar + (baseNum - 5) - 1) % 9 + 9) % 9 + 1
  const palaces: FengShuiAnnualPalace[] = LOSHU_GRID_DEF.map((slot) => {
    const starNum = ((centerStar + (slot.baseNum - 5) - 1) % 9 + 9) % 9 + 1;
    const sm = FLYING_STARS_9_DB[starNum];
    const personalGood = meta.auspicious[slot.dir];
    const personalBad = meta.inauspicious[slot.dir];

    let personalMatch: FengShuiAnnualPalace["personalMatch"] = "中宮總樞";
    let personalNote = "住宅與辦公空間中心點，宜保持開闊整潔、氣流順暢。";
    if (personalGood) {
      personalMatch = sm.nature === "凶煞須化" ? "個人吉方・流年須化煞" : "雙吉疊旺（年度首選）";
      personalNote = `本命${meta.gua}【${personalGood.label}】：${personalGood.desc}`;
    } else if (personalBad) {
      personalMatch = sm.nature === "大吉旺星" || sm.nature === "吉星" ? "流年吉星・可借勢活用" : "雙重留意（宜靜守化煞）";
      personalNote = `本命${meta.gua}【${personalBad.label}】：${personalBad.desc}`;
    }

    return {
      direction: slot.dir,
      palaceName: slot.palaceName,
      starNumber: starNum,
      starName: sm.name,
      starElement: sm.element,
      nature: sm.nature,
      theme: sm.theme,
      remedy: sm.remedy,
      personalMatch,
      personalNote,
    };
  });

  const bestWealthDir =
    palaces.find((p) => p.starNumber === 9)?.direction ||
    palaces.find((p) => p.starNumber === 8)?.direction ||
    "東南";
  const bestStudyDir = palaces.find((p) => p.starNumber === 4)?.direction || "正東";
  const cautionFiveDir = palaces.find((p) => p.starNumber === 5)?.direction || "正南";

  return {
    targetYear,
    kuaNumber: kua,
    kuaName: meta.gua,
    kuaElement: meta.element,
    lifeGroup: meta.group,
    kuaTrait: meta.trait,
    centerStar,
    centerStarName: FLYING_STARS_9_DB[centerStar].name,
    bestDirections: Object.entries(meta.auspicious).map(([dir, info]) => ({
      direction: dir,
      label: info.label,
      desc: info.desc,
    })),
    annualHighlights: {
      topProsperityDir: `${bestWealthDir}（九紫當運大旺方）`,
      topWealthDir: `${palaces.find((p) => p.starNumber === 8)?.direction || "正東"}（八白正財方）`,
      topStudyDir: `${bestStudyDir}（四綠文昌智慧方）`,
      avoidFiveYellowDir: `${cautionFiveDir}（五黃煞方・宜靜忌動土）`,
    },
    palaces,
  };
}

// =============================================================================
// 2. 畢達哥拉斯生命靈數 × 流年數 (Pythagorean Numerology — Master 11/22/33)
// =============================================================================

function reduceMasterNumber(n: number): number {
  let c = Math.abs(Math.floor(n));
  while (c >= 10 && c !== 11 && c !== 22 && c !== 33) {
    c = String(c)
      .split("")
      .reduce((s, ch) => s + Number(ch), 0);
  }
  return c;
}

export function calculateNumerology(
  birthDate: string,
  targetYear: number
): NumerologyProfile {
  const [y, m, d] = birthDate.split("-").map(Number);
  const rawLife = `${y}${m}${d}`
    .split("")
    .reduce((s, ch) => s + (Number(ch) || 0), 0);
  const lifePathNumber = reduceMasterNumber(rawLife);
  const lpMeta =
    LIFE_PATH_12_DB[lifePathNumber] ||
    LIFE_PATH_12_DB[reduceToSingleDigit(lifePathNumber)] ||
    LIFE_PATH_12_DB[1];

  const rawPY = `${targetYear}${m}${d}`
    .split("")
    .reduce((s, ch) => s + (Number(ch) || 0), 0);
  const personalYearNumber = reduceToSingleDigit(rawPY) || 9;
  const pyMeta = PERSONAL_YEAR_9_DB[personalYearNumber] || PERSONAL_YEAR_9_DB[1];

  return {
    lifePathNumber,
    lifePathTitle: lpMeta.title,
    lifePathTrait: lpMeta.trait,
    lifePathAdvice: lpMeta.advice,
    personalYearNumber,
    personalYearTheme: pyMeta.theme,
    personalYearGuide: pyMeta.guide,
  };
}

// =============================================================================
// 3. 古典希臘占星歲運推進法 (Hellenistic Annual Profections)
//    & 印度占星 27 月宿 (Vedic Jyotish Nakshatra via Lahiri Ayanamsa)
// =============================================================================

const ZODIAC_ORDER = [
  "牡羊座", "金牛座", "雙子座", "巨蟹座", "獅子座", "處女座",
  "天秤座", "天蠍座", "射手座", "摩羯座", "水瓶座", "雙魚座",
];

const CLASSICAL_RULER: Record<string, string> = {
  牡羊座: "火星（行動開創）",
  金牛座: "金星（財富美感）",
  雙子座: "水星（溝通思維）",
  巨蟹座: "月亮（情感根基）",
  獅子座: "太陽（自我舞台）",
  處女座: "水星（精細執行）",
  天秤座: "金星（關係協商）",
  天蠍座: "火星（深度轉化）",
  射手座: "木星（遠景擴張）",
  摩羯座: "土星（結構擔當）",
  水瓶座: "土星（系統創新）",
  雙魚座: "木星（靈感慈悲）",
};

export function calculateAnnualProfection(
  birthYear: number,
  targetYear: number,
  ascendantSign: string
): HellenisticProfection {
  const age = Math.max(0, targetYear - birthYear);
  const activatedHouse = (age % 12) + 1;
  const ascIdx = Math.max(0, ZODIAC_ORDER.indexOf(ascendantSign));
  const profectedSign = ZODIAC_ORDER[(ascIdx + activatedHouse - 1) % 12];
  const timeLord = CLASSICAL_RULER[profectedSign] || "太陽";
  const info = HELLENISTIC_PROFECTIONS_12_DB[activatedHouse] || HELLENISTIC_PROFECTIONS_12_DB[1];

  return {
    age,
    activatedHouse,
    profectedSign,
    timeLord,
    theme: info.theme,
    plainGuide: info.plain,
  };
}

export function calculateVedicNakshatra(
  natalChart: NatalChartResult,
  birthYear: number
): VedicNakshatraInfo {
  const moonPos = natalChart.planets.find((p) => p.key === "moon");
  const tropicalMoonLon = moonPos?.longitude ?? 0;
  // Authentic Lahiri (Chitrapaksha) Ayanamsa approximation (~23.85° at J2000 + 50.29"/yr)
  const ayanamsa = 23.853 + (birthYear - 2000) * 0.013969;
  const siderealLon = ((tropicalMoonLon - ayanamsa) % 360 + 360) % 360;

  const span = 360 / 27; // 13.333333°
  const idx = Math.floor(siderealLon / span) % 27;
  const offsetInNak = siderealLon - idx * span;
  const pada = (Math.floor(offsetInNak / (span / 4)) % 4) + 1;
  const meta = VEDIC_NAKSHATRAS_27_DB[idx] || VEDIC_NAKSHATRAS_27_DB[0];

  return {
    index: idx + 1,
    nameZh: meta.nameZh,
    nameEn: meta.nameEn,
    pada,
    siderealMoonDeg: Number(siderealLon.toFixed(1)),
    ruler: meta.ruler,
    gift: meta.gift,
  };
}

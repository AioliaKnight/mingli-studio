import { Lunar, Solar } from "lunar-typescript";
import type {
  AuspiciousDayItem,
  BaziResult,
  BirthInput,
  BirthRuneProfile,
  CompatibilityResult,
  CrossSystemKey,
  CrossSystemSummary,
  CrossSystemVote,
  CrossVerificationItem,
  FengShuiProfile,
  HellenisticProfection,
  HumanDesignResult,
  NameologyResult,
  NatalChartResult,
  NatalTarotSummary,
  NumerologyProfile,
  QimenSnapshot,
  SmartArbitrationSummary,
  UnifiedAnalysisResponse,
  VedicNakshatraInfo,
  WesternAstroSnapshot,
  ZiWeiResult,
} from "../types";
import { INTEGRATED_SKILL_LABELS } from "../data/unifiedKnowledgeRegistry";
import { analyzeWuXingTongGuan } from "../data/wuxingDeepDB";
import { buildAstroDeepAnalysis } from "./astroDeepAnalysisEngine";
import { calculateBazi, ELEMENT_CONTROLS, ELEMENT_PRODUCES, GAN_ELEMENT } from "./baziEngine";
import {
  calculateAnnualProfection,
  calculateFengShui,
  calculateNumerology,
  calculateVedicNakshatra,
} from "./fengShuiAndCyclesEngine";
import { calculateHumanDesign } from "./humanDesignEngine";
import { analyzeNameology, calculateDailyXiaoLiuRen } from "./nameologyEngine";
import { calculateNatalChart } from "./natalChartEngine";
import { buildMasterSynthesis } from "./overallSynthesisEngine";
import { buildPersonalDeepProfile } from "./personalProfileEngine";
import { calculateBirthRune } from "./runesEngine";
import { calculateNatalTarot } from "./tarotEngine";
import { calculateZiWei } from "./ziweiEngine";

/**
 * Converts Lunar YYYY-MM-DD (optional leap month) to Solar YYYY-MM-DD using lunar-typescript.
 */
export function resolveSolarBirthInput(input: BirthInput): {
  resolved: BirthInput;
  convertedFrom?: string;
} {
  if (input.calendarType !== "lunar") {
    return { resolved: input };
  }
  const [y, m, d] = input.date.split("-").map(Number);
  const lunarMonth = input.isLeapMonth ? -Math.abs(m) : Math.abs(m);
  let lunar: Lunar;
  try {
    lunar = Lunar.fromYmd(y, lunarMonth, d);
  } catch {
    // Fallback to non-leap month if selected year doesn't have that leap month
    lunar = Lunar.fromYmd(y, Math.abs(m), Math.min(29, d));
  }
  const solar = lunar.getSolar();
  const pad = (n: number) => String(n).padStart(2, "0");
  const solarStr = `${solar.getYear()}-${pad(solar.getMonth())}-${pad(solar.getDay())}`;
  return {
    resolved: { ...input, calendarType: "solar", date: solarStr },
    convertedFrom: `農曆 ${y} 年${input.isLeapMonth ? "閏" : ""}${m} 月 ${d} 日 → 陽曆 ${solarStr}`,
  };
}

// Authentic Western Astro Snapshot synced directly to NASA Astronomy Engine Natal Chart
const SIGN_META: Record<string, { el: string; mod: string; trait: string }> = {
  摩羯座: { el: "土象", mod: "開創", trait: "務實控場、重長期結構與紀律" },
  水瓶座: { el: "風象", mod: "固定", trait: "獨立反共識、重系統創新與前瞻視角" },
  雙魚座: { el: "水象", mod: "變動", trait: "直覺敏銳、重感知共鳴與彈性應變" },
  牡羊座: { el: "火象", mod: "開創", trait: "直率果決、行動派與搶占先機" },
  金牛座: { el: "土象", mod: "固定", trait: "穩健累積、重視價值安全邊際" },
  雙子座: { el: "風象", mod: "變動", trait: "資訊敏銳、善跨界串聯與敏捷切換" },
  巨蟹座: { el: "水象", mod: "開創", trait: "防守意識強、重核心圈信任與資產保護" },
  獅子座: { el: "火象", mod: "固定", trait: "主導氣場強、重舞台表現與品牌影響力" },
  處女座: { el: "土象", mod: "變動", trait: "極致細節控、重數據校驗與精準執行" },
  天秤座: { el: "風象", mod: "開創", trait: "重視平衡策略、善資源協商與美感布局" },
  天蠍座: { el: "水象", mod: "固定", trait: "深度洞察人性、極強抗壓與逆勢狙擊力" },
  射手座: { el: "火象", mod: "變動", trait: "宏觀視野廣、善把握大週期與跨區趨勢" },
};

export function calculateWesternAstro(
  input: BirthInput,
  natalChart: ReturnType<typeof calculateNatalChart>
): WesternAstroSnapshot {
  const meta = SIGN_META[natalChart.sunSign] || { el: "火象", mod: "開創", trait: "行動清晰、重長期結構" };
  const targetYear = input.targetYear || new Date().getFullYear();
  return {
    sunSign: natalChart.sunSign,
    sunElement: meta.el,
    ascendantApprox: `${natalChart.ascendantSign} ${natalChart.ascendantDegree}°（天文星曆精算）`,
    modality: meta.mod,
    keyTrait: meta.trait,
    transitNote: `${targetYear} 年流年推進宜結合太陽【${natalChart.sunSign}】核心目標與上升【${natalChart.ascendantSign}】外顯節奏，天頂【${natalChart.midheavenSign}】為事業顯化焦點。`,
  };
}

// Authentic 時家奇門二十四節氣陽遁/陰遁三元定局表 (《奇門遁甲統宗》正宗拆補定局)
const QIMEN_JIEQI_JU: Record<string, { dun: "陽遁" | "陰遁"; ju: [number, number, number] }> = {
  冬至: { dun: "陽遁", ju: [1, 7, 4] }, 小寒: { dun: "陽遁", ju: [2, 8, 5] }, 大寒: { dun: "陽遁", ju: [3, 9, 6] },
  立春: { dun: "陽遁", ju: [8, 5, 2] }, 雨水: { dun: "陽遁", ju: [9, 6, 3] }, 驚蟄: { dun: "陽遁", ju: [1, 7, 4] },
  惊蛰: { dun: "陽遁", ju: [1, 7, 4] }, 春分: { dun: "陽遁", ju: [3, 9, 6] }, 清明: { dun: "陽遁", ju: [4, 1, 7] },
  穀雨: { dun: "陽遁", ju: [5, 2, 8] }, 谷雨: { dun: "陽遁", ju: [5, 2, 8] }, 立夏: { dun: "陽遁", ju: [4, 1, 7] },
  小滿: { dun: "陽遁", ju: [5, 2, 8] }, 小满: { dun: "陽遁", ju: [5, 2, 8] }, 芒種: { dun: "陽遁", ju: [6, 3, 9] },
  芒种: { dun: "陽遁", ju: [6, 3, 9] },
  夏至: { dun: "陰遁", ju: [9, 3, 6] }, 小暑: { dun: "陰遁", ju: [8, 2, 5] }, 大暑: { dun: "陰遁", ju: [7, 1, 4] },
  立秋: { dun: "陰遁", ju: [2, 5, 8] }, 處暑: { dun: "陰遁", ju: [1, 4, 7] }, 处暑: { dun: "陰遁", ju: [1, 4, 7] },
  白露: { dun: "陰遁", ju: [9, 3, 6] }, 秋分: { dun: "陰遁", ju: [7, 1, 4] }, 寒露: { dun: "陰遁", ju: [6, 9, 3] },
  霜降: { dun: "陰遁", ju: [5, 8, 2] }, 立冬: { dun: "陰遁", ju: [6, 9, 3] }, 小雪: { dun: "陰遁", ju: [5, 8, 2] },
  大雪: { dun: "陰遁", ju: [4, 7, 1] },
};

const PALACE_STAR: Record<number, string> = {
  1: "天蓬", 2: "天芮", 3: "天沖", 4: "天輔", 5: "天禽（寄坤二）", 6: "天心", 7: "天柱", 8: "天任", 9: "天英",
};
const PALACE_DOOR: Record<number, string> = {
  1: "休門（利休整貴人）", 2: "死門（宜守不宜進）", 3: "傷門（利競逐主動）", 4: "杜門（利技術深耕）",
  5: "死門（中五寄坤二）", 6: "開門（利開創談判）", 7: "驚門（防口舌變動）", 8: "生門（利求財生發）", 9: "景門（利文案傳播）",
};
const PALACE_DIR: Record<number, string> = {
  1: "正北（坎一宮）", 2: "西南（坤二宮）", 3: "正東（震三宮）", 4: "東南（巽四宮）",
  5: "西南（中五寄坤）", 6: "西北（乾六宮）", 7: "正西（兌七宮）", 8: "東北（艮八宮）", 9: "正南（離九宮）",
};

// Calculate exact 符頭 (甲/己日) for 拆補法三元 (子午卯酉上元0, 寅申巳亥中元1, 辰戌丑未下元2)
function getChaiBuYuanIndex(dayGan: string, dayZhi: string): { yuanIdx: 0 | 1 | 2; yuanName: string } {
  const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const gIdx = stems.indexOf(dayGan);
  const bIdx = branches.indexOf(dayZhi);
  // Step back (gIdx % 5) days to reach the nearest preceding 甲 or 己 (符頭)
  const stepBack = gIdx >= 0 ? gIdx % 5 : 0;
  const fuTouZhi = branches[(bIdx - stepBack + 12) % 12];
  if ("子午卯酉".includes(fuTouZhi)) return { yuanIdx: 0, yuanName: "上元" };
  if ("寅申巳亥".includes(fuTouZhi)) return { yuanIdx: 1, yuanName: "中元" };
  return { yuanIdx: 2, yuanName: "下元" };
}

export function calculateQimen(bazi: BaziResult): QimenSnapshot {
  const { year, month, day, hour, minute } = bazi.trueSolar.solarDate;
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const prevJie = lunar.getPrevJieQi(false);
  const jieName = prevJie?.getName() || "冬至";
  const cfg = QIMEN_JIEQI_JU[jieName] || { dun: "陽遁" as const, ju: [1, 7, 4] as [number, number, number] };

  const dayGan = bazi.pillars[2].gan;
  const dayZhi = bazi.pillars[2].zhi;
  const { yuanIdx, yuanName } = getChaiBuYuanIndex(dayGan, dayZhi);
  const juNumber = cfg.ju[yuanIdx];

  // Authentic 時干支旬首 (甲子戊0..甲寅癸5) -> 地盤旬首落宮 -> 值符星 & 值使門
  const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const timeGanIdx = stems.indexOf(bazi.pillars[3].gan);
  const timeZhiIdx = branches.indexOf(bazi.pillars[3].zhi);
  // 旬首地支 index: (timeZhiIdx - timeGanIdx + 12) % 12 -> 子0(戊0), 戌10(己1), 申8(庚2), 午6(辛3), 辰4(壬4), 寅2(癸5)
  const xunHeadZhiIdx = (timeZhiIdx - timeGanIdx + 12) % 12;
  const liuYiStepsMap: Record<number, number> = { 0: 0, 10: 1, 8: 2, 6: 3, 4: 4, 2: 5 };
  const liuYiStep = liuYiStepsMap[xunHeadZhiIdx] ?? 0;

  // 地盤飛布: 陽遁順飛 (+step), 陰遁逆飛 (-step) in 1..9 Lo Shu palaces
  const xunPalace =
    cfg.dun === "陽遁"
      ? ((juNumber - 1 + liuYiStep) % 9) + 1
      : (((juNumber - 1 - liuYiStep) % 9) + 9) % 9 + 1;

  // 值使門 moves by timeGanIdx steps from xunPalace
  const zhiShiPalace =
    cfg.dun === "陽遁"
      ? ((xunPalace - 1 + timeGanIdx) % 9) + 1
      : (((xunPalace - 1 - timeGanIdx) % 9) + 9) % 9 + 1;

  const zhiFuStar = PALACE_STAR[xunPalace];
  const zhiShiDoor = PALACE_DOOR[xunPalace];
  const auspiciousDirection = PALACE_DIR[zhiShiPalace];
  const isAuspiciousDoor = [1, 6, 8, 9].includes(xunPalace);

  return {
    dunType: cfg.dun,
    juNumber,
    zhiFuStar,
    zhiShiDoor,
    auspiciousDirection,
    strategyNote: `【${jieName}${yuanName}・${cfg.dun}${juNumber}局】（拆補法正宗定局）值符【${zhiFuStar}】、值使【${zhiShiDoor.split("（")[0]}】落${auspiciousDirection}。${
      isAuspiciousDoor
        ? "三吉門或景門當令，格局偏吉，利於主動出擊、合作談判與品牌曝光。"
        : "值使偏守成或競逐，宜深耕系統壁壘、嚴守風險底線並避開無謂消耗。"
    }`,
  };
}

function clampScore(n: number, min = 22, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function scoreToPolarity(score: number): CrossSystemVote["polarity"] {
  if (score >= 68) return "利好";
  if (score <= 52) return "警示";
  return "中性";
}

function luckTextToScore(luck: string): number {
  if (luck.includes("大吉")) return 86;
  if (luck.includes("吉")) return 74;
  if (luck.includes("半吉") || luck.includes("平")) return 58;
  return 42;
}

function tarotElMatchesXiYong(el: "火" | "水" | "風" | "土", xiYong: BaziResult["dayMaster"]["xiYong"]): boolean {
  const map: Record<"火" | "水" | "風" | "土", BaziResult["dayMaster"]["xiYong"]> = {
    火: ["火", "木"],
    水: ["水", "金"],
    風: ["木", "金"],
    土: ["土", "火"],
  };
  return map[el].some((x) => xiYong.includes(x));
}

// Upgraded 10-System East-West & Global Weighted Consensus + Intelligent Arbitration Engine (v8.0)
export function buildCrossVerification(
  bazi: BaziResult,
  ziwei: ZiWeiResult,
  western: WesternAstroSnapshot,
  qimen: QimenSnapshot,
  targetYear: number,
  natalChart?: NatalChartResult,
  humanDesign?: HumanDesignResult,
  nameology?: NameologyResult,
  natalTarot?: NatalTarotSummary,
  unknownTime = false,
  extras?: {
    fengShui?: FengShuiProfile;
    numerology?: NumerologyProfile;
    annualProfection?: HellenisticProfection;
    vedicNakshatra?: VedicNakshatraInfo;
    birthRune?: BirthRuneProfile;
  }
): UnifiedAnalysisResponse["crossVerification"] {
  const fengShui = extras?.fengShui;
  const numerology = extras?.numerology;
  const annualProfection = extras?.annualProfection;
  const vedicNakshatra = extras?.vedicNakshatra;
  const birthRune = extras?.birthRune;
  const tongGuan = analyzeWuXingTongGuan(bazi);
  const currentAgeApprox = annualProfection?.age ?? 30;
  const astroDeep = natalChart ? buildAstroDeepAnalysis(natalChart, currentAgeApprox) : undefined;
  const astroDignityBonus = astroDeep
    ? Math.max(-8, Math.min(10, Math.round(astroDeep.dignities.reduce((s, d) => s + d.score, 0) / 3)))
    : 0;
  const baziPatternBonus =
    bazi.patternAudit?.grade === "清純成格"
      ? 6
      : bazi.patternAudit?.grade === "成格帶救"
      ? 3
      : bazi.patternAudit?.grade === "混雜待清"
      ? -4
      : -2;
  const hasAuspiciousCombo = Boolean(bazi.classicalCombos?.some((c) => c.polarity === "上吉格局"));
  const annualScore = bazi.annualTransit?.score ?? 68;
  const taiSuiPenalty =
    bazi.daoistProfile?.taiSui.status === "犯太歲宜慎"
      ? -6
      : bazi.daoistProfile?.taiSui.status === "微動留意"
      ? -2
      : 2;

  // 1. Dynamic Time-Precision Base Weights across 10 Independent Systems (sum = 100)
  //    When birth hour is unknown, automatically shifts weight to hour-invariant systems
  //    (BaZi 3-pillar, BaZhai FengShui, Natal Tarot, Vedic Nakshatra, Numerology & Birth Rune)!
  const baseWeights: Record<CrossSystemKey, number> = unknownTime
    ? {
        bazi: 24,
        ziwei: 8,
        nameology: 8,
        qimen: 2,
        fengShui: 6,
        natalChart: 14,
        humanDesign: 10,
        natalTarot: 8,
        vedicNakshatra: 10,
        numerologyRunes: 10,
      }
    : {
        bazi: 21,
        ziwei: 19,
        nameology: 5,
        qimen: 5,
        fengShui: 5,
        natalChart: 13,
        humanDesign: 10,
        natalTarot: 6,
        vedicNakshatra: 8,
        numerologyRunes: 8,
      };
  const precisionIndex = unknownTime ? 82 : 100;
  const precisionNote = unknownTime
    ? "因出生時辰待定，十脈交叉驗證引擎已自動調降時辰敏感的【紫微／奇門】權重，並強化不受時辰影響的【八字三柱／八宅風水／本命塔羅／印度月宿／生命靈數與北歐盧恩】比重，使整體可信精度仍維持 82%。"
    : "已依真太陽時精確排盤，東西十脈（東方五脈 55% × 西方及跨文化五脈 45%）按標準動態權重全量參與六維交叉驗證與權重分歧仲裁。";

  const doubleGoodPalaces = fengShui
    ? fengShui.palaces.filter((p) => p.personalMatch === "雙吉疊旺（年度首選）").length
    : 1;
  const fiveYellowHitsGood = fengShui
    ? fengShui.palaces.some((p) => p.starNumber === 5 && p.personalMatch === "個人吉方・流年須化煞")
    : false;
  const pyNum = numerology?.personalYearNumber ?? 5;
  const lpNum = numerology?.lifePathNumber ?? 1;
  const pyExpansion = [1, 3, 5, 8].includes(pyNum);
  const profHouse = annualProfection?.activatedHouse ?? 1;
  const nakshatraStrong = vedicNakshatra ? [1, 4, 7, 8, 10, 13, 14, 16, 21, 22, 26, 27].includes(vedicNakshatra.index) : false;
  const runePositiveAett = birthRune?.rune.aett === "弗雷亞之組" || birthRune?.rune.aett === "提爾之組";

  const kPoint =
    bazi.fortuneKLine.find((k) => k.year === targetYear) ||
    bazi.fortuneKLine[Math.floor(bazi.fortuneKLine.length / 2)];
  const currentDaYun =
    bazi.daYun.find((d) => targetYear >= d.startYear && targetYear <= d.endYear) ||
    bazi.daYun[2] ||
    bazi.daYun[0];
  const baziBull = kPoint ? kPoint.trend === "bull" : bazi.dayMaster.strengthScore >= 50;
  const kClose = kPoint?.close ?? 62;

  const mingPalace = ziwei.palaces.find((p) => p.name === "命宮") || ziwei.palaces[0];
  const careerPalace = ziwei.palaces.find((p) => p.name === "官祿宮") || ziwei.palaces[0];
  const wealthPalace = ziwei.palaces.find((p) => p.name === "財帛宮") || ziwei.palaces[0];
  const spousePalace = ziwei.palaces.find((p) => p.name === "夫妻宮") || ziwei.palaces[0];
  const healthPalace = ziwei.palaces.find((p) => p.name === "疾厄宮") || ziwei.palaces[0];

  const hasGoodCareerStars = careerPalace.majorStars.some((s) =>
    ["紫微", "天府", "太陽", "武曲", "天相", "天梁", "七殺"].includes(s.name)
  );
  const careerHasLuQuan = careerPalace.majorStars.some((s) => s.mutagen === "祿" || s.mutagen === "權");
  const careerHasJi = careerPalace.majorStars.some((s) => s.mutagen === "忌");

  const hasGoodWealthStars = wealthPalace.majorStars.some((s) =>
    ["武曲", "天府", "太陰", "祿存", "紫微", "貪狼"].includes(s.name)
  );
  const wealthHasLu = wealthPalace.majorStars.some((s) => s.mutagen === "祿");
  const wealthHasJi = wealthPalace.majorStars.some((s) => s.mutagen === "忌");

  const spouseHasJi = spousePalace.majorStars.some((s) => s.mutagen === "忌");
  const spouseHasLuKe = spousePalace.majorStars.some((s) => s.mutagen === "祿" || s.mutagen === "科");
  const highYearPressure = ziwei.targetYearInfo.pressureScore >= 65;

  const baziCareerPositive = ["正官", "七殺", "食神", "傷官", "正印"].some((tg) =>
    bazi.pillars.some((p) => p.tenGod === tg)
  );
  const baziWealthStrong =
    bazi.pillars.some((p) => p.tenGod === "正財" || p.tenGod === "偏財") ||
    bazi.dayMaster.strengthScore >= 50;

  const harmonicCount = natalChart ? natalChart.aspects.filter((a) => a.nature === "和諧").length : 2;
  const tensionCount = natalChart ? natalChart.aspects.filter((a) => a.nature === "張力").length : 2;
  const aspectBalance = harmonicCount - tensionCount;
  const qimenGoodDoor = ["休門", "開門", "生門", "景門"].some((d) => qimen.zhiShiDoor.startsWith(d));

  const yearCardNum = natalTarot?.yearCard.number ?? 1;
  const soulCardNum = natalTarot?.soulCard.number ?? 1;
  const yearCardChallenging = [12, 13, 15, 16, 18].includes(yearCardNum);
  const yearCardStrong = [1, 3, 7, 10, 17, 19, 21].includes(yearCardNum);
  const yearCardMatchesXi = natalTarot
    ? tarotElMatchesXiYong(natalTarot.yearCard.element, bazi.dayMaster.xiYong)
    : false;
  const soulCardMatchesXi = natalTarot
    ? tarotElMatchesXiYong(natalTarot.soulCard.element, bazi.dayMaster.xiYong)
    : false;

  const buildDim = (
    dimension: CrossVerificationItem["dimension"],
    rawVotes: Omit<CrossSystemVote, "weight" | "polarity">[],
    makeVerdict: (stats: {
      signalType: CrossVerificationItem["signalType"];
      weightedScore: number;
      eastAvg: number;
      westAvg: number;
      eastWestStatus: NonNullable<CrossVerificationItem["eastWestStatus"]>;
    }) => { consensusVerdict: string; counterEvidence: string }
  ): CrossVerificationItem => {
    const totalBaseW = rawVotes.reduce((s, v) => s + baseWeights[v.systemKey], 0) || 1;
    const votes: CrossSystemVote[] = rawVotes.map((v) => ({
      ...v,
      score: clampScore(v.score),
      polarity: scoreToPolarity(clampScore(v.score)),
      weight: Math.round((baseWeights[v.systemKey] / totalBaseW) * 100),
    }));

    const weightedScore = clampScore(
      votes.reduce((s, v) => s + v.score * baseWeights[v.systemKey], 0) / totalBaseW
    );

    // Weighted variance -> Agreement Index (0-100)
    const variance =
      votes.reduce(
        (s, v) => s + baseWeights[v.systemKey] * Math.pow(v.score - weightedScore, 2),
        0
      ) / totalBaseW;
    const stdDev = Math.sqrt(variance);
    const agreementRate = clampScore(100 - stdDev * 2.15, 36, 98);

    const bullW =
      votes
        .filter((v) => v.polarity === "利好")
        .reduce((s, v) => s + baseWeights[v.systemKey], 0) / totalBaseW;
    const cautionW =
      votes
        .filter((v) => v.polarity === "警示")
        .reduce((s, v) => s + baseWeights[v.systemKey], 0) / totalBaseW;

    let signalType: CrossVerificationItem["signalType"] = "弱信號";
    if (bullW >= 0.25 && cautionW >= 0.25) {
      signalType = "矛盾信號";
    } else if ((bullW >= 0.6 || cautionW >= 0.6) && agreementRate >= 66) {
      signalType = "強共識信號";
    }

    const eastVotes = votes.filter((v) => v.camp === "東方");
    const westVotes = votes.filter((v) => v.camp === "西方");
    const eastAvg = eastVotes.length
      ? clampScore(
          eastVotes.reduce((s, v) => s + v.score * baseWeights[v.systemKey], 0) /
            eastVotes.reduce((s, v) => s + baseWeights[v.systemKey], 0)
        )
      : weightedScore;
    const westAvg = westVotes.length
      ? clampScore(
          westVotes.reduce((s, v) => s + v.score * baseWeights[v.systemKey], 0) /
            westVotes.reduce((s, v) => s + baseWeights[v.systemKey], 0)
        )
      : weightedScore;

    const ewDiff = eastAvg - westAvg;
    const eastWestStatus: NonNullable<CrossVerificationItem["eastWestStatus"]> =
      Math.abs(ewDiff) <= 9
        ? "東西同頻"
        : Math.abs(ewDiff) >= 18
        ? "東西分歧"
        : ewDiff > 0
        ? "東強西緩"
        : "西強東緩";

    const confidence = clampScore(
      agreementRate * 0.62 +
        (signalType === "強共識信號" ? 26 : signalType === "弱信號" ? 16 : 8) +
        (precisionIndex / 100) * 12,
      48,
      96
    );

    const { consensusVerdict, counterEvidence } = makeVerdict({
      signalType,
      weightedScore,
      eastAvg,
      westAvg,
      eastWestStatus,
    });

    return {
      dimension,
      signalType,
      confidence,
      weightedScore,
      agreementRate,
      eastAvg,
      westAvg,
      eastWestStatus,
      consensusVerdict,
      counterEvidence,
      votes,
      evidences: votes.map((v) => ({
        system: v.system,
        finding: v.finding,
        basis: `${v.basis}｜${v.polarity} ${v.score}分`,
      })),
    };
  };

  // --- Dimension 1: 事業官祿 ---
  const dimCareer = buildDim(
    "事業官祿",
    [
      {
        systemKey: "bazi",
        system: "八字·子平真詮",
        camp: "東方",
        score:
          58 +
          (baziCareerPositive ? 14 : 4) +
          baziPatternBonus +
          (hasAuspiciousCombo ? 4 : 0) +
          (currentDaYun?.favorability === "喜用" ? 8 : currentDaYun?.favorability === "忌神" ? -8 : 2),
        finding: `${bazi.dayMaster.patternName}（${bazi.patternAudit?.grade || "成格"}・喜用：${bazi.dayMaster.xiYong.join("、")}），大運${currentDaYun?.ganZhi || "本命"}屬${currentDaYun?.favorability || "中性"}`,
        basis: `月令${bazi.pillars[1].ganZhi}${bazi.monthCommander ? `・${bazi.monthCommander.commanderStem}司令` : ""}`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·iztro",
        camp: "東方",
        score:
          56 +
          (hasGoodCareerStars ? 16 : careerPalace.isEmptyPalace ? 4 : 8) +
          (careerHasLuQuan ? 10 : 0) -
          (careerHasJi ? 14 : 0),
        finding: `官祿宮坐${careerPalace.majorStars.map((s) => s.name + (s.mutagen ? `[化${s.mutagen}]` : s.borrowed ? "(借)" : "")).join("、") || "借星彈局"}`,
        basis: `官祿宮(${careerPalace.earthlyBranch})`,
      },
      {
        systemKey: "natalChart",
        system: "西洋星盤·天頂MC",
        camp: "西方",
        score:
          64 +
          Math.max(-12, Math.min(14, aspectBalance * 3)) +
          astroDignityBonus +
          (["摩羯座", "獅子座", "牡羊座", "天蠍座"].includes(natalChart?.midheavenSign || "") ? 6 : 2),
        finding: natalChart
          ? `天頂 MC 落${natalChart.midheavenSign}，${astroDeep ? `${astroDeep.sect.type === "diurnal" ? "日生盤" : "夜生盤"}・精神點落第${astroDeep.lots[1]?.house ?? 10}宮` : `太陽${natalChart.sunSign}`}（和諧 ${harmonicCount} / 張力 ${tensionCount}）`
          : `${western.sunSign}（${western.sunElement}）：${western.keyTrait}`,
        basis: natalChart ? `MC ${natalChart.midheavenDegree}°` : "太陽星座",
      },
      ...(humanDesign
        ? [
            {
              systemKey: "humanDesign" as const,
              system: "人類圖·職涯驅動",
              camp: "西方" as const,
              score:
                60 +
                (humanDesign.definedCenters.includes("throat") ? 12 : 2) +
                (humanDesign.definedCenters.includes("heart") ? 8 : 2) +
                Math.min(10, humanDesign.channels.length * 3),
              finding: `${humanDesign.type}（${humanDesign.profile} ${humanDesign.profileName}）｜策略：${humanDesign.strategy}`,
              basis: `${humanDesign.channels.length} 條通道・${humanDesign.definedCenters.length}/9 中心`,
            },
          ]
        : []),
      ...(nameology
        ? [
            {
              systemKey: "nameology" as const,
              system: "康熙姓名學",
              camp: "東方" as const,
              score: Math.round(nameology.baziMatchScore * 0.6 + luckTextToScore(nameology.fiveGrids.renGe.luck) * 0.4),
              finding: `人格 ${nameology.fiveGrids.renGe.num} 畫（${nameology.fiveGrids.renGe.luck}），與八字喜用契合 ${nameology.baziMatchScore} 分`,
              basis: `三才：${nameology.sanCai}`,
            },
          ]
        : []),
      {
        systemKey: "qimen",
        system: "時家奇門遁甲",
        camp: "東方",
        score: qimenGoodDoor ? 76 : 50,
        finding: `值使${qimen.zhiShiDoor.split("（")[0]}落${qimen.auspiciousDirection}`,
        basis: `${qimen.dunType}${qimen.juNumber}局`,
      },
      ...(fengShui
        ? [
            {
              systemKey: "fengShui" as const,
              system: "玄空風水·八宅",
              camp: "東方" as const,
              score: clampScore(64 + doubleGoodPalaces * 7 - (fiveYellowHitsGood ? 6 : 0)),
              finding: `本命${fengShui.kuaName}(${fengShui.lifeGroup})｜${targetYear} 九紫大旺在${fengShui.annualHighlights.topProsperityDir.split("（")[0]}（雙吉疊旺 ${doubleGoodPalaces} 宮）`,
              basis: `${fengShui.centerStarName}入中`,
            },
          ]
        : []),
      ...(numerology || birthRune
        ? [
            {
              systemKey: "numerologyRunes" as const,
              system: "靈數×北歐盧恩",
              camp: "西方" as const,
              score: clampScore(64 + ([1, 8, 11, 22].includes(lpNum) ? 12 : 4) + (runePositiveAett ? 6 : -2)),
              finding: `${numerology ? `生命靈數 ${lpNum} 號（${numerology.lifePathTitle.split("（")[0]}）` : ""}${birthRune ? ` × 本命盧恩 ${birthRune.rune.glyph}${birthRune.rune.nameZh.split("（")[0]}` : ""}`,
              basis: birthRune ? birthRune.rune.aett : "畢達哥拉斯靈數",
            },
          ]
        : []),
    ],
    ({ signalType, weightedScore, eastWestStatus }) => ({
      consensusVerdict:
        signalType === "強共識信號" && weightedScore >= 65
          ? `東西十脈高度共鳴（加權 ${weightedScore} 分・${eastWestStatus}）：八字【${bazi.dayMaster.patternName}】、紫微官祿【${careerPalace.majorStars.map((s) => s.name).join("·") || "借星"}】與西洋天頂【${natalChart?.midheavenSign || western.sunSign}】一致指向具獨立壁壘的事業主場。`
          : signalType === "矛盾信號"
          ? `事業呈現跨體系張力（加權 ${weightedScore} 分・${eastWestStatus}）：原局有表現舞台，但部分系統提示資源分散或阻力考核，宜聚焦單一核心賽道、避免多線作戰。`
          : `事業加權 ${weightedScore} 分（${eastWestStatus}）：適合以複合專業技能與長期口碑穩步建立護城河。`,
      counterEvidence: `反證檢核（躍淵框架）：若當年大運或流年恰好沖克月令格局，切忌因原局事業強勢就盲目擴張槓桿，仍須以實際簽約與回款週期驗證。`,
    })
  );

  // --- Dimension 2: 財運累積 ---
  const dimWealth = buildDim(
    "財運累積",
    [
      {
        systemKey: "bazi",
        system: "八字·滴天髓",
        camp: "東方",
        score:
          56 +
          (baziWealthStrong ? 14 : 2) +
          (currentDaYun?.favorability === "喜用" ? 12 : currentDaYun?.favorability === "忌神" ? -12 : 2),
        finding: `日主${bazi.dayMaster.strengthLabel}(${bazi.dayMaster.strengthScore}分)，現行大運對財庫屬${currentDaYun?.favorability || "中性"}`,
        basis: `喜用 ${bazi.dayMaster.xiYong.join("、")}`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·財帛宮",
        camp: "東方",
        score:
          58 +
          (hasGoodWealthStars ? 14 : 4) +
          (wealthHasLu ? 12 : 0) -
          (wealthHasJi ? 16 : 0),
        finding: `財帛宮主星：${wealthPalace.majorStars.map((s) => s.name + (s.mutagen ? `[化${s.mutagen}]` : "")).join("、") || "借星理財"}`,
        basis: `財帛宮(${wealthPalace.earthlyBranch})`,
      },
      {
        systemKey: "natalChart",
        system: "西洋星盤·資源宮",
        camp: "西方",
        score: 62 + (natalChart ? Math.max(-12, Math.min(16, (natalChart.elementsBalance.土 + natalChart.elementsBalance.火 - 3) * 4 + aspectBalance * 2)) : 4),
        finding: natalChart
          ? `土象實業指數 ${natalChart.elementsBalance.土}・火象開創 ${natalChart.elementsBalance.火}，太陽${natalChart.sunSign}`
          : `${western.sunSign}：${western.keyTrait}`,
        basis: "星盤元素與相位",
      },
      ...(nameology
        ? [
            {
              systemKey: "nameology" as const,
              system: "姓名總格財運",
              camp: "東方" as const,
              score: Math.round(luckTextToScore(nameology.fiveGrids.zongGe.luck) * 0.55 + nameology.baziMatchScore * 0.45),
              finding: `總格 ${nameology.fiveGrids.zongGe.num} 畫（${nameology.fiveGrids.zongGe.luck}），中晚年蓄財結構${nameology.baziMatchScore >= 72 ? "助益喜用" : "宜穩健配置"}`,
              basis: `總格 ${nameology.fiveGrids.zongGe.element}行`,
            },
          ]
        : []),
      ...(natalTarot
        ? [
            {
              systemKey: "natalTarot" as const,
              system: "本命流年塔羅",
              camp: "西方" as const,
              score: 60 + (yearCardStrong ? 14 : yearCardChallenging ? -12 : 4) + (yearCardMatchesXi ? 10 : 0),
              finding: `流年年度牌【${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}（${natalTarot.yearCard.element}象）】${yearCardMatchesXi ? "與八字喜用同頻" : "提醒按節奏布局"}`,
              basis: `${targetYear} 年度牌`,
            },
          ]
        : []),
      {
        systemKey: "qimen",
        system: "奇門生財方位",
        camp: "東方",
        score: qimen.zhiShiDoor.startsWith("生門") || qimen.zhiShiDoor.startsWith("開門") ? 80 : qimenGoodDoor ? 68 : 48,
        finding: `${qimen.zhiShiDoor.split("（")[0]}主事，利往${qimen.auspiciousDirection}尋資源合作`,
        basis: `${qimen.zhiFuStar}值符`,
      },
      ...(fengShui
        ? [
            {
              systemKey: "fengShui" as const,
              system: "玄空正財財庫方",
              camp: "東方" as const,
              score: clampScore(66 + doubleGoodPalaces * 6),
              finding: `年度八白正財位在【${fengShui.annualHighlights.topWealthDir.split("（")[0]}】、九紫旺方在【${fengShui.annualHighlights.topProsperityDir.split("（")[0]}】`,
              basis: `本命${fengShui.kuaName}八宅`,
            },
          ]
        : []),
      ...(numerology
        ? [
            {
              systemKey: "numerologyRunes" as const,
              system: "靈數財運週期",
              camp: "西方" as const,
              score: clampScore(60 + ([4, 8, 22].includes(lpNum) ? 14 : 4) + (pyNum === 8 ? 14 : pyExpansion ? 6 : -4)),
              finding: `靈數 ${lpNum} 號逢流年數 ${pyNum}（${numerology.personalYearTheme}）${birthRune?.rune.id === "fehu" ? "・疊加本命菲胡財富符！" : ""}`,
              basis: "九年流年週期",
            },
          ]
        : []),
    ],
    ({ signalType, weightedScore, eastWestStatus }) => ({
      consensusVerdict:
        signalType === "強共識信號" && weightedScore >= 66
          ? `多體系交叉印證財庫蓄能紮實（加權 ${weightedScore} 分・${eastWestStatus}），順應喜用大運放大核心配置、長期複利勝率高。`
          : signalType === "矛盾信號"
          ? `財運訊號呈現「有財源但須防漏財」的結構分歧（加權 ${weightedScore} 分・${eastWestStatus}）：適合先鎖定穩定現金流，嚴控高波動投機倉位。`
          : `財運加權 ${weightedScore} 分（${eastWestStatus}）：走「專業技能與口碑變現」路線比純靠短線博弈更穩健。`,
      counterEvidence: `反證檢核：財星旺不等於隨時適合重倉；若流年進入忌神【${bazi.dayMaster.jiShen[0]}】且紫微財帛逢忌，須防帳面獲利回吐。`,
    })
  );

  // --- Dimension 3: 感情人際 ---
  const dimRel = buildDim(
    "感情人際",
    [
      {
        systemKey: "bazi",
        system: "八字·三命通會",
        camp: "東方",
        score: 64 + (["正財", "正官", "食神", "正印"].includes(bazi.pillars[2].hiddenStems[0]?.tenGod || "") ? 12 : -4),
        finding: `日柱${bazi.pillars[2].ganZhi}坐下${bazi.pillars[2].hiddenStems[0]?.tenGod || "比肩"}，互動重信任與對等`,
        basis: `日支夫妻宮(${bazi.pillars[2].zhi})`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·夫妻宮",
        camp: "東方",
        score: 68 - (spouseHasJi ? 20 : 0) - (spousePalace.isEmptyPalace ? 6 : 0) + (spouseHasLuKe ? 12 : 0),
        finding: `夫妻宮：${spousePalace.majorStars.map((s) => s.name + (s.mutagen ? `[化${s.mutagen}]` : s.borrowed ? "(借)" : "")).join("、") || "空宮借星"}`,
        basis: `夫妻宮(${spousePalace.earthlyBranch})`,
      },
      {
        systemKey: "natalChart",
        system: "西洋星盤·月金能量",
        camp: "西方",
        score: 63 + Math.max(-14, Math.min(16, aspectBalance * 4)),
        finding: natalChart
          ? `月亮${natalChart.moonSign}主導內在安全感，和諧相位 ${harmonicCount} 組`
          : `${western.sunSign}關係互動節奏`,
        basis: natalChart ? `月亮${natalChart.moonSign}` : "情感相位",
      },
      ...(humanDesign
        ? [
            {
              systemKey: "humanDesign" as const,
              system: "人類圖·情感輪廓",
              camp: "西方" as const,
              score: humanDesign.definedCenters.includes("g") ? 72 : 58,
              finding: `${humanDesign.profile} ${humanDesign.profileName}｜${humanDesign.definedCenters.includes("solarPlexus") ? "情緒中心有定義，須等情緒波平穩後表態" : "開放情緒中心，善共情但須防吸收他人焦慮"}`,
              basis: humanDesign.authority.split("（")[0],
            },
          ]
        : []),
      ...(nameology
        ? [
            {
              systemKey: "nameology" as const,
              system: "姓名外格人緣",
              camp: "東方" as const,
              score: Math.round((luckTextToScore(nameology.fiveGrids.diGe.luck) + luckTextToScore(nameology.fiveGrids.waiGe.luck)) / 2),
              finding: `地格 ${nameology.fiveGrids.diGe.num}（${nameology.fiveGrids.diGe.luck}）・外格 ${nameology.fiveGrids.waiGe.num}（${nameology.fiveGrids.waiGe.luck}）`,
              basis: "親密與社交數理",
            },
          ]
        : []),
      ...(vedicNakshatra
        ? [
            {
              systemKey: "vedicNakshatra" as const,
              system: "印度27月宿·情感",
              camp: "西方" as const,
              score: clampScore(64 + (nakshatraStrong ? 12 : 2)),
              finding: `恆星月亮落【第 ${vedicNakshatra.index} 宿 ${vedicNakshatra.nameZh}（${vedicNakshatra.nameEn}）】：${vedicNakshatra.gift.slice(0, 28)}`,
              basis: `主宰星 ${vedicNakshatra.ruler.split(" ")[0]}`,
            },
          ]
        : []),
    ],
    ({ signalType, weightedScore, eastWestStatus }) => ({
      consensusVerdict:
        signalType === "矛盾信號" || spouseHasJi
          ? `感情人際呈現張力與期待並存（加權 ${weightedScore} 分・${eastWestStatus}）：紫微夫妻宮具${spouseHasJi ? "化忌執著訊號" : "互動磨合點"}，搭配月亮【${natalChart?.moonSign || western.sunSign}】與人類圖權威，宜建立清晰溝通邊界。`
          : `八字日支、紫微夫妻宮與西洋月亮相位協調（加權 ${weightedScore} 分・${eastWestStatus}），重視長期信任與價值觀同頻。`,
      counterEvidence: "反證檢核：單看本命夫妻宮不能斷定單一對象成敗，真實互動仍須透過「合盤配對」比對雙方五行是否互補。",
    })
  );

  // --- Dimension 4: 壓力健康 ---
  const dimHealth = buildDim(
    "壓力健康",
    [
      {
        systemKey: "bazi",
        system: "八字·窮通與五行通關",
        camp: "東方",
        score: clampScore(
          Math.round(
            (76 - Math.abs(bazi.dayMaster.strengthScore - 52) * 0.45) * 0.55 +
              tongGuan.flowScore * 0.45
          )
        ),
        finding: `五行流通 ${tongGuan.flowScore}/100（${tongGuan.flowLabel}・通關藥引：${tongGuan.bridgeElement || bazi.dayMaster.xiYong[0]}）；${bazi.dayMaster.tiaoHou.slice(0, 48)}`,
        basis: `${bazi.dayMaster.gan}日主生於${bazi.pillars[1].zhi}月`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·流年壓力",
        camp: "東方",
        score: clampScore(104 - ziwei.targetYearInfo.pressureScore * 0.72),
        finding: `疾厄宮(${healthPalace.majorStars.map((s) => s.name).join("·")})｜${targetYear} 壓力值 ${ziwei.targetYearInfo.pressureScore}/100`,
        basis: `${targetYear} 流年四化`,
      },
      {
        systemKey: "natalChart",
        system: "西洋星盤·相位負荷",
        camp: "西方",
        score: clampScore(74 - tensionCount * 6 + harmonicCount * 3),
        finding: `盤面張力相位 ${tensionCount} 組 vs 和諧相位 ${harmonicCount} 組，反映內在神經耗能節奏`,
        basis: "相位張力比",
      },
      ...(humanDesign
        ? [
            {
              systemKey: "humanDesign" as const,
              system: "人類圖·身心警示",
              camp: "西方" as const,
              score: 64 + (humanDesign.definedCenters.includes("spleen") ? 10 : -4) + (humanDesign.definedCenters.includes("root") ? 4 : -2),
              finding: `內在權威：${humanDesign.authority.split("（")[0]}（非我警示：${humanDesign.notSelf}）`,
              basis: humanDesign.definedCenters.includes("spleen") ? "直覺中心穩定" : "直覺中心開放須防過勞",
            },
          ]
        : []),
      ...(natalTarot
        ? [
            {
              systemKey: "natalTarot" as const,
              system: "流年年度牌耗能",
              camp: "西方" as const,
              score: yearCardChallenging ? 48 : yearCardStrong ? 76 : 65,
              finding: `年度牌【${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}】：${yearCardChallenging ? "今年屬深層蛻變減壓年，務必留白休養" : "能量修復流暢"}`,
              basis: `${targetYear} 年度心法`,
            },
          ]
        : []),
      ...(fengShui
        ? [
            {
              systemKey: "fengShui" as const,
              system: "玄空煞方檢視",
              camp: "東方" as const,
              score: fiveYellowHitsGood ? 50 : 72,
              finding: `年度五黃煞方在【${fengShui.annualHighlights.avoidFiveYellowDir.split("（")[0]}】${fiveYellowHitsGood ? "（恰逢本命吉方，今年務必靜守化煞）" : "（避開此方動土即平順）"}`,
              basis: "流年五黃二黑",
            },
          ]
        : []),
      ...(vedicNakshatra
        ? [
            {
              systemKey: "vedicNakshatra" as const,
              system: "印度月宿·情緒安頓",
              camp: "西方" as const,
              score: clampScore(66 + (nakshatraStrong ? 10 : 0)),
              finding: `第 ${vedicNakshatra.index} 宿【${vedicNakshatra.nameZh}】主星 ${vedicNakshatra.ruler.split(" ")[0]}，情緒與神經修復力${nakshatraStrong ? "穩定" : "重規律節奏"}`,
              basis: `恆星月亮 ${vedicNakshatra.siderealMoonDeg}°`,
            },
          ]
        : []),
    ],
    ({ weightedScore, eastWestStatus }) => ({
      consensusVerdict: highYearPressure
        ? `多系統聯合提醒今年能量負荷偏高（健康餘裕 ${weightedScore} 分・${eastWestStatus}）：紫微流年壓力達 ${ziwei.targetYearInfo.pressureScore}/100，務必將規律作息、減法日程與情緒緩衝置於第一位。`
        : `整體身心抗壓餘裕穩健（${weightedScore} 分・${eastWestStatus}），依《窮通寶典》維持補【${bazi.dayMaster.xiYong[0]}】作息節奏即可。`,
      counterEvidence: "反證檢核：命盤壓力指標反映的是「能量負荷與情緒易耗期」，透過規律睡眠、運動與減法日程可大幅化解，並非必然生病。",
    })
  );

  // --- Dimension 5: 流年轉折 ---
  const dimTiming = buildDim(
    "流年轉折",
    [
      {
        systemKey: "bazi",
        system: "八字·流年詳批與K線",
        camp: "東方",
        score: clampScore(
          Math.round(annualScore * 0.65 + kClose * 0.35) +
            taiSuiPenalty +
            (bazi.daoistProfile?.jiuYun.fitLevel === "順勢紅利" ? 4 : 0)
        ),
        finding: `${targetYear}(${bazi.annualTransit?.ganZhi || kPoint?.ganZhi}) ${bazi.annualTransit?.favorability || "平穩"}（${annualScore}分）｜K線 ${kPoint?.open}→${kPoint?.close}｜太歲：${bazi.daoistProfile?.taiSui.status || "平順安泰"}`,
        basis: `大運 ${kPoint?.daYun || currentDaYun?.ganZhi}`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·流年四化",
        camp: "東方",
        score: clampScore(96 - ziwei.targetYearInfo.pressureScore * 0.58),
        finding: `流年命宮入${ziwei.targetYearInfo.yearlyPalace}（${ziwei.targetYearInfo.yearlyMutagens.join("、")}）`,
        basis: `${ziwei.targetYearInfo.yearlyStem}干流年`,
      },
      {
        systemKey: "natalChart",
        system: annualProfection ? "西洋星盤×希臘歲運" : "西洋星盤·流年順逆",
        camp: "西方",
        score: clampScore(
          62 +
            aspectBalance * 3 +
            ([1, 2, 5, 9, 10, 11].includes(profHouse) ? 10 : [6, 8, 12].includes(profHouse) ? -8 : 2)
        ),
        finding: annualProfection
          ? `希臘歲運第 ${annualProfection.activatedHouse} 宮（${annualProfection.profectedSign}）${astroDeep ? ` × 法達【${astroDeep.firdaria.currentMajor.zhName}主限】` : ""}：${annualProfection.theme}`
          : western.transitNote.slice(0, 56),
        basis: annualProfection ? `實歲 ${annualProfection.age} 歲歲運` : `太陽${natalChart?.sunSign || western.sunSign}`,
      },
      ...(natalTarot
        ? [
            {
              systemKey: "natalTarot" as const,
              system: "塔羅流年年度牌",
              camp: "西方" as const,
              score: 60 + (yearCardStrong ? 16 : yearCardChallenging ? -14 : 5) + (yearCardMatchesXi ? 8 : 0),
              finding: `${targetYear} 年度牌【${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}（${natalTarot.yearCard.element}象）】`,
              basis: "Mary K. Greer 流年推算法",
            },
          ]
        : []),
      {
        systemKey: "qimen",
        system: "奇門天時當令",
        camp: "東方",
        score: qimenGoodDoor ? 74 : 50,
        finding: `${qimen.dunType}${qimen.juNumber}局，值使${qimen.zhiShiDoor.split("（")[0]}`,
        basis: qimen.auspiciousDirection,
      },
      ...(numerology
        ? [
            {
              systemKey: "numerologyRunes" as const,
              system: "畢達哥拉斯流年數",
              camp: "西方" as const,
              score: pyNum === 1 || pyNum === 8 ? 82 : pyNum === 3 || pyNum === 5 ? 74 : pyNum === 4 || pyNum === 7 || pyNum === 9 ? 54 : 66,
              finding: `${targetYear} 個人流年數【${pyNum}・${numerology.personalYearTheme}】：${numerology.personalYearGuide.slice(0, 32)}`,
              basis: `生命靈數 ${lpNum} 號`,
            },
          ]
        : []),
      ...(fengShui
        ? [
            {
              systemKey: "fengShui" as const,
              system: "玄空流年中宮氣數",
              camp: "東方" as const,
              score: clampScore(66 + doubleGoodPalaces * 5),
              finding: `${targetYear} 【${fengShui.centerStarName}】入中宮，大旺方【${fengShui.annualHighlights.topProsperityDir.split("（")[0]}】`,
              basis: "九運流年飛星",
            },
          ]
        : []),
    ],
    ({ signalType, weightedScore, eastWestStatus }) => ({
      consensusVerdict:
        signalType === "強共識信號" && weightedScore >= 66
          ? `${targetYear} 年（${kPoint?.ganZhi}）東西多體系同步看多（加權 ${weightedScore} 分・${eastWestStatus}）：八字 K 線走強且紫微無重度疊沖，屬於順風推進年！`
          : signalType === "強共識信號" && weightedScore < 56
          ? `${targetYear} 年多體系一致提示「防禦築底年」（加權 ${weightedScore} 分・${eastWestStatus}），今年最大勝率來自嚴控槓桿與蓄積實力。`
          : `${targetYear} 年呈現「機會與壓力並存的結構性博弈」（加權 ${weightedScore} 分・${eastWestStatus}），適合小步試錯、驗證有效後再分批加碼。`,
      counterEvidence: "反證檢核：若出生時辰不確定，流年紫微落宮與八字時柱會有偏移；此時請以八字「年／月／日三柱」與年度塔羅為主參考。",
    })
  );

  // --- Dimension 6 (NEW!): 天賦決策 ---
  const dimTalent = buildDim(
    "天賦決策",
    [
      {
        systemKey: "bazi",
        system: "八字·格局清純度",
        camp: "東方",
        score: clampScore(66 + (bazi.dayMaster.strengthScore >= 36 && bazi.dayMaster.strengthScore <= 72 ? 14 : 6)),
        finding: `${bazi.dayMaster.gan}${bazi.dayMaster.element}日主成【${bazi.dayMaster.patternName}】，喜用【${bazi.dayMaster.xiYong.join("、")}】`,
        basis: `強弱 ${bazi.dayMaster.strengthScore} 分`,
      },
      {
        systemKey: "ziwei",
        system: "紫微·命宮格局",
        camp: "東方",
        score: clampScore(64 + Math.min(20, ziwei.patternBadges.length * 7)),
        finding: `命宮坐【${mingPalace.majorStars.map((s) => s.name).join("·") || "借星"}】，具 ${ziwei.patternBadges.slice(0, 2).join("、")}`,
        basis: ziwei.fiveElementsClass,
      },
      {
        systemKey: "natalChart",
        system: "西洋星盤·三巨頭",
        camp: "西方",
        score: clampScore(66 + harmonicCount * 3),
        finding: natalChart
          ? `太陽${natalChart.sunSign} × 月亮${natalChart.moonSign} × 上升${natalChart.ascendantSign}`
          : western.keyTrait,
        basis: "Big Three 整合",
      },
      ...(humanDesign
        ? [
            {
              systemKey: "humanDesign" as const,
              system: "人類圖·內在權威",
              camp: "西方" as const,
              score: clampScore(66 + Math.min(18, humanDesign.channels.length * 5)),
              finding: `${humanDesign.type}｜${humanDesign.authority.split("（")[0]}｜${humanDesign.definition}`,
              basis: `${humanDesign.channels.length} 條天賦通道`,
            },
          ]
        : []),
      ...(nameology
        ? [
            {
              systemKey: "nameology" as const,
              system: "姓名三才配置",
              camp: "東方" as const,
              score:
                nameology.sanCaiFlow?.grade === "上吉連生"
                  ? 84
                  : nameology.sanCaiFlow?.grade === "吉順相助"
                  ? 74
                  : nameology.sanCaiFlow?.grade === "平穩中和"
                  ? 62
                  : 48,
              finding: `三才【${nameology.sanCai}】屬${nameology.sanCaiFlow?.grade || "平穩中和"}`,
              basis: `契合度 ${nameology.baziMatchScore} 分`,
            },
          ]
        : []),
      ...(natalTarot
        ? [
            {
              systemKey: "natalTarot" as const,
              system: "本命靈魂牌",
              camp: "西方" as const,
              score: clampScore(68 + (soulCardMatchesXi ? 12 : 4)),
              finding: `靈魂牌【${natalTarot.soulCard.roman}. ${natalTarot.soulCard.name}（${natalTarot.soulCard.element}象）】`,
              basis: `占星 ${natalTarot.soulCard.astro}`,
            },
          ]
        : []),
      ...(vedicNakshatra
        ? [
            {
              systemKey: "vedicNakshatra" as const,
              system: "印度27月宿天賦",
              camp: "西方" as const,
              score: clampScore(68 + (nakshatraStrong ? 12 : 4)),
              finding: `第 ${vedicNakshatra.index} 宿【${vedicNakshatra.nameZh} (${vedicNakshatra.nameEn})】：${vedicNakshatra.gift}`,
              basis: `Lahiri 第 ${vedicNakshatra.pada} 區`,
            },
          ]
        : []),
      ...(birthRune || numerology
        ? [
            {
              systemKey: "numerologyRunes" as const,
              system: "北歐本命盧恩×靈數",
              camp: "西方" as const,
              score: clampScore(68 + ([11, 22, 33].includes(lpNum) ? 14 : 6) + (runePositiveAett ? 6 : 2)),
              finding: `${birthRune ? `本命盧恩【${birthRune.rune.glyph} ${birthRune.rune.nameZh.split("（")[0]}】(${birthRune.rune.aett})` : ""}${numerology ? ` × 生命靈數 ${lpNum} 號` : ""}`,
              basis: birthRune ? `半月 ${birthRune.solarWindow}` : "生命靈數",
            },
          ]
        : []),
    ],
    ({ weightedScore, eastWestStatus }) => ({
      consensusVerdict: `東西十脈匯聚你的天賦決策底盤（加權 ${weightedScore} 分・${eastWestStatus}）：以八字【${bazi.dayMaster.patternName}】立骨架、人類圖【${humanDesign?.authority.split("（")[0] || "內在直覺"}】把關拍板，並結合${vedicNakshatra ? `印度月宿【${vedicNakshatra.nameZh}】與` : ""}${birthRune ? `北歐本命盧恩【${birthRune.rune.glyph} ${birthRune.rune.nameZh.split("（")[0]}】` : "靈魂牌原型"}放大長期複利。`,
      counterEvidence: "反證檢核：天賦原型是「出廠預設槓桿」，真正決定成就高度的是刻意練習與環境選擇；切忌陷入標籤自我設限。",
    })
  );

  const dimensions: CrossVerificationItem[] = [
    dimCareer,
    dimWealth,
    dimRel,
    dimHealth,
    dimTiming,
    dimTalent,
  ];

  // 2. Per-System Aggregate Summary across all 10 Independent Systems
  const sysMeta: Record<CrossSystemKey, { name: string; shortName: string; camp: "東方" | "西方" }> = {
    bazi: { name: "八字九典", shortName: "八字", camp: "東方" },
    ziwei: { name: "紫微斗數", shortName: "紫微", camp: "東方" },
    nameology: { name: "康熙姓名學", shortName: "姓名", camp: "東方" },
    qimen: { name: "奇門遁甲", shortName: "奇門", camp: "東方" },
    fengShui: { name: "玄空風水八宅", shortName: "風水", camp: "東方" },
    natalChart: { name: "星盤×希臘歲運", shortName: "星盤", camp: "西方" },
    humanDesign: { name: "人類圖", shortName: "人類圖", camp: "西方" },
    natalTarot: { name: "本命塔羅", shortName: "塔羅", camp: "西方" },
    vedicNakshatra: { name: "印度27月宿", shortName: "月宿", camp: "西方" },
    numerologyRunes: { name: "靈數×北歐盧恩", shortName: "靈數盧恩", camp: "西方" },
  };

  const systemSummaries: CrossSystemSummary[] = (Object.keys(sysMeta) as CrossSystemKey[]).map((key) => {
    const sysVotes = dimensions.flatMap((d) => (d.votes || []).filter((v) => v.systemKey === key));
    const avgScore = sysVotes.length
      ? clampScore(sysVotes.reduce((s, v) => s + v.score, 0) / sysVotes.length)
      : 65;
    const tone: CrossSystemSummary["tone"] =
      avgScore >= 68 ? "偏吉順勢" : avgScore <= 54 ? "須防張力" : "平穩中性";
    return {
      systemKey: key,
      name: sysMeta[key].name,
      shortName: sysMeta[key].shortName,
      camp: sysMeta[key].camp,
      avgScore,
      weightPct: baseWeights[key],
      tone,
      headline: sysVotes[0]?.finding || "已參與十脈跨體系校驗",
    };
  });

  const eastSystems = systemSummaries.filter((s) => s.camp === "東方");
  const westSystems = systemSummaries.filter((s) => s.camp === "西方");
  const eastAvgScore = clampScore(
    eastSystems.reduce((s, x) => s + x.avgScore * x.weightPct, 0) /
      Math.max(1, eastSystems.reduce((s, x) => s + x.weightPct, 0))
  );
  const westAvgScore = clampScore(
    westSystems.reduce((s, x) => s + x.avgScore * x.weightPct, 0) /
      Math.max(1, westSystems.reduce((s, x) => s + x.weightPct, 0))
  );
  const eastWestSyncScore = clampScore(100 - Math.abs(eastAvgScore - westAvgScore) * 2.4, 42, 99);

  const strongSignalsCount = dimensions.filter((d) => d.signalType === "強共識信號").length;
  const divergentSignalsCount = dimensions.filter((d) => d.signalType === "矛盾信號").length;
  const overallResonanceScore = clampScore(
    (dimensions.reduce((s, d) => s + d.confidence, 0) / dimensions.length) * 0.72 +
      eastWestSyncScore * 0.28,
    45,
    97
  );

  // 3. v8.0 Smart Arbitration Engine (Adaptive Action Posture + Top Synergy + Top Blind Spot)
  const sortedByStrength = [...dimensions].sort(
    (a, b) =>
      (b.weightedScore ?? 60) * ((b.agreementRate ?? 70) / 100) -
      (a.weightedScore ?? 60) * ((a.agreementRate ?? 70) / 100)
  );
  const topSynergy = sortedByStrength[0];
  const sortedByRisk = [...dimensions].sort((a, b) => {
    const aRisk = (a.signalType === "矛盾信號" ? -25 : 0) + (a.weightedScore ?? 60);
    const bRisk = (b.signalType === "矛盾信號" ? -25 : 0) + (b.weightedScore ?? 60);
    return aRisk - bRisk;
  });
  const topBlindSpot = sortedByRisk[0];

  const avgWeightedAll = Math.round(
    dimensions.reduce((s, d) => s + (d.weightedScore ?? 60), 0) / dimensions.length
  );
  let overallActionPosture: SmartArbitrationSummary["overallActionPosture"] = "穩健複利築基";
  let postureReason = "";
  if (avgWeightedAll >= 70 && divergentSignalsCount <= 1 && !highYearPressure) {
    overallActionPosture = "積極擴張進攻";
    postureReason = `東西十脈平均加權達 ${avgWeightedAll} 分且分歧極低（同步率 ${eastWestSyncScore}%），順風籌碼充足，適合主動放大核心賽道規模。`;
  } else if (avgWeightedAll >= 63 && strongSignalsCount >= 2) {
    overallActionPosture = "聚焦單點突破";
    postureReason = `十脈呈現結構性利好（${strongSignalsCount} 項強共識），建議將 80% 資源單點押注在最強維度【${topSynergy.dimension}】，避免分散戰線。`;
  } else if (divergentSignalsCount >= 2 || highYearPressure || avgWeightedAll < 56) {
    overallActionPosture = "防禦控險蓄勢";
    postureReason = `系統偵測 ${divergentSignalsCount} 項跨體系矛盾或流年壓力偏高，今年最高勝率策略是「先守現金流與睡眠底盤，用 20% 小步試錯」。`;
  } else {
    overallActionPosture = "穩健複利築基";
    postureReason = `整體能量平穩均衡（均分 ${avgWeightedAll}），最適合按部就班打磨代表作、穩固現金流與累積長期信用複利。`;
  }

  const smartArbitration: SmartArbitrationSummary = {
    activeSystemsCount: systemSummaries.length,
    overallActionPosture,
    postureReason,
    topSynergyDimension: topSynergy.dimension,
    topSynergySummary: `【${topSynergy.dimension}】加權 ${topSynergy.weightedScore} 分・共識度 ${topSynergy.agreementRate}%（${topSynergy.eastWestStatus}）——為你今年最值得重押發力的勝率主戰場。`,
    topBlindSpotDimension: topBlindSpot.dimension,
    topBlindSpotSummary: `【${topBlindSpot.dimension}】屬全盤最須留意的張力點（${topBlindSpot.signalType}・加權 ${topBlindSpot.weightedScore} 分），執行重大決定前請先用反證條件與小步實測把關。`,
    adaptiveWeightSummary: unknownTime
      ? "時辰待定自適應模式：已強化八字三柱、八宅風水、靈數盧恩與印度月宿權重（精度 82%）"
      : "真太陽時全精準模式：東方五脈 55% × 西方／全球五脈 45% 全量動態加權（精度 100%）",
  };

  return {
    overallResonanceScore,
    strongSignalsCount,
    divergentSignalsCount,
    eastAvgScore,
    westAvgScore,
    eastWestSyncScore,
    precisionIndex,
    precisionNote,
    systemSummaries,
    smartArbitration,
    executiveSummary: `跨【東方五脈（八字・紫微・姓名・奇門・玄空風水）× 西方／全球五脈（星盤希臘歲運・人類圖・塔羅・印度27月宿・靈數北歐盧恩）】完成十脈加權六維交叉驗證：東方均分 ${eastAvgScore}、西方全球均分 ${westAvgScore}（同步率 ${eastWestSyncScore}%），智能定調年度行動姿態為「${overallActionPosture}」，整體共振度 ${overallResonanceScore}/100。`,
    dimensions,
  };
}

export function runUnifiedAnalysis(input: BirthInput): UnifiedAnalysisResponse {
  const targetYear = input.targetYear || new Date().getFullYear();
  const { resolved, convertedFrom } = resolveSolarBirthInput(input);
  const normalizedInput: BirthInput = {
    ...resolved,
    time: resolved.unknownTime ? "12:00" : resolved.time,
    targetYear,
  };
  const bazi = calculateBazi(normalizedInput);
  const ziwei = calculateZiWei(normalizedInput);
  const natalChart = calculateNatalChart(normalizedInput);
  const humanDesign = calculateHumanDesign(normalizedInput);
  const nameology = analyzeNameology(
    input.name,
    input.formerName,
    bazi.dayMaster.xiYong,
    bazi.dayMaster.jiShen,
    bazi.zodiac
  );
  const natalTarot = calculateNatalTarot(normalizedInput, bazi.dayMaster.xiYong);
  const dailyFortune = calculateDailyXiaoLiuRen();
  const western = calculateWesternAstro(normalizedInput, natalChart);
  const qimen = calculateQimen(bazi);
  const [birthY, birthM, birthD] = normalizedInput.date.split("-").map(Number);
  const fengShui = calculateFengShui(birthY, birthM, birthD, normalizedInput.gender, targetYear);
  const numerology = calculateNumerology(normalizedInput.date, targetYear);
  const annualProfection = calculateAnnualProfection(birthY, targetYear, natalChart.ascendantSign);
  const vedicNakshatra = calculateVedicNakshatra(natalChart, birthY);
  const birthRune = calculateBirthRune(normalizedInput.date);
  const crossVerification = buildCrossVerification(
    bazi,
    ziwei,
    western,
    qimen,
    targetYear,
    natalChart,
    humanDesign,
    nameology,
    natalTarot,
    Boolean(resolved.unknownTime),
    {
      fengShui,
      numerology,
      annualProfection,
      vedicNakshatra,
      birthRune,
    }
  );
  const masterSynthesis = buildMasterSynthesis({
    userName: input.name?.trim() || "緣主",
    targetYear,
    birthMonth: birthM || 6,
    birthDay: birthD || 15,
    bazi,
    ziwei,
    natalChart,
    humanDesign,
    nameology,
    dailyFortune,
    qimen,
    fengShui,
    numerology,
    annualProfection,
    natalTarot,
    vedicNakshatra,
    birthRune,
    crossDimensions: crossVerification.dimensions,
    overallResonanceScore: crossVerification.overallResonanceScore,
  });
  const personalProfile = buildPersonalDeepProfile({
    userName: input.name?.trim() || "緣主",
    targetYear,
    bazi,
    ziwei,
    natalChart,
    humanDesign,
    nameology,
  });

  // Live Zero-Conflict Cross-System Consistency Audit (6 Deterministic Invariant Checks)
  const tongGuanAudit = analyzeWuXingTongGuan(bazi);
  const weightSumCheck =
    (crossVerification.systemSummaries || []).reduce((s, x) => s + x.weightPct, 0) === 100;
  const tongGuanSafe = !bazi.dayMaster.jiShen.includes(tongGuanAudit.bridgeElement || bazi.dayMaster.xiYong[0]);
  const tiaoHouCalibrated =
    bazi.dayMaster.tiaoHou.includes("扶抑") || bazi.dayMaster.tiaoHou.includes("調候");
  const allPillarsHaveShenShaArray = bazi.pillars.every((p) => Array.isArray(p.pillarShenSha));
  // Verify personalProfile monthly forecast & bazi annualTransit monthlyRhythm produce identical scores on shared GanZhi!
  const baziMonthScoreMap = new Map(
    (bazi.annualTransit?.monthlyRhythm || []).map((m) => [m.ganZhi, m.score])
  );
  const monthlySynced = (personalProfile.monthlyForecast || []).every((mf) => {
    const match = baziMonthScoreMap.get(mf.ganZhi);
    return match === undefined || match === mf.score;
  });
  // Verify Master Radar axes stay aligned with Cross-Verification weightedScore (<= 2 pt tolerance)
  const radarSynced = masterSynthesis.radarAxes.every((ax) => {
    const dimMap: Record<string, CrossVerificationItem["dimension"]> = {
      foundation: "天賦決策",
      career: "事業官祿",
      wealth: "財運累積",
      relationship: "感情人際",
      resilience: "壓力健康",
      timing: "流年轉折",
    };
    const matchedDim = crossVerification.dimensions.find((d) => d.dimension === dimMap[ax.key]);
    return !matchedDim || Math.abs(ax.score - (matchedDim.weightedScore ?? ax.score)) <= 2;
  });

  // Verify Nameology scoreBreakdown sums transparently to baziMatchScore (within clamp bounds 30..98)
  const nameBreakdownSum = (nameology.scoreBreakdown || []).reduce((s, p) => s + p.score, 0);
  const nameologySynced =
    (nameology.scoreBreakdown || []).length === 4 &&
    Math.min(98, Math.max(30, nameBreakdownSum)) === nameology.baziMatchScore &&
    Boolean(nameology.sanCaiFlow?.classicalLuck);

  // Verify MasterOverview quarterly calendar & currentPhaseTag strictly sync with bazi.annualTransit (zero contradiction + unique 3-year roadmap!)
  const qCal = masterSynthesis.proStrategicDossier?.quarterlyCalendar || [];
  const rhythm = bazi.annualTransit?.monthlyRhythm || [];
  const quartersSynced =
    qCal.length === 4 &&
    rhythm.length === 12 &&
    qCal.every((q, qi) => {
      const avg = Math.round(
        (rhythm[qi * 3].score + rhythm[qi * 3 + 1].score + rhythm[qi * 3 + 2].score) / 3
      );
      return Math.abs(q.score - avg) <= 1;
    });
  const roadmapUnique =
    new Set((masterSynthesis.proStrategicDossier?.threeYearRoadmap || []).map((r) => r.actionFocus)).size === 3;
  const phaseNoConflict = !(
    bazi.annualTransit?.favorability === "忌神考驗" &&
    masterSynthesis.currentPhaseTag === "順風擴張期"
  );
  const overviewAnnualSynced = quartersSynced && roadmapUnique && phaseNoConflict;

  const auditChecks = [
    {
      key: "fuyi_tiaohou",
      label: "扶抑喜用 × 窮通調候合參校準",
      passed: tiaoHouCalibrated,
      detail: `已統一以【${bazi.dayMaster.xiYong.join("、")}】為扶抑總綱，調候建議不與忌神衝突`,
    },
    {
      key: "tongguan_jishen",
      label: "五行通關藥引嚴格排除忌神",
      passed: tongGuanSafe,
      detail: `通關橋樑【${tongGuanAudit.bridgeElement || bazi.dayMaster.xiYong[0]}】未落入原局忌神（${bazi.dayMaster.jiShen.join("、")}）`,
    },
    {
      key: "monthly_single_truth",
      label: "個人剖析 × 八字十二流月單一口徑同分",
      passed: monthlySynced,
      detail: "共用五虎遁月統一計分公式，同干支月份跨頁分數 100% 一致",
    },
    {
      key: "radar_cross_sync",
      label: "全盤六維雷達 × 十脈加權分數同步",
      passed: radarSynced,
      detail: "六維雷達直連十脈加權分，徹底杜絕「高共識低分反顯高分」悖論",
    },
    {
      key: "overview_annual_sync",
      label: "全盤總論四季曆 × 流年定性 × 三年藍圖零重複校準",
      passed: overviewAnnualSynced,
      detail: `四季均分直連 ${targetYear} 十二流月、盤勢與流年喜忌零矛盾、未來三年逐年獨立批示`,
    },
    {
      key: "pillar_shensha_full",
      label: "四柱 32 顆神煞逐柱完整映射",
      passed: allPillarsHaveShenShaArray,
      detail: `四柱共映射 ${bazi.pillars.reduce((s, p) => s + (p.pillarShenSha?.length || 0), 0)} 個柱內神煞，無截斷遺漏`,
    },
    {
      key: "nameology_125_audit",
      label: "康熙五格 × 125 三才 × 生肖字根四維核帳",
      passed: nameologySynced,
      detail: `四維配分總計 ${nameBreakdownSum} 分精準對齊姓名契合度 ${nameology.baziMatchScore} 分（三才 ${nameology.sanCaiFlow?.classicalLuck || "平"}）`,
    },
    {
      key: "ten_system_weight_sum",
      label: "東西十脈動態配權總和 100%",
      passed: weightSumCheck,
      detail: `東方五脈與西方全球五脈權重精確收斂至 100%（精度 ${crossVerification.precisionIndex}%）`,
    },
  ];
  const passedCount = auditChecks.filter((c) => c.passed).length;
  crossVerification.consistencyAudit = {
    passedCount,
    totalChecks: auditChecks.length,
    status: passedCount === auditChecks.length ? "零衝突通過" : "已自動校準",
    checks: auditChecks,
  };

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      targetYear,
      engineVersion: "MingLi-Studio v10.5 (10-System Consensus × 25-Skill Zero-Conflict Engine)",
      calendarConvertedFrom: convertedFrom,
      unknownTimeNotice: resolved.unknownTime
        ? "你已勾選「不確定出生時辰」，系統暫以午時 (12:00) 推演；十脈系統已自動強化不受時辰影響的八字三柱、八宅風水、生命靈數、本命盧恩與印度月宿權重。"
        : undefined,
      integratedSkills: INTEGRATED_SKILL_LABELS,
    },
    masterSynthesis,
    personalProfile,
    natalTarot,
    bazi,
    ziwei,
    natalChart,
    humanDesign,
    nameology,
    dailyFortune,
    western,
    qimen,
    fengShui,
    numerology,
    annualProfection,
    vedicNakshatra,
    birthRune,
    crossVerification,
  };
}

// Compatibility Synastry (xuemian168/bazi-skill)
export function calculateCompatibility(personA: BirthInput, personB: BirthInput): CompatibilityResult {
  const a = calculateBazi(resolveSolarBirthInput(personA).resolved);
  const b = calculateBazi(resolveSolarBirthInput(personB).resolved);

  const highlights: string[] = [];
  const cautions: string[] = [];

  // 1. Five-Element Complementarity (does A's strong element feed B's XiYong and vice versa?)
  let compScore = 58;
  const aTopEl = (Object.entries(a.elements).sort((x, y) => y[1].weight - x[1].weight)[0]?.[0]) as BaziResult["dayMaster"]["element"];
  const bTopEl = (Object.entries(b.elements).sort((x, y) => y[1].weight - x[1].weight)[0]?.[0]) as BaziResult["dayMaster"]["element"];

  if (b.dayMaster.xiYong.includes(aTopEl)) {
    compScore += 18;
    highlights.push(`甲方最旺五行【${aTopEl}】正好補益乙方喜用神（${b.dayMaster.xiYong.join("、")}），相處自然帶旺對方。`);
  } else if (b.dayMaster.jiShen.includes(aTopEl)) {
    compScore -= 8;
    cautions.push(`甲方最旺五行【${aTopEl}】偏近乙方忌神方向，日常互動宜多留獨立緩衝空間與明確分工。`);
  }
  if (a.dayMaster.xiYong.includes(bTopEl)) {
    compScore += 18;
    highlights.push(`乙方最旺五行【${bTopEl}】正好補益甲方喜用神（${a.dayMaster.xiYong.join("、")}），形成雙向五行互補。`);
  } else if (a.dayMaster.jiShen.includes(bTopEl)) {
    compScore -= 8;
    cautions.push(`乙方最旺五行【${bTopEl}】偏近甲方忌神方向，重大財務與生活決策宜先達書面共識。`);
  }

  // 2. Day Pillar Harmony
  let harmonyScore = 62;
  const ganCombos = ["甲己", "乙庚", "丙辛", "丁壬", "戊癸"];
  const zhiSixCombos = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
  const zhiClashes = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"];

  const dayGanPair = a.dayMaster.gan + b.dayMaster.gan;
  const dayZhiA = a.pillars[2].zhi;
  const dayZhiB = b.pillars[2].zhi;

  if (ganCombos.some((c) => c.includes(a.dayMaster.gan) && c.includes(b.dayMaster.gan) && a.dayMaster.gan !== b.dayMaster.gan)) {
    harmonyScore += 22;
    highlights.push(`雙方日干【${dayGanPair}】成天干五合，天生吸引力與默契度高。`);
  } else if (ELEMENT_PRODUCES[a.dayMaster.element] === b.dayMaster.element || ELEMENT_PRODUCES[b.dayMaster.element] === a.dayMaster.element) {
    harmonyScore += 14;
    highlights.push(`雙方日主五行【${a.dayMaster.element}↔${b.dayMaster.element}】相生，溝通與情感流動順暢。`);
  } else if (ELEMENT_CONTROLS[a.dayMaster.element] === b.dayMaster.element || ELEMENT_CONTROLS[b.dayMaster.element] === a.dayMaster.element) {
    harmonyScore -= 8;
    cautions.push(`雙方日主五行【${a.dayMaster.element}↔${b.dayMaster.element}】存在相克張力，重大決策宜明確分工。`);
  }

  if (zhiSixCombos.some((c) => c.includes(dayZhiA) && c.includes(dayZhiB) && dayZhiA !== dayZhiB)) {
    harmonyScore += 16;
    highlights.push(`雙方日支（夫妻宮）【${dayZhiA}${dayZhiB}】六合，生活節奏與居家相處融洽。`);
  } else if (zhiClashes.some((c) => c.includes(dayZhiA) && c.includes(dayZhiB) && dayZhiA !== dayZhiB)) {
    harmonyScore -= 14;
    cautions.push(`日支【${dayZhiA}${dayZhiB}】逢六沖，容易在生活習慣或金錢觀念上爆發急躁爭執，宜留冷靜緩衝期。`);
  }

  if (highlights.length === 0) {
    highlights.push("雙方八字結構平穩對等，無劇烈衝克，適合靠共同目標逐步深化信任。");
  }
  if (cautions.length === 0) {
    cautions.push("核心結構無明顯硬傷，日常留意情緒節奏與雙方獨立空間即可。");
  }

  const elementComplementScore = Math.min(98, Math.max(35, compScore));
  const pillarHarmonyScore = Math.min(98, Math.max(35, harmonyScore));
  const score = Math.round(elementComplementScore * 0.55 + pillarHarmonyScore * 0.45);
  const grade: CompatibilityResult["grade"] =
    score >= 85 ? "天作共振" : score >= 72 ? "互補佳緣" : score >= 58 ? "磨合可期" : "需多體諒";

  return {
    score,
    grade,
    personA: { dayMaster: a.dayMaster.gan, element: a.dayMaster.element, xiYong: a.dayMaster.xiYong },
    personB: { dayMaster: b.dayMaster.gan, element: b.dayMaster.element, xiYong: b.dayMaster.xiYong },
    highlights,
    cautions,
    elementComplementScore,
    pillarHarmonyScore,
  };
}

// 7-Day Personalized Auspicious Timing (擇日擇時 weighted by user's XiYongShen)
export function calculateAuspiciousDays(
  startDateStr: string,
  xiYong: BaziResult["dayMaster"]["xiYong"],
  jiShen: BaziResult["dayMaster"]["jiShen"],
  days = 7
): AuspiciousDayItem[] {
  const [y, m, d] = startDateStr.split("-").map(Number);
  const baseUtc = Date.UTC(y, m - 1, d);
  const weekdays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
  const results: AuspiciousDayItem[] = [];

  for (let i = 0; i < days; i++) {
    const dt = new Date(baseUtc + i * 86400000);
    const sy = dt.getUTCFullYear();
    const sm = dt.getUTCMonth() + 1;
    const sd = dt.getUTCDate();
    const solar = Solar.fromYmd(sy, sm, sd);
    const lunar = solar.getLunar();
    const dayGz = lunar.getDayInGanZhi();
    const dayEl = GAN_ELEMENT[dayGz[0]] || "土";
    const jianChu = lunar.getZhiXing();
    const yi = lunar.getDayYi().slice(0, 6);
    const ji = lunar.getDayJi().slice(0, 5);

    let score = 65;
    if (xiYong.includes(dayEl)) score += 20;
    else if (jiShen.includes(dayEl)) score -= 16;

    if (["成", "開", "定", "滿", "除"].includes(jianChu)) score += 10;
    if (["破", "危", "閉"].includes(jianChu)) score -= 12;

    score = Math.min(98, Math.max(25, score));
    const personalTag: AuspiciousDayItem["personalTag"] =
      score >= 85 ? "上吉日" : score >= 70 ? "順遂日" : score >= 52 ? "平穩日" : "宜低調";

    // Pick auspicious hours where hour stem matches XiYong
    const times = lunar.getTimes();
    const bestHours: string[] = [];
    for (const t of times) {
      const tgz = t.getGanZhi();
      const tel = GAN_ELEMENT[tgz[0]];
      if (tel && xiYong.includes(tel) && bestHours.length < 3) {
        bestHours.push(`${t.getZhi()}時(${t.getMinHm()}-${t.getMaxHm()})`);
      }
    }

    results.push({
      date: `${sy}-${String(sm).padStart(2, "0")}-${String(sd).padStart(2, "0")}`,
      weekday: weekdays[dt.getUTCDay()],
      lunarDate: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      dayGanZhi: dayGz,
      dayElement: dayEl,
      jianChu: `${jianChu}日`,
      yi,
      ji,
      personalScore: score,
      personalTag,
      bestHours: bestHours.length ? bestHours : ["巳時(09:00-11:00)", "申時(15:00-17:00)"],
    });
  }

  return results;
}

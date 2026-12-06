import type { ElementName, MonthlyDomainScores } from "../types";
import { checkBranchPair, TEN_GOD_ANNUAL_DB } from "../data/annualNarrativeDB";

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

const GAN_EL: Record<string, ElementName> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};
const ZHI_EL: Record<string, ElementName> = {
  寅: "木", 卯: "木", 巳: "火", 午: "火", 辰: "土", 戌: "土",
  丑: "土", 未: "土", 申: "金", 酉: "金", 亥: "水", 子: "水",
};
const ZHI_MAIN_STEM: Record<string, string> = {
  子: "癸", 丑: "己", 寅: "甲", 卯: "乙", 辰: "戊", 巳: "丙",
  午: "丁", 未: "己", 申: "庚", 酉: "辛", 戌: "戊", 亥: "壬",
};
const EL_PROD: Record<ElementName, ElementName> = {
  木: "火", 火: "土", 土: "金", 金: "水", 水: "木",
};
const EL_CTRL: Record<ElementName, ElementName> = {
  木: "土", 土: "水", 水: "火", 火: "金", 金: "木",
};
const STEM_FIVE_COMBO: [string, string, ElementName, string][] = [
  ["甲", "己", "土", "甲己合土"],
  ["乙", "庚", "金", "乙庚合金"],
  ["丙", "辛", "水", "丙辛合水"],
  ["丁", "壬", "木", "丁壬合木"],
  ["戊", "癸", "火", "戊癸合火"],
];
const SAN_HE_HALF: [string, string, ElementName, string][] = [
  ["寅", "午", "火", "寅午半合火局"], ["午", "戌", "火", "午戌半合火局"],
  ["申", "子", "水", "申子半合水局"], ["子", "辰", "水", "子辰半合水局"],
  ["亥", "卯", "木", "亥卯半合木局"], ["卯", "未", "木", "卯未半合木局"],
  ["巳", "酉", "金", "巳酉半合金局"], ["酉", "丑", "金", "酉丑半合金局"],
];

// Authentic《三命通會》流月神煞查法
const TIAN_YI_MAP: Record<string, string[]> = {
  甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
  乙: ["子", "申"], 己: ["子", "申"],
  丙: ["亥", "酉"], 丁: ["亥", "酉"],
  壬: ["卯", "巳"], 癸: ["卯", "巳"],
  辛: ["午", "寅"],
};
const LU_SHEN_MAP: Record<string, string> = {
  甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳",
  己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子",
};
const WEN_CHANG_MAP: Record<string, string> = {
  甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申",
  己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
};
const YI_MA_MAP: Record<string, string> = {
  申: "寅", 子: "寅", 辰: "寅",
  寅: "申", 午: "申", 戌: "申",
  巳: "亥", 酉: "亥", 丑: "亥",
  亥: "巳", 卯: "巳", 未: "巳",
};
const TAO_HUA_MAP: Record<string, string> = {
  申: "酉", 子: "酉", 辰: "酉",
  寅: "卯", 午: "卯", 戌: "卯",
  巳: "午", 酉: "午", 丑: "午",
  亥: "子", 卯: "子", 未: "子",
};

// 正宗玄空流月紫白飛星入中宮歌訣：
// 子午卯酉年正月起八白、辰戌丑未年正月起五黃、寅申巳亥年正月起二黑，逐月逆飛！
const MONTHLY_FLYING_STAR_META: Record<number, { label: string; tone: "good" | "neutral" | "caution"; bonus: number }> = {
  1: { label: "一白貪狼月（人緣貴人・跨界）", tone: "good", bonus: 3 },
  2: { label: "二黑巨門月（養生保健・防病）", tone: "caution", bonus: -3 },
  3: { label: "三碧祿存月（競爭動能・防口舌）", tone: "caution", bonus: -2 },
  4: { label: "四綠文曲月（文昌考試・創意）", tone: "good", bonus: 2 },
  5: { label: "五黃廉貞月（風控守成・忌冒進）", tone: "caution", bonus: -4 },
  6: { label: "六白武曲月（權威升遷・偏財）", tone: "good", bonus: 3 },
  7: { label: "七赤破軍月（口才變現・防漏財）", tone: "neutral", bonus: 0 },
  8: { label: "八白左輔月（正財置產・穩賺）", tone: "good", bonus: 4 },
  9: { label: "九紫右弼月（當運離火・喜慶旺）", tone: "good", bonus: 4 },
};

const PERSONAL_MONTH_THEMES: Record<number, string> = {
  1: "1號啟動月（開新局）",
  2: "2號協作月（重溝通）",
  3: "3號表達月（利曝光）",
  4: "4號築基月（建流程）",
  5: "5號變動月（宜彈性）",
  6: "6號責任月（顧家庭）",
  7: "7號覆盤月（深研究）",
  8: "8號權財月（談變現）",
  9: "9號收尾月（斷捨離）",
};

const EL_COLOR_SHORT: Record<ElementName, string> = {
  木: "松石綠／原木色・利東方",
  火: "硃砂紅／暖琥珀・利南方",
  土: "米黃／大地赭石・利中宮西南",
  金: "月銀／象牙古金・利西方",
  水: "靛藍／墨黑玄石・利北方",
};

function calcTenGod(dayGan: string, otherGan: string): string {
  const di = STEMS.indexOf(dayGan);
  const oi = STEMS.indexOf(otherGan);
  if (di < 0 || oi < 0) return "正印";
  const samePol = di % 2 === oi % 2;
  const diff = (Math.floor(oi / 2) - Math.floor(di / 2) + 5) % 5;
  if (diff === 0) return samePol ? "比肩" : "劫財";
  if (diff === 1) return samePol ? "食神" : "傷官";
  if (diff === 2) return samePol ? "偏財" : "正財";
  if (diff === 3) return samePol ? "七殺" : "正官";
  return samePol ? "偏印" : "正印";
}

function clamp(v: number, min = 36, max = 96): number {
  return Math.min(max, Math.max(min, Math.round(v)));
}

/**
 * 計算正宗玄空流月中宮飛星（依該流月所屬流年地支＋月支寅1..丑12）
 */
export function getMonthlyFlyingStar(yearZhi: string, monthZhi: string): {
  star: number;
  label: string;
  tone: "good" | "neutral" | "caution";
  bonus: number;
} {
  const startStar =
    ["子", "午", "卯", "酉"].includes(yearZhi)
      ? 8
      : ["辰", "戌", "丑", "未"].includes(yearZhi)
      ? 5
      : 2;
  const lunarMonthOffset = (BRANCHES.indexOf(monthZhi) - 2 + 12) % 12; // 寅=0 .. 丑=11
  const star = (((startStar - lunarMonthOffset - 1) % 9) + 9) % 9 + 1;
  const meta = MONTHLY_FLYING_STAR_META[star] || MONTHLY_FLYING_STAR_META[8];
  return { star, ...meta };
}

export function getPersonalMonthNumber(personalYearNum: number, monthOrdinal1to12: number): number {
  let n = personalYearNum + monthOrdinal1to12;
  while (n > 9) {
    n = String(n)
      .split("")
      .map(Number)
      .reduce((a, b) => a + b, 0);
  }
  return n || 9;
}

export interface MonthlyEvaluationContext {
  gan: string;
  zhi: string;
  dayGan: string;
  dayZhi: string;
  monthZhi?: string;
  yearZhi?: string;
  targetYearZhi?: string;
  dayKongWang?: string; // e.g. "戌亥"
  xiYong: ElementName[];
  jiShen: ElementName[];
  personalYearNum?: number;
  calendarMonthNum?: number; // 1..12 for Personal Month Number
}

export interface MonthlyEvaluationResult {
  ganTenGod: string;
  zhiTenGod: string;
  ganElement: ElementName;
  zhiElement: ElementName;
  score: number;
  isClash: boolean;
  isCombo: boolean;
  structureTag: string;
  shenShaTags: string[];
  natalTriggers: string[];
  monthlyFlyingStar: string;
  personalMonthNum?: number;
  domainScores: MonthlyDomainScores;
  doActions: string[];
  avoidActions: string[];
  luckyElementTip: string;
  tip: string;
}

/**
 * MingLi Studio v11.0 單一真源「十二流月五維精算引擎」：
 * 整合：
 * 1) 五虎遁月干支五行主輔喜忌（區分主喜用 xiYong[0] vs 次喜用 xiYong[1]）
 * 2) 干支內部結構（干支一氣／相生順氣／蓋頭／截腳）
 * 3) 原局四柱 × 流年地支真實互動（日支沖合、月令提綱沖合、歲破月、天干五合、三合半合）
 * 4) 流月神煞實查（天乙貴人、祿神、文昌、驛馬、咸池桃花、日柱空亡）
 * 5) 正宗玄空流月紫白飛星（子午卯酉起八白／辰戌丑未起五黃／寅申巳亥起二黑）＋畢達哥拉斯流月靈數
 * 6) 四大領域獨立子評分（事業／財運／人際／健康）與可執行宜忌雙清單
 */
export function evaluateMonthlyTransit(ctx: MonthlyEvaluationContext): MonthlyEvaluationResult {
  const {
    gan,
    zhi,
    dayGan,
    dayZhi,
    monthZhi,
    yearZhi,
    targetYearZhi,
    dayKongWang,
    xiYong,
    jiShen,
    personalYearNum,
    calendarMonthNum,
  } = ctx;

  const ganElement = GAN_EL[gan] || "木";
  const zhiElement = ZHI_EL[zhi] || "木";
  const ganTenGod = calcTenGod(dayGan, gan);
  const zhiTenGod = calcTenGod(dayGan, ZHI_MAIN_STEM[zhi] || dayGan);
  const ganMeta = TEN_GOD_ANNUAL_DB[ganTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const zhiMeta = TEN_GOD_ANNUAL_DB[zhiTenGod] || TEN_GOD_ANNUAL_DB["正印"];

  // 1. Base WuXing Element Score (Differentiates Primary vs Secondary XiYong & JiShen!)
  let raw = 65;
  if (xiYong[0] === ganElement) raw += 9;
  else if (xiYong.includes(ganElement)) raw += 6;
  else if (jiShen[0] === ganElement) raw -= 8;
  else if (jiShen.includes(ganElement)) raw -= 5;

  if (xiYong[0] === zhiElement) raw += 15;
  else if (xiYong.includes(zhiElement)) raw += 10;
  else if (jiShen[0] === zhiElement) raw -= 13;
  else if (jiShen.includes(zhiElement)) raw -= 9;

  // 2. Internal Stem-Branch Structure (一氣 / 順生 / 蓋頭 / 截腳)
  let structureTag = "干支平和";
  if (ganElement === zhiElement) {
    structureTag = `干支一氣純${zhiElement}`;
    raw += xiYong.includes(zhiElement) ? 5 : jiShen.includes(zhiElement) ? -5 : 1;
  } else if (EL_PROD[ganElement] === zhiElement) {
    structureTag = `${ganElement}生${zhiElement}順氣`;
    raw += xiYong.includes(zhiElement) ? 3 : -1;
  } else if (EL_PROD[zhiElement] === ganElement) {
    structureTag = `${zhiElement}生${ganElement}向上`;
    raw += xiYong.includes(ganElement) ? 2 : 0;
  } else if (EL_CTRL[ganElement] === zhiElement) {
    structureTag = "蓋頭（干克支）";
    raw += xiYong.includes(zhiElement) ? -3 : 1;
  } else if (EL_CTRL[zhiElement] === ganElement) {
    structureTag = "截腳（支克干）";
    raw += xiYong.includes(ganElement) ? -2 : 1;
  }

  // 3. Natal & Annual Branch / Stem Interactions
  const dayRel = checkBranchPair(zhi, dayZhi);
  const monthRel = monthZhi ? checkBranchPair(zhi, monthZhi) : { kind: "none" as const, label: "" };
  const annualRel = targetYearZhi ? checkBranchPair(zhi, targetYearZhi) : { kind: "none" as const, label: "" };
  const isClash = dayRel.kind === "clash";
  const isCombo = dayRel.kind === "combo";

  const natalTriggers: string[] = [];
  const stemCombo = STEM_FIVE_COMBO.find(
    ([a, b]) => (gan === a && dayGan === b) || (gan === b && dayGan === a)
  );
  if (stemCombo) {
    natalTriggers.push(`月干合日主（${stemCombo[3]}）`);
    raw += xiYong.includes(stemCombo[2]) ? 4 : 1;
  }

  if (dayRel.kind === "clash") {
    natalTriggers.push(`沖夫妻宮（${dayRel.label}）`);
    raw -= 9;
  } else if (dayRel.kind === "combo") {
    natalTriggers.push(`六合日支（${dayRel.label}）`);
    raw += 6;
  } else if (dayRel.kind === "break" || dayRel.kind === "harm") {
    natalTriggers.push(`日支${dayRel.label}`);
    raw -= 3;
  }

  if (monthRel.kind === "clash") {
    natalTriggers.push(`沖月令提綱（${monthRel.label}）`);
    raw -= 5;
  } else if (monthRel.kind === "combo") {
    natalTriggers.push(`六合月令（${monthRel.label}）`);
    raw += 4;
  }

  if (annualRel.kind === "clash") {
    natalTriggers.push(`歲破月（${annualRel.label}・忌大動土）`);
    raw -= 5;
  }

  // Check Half-SanHe with Day or Month branch
  const sanHe = SAN_HE_HALF.find(
    ([a, b]) =>
      (zhi === a && (dayZhi === b || monthZhi === b)) ||
      (zhi === b && (dayZhi === a || monthZhi === a))
  );
  if (sanHe && natalTriggers.length < 3) {
    natalTriggers.push(sanHe[3]);
    raw += xiYong.includes(sanHe[2]) ? 4 : jiShen.includes(sanHe[2]) ? -3 : 1;
  }

  // 4. Monthly ShenSha Lookup (天乙貴人 / 祿神 / 文昌 / 驛馬 / 桃花 / 空亡)
  const shenShaTags: string[] = [];
  if (TIAN_YI_MAP[dayGan]?.includes(zhi)) {
    shenShaTags.push("天乙貴人月");
    raw += 4;
  }
  if (LU_SHEN_MAP[dayGan] === zhi) {
    shenShaTags.push("祿神得力月");
    raw += 4;
  }
  if (WEN_CHANG_MAP[dayGan] === zhi) {
    shenShaTags.push("文昌靈感月");
    raw += 3;
  }
  if (YI_MA_MAP[dayZhi] === zhi || (yearZhi && YI_MA_MAP[yearZhi] === zhi)) {
    shenShaTags.push("驛馬奔動月");
    raw += 1;
  }
  if (TAO_HUA_MAP[dayZhi] === zhi || (yearZhi && TAO_HUA_MAP[yearZhi] === zhi)) {
    shenShaTags.push("桃花人緣月");
    raw += 2;
  }
  if (dayKongWang && dayKongWang.includes(zhi)) {
    shenShaTags.push("旬空宜留緩衝");
    raw -= 3;
  }

  // 5. Xuan Kong Monthly Flying Star & Personal Month Number
  const flying = getMonthlyFlyingStar(targetYearZhi || yearZhi || "午", zhi);
  raw += flying.bonus;

  const monthOrd = calendarMonthNum || ((BRANCHES.indexOf(zhi) - 2 + 12) % 12) + 1;
  const personalMonthNum =
    personalYearNum !== undefined ? getPersonalMonthNumber(personalYearNum, monthOrd) : undefined;

  const score = clamp(raw, 38, 96);

  // 6. Four-Domain Monthly Sub-Scores (事業 / 財運 / 人際 / 健康)
  const isCareerTg = ["正官", "七殺", "食神", "傷官", "正印"].includes(ganTenGod);
  const isWealthTg = ["正財", "偏財", "食神"].includes(ganTenGod) || ["正財", "偏財"].includes(zhiTenGod);
  const isRobWealth = ganTenGod === "劫財" || zhiTenGod === "劫財";
  const hasPeach = shenShaTags.includes("桃花人緣月");
  const hasTianYi = shenShaTags.includes("天乙貴人月");
  const hasLu = shenShaTags.includes("祿神得力月");
  const hasWenChang = shenShaTags.includes("文昌靈感月");
  const hasYiMa = shenShaTags.includes("驛馬奔動月");

  const domainScores: MonthlyDomainScores = {
    career: clamp(
      score +
        (isCareerTg && xiYong.includes(ganElement) ? 7 : 0) +
        (hasLu || hasWenChang ? 5 : 0) +
        (monthRel.kind === "clash" ? -8 : monthRel.kind === "combo" ? 5 : 0) +
        (flying.star === 6 || flying.star === 4 ? 4 : 0)
    ),
    wealth: clamp(
      score +
        (isWealthTg && !jiShen.includes(zhiElement) ? 8 : 0) +
        (isRobWealth && jiShen.includes(zhiElement) ? -10 : 0) +
        (hasLu ? 6 : 0) +
        (flying.star === 8 || flying.star === 6 || flying.star === 9 ? 5 : flying.star === 7 ? -4 : 0)
    ),
    love: clamp(
      score +
        (hasPeach ? 8 : 0) +
        (isCombo ? 9 : 0) +
        (isClash ? -11 : 0) +
        (hasTianYi ? 5 : 0) +
        (flying.star === 1 || flying.star === 9 ? 4 : flying.star === 3 ? -5 : 0)
    ),
    health: clamp(
      score +
        (flying.star === 2 || flying.star === 5 ? -9 : 3) +
        (isClash || annualRel.kind === "clash" ? -7 : 2) +
        (ganTenGod === "七殺" && jiShen.includes(ganElement) ? -6 : 0)
    ),
  };

  // 7. Actionable Do / Avoid Lists + Rich Contextual Narrative Tip
  const doActions: string[] = [];
  const avoidActions: string[] = [];

  if (score >= 76) {
    doActions.push(`${ganMeta.careerFocus}`);
    doActions.push(
      hasTianYi
        ? "善用「天乙貴人月」主動約見關鍵決策者、長輩或潛在伯樂"
        : hasWenChang
        ? "善用「文昌靈感月」完成考試證照、深度寫作、簡報提案或簽約"
        : hasYiMa
        ? "善用「驛馬奔動月」跨區拜訪、出差拓客或推進海外／線上業務"
        : `${zhiMeta.wealthFocus}`
    );
  } else if (score <= 58) {
    doActions.push("聚焦既有核心交付與財務盤點，保留至少 20% 時間做深度覆盤");
    doActions.push(
      flying.star === 2 || flying.star === 5
        ? "加強睡眠修復、飲食節律與健康檢查，空間避開當月煞氣方位"
        : `${zhiMeta.relationFocus}`
    );
  } else {
    doActions.push(`${ganMeta.careerFocus}`);
    doActions.push(
      hasPeach
        ? "善用「桃花人緣月」經營社群互動、品牌好感與溫和拓展人脈"
        : `${zhiMeta.wealthFocus}`
    );
  }

  if (isClash || annualRel.kind === "clash") {
    avoidActions.push(
      isClash
        ? "忌在情緒波動下與伴侶或核心夥伴硬碰硬，重大承諾延後 48 小時確認"
        : "逢歲破月忌動土搬遷或孤注一擲押注未驗證的高風險項目"
    );
  }
  if (isRobWealth || score <= 58) {
    avoidActions.push("嚴忌高槓桿追高、人情借貸擔保或未簽正式合約先行墊款");
  } else {
    avoidActions.push("忌因順風節奏而同時開太多支線，忽略合約細節與現金流回款節點");
  }
  if (shenShaTags.includes("旬空宜留緩衝")) {
    avoidActions.push("逢旬空月計畫易出現臨時延期，排程務必預留 20% 緩衝期");
  }

  const triggerLead =
    natalTriggers.length > 0 ? `${natalTriggers.slice(0, 2).join("・")}，` : `${structureTag}，`;
  const starLead = shenShaTags.length > 0 ? `帶【${shenShaTags.slice(0, 2).join("、")}】助力，` : "";
  const pmNote = personalMonthNum ? `呼應靈數「${PERSONAL_MONTH_THEMES[personalMonthNum]}」：` : "";

  const basePlay =
    score >= 76
      ? ganMeta.monthBoost
      : score <= 58 || isClash
      ? ganMeta.monthGuard
      : ganMeta.monthSteady;

  const tip = `【${gan}${zhi}・${ganTenGod}×${zhiTenGod}】${triggerLead}${starLead}${pmNote}${basePlay}`;

  const primaryXi = xiYong[0] || "木";
  const luckyElementTip = `本月開運補【${primaryXi}】：${EL_COLOR_SHORT[primaryXi]}｜飛星：${flying.label}`;

  return {
    ganTenGod,
    zhiTenGod,
    ganElement,
    zhiElement,
    score,
    isClash,
    isCombo,
    structureTag,
    shenShaTags,
    natalTriggers,
    monthlyFlyingStar: flying.label,
    personalMonthNum,
    domainScores,
    doActions: doActions.slice(0, 2),
    avoidActions: avoidActions.slice(0, 2),
    luckyElementTip,
    tip,
  };
}

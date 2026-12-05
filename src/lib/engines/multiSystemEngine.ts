import { Lunar, Solar } from "lunar-typescript";
import type {
  AuspiciousDayItem,
  BaziResult,
  BirthInput,
  CompatibilityResult,
  CrossVerificationItem,
  QimenSnapshot,
  UnifiedAnalysisResponse,
  WesternAstroSnapshot,
  ZiWeiResult,
} from "../types";
import { calculateBazi, ELEMENT_CONTROLS, ELEMENT_PRODUCES, GAN_ELEMENT } from "./baziEngine";
import { calculateHumanDesign } from "./humanDesignEngine";
import { analyzeNameology, calculateDailyXiaoLiuRen } from "./nameologyEngine";
import { calculateNatalChart } from "./natalChartEngine";
import { buildMasterSynthesis } from "./overallSynthesisEngine";
import { buildPersonalDeepProfile } from "./personalProfileEngine";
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

// Cross-System Verification Matrix (weizeW/mingli-skills core framework)
export function buildCrossVerification(
  bazi: BaziResult,
  ziwei: ZiWeiResult,
  western: WesternAstroSnapshot,
  qimen: QimenSnapshot,
  targetYear: number,
  natalChart?: ReturnType<typeof calculateNatalChart>,
  humanDesign?: ReturnType<typeof calculateHumanDesign>
): UnifiedAnalysisResponse["crossVerification"] {
  const kPoint = bazi.fortuneKLine.find((k) => k.year === targetYear) || bazi.fortuneKLine[Math.floor(bazi.fortuneKLine.length / 2)];
  const baziBull = kPoint ? kPoint.trend === "bull" : bazi.dayMaster.strengthScore >= 50;

  const careerPalace = ziwei.palaces.find((p) => p.name === "官祿宮") || ziwei.palaces[0];
  const wealthPalace = ziwei.palaces.find((p) => p.name === "財帛宮") || ziwei.palaces[0];
  const spousePalace = ziwei.palaces.find((p) => p.name === "夫妻宮") || ziwei.palaces[0];
  const healthPalace = ziwei.palaces.find((p) => p.name === "疾厄宮") || ziwei.palaces[0];

  const hasGoodCareerStars = careerPalace.majorStars.some((s) =>
    ["紫微", "天府", "太陽", "武曲", "天相", "天梁", "七殺"].includes(s.name)
  );
  const hasGoodWealthStars = wealthPalace.majorStars.some((s) =>
    ["武曲", "天府", "太陰", "祿存", "紫微", "貪狼"].includes(s.name)
  );
  const hasJiInSpouse = spousePalace.majorStars.some((s) => s.mutagen === "忌") || spousePalace.isEmptyPalace;
  const highYearPressure = ziwei.targetYearInfo.pressureScore >= 65;

  const baziCareerPositive = ["正官", "七殺", "食神", "傷官", "正印"].some((tg) =>
    bazi.pillars.some((p) => p.tenGod === tg)
  );
  const baziWealthStrong = bazi.pillars.some((p) => p.tenGod === "正財" || p.tenGod === "偏財") || bazi.dayMaster.strengthScore >= 50;

  const dimensions: CrossVerificationItem[] = [
    {
      dimension: "事業官祿",
      signalType: baziCareerPositive && hasGoodCareerStars ? "強共識信號" : baziCareerPositive || hasGoodCareerStars ? "弱信號" : "矛盾信號",
      confidence: baziCareerPositive && hasGoodCareerStars ? 88 : 68,
      consensusVerdict:
        baziCareerPositive && hasGoodCareerStars
          ? `八字【${bazi.dayMaster.patternName}】與紫微官祿宮【${careerPalace.majorStars.map((s) => s.name).join("·") || "借星"}】共同指向具獨立主導與專業壁壘的事業路徑。`
          : `八字偏向${bazi.dayMaster.patternName}，而紫微官祿宮呈現${careerPalace.isEmptyPalace ? "空宮借星彈性發展" : "多元輪動"}，適合以複合技能建立護城河。`,
      counterEvidence: `反證檢核（躍淵框架）：若當年大運或流年恰好沖克月令格局，切忌因原局事業強勢就過度加槓桿，仍須以實際現金流驗證。`,
      evidences: [
        { system: "八字·子平真詮", finding: `${bazi.dayMaster.patternName}（喜用：${bazi.dayMaster.xiYong.join("、")}）`, basis: `月令${bazi.pillars[1].ganZhi}` },
        { system: "紫微·iztro", finding: `官祿宮坐${careerPalace.majorStars.map((s) => s.name + (s.borrowed ? "(借)" : "")).join("、")}`, basis: `官祿宮(${careerPalace.earthlyBranch})` },
        ...(humanDesign ? [{ system: "人類圖·BodyGraph", finding: `${humanDesign.type}（${humanDesign.profile} ${humanDesign.profileName}）｜策略：${humanDesign.strategy}`, basis: `已定義 ${humanDesign.definedCenters.length}/9 能量中心` }] : []),
        { system: "奇門遁甲", finding: `值使${qimen.zhiShiDoor.split("（")[0]}，利${qimen.auspiciousDirection}`, basis: `${qimen.dunType}${qimen.juNumber}局` },
      ],
    },
    {
      dimension: "財運累積",
      signalType: baziWealthStrong && hasGoodWealthStars ? "強共識信號" : "弱信號",
      confidence: baziWealthStrong && hasGoodWealthStars ? 86 : 71,
      consensusVerdict:
        baziWealthStrong && hasGoodWealthStars
          ? "雙體系交叉印證具備紮實財庫與資產滾雪球潛力，重點在於順應喜用大運放大倉位、忌神年嚴守現金流。"
          : "財運走「以專業技能／內容輸出換取現金流」路線，比純靠短線博弈更穩健。",
      counterEvidence: `反證檢核：財星旺不等於隨時適合重倉；若流年進入忌神【${bazi.dayMaster.jiShen[0]}】且紫微財帛逢忌，須防帳面獲利回吐。`,
      evidences: [
        { system: "八字·滴天髓", finding: `日主${bazi.dayMaster.strengthLabel}(${bazi.dayMaster.strengthScore}分)，財星喜忌清晰`, basis: `五行權重分析` },
        { system: "紫微·iztro", finding: `財帛宮主星：${wealthPalace.majorStars.map((s) => s.name + (s.mutagen ? `[化${s.mutagen}]` : "")).join("、")}`, basis: `財帛宮(${wealthPalace.earthlyBranch})` },
        ...(natalChart ? [{ system: "西洋星盤·天文星曆", finding: `太陽${natalChart.sunSign} × 月亮${natalChart.moonSign} × 上升${natalChart.ascendantSign}`, basis: `天頂MC落${natalChart.midheavenSign}` }] : [{ system: "西洋占星", finding: `${western.sunSign}(${western.sunElement})：${western.keyTrait}`, basis: `太陽星座與上升推算` }]),
      ],
    },
    {
      dimension: "感情人際",
      signalType: hasJiInSpouse ? "矛盾信號" : "強共識信號",
      confidence: hasJiInSpouse ? 74 : 82,
      consensusVerdict: hasJiInSpouse
        ? `紫微夫妻宮具${spousePalace.isEmptyPalace ? "空宮借星變數" : "化忌執著訊號"}，與八字日支【${bazi.pillars[2].zhi}】互動需要更明確的溝通邊界與互補節奏。`
        : "八字日支結構與紫微夫妻宮主星協調，重視長期信任與價值觀同頻。",
      counterEvidence: "反證檢核：單看本命夫妻宮不能斷定單一對象成敗，真實互動仍須透過「合盤配對」比對對方五行是否互補。",
      evidences: [
        { system: "八字·三命通會", finding: `日柱${bazi.pillars[2].ganZhi}坐下${bazi.pillars[2].hiddenStems[0]?.tenGod || "比肩"}`, basis: `日支夫妻宮` },
        { system: "紫微·iztro", finding: `夫妻宮：${spousePalace.majorStars.map((s) => s.name + (s.borrowed ? "(借)" : "")).join("、")}`, basis: `夫妻宮(${spousePalace.earthlyBranch})` },
      ],
    },
    {
      dimension: "壓力健康",
      signalType: highYearPressure ? "強共識信號" : "弱信號",
      confidence: highYearPressure ? 85 : 70,
      consensusVerdict: highYearPressure
        ? `${targetYear} 年紫微流年壓力值達 ${ziwei.targetYearInfo.pressureScore}/100，搭配八字調候原則（${bazi.dayMaster.tiaoHou}），今年務必把作息、情緒控管與風險緩衝放在第一位。`
        : `整體體質與壓力處可控區間，依《窮通寶典》注意五行平衡（補【${bazi.dayMaster.xiYong[0]}】氣場）即可。`,
      counterEvidence: "反證檢核：命盤壓力指標反映的是「能量負荷與情緒易耗期」，透過規律作息與減法日程可大幅化解，並非必然生病。",
      evidences: [
        { system: "八字·窮通寶典", finding: bazi.dayMaster.tiaoHou, basis: `${bazi.dayMaster.gan}日主生於${bazi.pillars[1].zhi}月` },
        { system: "紫微·化忌檢測", finding: `疾厄宮(${healthPalace.majorStars.map((s) => s.name).join("·")})｜流年壓力 ${ziwei.targetYearInfo.pressureScore}/100`, basis: `${targetYear} 流年四化` },
        ...(humanDesign ? [{ system: "人類圖·內在權威", finding: `${humanDesign.authority}（非我警示：${humanDesign.notSelf}）`, basis: `決策與抗壓機制` }] : []),
      ],
    },
    {
      dimension: "流年轉折",
      signalType: baziBull && !highYearPressure ? "強共識信號" : baziBull === highYearPressure ? "矛盾信號" : "強共識信號",
      confidence: baziBull === highYearPressure ? 66 : 87,
      consensusVerdict:
        baziBull && !highYearPressure
          ? `${targetYear} 年（${kPoint?.ganZhi}）八字 K 線走多（收 ${kPoint?.close}）且紫微流年無重度化忌疊沖，屬於順風推進年！`
          : !baziBull && highYearPressure
          ? `${targetYear} 年八字 K 線承壓（收 ${kPoint?.close}）且紫微流年壓力偏高（${ziwei.targetYearInfo.pressureScore}），雙系統一致指向「防禦築底、嚴控槓桿年」。`
          : `${targetYear} 年出現典型跨體系分歧：八字運勢與紫微流年四化一強一壓，屬於「機會與風險並存的結構性博弈年」，適合小步試錯、分批收割。`,
      counterEvidence: "反證檢核：若出生時辰不確定，流年紫微落宮與八字時柱會有偏移；此時請以八字「年／月／日三柱」與流年干支為主參考。",
      evidences: [
        { system: "八字·運勢K線", finding: `${targetYear}(${kPoint?.ganZhi}) K線 ${kPoint?.open}→${kPoint?.close}（${kPoint?.tags.join(" / ")}）`, basis: `大運 ${kPoint?.daYun}` },
        { system: "紫微·流年四化", finding: `流年命宮入${ziwei.targetYearInfo.yearlyPalace}（${ziwei.targetYearInfo.yearlyMutagens.join("、")}）`, basis: `${ziwei.targetYearInfo.yearlyStem}干流年` },
      ],
    },
  ];

  const strongSignalsCount = dimensions.filter((d) => d.signalType === "強共識信號").length;
  const divergentSignalsCount = dimensions.filter((d) => d.signalType === "矛盾信號").length;
  const overallResonanceScore = Math.round(
    dimensions.reduce((s, d) => s + d.confidence, 0) / dimensions.length
  );

  return {
    overallResonanceScore,
    strongSignalsCount,
    divergentSignalsCount,
    executiveSummary: `跨【八字九典 × 紫微斗數 × 西洋星盤 × 人類圖 × 奇門遁甲】完成東西方五維交叉驗證：共識別出 ${strongSignalsCount} 項「強共識信號」與 ${divergentSignalsCount} 項「矛盾信號」，整體系統共振度 ${overallResonanceScore}/100。核心原則：強共識方向果斷布局，矛盾信號領域嚴設安全邊際。`,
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
  const dailyFortune = calculateDailyXiaoLiuRen();
  const western = calculateWesternAstro(normalizedInput, natalChart);
  const qimen = calculateQimen(bazi);
  const crossVerification = buildCrossVerification(
    bazi,
    ziwei,
    western,
    qimen,
    targetYear,
    natalChart,
    humanDesign
  );
  const masterSynthesis = buildMasterSynthesis({
    userName: input.name?.trim() || "緣主",
    targetYear,
    bazi,
    ziwei,
    natalChart,
    humanDesign,
    nameology,
    dailyFortune,
    qimen,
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
  const natalTarot = calculateNatalTarot(normalizedInput, bazi.dayMaster.xiYong);

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      targetYear,
      engineVersion: "MingLi-Studio v5.5 (10-System East-West Flagship)",
      calendarConvertedFrom: convertedFrom,
      unknownTimeNotice: resolved.unknownTime
        ? "你已勾選「不確定出生時辰」，系統暫以午時 (12:00) 推演；建議優先參考八字年／月／日三柱、星盤太陽月亮與人類圖設計，紫微命宮與上升星座僅供參考。"
        : undefined,
      integratedSkills: [
        "jinchenma94/bazi-skill (九典八字)",
        "weizeW/mingli-skills (跨體系交叉驗證)",
        "xuemian168/bazi-skill (真太陽時/K線/合盤/擇日)",
        "learnwithu/mingli-master (iztro紫微空宮借星/化忌)",
        "baiyanwu/liuyao-skill (京房八宮納甲六爻)",
        "qianye-wuyu/yueyuan-bazi (假設-證據-反證檢核)",
        "hhszzzz/taibu & Brhiza/mingyu (小六壬速占/每日運勢)",
        "astronomy-engine (NASA星曆西洋星盤)",
        "Rave I-Ching 64閘門 (人類圖 BodyGraph)",
        "Rider-Waite-Smith 78張全牌組 (偉特塔羅與本命靈魂牌)",
      ],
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
  }
  if (a.dayMaster.xiYong.includes(bTopEl)) {
    compScore += 18;
    highlights.push(`乙方最旺五行【${bTopEl}】正好補益甲方喜用神（${a.dayMaster.xiYong.join("、")}），形成雙向五行互補。`);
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

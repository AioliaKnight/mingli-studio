import { SIXTY_JIAZI_DB } from "../data/baziSixtyJiazi";
import { ZIWEI_STARS_DB } from "../data/ziweiStarsDB";
import { findZiWeiPalace } from "../data/ziweiSynthesisDB";
import { buildZiWeiSixDomainsV2 } from "../data/ziweiSixDomainsDB";
import {
  checkBranchPair,
  computePersonalYearNum,
  getAnnualCenterStarTheme,
  PERSONAL_YEAR_ROADMAP_HINT,
  PROFECTION_HOUSE_SHORT,
  TEN_GOD_ANNUAL_DB,
} from "../data/annualNarrativeDB";
import type {
  BaziResult,
  BirthRuneProfile,
  CrossVerificationItem,
  DailyXiaoLiuRen,
  ElementName,
  FengShuiProfile,
  HellenisticProfection,
  HumanDesignResult,
  MasterAnnualPanorama,
  MasterCommentaryChapter,
  MasterSynthesisReport,
  NameologyResult,
  NatalChartResult,
  NatalTarotSummary,
  NumerologyProfile,
  ProQuarterWindow,
  ProThreeYearNode,
  QimenSnapshot,
  RadarAxisItem,
  StrategicDomainAction,
  VedicNakshatraInfo,
  ZiWeiResult,
} from "../types";

import {
  clampScore as clamp,
  computeTenGod as stemTenGod,
  ELEMENT_COLORS,
  ELEMENT_DIRS,
  ELEMENT_TCM_WELLNESS,
  yearToGanZhi,
  ZHI_MAIN_STEM,
} from "../utils/ganZhiCore";
import {
  getDayMasterEditorial,
  getPatternEditorial,
  getZodiacEditorial,
} from "../data/editorialCommentaryDB";

const DAY_MASTER_ARCHETYPE: Record<string, { title: string; image: string }> = {
  甲: { title: "參天喬木・棟樑開疆", image: "甲木參天" },
  乙: { title: "藤蘿繁花・柔韌通達", image: "乙木蔓秀" },
  丙: { title: "烈陽當空・耀世御局", image: "丙火朗照" },
  丁: { title: "燈燭精火・洞微鑄器", image: "丁火精明" },
  戊: { title: "高山厚土・鎮岳藏鋒", image: "戊土重鎮" },
  己: { title: "田園沃土・涵養百川", image: "己土溫潤" },
  庚: { title: "劍戟頑金・破陣決斷", image: "庚金鋒銳" },
  辛: { title: "珠玉精金・清貴卓然", image: "辛金溫潤" },
  壬: { title: "江河浩水・縱橫百業", image: "壬水奔流" },
  癸: { title: "雨露靈水・潤物無聲", image: "癸水清靈" },
};

function getScoreTag(score: number): string {
  if (score >= 82) return "強勢主場";
  if (score >= 70) return "穩健向好";
  if (score >= 58) return "蓄勢待發";
  return "宜守待時";
}

export function buildMasterSynthesis(params: {
  userName: string;
  targetYear: number;
  birthMonth?: number;
  birthDay?: number;
  bazi: BaziResult;
  ziwei: ZiWeiResult;
  natalChart: NatalChartResult;
  humanDesign: HumanDesignResult;
  nameology: NameologyResult;
  dailyFortune: DailyXiaoLiuRen;
  qimen: QimenSnapshot;
  fengShui?: FengShuiProfile;
  numerology?: NumerologyProfile;
  annualProfection?: HellenisticProfection;
  natalTarot?: NatalTarotSummary;
  vedicNakshatra?: VedicNakshatraInfo;
  birthRune?: BirthRuneProfile;
  crossDimensions: CrossVerificationItem[];
  overallResonanceScore: number;
}): MasterSynthesisReport {
  const {
    userName,
    targetYear,
    birthMonth = 6,
    birthDay = 15,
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
    crossDimensions,
    overallResonanceScore,
  } = params;

  const dm = bazi.dayMaster;
  const dmMeta = DAY_MASTER_ARCHETYPE[dm.gan] || {
    title: "五行和鳴・自立成局",
    image: `${dm.gan}${dm.element}成形`,
  };
  const dayPillarClassic = SIXTY_JIAZI_DB[bazi.pillars[2].ganZhi];

  const currentDaYun =
    bazi.daYun.find((d) => targetYear >= d.startYear && targetYear <= d.endYear) ||
    bazi.daYun[2] ||
    bazi.daYun[0];
  const kPoint =
    bazi.fortuneKLine.find((k) => k.year === targetYear) ||
    bazi.fortuneKLine[Math.floor(bazi.fortuneKLine.length / 2)];
  const nextKPoint = bazi.fortuneKLine.find((k) => k.year === targetYear + 1);

  const mingPalace = findZiWeiPalace(ziwei.palaces, "命宮");
  const careerPalace = findZiWeiPalace(ziwei.palaces, "官祿宮");
  const wealthPalace = findZiWeiPalace(ziwei.palaces, "財帛宮");
  const spousePalace = findZiWeiPalace(ziwei.palaces, "夫妻宮");

  const mingStarsText =
    mingPalace.majorStars.map((s) => s.name + (s.borrowed ? "(借)" : "")).join("・") || "空宮借星";
  const careerStarsText = careerPalace.majorStars.map((s) => s.name).join("・") || "借星彈局";
  const wealthStarsText = wealthPalace.majorStars.map((s) => s.name).join("・") || "借星蓄財";
  const spouseStarsText = spousePalace.majorStars.map((s) => s.name).join("・") || "空宮借星";

  const tensionAspects = natalChart.aspects.filter((a) => a.nature === "張力");
  const harmonicAspects = natalChart.aspects.filter((a) => a.nature === "和諧");
  const primaryTension = tensionAspects[0];
  const primaryHarmony = harmonicAspects[0];

  const pressureScore = ziwei.targetYearInfo.pressureScore;
  const kClose = kPoint?.close ?? 62;
  const annualTransit = bazi.annualTransit;
  const annualScore = annualTransit?.score ?? kClose;
  const annualGZ = annualTransit?.ganZhi || kPoint?.ganZhi || yearToGanZhi(targetYear);
  const annualGanTenGod = annualTransit?.ganTenGod || stemTenGod(dm.gan, annualGZ[0]);
  const annualZhiTenGod =
    annualTransit?.zhiTenGod || stemTenGod(dm.gan, ZHI_MAIN_STEM[annualGZ[1]] || dm.gan);
  const ganTgProfile = TEN_GOD_ANNUAL_DB[annualGanTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const zhiTgProfile = TEN_GOD_ANNUAL_DB[annualZhiTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const highPressure = pressureScore >= 65;

  // --- 1. Six-Dimension Radar Scores (0-100) — Strictly Aligned to Cross-Verification weightedScore! ---
  const talentCross = crossDimensions.find((d) => d.dimension === "天賦決策");
  const careerCross = crossDimensions.find((d) => d.dimension === "事業官祿");
  const wealthCross = crossDimensions.find((d) => d.dimension === "財運累積");
  const relCross = crossDimensions.find((d) => d.dimension === "感情人際");
  const healthCross = crossDimensions.find((d) => d.dimension === "壓力健康");
  const timingCross = crossDimensions.find((d) => d.dimension === "流年轉折");

  const foundationScore = clamp(
    talentCross?.weightedScore ??
      (64 +
        (dm.strengthScore >= 35 && dm.strengthScore <= 72 ? 14 : 6) +
        (ziwei.patternBadges.length >= 2 ? 8 : 4))
  );
  const careerScore = clamp(careerCross?.weightedScore ?? 70);
  const wealthScore = clamp(wealthCross?.weightedScore ?? 68);
  const relationshipScore = clamp(relCross?.weightedScore ?? 68);
  const resilienceScore = clamp(
    healthCross?.weightedScore ?? Math.round(94 - pressureScore * 0.42)
  );
  const timingScore = clamp(
    timingCross?.weightedScore ??
      Math.round(
        annualScore * 0.7 +
          (currentDaYun?.favorability === "喜用" ? 24 : currentDaYun?.favorability === "忌神" ? 10 : 18)
      )
  );

  const radarAxes: RadarAxisItem[] = [
    {
      key: "foundation",
      label: "先天格局",
      shortLabel: "格局",
      score: foundationScore,
      tag: getScoreTag(foundationScore),
      reason: `八字【${dm.patternName}】配紫微【${ziwei.patternBadges[0]}】${vedicNakshatra ? `與印度月宿【${vedicNakshatra.nameZh}】` : ""}，先天骨架清晰、辨識度高。`,
    },
    {
      key: "career",
      label: "事業突破",
      shortLabel: "事業",
      score: careerScore,
      tag: getScoreTag(careerScore),
      reason: `官祿宮坐【${careerStarsText}】，呼應星盤天頂【${natalChart.midheavenSign}】、人類圖【${humanDesign.type}】與今年流年【${annualGanTenGod}】推力。`,
    },
    {
      key: "wealth",
      label: "財富蓄能",
      shortLabel: "財富",
      score: wealthScore,
      tag: getScoreTag(wealthScore),
      reason: `財帛宮【${wealthStarsText}】配喜用【${dm.xiYong.join("、")}】與姓名總格【${nameology.fiveGrids.zongGe.num}畫】，重結構化累積與現金流節奏。`,
    },
    {
      key: "relationship",
      label: "人際情感",
      shortLabel: "人際",
      score: relationshipScore,
      tag: getScoreTag(relationshipScore),
      reason: `夫妻宮【${spouseStarsText}】配月亮【${natalChart.moonSign}】與日支【${bazi.pillars[2].zhi}】，重深層信任與清晰邊界。`,
    },
    {
      key: "resilience",
      label: "抗壓韌性",
      shortLabel: "抗壓",
      score: resilienceScore,
      tag: getScoreTag(resilienceScore),
      reason: `${targetYear} 紫微流年壓力 ${pressureScore}/100、太歲【${bazi.daoistProfile?.taiSui.status || "平順安泰"}】，搭配【${humanDesign.authority.split("（")[0]}】可穩住內在節拍。`,
    },
    {
      key: "timing",
      label: "天時順勢",
      shortLabel: "天時",
      score: timingScore,
      tag: getScoreTag(timingScore),
      reason: `現行【${currentDaYun?.ganZhi || "本命"}】大運（${currentDaYun?.favorability || "中性"}）交會 ${targetYear}【${annualGZ}・${annualGanTenGod}】（流年 ${annualScore}分／K線 ${kClose}）。`,
    },
  ];

  // Overall Chart Index
  const overallScore = clamp(
    foundationScore * 0.2 +
      careerScore * 0.2 +
      wealthScore * 0.18 +
      relationshipScore * 0.12 +
      resilienceScore * 0.12 +
      timingScore * 0.18
  );

  const overallGrade: MasterSynthesisReport["overallGrade"] =
    overallScore >= 82
      ? "上上承運之局"
      : overallScore >= 72
      ? "中上蓄勢之局"
      : overallScore >= 62
      ? "動靜相參之局"
      : "潛龍築底之局";

  // Zero-Conflict Phase Tag derived from unified annual score + favorability + pressure (fixes kBull bounce contradiction!)
  const annualComposite = Math.round(annualScore * 0.6 + kClose * 0.4);
  const isJiYear = annualTransit?.favorability === "忌神考驗";
  const currentPhaseTag: MasterSynthesisReport["currentPhaseTag"] =
    !isJiYear && annualComposite >= 71 && !highPressure
      ? "順風擴張期"
      : !isJiYear && annualComposite >= 62 && highPressure
      ? "結構突破期"
      : !isJiYear && annualComposite >= 56 && !highPressure
      ? "穩健築底期"
      : annualComposite >= 60 && !highPressure
      ? "穩健築底期"
      : "防禦蓄能期";

  const currentDaYunBrief = currentDaYun
    ? `現行 ${currentDaYun.startAge}–${currentDaYun.endAge} 歲【${currentDaYun.ganZhi}】大運（${currentDaYun.ganTenGod}・${currentDaYun.element}行${currentDaYun.favorability}，${currentDaYun.startYear}–${currentDaYun.endYear}）`
    : "現行本命盤大運過渡區間";

  // Build Rich 10-System Target-Year Annual Panorama (Zero boilerplate across years!)
  const monthlyRhythm = annualTransit?.monthlyRhythm || [];
  const sortedMonths = [...monthlyRhythm].sort((a, b) => b.score - a.score);
  const peakMonths = sortedMonths.slice(0, 3).map((m) => ({
    monthName: m.monthName,
    ganZhi: m.ganZhi,
    ganTenGod: m.ganTenGod,
    score: m.score,
    tip: m.tip,
  }));
  const cautionMonths = [...monthlyRhythm]
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((m) => ({
      monthName: m.monthName,
      ganZhi: m.ganZhi,
      ganTenGod: m.ganTenGod,
      score: m.score,
      tip: m.tip,
    }));

  const taiSui = bazi.daoistProfile?.taiSui;
  const taiSuiStatus = taiSui?.status || "平順安泰";
  const taiSuiGeneral = taiSui?.zhiNianGeneral || "值年太歲星君";
  const taiSuiTypes = taiSui?.fanTaiSuiTypes || [];
  const natalTriggers = annualTransit?.natalInteractions || [];
  const annualCenterStar = getAnnualCenterStarTheme(targetYear);

  const annualThemeTitle = `${targetYear} ${annualGZ}年 · 【${annualGanTenGod}×${annualZhiTenGod}】${ganTgProfile.yearTag}`;

  const tenSystemAnnualClauses: string[] = [
    `八字流年【${annualGZ}】天干透${annualGanTenGod}、地支坐${annualZhiTenGod}（${annualTransit?.favorability || "半喜半忌"} ${annualScore}分）`,
    taiSuiTypes.length > 0
      ? `道教太歲偵測【${taiSuiTypes.join("・")}】（值年${taiSuiGeneral}）`
      : `值年【${taiSuiGeneral}】太歲平順無沖`,
    `紫微流年命宮行至【${ziwei.targetYearInfo.yearlyPalace}】（壓力 ${pressureScore}/100${ziwei.targetYearInfo.yearlyMutagens.length ? `・${ziwei.targetYearInfo.yearlyMutagens.slice(0, 2).join("／")}` : ""}）`,
  ];
  if (annualProfection) {
    tenSystemAnnualClauses.push(
      `希臘歲運啟動第 ${annualProfection.activatedHouse} 宮（年度主星：${annualProfection.timeLord}）`
    );
  }
  if (numerology) {
    tenSystemAnnualClauses.push(
      `生命靈數步入【${numerology.personalYearNumber} 號流年・${numerology.personalYearTheme}】`
    );
  }
  if (natalTarot) {
    tenSystemAnnualClauses.push(
      `塔羅年度牌為【${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}】`
    );
  }

  const annualActionDirective =
    annualTransit?.favorability === "喜用順風"
      ? ganTgProfile.favorablePlay
      : annualTransit?.favorability === "忌神考驗"
      ? ganTgProfile.cautionPlay
      : ganTgProfile.neutralPlay;

  const annualVerdict = `${tenSystemAnnualClauses.join("；")}。${
    natalTriggers.length > 0 ? `原局觸發關鍵互動：${natalTriggers[0]}。` : ""
  }年度實戰定調：${annualActionDirective}`;

  const annualPanorama: MasterAnnualPanorama = {
    year: targetYear,
    ganZhi: annualGZ,
    naYin: annualTransit?.naYin || SIXTY_JIAZI_DB[annualGZ]?.naYin || "流年納音",
    ganTenGod: annualGanTenGod,
    zhiTenGod: annualZhiTenGod,
    annualScore,
    annualThemeTitle,
    annualVerdict,
    taiSuiStatus,
    taiSuiGeneral,
    taiSuiTypes,
    ziweiYearlyPalace: ziwei.targetYearInfo.yearlyPalace,
    ziweiPressureScore: pressureScore,
    ziweiYearlyMutagens: ziwei.targetYearInfo.yearlyMutagens,
    profectionHouse: annualProfection?.activatedHouse,
    profectionTimeLord: annualProfection?.timeLord,
    profectionTheme: annualProfection?.theme,
    personalYearNumber: numerology?.personalYearNumber,
    personalYearTheme: numerology?.personalYearTheme,
    tarotYearCard: natalTarot
      ? `${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}（${natalTarot.yearCard.element}）`
      : undefined,
    flyingStarCenter: annualCenterStar.theme,
    topProsperityDir: fengShui?.annualHighlights.topProsperityDir,
    topWealthDir: fengShui?.annualHighlights.topWealthDir,
    avoidFiveYellowDir: fengShui?.annualHighlights.avoidFiveYellowDir,
    natalTriggers,
    peakMonths,
    cautionMonths,
  };

  const currentPhaseSummary =
    `${targetYear} 年（${annualGZ}・${ganTgProfile.yearTag}）定性為【${currentPhaseTag}】：${
      currentPhaseTag === "順風擴張期"
        ? `八字流年【${annualGanTenGod}】補益順勢（${annualScore}分）且紫微流年【${ziwei.targetYearInfo.yearlyPalace}】壓力可控（${pressureScore}/100），${ganTgProfile.favorablePlay}`
        : currentPhaseTag === "結構突破期"
        ? `機會與張力同步拉滿——八字流年動能達 ${annualScore} 分，但紫微流年壓力 ${pressureScore}/100${taiSuiTypes.length ? `且逢${taiSuiTypes[0]}` : ""}。贏家做法是收束戰線、只打「${ganTgProfile.careerFocus}」這場最核心硬仗。`
        : currentPhaseTag === "穩健築底期"
        ? `今年天時節奏偏向中速換檔（流年 ${annualScore}分・壓力 ${pressureScore}/100），${ganTgProfile.neutralPlay}`
        : `八字流年逢【${annualGanTenGod}】考驗（${annualScore}分）疊加紫微流年壓力 ${pressureScore}/100，${ganTgProfile.cautionPlay}`
    }`;

  // Classical Poetic Couplet (7-char x 2, dynamically rooted in actual pillars, stars & targetYear TenGod)
  const topMainStar = mingPalace.majorStars[0]?.name || "紫微";
  const topMainStarClassic = ZIWEI_STARS_DB[topMainStar];
  const xiMain = dm.xiYong[0] || "木";
  const hdShortAuth = humanDesign.authority.split("（")[0].slice(0, 2);
  const coupletLine1 = `${dmMeta.image}成${dm.patternName.slice(0, 2)}，${topMainStar}入命曜中宮`;
  const coupletLine2 =
    currentPhaseTag === "順風擴張期" || currentPhaseTag === "結構突破期"
      ? `${annualGZ}${annualGanTenGod}乘風起，守住${hdShortAuth}補${xiMain}通`
      : `${annualGZ}藏鋒修內功，以${xiMain}為藥靜待龍`;

  // --- 2. Four Master Editorial Commentary Chapters (Rich, Balanced, Candid Pros & Cons + Clear Conclusions!) ---
  const dmEd = getDayMasterEditorial(dm.gan);
  const patEd = getPatternEditorial(dm.patternName);
  const moonEd = getZodiacEditorial(natalChart.moonSign);
  const dmStrong = dm.strengthScore >= 52;
  const divergentCount = crossDimensions.filter((d) => d.signalType === "矛盾信號").length;
  const zwSixOverview = buildZiWeiSixDomainsV2(ziwei);
  const zwWealthOv = zwSixOverview.find((d) => d.id === "wealth");
  const zwLoveOv = zwSixOverview.find((d) => d.id === "love");
  const zwCareerOv = zwSixOverview.find((d) => d.id === "career");
  const weakestCrossDim = [...crossDimensions].sort((a, b) => (a.weightedScore ?? 65) - (b.weightedScore ?? 65))[0];
  const strongestCrossDim = [...crossDimensions].sort((a, b) => (b.weightedScore ?? 65) - (a.weightedScore ?? 65))[0];

  const honestVerdict = {
    stanceLabel:
      overallScore >= 80 && !highPressure
        ? "中立直斷：高配順風局（但忌膨脹）"
        : highPressure || isJiYear
        ? "中立直斷：機會與摩擦並存（須控風險）"
        : "中立直斷：潛力紮實、勝負全看紀律",
    brightSide: `真正能幫你拉開差距的明牌有兩張：一是【${dm.gan}${dm.element}・${dmEd.archetype}】搭【${dm.patternName}】與紫微【${ziwei.patternBadges[0]}】——${patEd.upside} 二是 ${targetYear} 年在【${peakMonths.slice(0, 2).map((m) => `${m.monthName}${m.ganZhi}`).join("、") || "喜用旺月"}】能量高度集中，搭配人類圖【${humanDesign.type}】策略，能打出高溢價代表作。`,
    hardTruth: `但把醜話說在前面：${dmEd.shadow} 加上格局本身暗傷——${patEd.downside} 今年（${targetYear}）還要直面忌神【${dm.jiShen.join("、")}】與紫微壓力 ${pressureScore}/100${taiSuiTypes.length ? `（並逢${taiSuiTypes[0]}）` : ""}${divergentCount > 0 ? `、以及跨體系 ${divergentCount} 項矛盾拉扯` : ""}；若順風時貪快擴張或在守成月硬扛，前功很容易吐回一半。`,
    decisiveConclusion: `最終總斷：${patEd.verdict.replace(/^直斷：/, "")} ${targetYear} 年定性為【${currentPhaseTag}】——${
      currentPhaseTag === "順風擴張期"
        ? "該攻就攻、主戰場別手軟，但每次獲利立刻抽三成落袋鎖利。"
        : currentPhaseTag === "結構突破期"
        ? "能破局但代價不小，只押注最核心一條賽道，把所有邊緣雜務與情緒內耗砍乾淨。"
        : currentPhaseTag === "穩健築底期"
        ? "別和市場比快，今年拼的是現金流厚度、作品品質與專業護城河，明年起自然收割。"
        : "今年首要目標是『不犯致命大錯』：守住本金、睡眠與核心團隊，熬過壓力窗就是你的反彈主場。"
    }`,
  };

  const chapters: MasterCommentaryChapter[] = [
    {
      numeral: "壹",
      title: "本命底盤與天賦結構",
      subtitle: "你是什麼樣的人・優勢明牌與性格硬傷直斷",
      headline: `${dm.gan}${dm.element}【${dmEd.archetype}】× ${dm.patternName}：${dmStrong ? "底氣厚實敢開疆，但要防剛猛過頭" : "細膩靈活善借力，最怕硬扛透支"}`,
      body: `先說真實的底色：${userName}以【${bazi.pillars[2].ganZhi}】為日柱（${
        dayPillarClassic
          ? `《三命通會》評「${dayPillarClassic.archetype}」：${dayPillarClassic.classicalNote}`
          : `${dm.gan}${dm.element}日主`
      }），生於${bazi.pillars[1].zhi}月（${dm.deLing ? "得令當旺" : "月令未直接生扶"}，根氣 ${dm.strengthScore}/100，屬「${dm.strengthLabel}・${dm.patternName}」）。${dmEd.gift} 紫微命宮坐【${mingStarsText}】${
        topMainStarClassic ? `（${topMainStar}：${topMainStarClassic.huaQi}）` : ""
      }配西洋「太陽${natalChart.sunSign} × 月亮${natalChart.moonSign} × 上升${natalChart.ascendantSign}」${
        vedicNakshatra ? `與印度月宿【${vedicNakshatra.nameZh}】` : ""
      }，外顯辨識度極高。但誠實點出反面代價：${dmEd.shadow} 且月亮落【${natalChart.moonSign}】，${moonEd.moonTruth} 人類圖【${humanDesign.type} ${humanDesign.profile}（${humanDesign.channels.length} 條通道）】也佐證了這點——你不是沒能力，而是常把高配能量浪費在違背原廠節奏的人事拉扯上。`,
      brightSide: `${patEd.upside} 搭配紫微【${ziwei.patternBadges[0]}】與天頂【${natalChart.midheavenSign}】，中長期極具不可替代性。`,
      hardTruth: `${dmEd.shadow} 若沒有意識到這點，實力再強也容易卡在「人際摩擦或情緒內耗」。`,
      keyTakeaway: `總斷結論：${dmEd.bottomLine} 用【${dm.patternName}】立專業壁壘，用人類圖「${humanDesign.strategy}」過濾雜音。`,
      sources: ["八字九典", "紫微十二宮", "NASA星盤", "人類圖64閘門", "月宿與盧恩"],
    },
    {
      numeral: "貳",
      title: `${targetYear} 大運交會與攻防資源配比`,
      subtitle: `${annualGZ}年【${annualGanTenGod}×${annualZhiTenGod}】・今年該衝還是該守`,
      headline: `${currentPhaseTag}｜大運【${currentDaYun?.ganZhi || "本命"}】交會 ${targetYear}【${annualGZ}】（流年 ${annualScore}分・壓力 ${pressureScore}/100）`,
      body: `你正行「${currentDaYunBrief}」。把今年（${annualGZ}・納音${annualPanorama.naYin}）攤開來看，好壞界線非常清楚：${
        currentDaYun?.favorability === "喜用" && !isJiYear
          ? "今年屬於少見的『歲運雙喜』順風段，推力夠、貴人響應快；但順風年最大的陷阱往往是自信過頭、攤子鋪太散，建議 70% 重壓核心變現主線、30% 強制鎖進安全底倉。"
          : isJiYear
          ? "坦白講，今年流年五行偏向忌神考驗，不是比誰跑得最快、而是比誰少踩致命深坑；建議 60% 守死現金流與核心客戶交付、40% 用來修煉硬技能與重整架構，絕不賭身家。"
          : "今年是典型的『結構拉鋸年』——有利好出口，也有明顯阻力與內耗點；最聰明的資源配比是單點突破，絕不同時開三條副業或跨行戰線。"
      } 具體節奏上，全年最值得重兵押注的窗口在【${
        peakMonths.map((m) => `${m.monthName}${m.ganZhi}(${m.score}分)`).join("、") || "喜用旺月"
      }】；反之在【${
        cautionMonths.map((m) => `${m.monthName}${m.ganZhi}(${m.score}分)`).join("、") || "忌神守月"
      }】必須提前降槓桿、凍結非必要開支。${
        natalTriggers.length > 0 ? ` 特別點名原局今年觸發「${natalTriggers[0]}」，該領域的變動躲不掉，主動規劃遠比被動挨打划算。` : ""
      }${
        nextKPoint
          ? ` 銜接明年 ${nextKPoint.year}（${nextKPoint.ganZhi}・K線 ${nextKPoint.close}），${nextKPoint.highlight}，今年 Q4 即可提早卡位。`
          : ""
      }`,
      brightSide: `流年天干【${annualGanTenGod}】推動「${ganTgProfile.careerFocus}」，且旺月（${peakMonths[0]?.monthName || "喜用月"}）轉化率明顯高於平日。`,
      hardTruth: `${isJiYear ? "流年忌神干擾實質存在，容易付出多、短期回報慢；" : ""}${highPressure ? `紫微流年壓力達 ${pressureScore}/100，心理負荷與突發瑣事偏重，` : ""}守月（${cautionMonths[0]?.monthName || "忌神月"}）若硬衝極易白忙一場。`,
      keyTakeaway: `總斷結論：${targetYear} 不是盲目努力就會贏的一年——旺月打主力戰、守月鎖風險，才拿得到淨利。`,
      sources: ["十年大運交會", "五虎遁月十二流月", "道教太歲檔案", "紫微流年壓力"],
    },
    {
      numeral: "參",
      title: "核心盲點與風險防線",
      subtitle: "不說客套話・最容易讓你翻船的三個真實破口",
      headline: `直指暗傷：忌神【${dm.jiShen.join("、")}】＋【${dm.patternName}】代價 ＋「${humanDesign.notSelf}」失控陷阱`,
      body: `命盤沒有完美無缺，提早認清自己的破口比求十張開運符更有用。第一層硬傷在八字與流年：${patEd.downside} 加上今年【${annualGZ}】走【${annualGanTenGod}】，${ganTgProfile.cautionPlay} 第二層在紫微與太歲：${
        ziwei.huaJiAlerts[0]?.description || "流年四化交會處最怕執念過重，在已經沒有邊際回報的人事上繼續投入沉沒成本"
      }（太歲狀態：${taiSuiStatus}）。第三層在心理與決策盲區：${
        primaryTension
          ? `星盤存在【${primaryTension.planetA} ${primaryTension.type} ${primaryTension.planetB}】（容許度 ${primaryTension.orb}°），`
          : ""
      }當你焦急想證明自己、跳過人類圖「${humanDesign.authority.split("（")[0]}」草率拍板時，幾乎必定掉進「${humanDesign.notSelf}」惡性循環。此外，康熙五格姓名四維核帳為 ${nameology.baziMatchScore}/100（三才【${nameology.sanCai}・${nameology.sanCaiFlow?.classicalLuck || "平"}】），${
        nameology.baziMatchScore >= 75
          ? "本名結構紮實，反倒要防「名大於實」的虛榮包袱"
          : "名局補益力道偏弱，對外事業名、英文名或品牌字號值得系統性補入喜用五行"
      }。`,
      brightSide: `十脈交叉最高分落在【${strongestCrossDim?.dimension || "天賦決策"}（${strongestCrossDim?.weightedScore ?? overallScore} 分）】，且你的主要風險屬可透過事前規則管控的結構變數，只要對照【${dm.xiYong.join("／")}】節奏布防就能守住主局。`,
      hardTruth: `目前跨系統分數最吃緊的維度在【${weakestCrossDim?.dimension || "流年轉折"}（${weakestCrossDim?.weightedScore ?? 58} 分）】：${primaryTension ? `星盤【${primaryTension.planetA}${primaryTension.type}${primaryTension.planetB}】` : `忌神【${dm.jiShen[0]}】`}一旦疊加「${humanDesign.notSelf}」，最容易在急躁或礙於情面時簽下吃虧條件。`,
      keyTakeaway: `總斷結論：凡出現「${humanDesign.notSelf}」且逢【${cautionMonths.map((m) => m.monthName).join("／") || "忌神月"}】，所有簽約、加倉與大額承諾強制冷靜 48 小時。`,
      sources: ["十脈反證檢核", "紫微化忌", "星盤刑沖", "康熙五格四維核帳"],
    },
    {
      numeral: "肆",
      title: "十脈合參破局心法",
      subtitle: "拿掉玄學空話・真正能把運勢變現的四條鐵律",
      headline: `以【${dm.xiYong.join("・")}】為實戰槓桿，結合「${humanDesign.strategy}」× 旺方【${fengShui?.annualHighlights.topProsperityDir.split("（")[0] || qimen.auspiciousDirection}】`,
      body: `客觀來說，命理只能算出風向與地形，真正拉開人生差距的是「順風時敢加碼、逆風時會踩煞車」。對外佈局上，把 80% 資源押在【${dm.xiYong.join("、")}】五行產業與互補夥伴，用「${ELEMENT_COLORS[dm.xiYong[0]]}」建立穩定日常視覺錨點；空間環境上，${
        fengShui
          ? `今年九宮飛星（${annualCenterStar.theme}）最強當旺方在【${fengShui.annualHighlights.topProsperityDir}】、偏財方在【${fengShui.annualHighlights.topWealthDir}】，核心工位盡量避開五黃煞方【${fengShui.annualHighlights.avoidFiveYellowDir}】，`
          : ""
      }重大談判優先借勢奇門利方【${qimen.auspiciousDirection}】（${qimen.dunType}${qimen.juNumber}局）。對內治理上，所有關鍵決定必須過人類圖【${humanDesign.authority}】檢驗，${
        primaryHarmony
          ? `放大星盤【${primaryHarmony.planetA} ${primaryHarmony.type} ${primaryHarmony.planetB}】的順風長板；`
          : ""
      }切記：改運不是等天掉餡餅，而是把每週微習慣與停損紀律執行到位。`,
      brightSide: `東西十脈對你的破局路徑高度聚焦（共振 ${overallResonanceScore}%）：主攻【${strongestCrossDim?.dimension || "事業官祿"}】，搭配紫微官祿【${zwCareerOv?.headline || careerStarsText}】與喜用旺月能迅速放大成果。`,
      hardTruth: `實話直說：若在【${cautionMonths[0]?.monthName || "忌神守月"}】仍放任【${weakestCrossDim?.dimension || "壓力健康"}】破口擴大，且不落實【${dm.xiYong[0]}】行調候與財務分帳，再好的流年窗口也會被無效耗損稀釋。`,
      keyTakeaway: `總斷結論：補【${dm.xiYong.join("／")}】主賽道＋守【${humanDesign.authority.split("（")[0]}】拍板＋抓【${peakMonths[0]?.monthName || targetYear}】旺窗＝今年最高勝率解方。`,
      sources: ["《窮通寶典》調候", "玄空飛星八宅", "人類圖策略", "奇門與小六壬"],
    },
  ];

  // --- 3. Core Strengths & Risk Guardrails ---
  const coreStrengths = [
    {
      title: `原局雙核格局：${dm.patternName} × ${ziwei.patternBadges[0]}`,
      detail: `八字與紫微同向印證，${bazi.patternAudit ? `格局成敗評為「${bazi.patternAudit.grade}」，` : ""}具備建立長期個人核心壁壘與專業溢價的結構條件。`,
      source: "八字 × 紫微",
    },
    {
      title: `天賦決策引擎：${humanDesign.type}（${humanDesign.channels.length} 條通道）`,
      detail: `以「${humanDesign.strategy}」啟動行動並守住「${humanDesign.authority.split("（")[0]}」，續航與轉化效率遠勝盲目蠻幹。`,
      source: "人類圖 BodyGraph",
    },
    {
      title: `${targetYear} 年度亮點：${annualGZ}【${annualGanTenGod}】× ${annualProfection ? `第${annualProfection.activatedHouse}宮歲運` : `星盤天頂${natalChart.midheavenSign}`}`,
      detail: primaryHarmony
        ? `流年主軸利於「${ganTgProfile.careerFocus}」，並獲本命星盤【${primaryHarmony.planetA} ${primaryHarmony.type} ${primaryHarmony.planetB}】順風助攻。`
        : `流年主軸利於「${ganTgProfile.careerFocus}」，搭配 ${natalChart.dominantElementNote}`,
      source: "流年 × 星盤",
    },
  ];

  const riskGuardrails = [
    {
      title: `忌神【${dm.jiShen.join("、")}】與【${cautionMonths.map((m) => m.monthName).join("／") || "波動月"}】失真期`,
      detail: `${ganTgProfile.cautionPlay} 特別在【${cautionMonths.map((m) => `${m.monthName}${m.ganZhi}`).join("、") || "忌神月"}】嚴守現金流與合約複核。`,
      source: "八字流年流月",
    },
    {
      title: `紫微壓力（${pressureScore}/100）× 太歲【${taiSuiStatus}】`,
      detail: `${ziwei.huaJiAlerts[0]?.description || "逢化忌落宮需減少無效內耗"}；${taiSuiTypes.length ? `今年逢「${taiSuiTypes.join("、")}」，凡重大變動宜提前留備案。` : "流年太歲平順，重點守住情緒與作息即可。"}`,
      source: "紫微 × 道教太歲",
    },
    {
      title: `非我陷阱：警惕「${humanDesign.notSelf}」與姓名三才【${nameology.sanCaiFlow?.classicalLuck || "平"}】`,
      detail: primaryTension
        ? `星盤【${primaryTension.planetA} ${primaryTension.type} ${primaryTension.planetB}】易放大焦慮拉扯，遇「${humanDesign.notSelf}」訊號先暫停 24 小時再拍板。`
        : `只要感到明顯「${humanDesign.notSelf}」，代表偏離原廠設計，需立刻回歸「${humanDesign.authority.split("（")[0]}」。`,
      source: "人類圖 × 星盤",
    },
  ];

  // --- 4. Target-Year-Specific Four-Domain Action Playbook (Concrete Habits & Decision Triggers!) ---
  const xiWellness = ELEMENT_TCM_WELLNESS[dm.xiYong[0] || "木"];
  const jiWellness = ELEMENT_TCM_WELLNESS[dm.jiShen[0] || "金"];
  const hdAuthShort = humanDesign.authority.split("（")[0];
  const actionPlaybook: StrategicDomainAction[] = [
    {
      domain: "事業決策",
      doAction: `${targetYear}（${annualGZ}・${annualGanTenGod}）核心戰法：${ganTgProfile.careerFocus}；配合天頂【${natalChart.midheavenSign}】於【${peakMonths[0]?.monthName || "喜用月"}】推出可量化代表作或發起關鍵談判。`,
      avoidAction: `忌在【${cautionMonths[0]?.monthName || "低潮月"}】情緒化離職、未經「${hdAuthShort}」確認即簽下權責不清的專案，或同時開啟超過兩條副業戰線。`,
      weeklyHabit: `每週五花 20 分鐘記錄「本週最能放大天頂【${natalChart.midheavenSign}】公信力的 1 項產出」，砍掉 20% 純消耗時間的雜務。`,
      decisionTrigger: `加碼訊號：當專案同時符合「${humanDesign.strategy}」且落在【${peakMonths.slice(0, 2).map((m) => m.monthName).join("／") || "旺月"}】時果斷推進；否則先以小規模試點驗證。`,
      mantra: `${annualGanTenGod}定軸，深井破局。`,
    },
    {
      domain: "財富佈局",
      doAction: `依今年地支【${annualZhiTenGod}】節律：${zhiTgProfile.wealthFocus}；重點在【${peakMonths.slice(0, 2).map((m) => m.monthName).join("、") || "旺運月"}】鎖定高勝率現金流與核心資產定投。`,
      avoidAction: `嚴忌在忌神【${dm.jiShen[0]}】旺月（${cautionMonths.map((m) => m.monthName).join("、") || "守月"}）或壓力高檔（${pressureScore}/100）追高加槓桿、替人作保或口頭合夥出資。`,
      weeklyHabit: `${zwWealthOv?.action || "落實三帳戶分流：收到現金流先撥 20% 進不可動用底倉，每月底對帳檢視非必要固定支出。"}`,
      decisionTrigger: `停損紅線：凡落入忌神【${dm.jiShen[0]}】守月（${cautionMonths[0]?.monthName || "波動月"}）或觸及「${zwWealthOv?.headline || "現金流風控"}」警訊時，大額投入強制冷靜 72 小時。`,
      mantra: "順風鎖利，逆風守庫。",
    },
    {
      domain: "關係經營",
      doAction: `今年【${annualGanTenGod}】人際心法：${ganTgProfile.relationFocus}；${zwLoveOv?.action || "重要合夥或伴侶長期決策前，把分工、金錢與底線寫成白紙黑字共識。"}`,
      avoidAction: `留意夫妻宮【${spouseStarsText}】提醒（${zwLoveOv?.watchout.slice(0, 48) || "忌情緒預設發酵成冷戰"}），${natalTriggers.some((t) => t.includes("日柱")) ? "今年流年觸動日支，更須主動傾聽、忌賭氣下結論。" : "有話直說、立明規則最護緣。"}`,
      weeklyHabit: `每週主動連結 1 位【${dm.xiYong[0]}】行互補屬性的核心貴人或夥伴，並為月亮【${natalChart.moonSign}】留出不被打擾的情緒溝通時間。`,
      decisionTrigger: `關係警訊：若互動反覆觸發人類圖「${humanDesign.notSelf}」超過兩週，立刻安排 30 分鐘理性復盤，不要冷處理。`,
      mantra: "清晰邊界，長久滋養。",
    },
    {
      domain: "身心調候",
      doAction: `重點保養【${jiWellness.organ}】並以【${dm.xiYong[0]}】行調候：${xiWellness.habit}，日常空間與穿搭導入「${ELEMENT_COLORS[dm.xiYong[0]]}」${fengShui ? `並善用今年旺方【${fengShui.annualHighlights.topProsperityDir.split("（")[0]}】` : ""}。`,
      avoidAction: `${taiSuiTypes.length ? `今年逢【${taiSuiTypes[0]}】，嚴忌熬夜硬扛與高危衝動行程；` : ""}留意「${jiWellness.symptom}」，忌用咖啡因或報復性滑手機硬撐過載。`,
      weeklyHabit: `${xiWellness.diet}；每週固定保留 2 個「零工作訊息」的 90 分鐘修復時段。`,
      decisionTrigger: `過載停機線：連續 3 天出現失眠、暴躁或「${humanDesign.notSelf}」時，立刻排空非核心會議並提早 1 小時入睡。`,
      mantra: "穩住節律，即為改運。",
    },
  ];

  const luckyElementsGuide = {
    xiYong: dm.xiYong,
    jiShen: dm.jiShen,
    colors: dm.xiYong.map((e) => `${e}（${ELEMENT_COLORS[e]}）`).join(" ｜ "),
    directions: `${dm.xiYong.map((e) => `${e}位：${ELEMENT_DIRS[e]}`).join("、")}${fengShui ? `；${targetYear}飛星旺方：${fengShui.annualHighlights.topProsperityDir.split("（")[0]}` : ""}；奇門利方：${qimen.auspiciousDirection}`,
    rhythmTip: `遇事遵循人類圖【${humanDesign.strategy}】與【${humanDesign.authority.split("（")[0]}】，並於【${peakMonths.slice(0, 2).map((m) => m.monthName).join("、") || "喜用月"}】配合「未來 7 日擇吉」挑上吉日出手。`,
  };

  // --- 4B. Pro/Master Exclusive Strategic Dossier (100% Distinct 3-Year Roadmap + Monthly-Synced 4-Season Calendar!) ---
  const dayZhi = bazi.pillars[2].zhi;
  const monthZhi = bazi.pillars[1].zhi;
  const yearZhi = bazi.pillars[0].zhi;

  const threeYearRoadmap: ProThreeYearNode[] = [0, 1, 2].map((offset) => {
    const yr = targetYear + offset;
    const pt = bazi.fortuneKLine.find((k) => k.year === yr);
    const dy = bazi.daYun.find((d) => yr >= d.startYear && yr <= d.endYear) || currentDaYun;
    const gz = pt?.ganZhi || yearToGanZhi(yr);
    const yrG = gz[0];
    const yrZ = gz[1];
    const yrGanTg = stemTenGod(dm.gan, yrG);
    const yrZhiTg = stemTenGod(dm.gan, ZHI_MAIN_STEM[yrZ] || dm.gan);
    const yrTgMeta = TEN_GOD_ANNUAL_DB[yrGanTg] || TEN_GOD_ANNUAL_DB["正印"];
    const yrZhiMeta = TEN_GOD_ANNUAL_DB[yrZhiTg] || TEN_GOD_ANNUAL_DB["正印"];

    const close =
      offset === 0
        ? annualScore
        : pt?.close ?? clamp(kClose + (offset === 1 ? 4 : -2), 40, 88);
    const isBullYr = pt ? pt.trend === "bull" : close >= 64;
    const isXiDaYun = dy?.favorability === "喜用";
    const posture: ProThreeYearNode["posture"] =
      close >= 74 && (isBullYr || isXiDaYun)
        ? "積極擴張"
        : close >= 64
        ? "精準突破"
        : close >= 54
        ? "築底佈局"
        : "嚴守現金流";

    // Unique per-year cross-system signals (TenGod + Branch Interaction + Personal Year + Profection + Flying Star)
    const dayRel = checkBranchPair(yrZ, dayZhi);
    const monthRel = checkBranchPair(yrZ, monthZhi);
    const yearRel = checkBranchPair(yrZ, yearZhi);
    const pYearNum = computePersonalYearNum(birthMonth, birthDay, yr);
    const pYearHint = PERSONAL_YEAR_ROADMAP_HINT[pYearNum] || PERSONAL_YEAR_ROADMAP_HINT[1];
    const profHouse = annualProfection
      ? ((annualProfection.activatedHouse - 1 + offset) % 12) + 1
      : ((yr - 2000) % 12 + 12) % 12 + 1;
    const starInfo = getAnnualCenterStarTheme(yr);

    const annualSignals: string[] = [
      `流年${yrGanTg}×${yrZhiTg}`,
      `靈數${pYearNum}號·${pYearHint.theme}`,
      PROFECTION_HOUSE_SHORT[profHouse],
      `${starInfo.star}星入中`,
    ];
    if (dayRel.kind === "clash") annualSignals.push(`日支${dayRel.label}`);
    else if (dayRel.kind === "combo") annualSignals.push(`日支${dayRel.label}`);
    if (monthRel.kind === "clash") annualSignals.push(`月令${monthRel.label}`);
    if (yearRel.kind === "same") annualSignals.push("值太歲");
    else if (yearRel.kind === "clash") annualSignals.push("沖太歲");

    const triggerSentence =
      dayRel.kind === "clash"
        ? `流年地支【${yrZ}】與日支構成「${dayRel.label}」，居住、作息或親密關係有換軌契機；`
        : monthRel.kind === "clash"
        ? `流年地支【${yrZ}】沖動月令提綱（${monthRel.label}），職場平台或商業模式迎來重組；`
        : dayRel.kind === "combo" || monthRel.kind === "combo"
        ? `流年地支【${yrZ}】與原局成【${dayRel.kind === "combo" ? dayRel.label : monthRel.label}】，貴人結盟順暢；`
        : yearRel.kind === "same" || yearRel.kind === "clash"
        ? `逢【${yearRel.kind === "same" ? "本命值太歲" : "沖太歲"}】年，宜主動求變定錨而非被動僵持；`
        : `原局地支無劇烈硬沖，利於專心放大【${yrGanTg}】主線；`;

    const actionFocus = `${yr}（${gz}・${yrTgMeta.yearTag}）步入靈數「${pYearNum}號${pYearHint.theme}」與希臘「${PROFECTION_HOUSE_SHORT[profHouse]}」。${triggerSentence}${
      posture === "積極擴張" || posture === "精準突破"
        ? `${yrTgMeta.careerFocus}，並同步落實「${pYearHint.focus}」。`
        : `${yrZhiMeta.wealthFocus}，優先把心力放在「${pYearHint.focus}」以蓄足後勁。`
    }`;

    const riskWatch =
      posture === "嚴守現金流" || dayRel.kind === "clash" || monthRel.kind === "clash"
        ? `風控重點：${yrTgMeta.cautionPlay}`
        : `節奏提醒：搭配【${starInfo.theme}】，切忌因順風而鬆懈合約與停損紀律。`;

    return {
      year: yr,
      ganZhi: gz,
      daYun: pt?.daYun || dy?.ganZhi || "大運轉換",
      kClose: close,
      posture,
      headline: `${yr}（${gz}）${yrTgMeta.yearTag}｜${posture}`,
      actionFocus,
      ganTenGod: yrGanTg,
      zhiTenGod: yrZhiTg,
      annualSignals: annualSignals.slice(0, 4),
      riskWatch,
    };
  });

  // 4-Season Quarterly Calendar — 100% Synced to targetYear's REAL monthlyRhythm (Zero Conflict & Year-Specific!)
  const quarterSpecs: {
    quarter: ProQuarterWindow["quarter"];
    months: string;
    el: ElementName;
    monthIndices: [number, number, number];
  }[] = [
    { quarter: "Q1 春生", months: "正月–三月（寅卯辰）", el: "木", monthIndices: [0, 1, 2] },
    { quarter: "Q2 夏長", months: "四月–六月（巳午未）", el: "火", monthIndices: [3, 4, 5] },
    { quarter: "Q3 秋收", months: "七月–九月（申酉戌）", el: "金", monthIndices: [6, 7, 8] },
    { quarter: "Q4 冬藏", months: "十月–臘月（亥子丑）", el: "水", monthIndices: [9, 10, 11] },
  ];

  const quarterlyCalendar: ProQuarterWindow[] = quarterSpecs.map((q) => {
    const qMonths = q.monthIndices
      .map((idx) => monthlyRhythm[idx])
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
    const isXi = dm.xiYong.includes(q.el);
    const isJi = dm.jiShen.includes(q.el);

    const qScore =
      qMonths.length === 3
        ? Math.round((qMonths[0].score + qMonths[1].score + qMonths[2].score) / 3)
        : clamp(66 + (isXi ? 16 : 0) - (isJi ? 14 : 0) - (highPressure ? 4 : 0));

    const rating: ProQuarterWindow["rating"] =
      qScore >= 78
        ? "黃金進攻季"
        : qScore >= 68
        ? "穩步累積季"
        : qScore >= 58
        ? "彈性調整季"
        : "防守蓄能季";

    const bestInQ = qMonths.length > 0 ? [...qMonths].sort((a, b) => b.score - a.score)[0] : undefined;
    const worstInQ = qMonths.length > 0 ? [...qMonths].sort((a, b) => a.score - b.score)[0] : undefined;
    const bestTgMeta = bestInQ ? TEN_GOD_ANNUAL_DB[bestInQ.ganTenGod] : undefined;
    const worstTgMeta = worstInQ ? TEN_GOD_ANNUAL_DB[worstInQ.ganTenGod] : undefined;

    return {
      quarter: q.quarter,
      months: q.months,
      dominantElement: q.el,
      score: qScore,
      rating,
      monthGanZhis: qMonths.map((m) => `${m.ganZhi}(${m.ganTenGod})`),
      bestFor: bestInQ && bestTgMeta
        ? `本季強點在【${bestInQ.monthName} ${bestInQ.ganZhi}・${bestInQ.ganTenGod}（${bestInQ.score}分）】：${bestTgMeta.monthBoost}`
        : isXi
        ? `當令【${q.el}】正合你喜用，利簽約提案與擴大曝光。`
        : `氣場穩健，適合按步交付與深化核心客戶。`,
      avoid: worstInQ && worstTgMeta && worstInQ.score <= 64
        ? `留意【${worstInQ.monthName} ${worstInQ.ganZhi}・${worstInQ.ganTenGod}（${worstInQ.score}分）】：${worstTgMeta.monthGuard}`
        : `本季結構平穩，唯須維持既有專案里程碑、勿因順風而輕忽細節。`,
    };
  });

  const divergentDims = crossDimensions.filter((d) => d.signalType === "矛盾信號");
  const wealthRiskMatrix = {
    incomeEngine: `以八字【${dm.patternName}】× 紫微財帛【${wealthStarsText}】× 星盤天頂【${natalChart.midheavenSign}】為本命引擎，並在 ${targetYear}（${annualGZ}）借【${annualGanTenGod}】落實「${ganTgProfile.careerFocus}」。`,
    leakageRisk: `忌神【${dm.jiShen.join("、")}】旺月（${cautionMonths.map((m) => m.monthName).join("、") || "低潮月"}）與紫微流年壓力（${pressureScore}/100）重疊處，最易因情緒加倉、人情包袱或合約疏漏損耗。`,
    leveragePoint: `姓名總格【${nameology.fiveGrids.zongGe.num}畫・${nameology.fiveGrids.zongGe.luck.split("（")[0]}】配人類圖【${humanDesign.type}（${humanDesign.channels.length}條通道）】，在【${quarterlyCalendar.reduce((a, b) => (b.score > a.score ? b : a)).quarter}】放大槓桿勝率最高。`,
    defenseFloor: `單筆高風險投入不超過可支配資產 15%，保留 6 個月現金安全墊；簽約前必核對人類圖【${humanDesign.authority.split("（")[0]}】與奇門利方【${qimen.auspiciousDirection}】。`,
  };

  const topQuarter = [...quarterlyCalendar].sort((a, b) => b.score - a.score)[0];
  const decisionProtocol = [
    {
      step: "01・能量啟動檢核",
      system: `人類圖 · ${humanDesign.type}`,
      rule: `先確認是否符合原廠策略【${humanDesign.strategy}】，絕不因焦慮或他人催促強行發起。`,
    },
    {
      step: "02・內在權威拍板",
      system: `人類圖 · ${humanDesign.authority.split("（")[0]}`,
      rule: `重大決定必經【${humanDesign.authority.split("（")[0]}】確認，同時檢視月亮【${natalChart.moonSign}】是否處於情緒放大期。`,
    },
    {
      step: "03・年度黃金窗口",
      system: `${targetYear} 流年 · ${topQuarter?.quarter || "Q1"}`,
      rule: `將簽約、轉職或上線優先排在【${topQuarter?.quarter || "Q1"}（${topQuarter?.score || 75}分）】及【${peakMonths.slice(0, 2).map((m) => m.monthName).join("／") || "旺月"}】並避開【${cautionMonths[0]?.monthName || "守成月"}】。`,
    },
    {
      step: "04・空間方位與反證",
      system: `飛星 × 奇門`,
      rule: `借力${fengShui ? `飛星旺方【${fengShui.annualHighlights.topProsperityDir.split("（")[0]}】與` : ""}奇門利方【${qimen.auspiciousDirection}】，並預先寫下最壞情境停損線。`,
    },
  ];

  const divergenceArbitration =
    divergentDims.length > 0
      ? `十脈交叉驗證在【${divergentDims.map((d) => d.dimension).join("、")}】偵測到東西分歧：代表「高回報機會與結構阻力並存」。專業解法為「雙軌試水溫法」——先以 20% 資源小步實測 30 天，以真實數據驗證後再決定是否加碼。`
      : `十脈交叉驗證整體方向高度一致（共振 ${overallResonanceScore}%，無劇烈矛盾分歧），可將 80% 精力直接投入 ${targetYear} 核心主戰場，無需過度猶豫內耗。`;

  const proStrategicDossier = {
    threeYearRoadmap,
    quarterlyCalendar,
    wealthRiskMatrix,
    decisionProtocol,
    divergenceArbitration,
  };

  // --- 5. Copyable Plain-Text Master Dossier Summary ---
  const plainTextBrief = [
    `【天機玄樞 · 十脈合參全盤總論】`,
    `命造：${userName}｜推算流年：${targetYear} 年（${annualGZ}・${ganTgProfile.yearTag}）`,
    `命格定調：${dmMeta.title}（${overallGrade}・綜合指數 ${overallScore}/100・當前盤勢：${currentPhaseTag}）`,
    `古典批詩：${coupletLine1}；${coupletLine2}。`,
    `────────────────────────`,
    `【十脈年度流年總覽（${targetYear}）】`,
    annualVerdict,
    `• 全年高峰月：${peakMonths.map((m) => `${m.monthName}${m.ganZhi}(${m.score}分)`).join("、") || "順勢推進"}`,
    `• 須守成月份：${cautionMonths.map((m) => `${m.monthName}${m.ganZhi}(${m.score}分)`).join("、") || "平穩可控"}`,
    `────────────────────────`,
    `【四維原廠身分】`,
    `• 子平八字：${dm.gan}${dm.element}日主（${dm.strengthLabel}・${dm.patternName}），喜用【${dm.xiYong.join("、")}】、忌【${dm.jiShen.join("、")}】`,
    `• 紫微斗數：命宮【${mingStarsText}】・${ziwei.patternBadges[0]}・${ziwei.fiveElementsClass}（流年壓力 ${pressureScore}/100）`,
    `• 西洋星盤：太陽${natalChart.sunSign} × 月亮${natalChart.moonSign} × 上升${natalChart.ascendantSign}（天頂 ${natalChart.midheavenSign}）`,
    `• 人類圖：${humanDesign.type} ${humanDesign.profile}｜策略：${humanDesign.strategy}｜權威：${humanDesign.authority.split("（")[0]}`,
    `────────────────────────`,
    `【六維盤勢指數】`,
    radarAxes.map((a) => `${a.label} ${a.score}分(${a.tag})`).join(" ｜ "),
    `────────────────────────`,
    ...chapters.flatMap((c) => [
      `【${c.numeral}、${c.title}】${c.headline}`,
      c.body,
      `▸ 核心結論：${c.keyTakeaway}`,
      "",
    ]),
    `【未來三年戰略演進】`,
    ...threeYearRoadmap.map((yr) => `• ${yr.headline}（K線 ${yr.kClose}）：${yr.actionFocus}`),
    `────────────────────────`,
    `【開運與決策心法】`,
    `• 喜用配色：${luckyElementsGuide.colors}`,
    `• 有利方位：${luckyElementsGuide.directions}`,
    `• 決策節奏：${luckyElementsGuide.rhythmTip}`,
  ].join("\n");

  return {
    overallScore,
    overallGrade,
    archetypeTitle: `${dmMeta.title}・${dm.patternName}`,
    poeticCouplet: [coupletLine1, coupletLine2],
    currentPhaseTag,
    currentPhaseSummary,
    currentDaYunBrief,
    radarAxes,
    chapters,
    coreStrengths,
    riskGuardrails,
    actionPlaybook,
    luckyElementsGuide,
    annualPanorama,
    proStrategicDossier,
    honestVerdict,
    plainTextBrief,
  };
}

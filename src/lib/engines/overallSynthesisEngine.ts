import { SIXTY_JIAZI_DB } from "../data/baziSixtyJiazi";
import { ZIWEI_STARS_DB } from "../data/ziweiStarsDB";
import type {
  BaziResult,
  CrossVerificationItem,
  DailyXiaoLiuRen,
  ElementName,
  HumanDesignResult,
  MasterCommentaryChapter,
  MasterSynthesisReport,
  NameologyResult,
  NatalChartResult,
  QimenSnapshot,
  RadarAxisItem,
  StrategicDomainAction,
  ZiWeiResult,
} from "../types";

const ELEMENT_COLORS: Record<ElementName, string> = {
  木: "青綠、松石、森系原木色",
  火: "硃砂紅、暖橘、赤金與暖紫",
  土: "米黃、赭石、卡其與大地棕",
  金: "象牙白、月銀、香檳古金色",
  水: "墨黑、靛藍、藏青與玄石色",
};

const ELEMENT_DIRS: Record<ElementName, string> = {
  木: "正東、東南",
  火: "正南",
  土: "本地居中、西南、東北",
  金: "正西、西北",
  水: "正北",
};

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

function clamp(n: number, min = 28, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function getScoreTag(score: number): string {
  if (score >= 82) return "強勢主場";
  if (score >= 70) return "穩健向好";
  if (score >= 58) return "蓄勢待發";
  return "宜守待時";
}

export function buildMasterSynthesis(params: {
  userName: string;
  targetYear: number;
  bazi: BaziResult;
  ziwei: ZiWeiResult;
  natalChart: NatalChartResult;
  humanDesign: HumanDesignResult;
  nameology: NameologyResult;
  dailyFortune: DailyXiaoLiuRen;
  qimen: QimenSnapshot;
  crossDimensions: CrossVerificationItem[];
  overallResonanceScore: number;
}): MasterSynthesisReport {
  const {
    userName,
    targetYear,
    bazi,
    ziwei,
    natalChart,
    humanDesign,
    nameology,
    dailyFortune,
    qimen,
    crossDimensions,
    overallResonanceScore,
  } = params;

  const dm = bazi.dayMaster;
  const dmMeta = DAY_MASTER_ARCHETYPE[dm.gan] || { title: "五行和鳴・自立成局", image: `${dm.gan}${dm.element}成形` };
  const dayPillarClassic = SIXTY_JIAZI_DB[bazi.pillars[2].ganZhi];

  // Locate current DaYun & targetYear K-Line point
  const currentDaYun =
    bazi.daYun.find((d) => targetYear >= d.startYear && targetYear <= d.endYear) || bazi.daYun[2] || bazi.daYun[0];
  const kPoint =
    bazi.fortuneKLine.find((k) => k.year === targetYear) ||
    bazi.fortuneKLine[Math.floor(bazi.fortuneKLine.length / 2)];
  const nextKPoint = bazi.fortuneKLine.find((k) => k.year === targetYear + 1);

  const mingPalace = ziwei.palaces.find((p) => p.name === "命宮") || ziwei.palaces[0];
  const careerPalace = ziwei.palaces.find((p) => p.name === "官祿宮") || ziwei.palaces[0];
  const wealthPalace = ziwei.palaces.find((p) => p.name === "財帛宮") || ziwei.palaces[0];
  const spousePalace = ziwei.palaces.find((p) => p.name === "夫妻宮") || ziwei.palaces[0];

  const mingStarsText = mingPalace.majorStars.map((s) => s.name + (s.borrowed ? "(借)" : "")).join("・") || "空宮借星";
  const careerStarsText = careerPalace.majorStars.map((s) => s.name).join("・") || "借星彈局";
  const wealthStarsText = wealthPalace.majorStars.map((s) => s.name).join("・") || "借星蓄財";
  const spouseStarsText = spousePalace.majorStars.map((s) => s.name).join("・") || "空宮借星";

  const tensionAspects = natalChart.aspects.filter((a) => a.nature === "張力");
  const harmonicAspects = natalChart.aspects.filter((a) => a.nature === "和諧");
  const primaryTension = tensionAspects[0];
  const primaryHarmony = harmonicAspects[0];

  const pressureScore = ziwei.targetYearInfo.pressureScore;
  const kClose = kPoint?.close ?? 62;
  const kBull = kPoint?.trend === "bull";
  const highPressure = pressureScore >= 65;

  // --- 1. Six-Dimension Radar Scores (0-100) ---
  const foundationScore = clamp(
    64 +
      (dm.strengthScore >= 35 && dm.strengthScore <= 72 ? 14 : 6) +
      (ziwei.patternBadges.length >= 2 ? 8 : 4) +
      (humanDesign.channels.length >= 2 ? 6 : 2)
  );

  const careerCross = crossDimensions.find((d) => d.dimension === "事業官祿");
  const careerScore = clamp(
    (careerCross?.confidence ?? 72) +
      (careerCross?.signalType === "強共識信號" ? 4 : -4) +
      (kBull ? 4 : -2)
  );

  const wealthCross = crossDimensions.find((d) => d.dimension === "財運累積");
  const wealthScore = clamp(
    (wealthCross?.confidence ?? 70) +
      (currentDaYun?.favorability === "喜用" ? 8 : currentDaYun?.favorability === "忌神" ? -8 : 0) +
      (nameology.baziMatchScore >= 75 ? 4 : 0)
  );

  const relCross = crossDimensions.find((d) => d.dimension === "感情人際");
  const relationshipScore = clamp(
    (relCross?.confidence ?? 72) - (spousePalace.majorStars.some((s) => s.mutagen === "忌") ? 8 : 0) + (harmonicAspects.length >= 3 ? 6 : 0)
  );

  const resilienceScore = clamp(
    94 - pressureScore * 0.42 + (humanDesign.definedCenters.length >= 4 ? 6 : 2)
  );

  const timingScore = clamp(
    kClose * 0.65 +
      (currentDaYun?.favorability === "喜用" ? 26 : currentDaYun?.favorability === "忌神" ? 10 : 18) +
      (highPressure ? -7 : 5)
  );

  const radarAxes: RadarAxisItem[] = [
    {
      key: "foundation",
      label: "先天格局",
      shortLabel: "格局",
      score: foundationScore,
      tag: getScoreTag(foundationScore),
      reason: `八字【${dm.patternName}】配紫微【${ziwei.patternBadges[0]}】，先天骨架清晰、辨識度高。`,
    },
    {
      key: "career",
      label: "事業突破",
      shortLabel: "事業",
      score: careerScore,
      tag: getScoreTag(careerScore),
      reason: `官祿宮坐【${careerStarsText}】，呼應星盤天頂【${natalChart.midheavenSign}】與人類圖【${humanDesign.type}】。`,
    },
    {
      key: "wealth",
      label: "財富蓄能",
      shortLabel: "財富",
      score: wealthScore,
      tag: getScoreTag(wealthScore),
      reason: `財帛宮【${wealthStarsText}】搭配喜用【${dm.xiYong.join("、")}】，重結構化累積與現金流節奏。`,
    },
    {
      key: "relationship",
      label: "人際情感",
      shortLabel: "人際",
      score: relationshipScore,
      tag: getScoreTag(relationshipScore),
      reason: `夫妻宮【${spouseStarsText}】配月亮【${natalChart.moonSign}】，重深層信任與清晰邊界。`,
    },
    {
      key: "resilience",
      label: "抗壓韌性",
      shortLabel: "抗壓",
      score: resilienceScore,
      tag: getScoreTag(resilienceScore),
      reason: `今年紫微流年壓力值 ${pressureScore}/100，搭配【${humanDesign.authority.split("（")[0]}】可穩住內在節拍。`,
    },
    {
      key: "timing",
      label: "天時順勢",
      shortLabel: "天時",
      score: timingScore,
      tag: getScoreTag(timingScore),
      reason: `現行【${currentDaYun?.ganZhi || "本命"}】大運（${currentDaYun?.favorability || "中性"}），${targetYear} 年 K 線收 ${kClose}。`,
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

  const currentPhaseTag: MasterSynthesisReport["currentPhaseTag"] =
    kBull && !highPressure
      ? "順風擴張期"
      : kBull && highPressure
      ? "結構突破期"
      : !kBull && !highPressure
      ? "穩健築底期"
      : "防禦蓄能期";

  const currentDaYunBrief = currentDaYun
    ? `現行 ${currentDaYun.startAge}–${currentDaYun.endAge} 歲【${currentDaYun.ganZhi}】大運（${currentDaYun.ganTenGod}・${currentDaYun.element}行${currentDaYun.favorability}，${currentDaYun.startYear}–${currentDaYun.endYear}）`
    : "現行本命盤大運過渡區間";

  const currentPhaseSummary =
    currentPhaseTag === "順風擴張期"
      ? `${targetYear} 年（${kPoint?.ganZhi}）天時與原局同頻，八字 K 線收紅（${kClose}）且紫微流年無重度化忌疊沖，屬於可以果斷推進主戰場、擴大個人品牌與核心資產配置的高勝率窗口。`
      : currentPhaseTag === "結構突破期"
      ? `${targetYear} 年（${kPoint?.ganZhi}）屬於「機會大、體感壓力也大」的破局之年：八字 K 線偏多（${kClose}），但紫微流年壓力達 ${pressureScore}/100。贏家做法不是退縮，而是「砍掉支線雜務、只打最核心的一仗」。`
      : currentPhaseTag === "穩健築底期"
      ? `${targetYear} 年（${kPoint?.ganZhi}）外在環境節奏放緩（K 線 ${kClose}），但紫微壓力可控（${pressureScore}/100）。最適合打磨系統、優化現金流結構與佈局長期籌碼，靜待下波喜用流年點火。`
      : `${targetYear} 年（${kPoint?.ganZhi}）雙系統同步提示高防守期：流年干支壓制原局且紫微壓力達 ${pressureScore}/100。今年最大的獲利就是「不犯大錯、不亂加槓桿、守住本金與健康」。`;

  // Classical Poetic Couplet (7-char x 2, dynamically rooted in actual pillars & stars)
  const topMainStar = mingPalace.majorStars[0]?.name || "紫微";
  const topMainStarClassic = ZIWEI_STARS_DB[topMainStar];
  const xiMain = dm.xiYong[0] || "木";
  const hdShortAuth = humanDesign.authority.split("（")[0].slice(0, 4);
  const coupletLine1 = `${dmMeta.image}成${dm.patternName.slice(0, 2)}，${topMainStar}入命曜中宮`;
  const coupletLine2 =
    currentPhaseTag === "順風擴張期" || currentPhaseTag === "結構突破期"
      ? `順行${xiMain}運乘風起，守住${hdShortAuth.slice(0, 2)}自貫通`
      : `蓄勢待時修內功，補${xiMain}藏鋒靜待龍`;

  // --- 2. Four Master Editorial Commentary Chapters ---
  const chapters: MasterCommentaryChapter[] = [
    {
      numeral: "壹",
      title: "本命底盤與天賦結構",
      subtitle: "你是什麼樣的人・原局根基總判",
      headline: `${dm.gan}${dm.element}${dm.strengthLabel}配「${dm.patternName}」，天生自帶【${ziwei.patternBadges[0]}】與【${humanDesign.type} ${humanDesign.profile}】能量底色`,
      body: `${userName}此造以【${bazi.pillars[2].ganZhi}】為日柱（${dayPillarClassic ? `《三命通會》稱「${dayPillarClassic.archetype}」：${dayPillarClassic.classicalNote}` : `${dm.gan}${dm.element}日主`}），生於${bazi.pillars[1].zhi}月（${dm.deLing ? "得令當旺" : "月令未直接生扶"}），綜合根氣評分 ${dm.strengthScore}/100，定性為「${dm.strengthLabel}・${dm.patternName}」。紫微斗數命宮落【${mingPalace.earthlyBranch}宮】坐【${mingStarsText}】${topMainStarClassic ? `（${topMainStar}：${topMainStarClassic.huaQi}）` : ""}，屬「${ziwei.fiveElementsClass}」，與西洋星盤「太陽${natalChart.sunSign} × 月亮${natalChart.moonSign} × 上升${natalChart.ascendantSign}」高度呼應。更關鍵的是，人類圖揭示你的原廠設定為「${humanDesign.type}（${humanDesign.profile} ${humanDesign.profileName}）」，擁有 ${humanDesign.channels.length} 條貫通通道，意味著你最適合建立「高度契合自己能量設計」的專屬戰場。`,
      keyTakeaway: `天賦公式：以【${dm.patternName}】立專業壁壘，用【${natalChart.midheavenSign}】天頂方向做事業定位，並依循人類圖「${humanDesign.strategy}」篩選機會。`,
      sources: ["八字九典", "紫微十二宮", "NASA星盤", "人類圖64閘門"],
    },
    {
      numeral: "貳",
      title: "整體盤勢與流年節奏",
      subtitle: `${targetYear} 流年定性・大運交會判讀`,
      headline: `${currentPhaseTag}｜${currentDaYun?.ganZhi || "現行"}大運（${currentDaYun?.favorability || "中性"}）交會 ${targetYear} ${kPoint?.ganZhi || ""} 流年`,
      body: `拉高視角看整盤時間軸：你目前正行「${currentDaYunBrief}」。在此十年背景板上，${targetYear} 年（${kPoint?.ganZhi}）運勢 K 線呈現「${kPoint?.open} → ${kPoint?.close}」（${kBull ? "陽線順勢" : "陰線整理"}，關鍵標籤：${kPoint?.tags.join("、") || "平穩"}），而紫微流年命宮走到【${ziwei.targetYearInfo.yearlyPalace}】，年度壓力指數為 ${pressureScore}/100。${currentPhaseSummary}${nextKPoint ? ` 提前預覽明年 ${nextKPoint.year} 年（${nextKPoint.ganZhi}），K 線預估收在 ${nextKPoint.close}（${nextKPoint.trend === "bull" ? "動能延續走揚" : "轉入整理換檔"}），因此今年下半年的佈局務必為明年預留彈性。` : ""}`,
      keyTakeaway: `今年核心紀律：跨體系共振度 ${overallResonanceScore}/100，強共識領域果斷押注，高壓或分歧區間只做可承擔回撤的小步驗證。`,
      sources: ["45年運勢K線", "紫微流年四化", "跨體系驗證"],
    },
    {
      numeral: "參",
      title: "核心盲點與風險防線",
      subtitle: "最容易內耗或失分的結構警示",
      headline: `嚴防忌神【${dm.jiShen.join("、")}】引動＋人類圖「${humanDesign.notSelf}」訊號與化忌執念`,
      body: `專業命理不只報喜，更要幫你提前排雷。第一層風險來自八字結構：日主忌神落在【${dm.jiShen.join("、")}】，每逢相關干支旺相的月份或年份，最容易出現判斷過度樂觀或資金週轉失衡；第二層來自紫微四化：${ziwei.huaJiAlerts[0]?.description || "流年四化交會處易生反覆執著，需防在錯的戰場耗損心力"}；第三層來自星盤與人類圖內在機制：${primaryTension ? `星盤存在【${primaryTension.planetA} ${primaryTension.type} ${primaryTension.planetB}】張力相位（容許度 ${primaryTension.orb}°），` : ""}當你違背「${humanDesign.authority.split("（")[0]}」而焦急做決定時，立刻會落入「${humanDesign.notSelf}」的負向循環。此外，目前姓名與八字喜用補益度為 ${nameology.baziMatchScore} 分，${nameology.baziMatchScore >= 75 ? "名局已有助力，可善用本名建立長期個人品牌" : "名局補益偏中性，建議對外事業名、社群稱呼多納喜用五行字義"}。`,
      keyTakeaway: `停損紅線：凡出現「${humanDesign.notSelf}」情緒、且對方或專案與你忌神【${dm.jiShen[0]}】重疊時，立刻暫緩簽約與重倉。`,
      sources: ["躍淵反證檢核", "紫微化忌", "星盤刑沖", "姓名五格"],
    },
    {
      numeral: "肆",
      title: "十脈合參破局心法",
      subtitle: "可落地的開運改運與實戰總結",
      headline: `以【${dm.xiYong.join("・")}】為能量藥引，結合「${humanDesign.strategy}」與奇門利方【${qimen.auspiciousDirection}】`,
      body: `綜合東西方十大命理系統，對你回報率最高的破局公式極其清晰：對外，把事業重心鎖定在【${dm.xiYong.join("、")}】五行對應的產業、資源與合作夥伴，工作環境與穿搭可適量納入「${ELEMENT_COLORS[dm.xiYong[0]]}」，重要談判與佈局優先借勢奇門遁甲利方【${qimen.auspiciousDirection}】（${qimen.dunType}${qimen.juNumber}局・值使${qimen.zhiShiDoor.split("（")[0]}）；對內，所有重大抉擇嚴格通過人類圖【${humanDesign.authority}】檢驗，${primaryHarmony ? `並充分放大你星盤【${primaryHarmony.planetA} ${primaryHarmony.type} ${primaryHarmony.planetB}】的天然順風優勢；` : ""}日常行動則可搭配今日小六壬【${dailyFortune.palace}・${dailyFortune.luckLevel}】與本網站的「未來 7 日專屬擇吉」踩準微觀節奏。命盤是地圖，紀律是方向盤——走對大運、避開忌坑，人生複利自然拉開差距。`,
      keyTakeaway: `開運四要：補【${dm.xiYong.join("／")}】氣場、守【${humanDesign.authority.split("（")[0]}】決策、借【${qimen.auspiciousDirection.split("（")[0]}】方位、盯【${targetYear}】流年節點。`,
      sources: ["《窮通寶典》調候", "人類圖策略", "奇門遁甲", "小六壬速占"],
    },
  ];

  // --- 3. Core Strengths & Risk Guardrails ---
  const coreStrengths = [
    {
      title: `原局格局清晰：${dm.patternName} × ${ziwei.patternBadges[0]}`,
      detail: `八字與紫微雙系統同向印證，具備建立個人核心壁壘與長期聲譽的結構條件。`,
      source: "八字 × 紫微",
    },
    {
      title: `天賦決策引擎：${humanDesign.type}（${humanDesign.channels.length} 條通道）`,
      detail: `以「${humanDesign.strategy}」啟動行動，只要踩對內在權威，長期續航力遠勝同儕。`,
      source: "人類圖 BodyGraph",
    },
    {
      title: `星盤顯化主軸：太陽${natalChart.sunSign} × 天頂${natalChart.midheavenSign}`,
      detail: primaryHarmony
        ? `自帶【${primaryHarmony.planetA} ${primaryHarmony.type} ${primaryHarmony.planetB}】和諧相位，在關鍵舞台容易獲得貴人與結構順風。`
        : `${natalChart.dominantElementNote}`,
      source: "西洋星盤",
    },
  ];

  const riskGuardrails = [
    {
      title: `忌神【${dm.jiShen.join("、")}】過旺期的決策失真`,
      detail: `忌神流年或流月切忌憑一時衝動擴張債務、重倉押注或簽訂權責不清的合作。`,
      source: "八字喜忌",
    },
    {
      title: `流年化忌與壓力負荷（${pressureScore}/100）`,
      detail: ziwei.huaJiAlerts[0]?.description || "逢化忌落宮需減少無效內耗，將精力集中在高確定性目標。",
      source: "紫微化忌檢測",
    },
    {
      title: `非我陷阱：警惕「${humanDesign.notSelf}」訊號`,
      detail: primaryTension
        ? `星盤【${primaryTension.planetA} ${primaryTension.type} ${primaryTension.planetB}】易放大內在拉扯，遇焦慮時先暫停 24 小時再拍板。`
        : `只要開始感到明顯「${humanDesign.notSelf}」，代表方向偏離原廠設計，需立刻回歸「${humanDesign.authority.split("（")[0]}」。`,
      source: "人類圖 × 星盤",
    },
  ];

  // --- 4. Four-Domain Action Playbook ---
  const actionPlaybook: StrategicDomainAction[] = [
    {
      domain: "事業決策",
      doAction: `聚焦能發揮「${dm.patternName}」與天頂「${natalChart.midheavenSign}」優勢的主線專案，建立不可替代的系統化作品。`,
      avoidAction: "同時開太多分散精力的副線，或在情緒焦急、未經內在權威確認下倉促接案／跳槽。",
      mantra: "寧做一道深井，不挖十處淺坑。",
    },
    {
      domain: "財富佈局",
      doAction: `順應喜用【${dm.xiYong.join("、")}】波段分批累積核心資產，並將專業輸出轉化為可複製的穩定現金流。`,
      avoidAction: `在忌神【${dm.jiShen[0]}】流月或高壓年（${pressureScore}/100）追高加槓桿、聽信他人情緒化明牌。`,
      mantra: "順勢放大籌碼，逆風死守現金流。",
    },
    {
      domain: "關係經營",
      doAction: `篩選五行補益【${dm.xiYong[0]}】或價值觀同頻的長期夥伴，重大合作先用「雙人合盤」校驗分工邊界。`,
      avoidAction: `讓夫妻宮【${spouseStarsText}】與月亮【${natalChart.moonSign}】的情緒期望陷入猜忌內耗，有話直說、立明規則。`,
      mantra: "好關係靠互補與邊界，不靠單方委屈。",
    },
    {
      domain: "身心調候",
      doAction: `遵循《窮通寶典》調候建議（${dm.tiaoHou.slice(0, 26)}…），日常多接觸「${ELEMENT_COLORS[dm.xiYong[0]]}」與自然採光。`,
      avoidAction: "長期熬夜透支與無節制消耗注意力，忽略身體發出的疲勞與非我警訊。",
      mantra: "穩住節律與睡眠，就是最高級的改運。",
    },
  ];

  const luckyElementsGuide = {
    xiYong: dm.xiYong,
    jiShen: dm.jiShen,
    colors: dm.xiYong.map((e) => `${e}（${ELEMENT_COLORS[e]}）`).join(" ｜ "),
    directions: `${dm.xiYong.map((e) => `${e}位：${ELEMENT_DIRS[e]}`).join("、")}；奇門利方：${qimen.auspiciousDirection}`,
    rhythmTip: `遇事遵循人類圖【${humanDesign.strategy}】與【${humanDesign.authority.split("（")[0]}】，重要簽約前配合「未來 7 日專屬擇吉」挑上吉日。`,
  };

  // --- 4B. Pro/Master Exclusive Strategic Dossier (3-Year Roadmap + 4-Season Calendar + Wealth Matrix + Decision Protocol) ---
  const threeYearRoadmap = [0, 1, 2].map((offset) => {
    const yr = targetYear + offset;
    const pt = bazi.fortuneKLine.find((k) => k.year === yr);
    const dy = bazi.daYun.find((d) => yr >= d.startYear && yr <= d.endYear) || currentDaYun;
    const close = pt?.close ?? (offset === 0 ? kClose : clamp(kClose + (offset === 1 ? 4 : -2), 40, 88));
    const isBullYr = pt ? pt.trend === "bull" : close >= 60;
    const isXiDaYun = dy?.favorability === "喜用";
    const posture: "積極擴張" | "精準突破" | "築底佈局" | "嚴守現金流" =
      isBullYr && close >= 68
        ? "積極擴張"
        : isBullYr || isXiDaYun
        ? "精準突破"
        : close >= 52
        ? "築底佈局"
        : "嚴守現金流";
    const tagsStr = pt?.tags?.slice(0, 2).join("・") || (isBullYr ? "順勢推進" : "結構盤整");
    return {
      year: yr,
      ganZhi: pt?.ganZhi || `${yr}年`,
      daYun: pt?.daYun || dy?.ganZhi || "大運轉換",
      kClose: close,
      posture,
      headline: `${yr}（${pt?.ganZhi || ""}）${tagsStr}｜${posture}`,
      actionFocus:
        posture === "積極擴張"
          ? `順勢放大主賽道產出與資產配置，把握【${dm.xiYong[0]}】屬性合作與品牌溢價窗口。`
          : posture === "精準突破"
          ? `集中火力攻克 1–2 個最高槓桿目標，切忌分散資源到不熟悉領域。`
          : posture === "築底佈局"
          ? `優先升級系統壁壘、核心人脈與現金儲備，逢低累積長期籌碼。`
          : `防禦為先，嚴控槓桿與合約風險，確保流動性安全邊際高於 6 個月開支。`,
    };
  });

  const quarterSpecs: {
    quarter: "Q1 春生" | "Q2 夏長" | "Q3 秋收" | "Q4 冬藏";
    months: string;
    el: ElementName;
  }[] = [
    { quarter: "Q1 春生", months: "2–4 月（寅卯辰）", el: "木" },
    { quarter: "Q2 夏長", months: "5–7 月（巳午未）", el: "火" },
    { quarter: "Q3 秋收", months: "8–10 月（申酉戌）", el: "金" },
    { quarter: "Q4 冬藏", months: "11–1 月（亥子丑）", el: "水" },
  ];

  const quarterlyCalendar = quarterSpecs.map((q) => {
    const isXi = dm.xiYong.includes(q.el);
    const isJi = dm.jiShen.includes(q.el);
    const qScore = clamp(
      66 + (isXi ? 18 : 0) - (isJi ? 16 : 0) + (q.el === "土" ? 4 : 0) - (highPressure ? 5 : 0)
    );
    const rating: "黃金進攻季" | "穩步累積季" | "彈性調整季" | "防守蓄能季" =
      qScore >= 80
        ? "黃金進攻季"
        : qScore >= 68
        ? "穩步累積季"
        : qScore >= 56
        ? "彈性調整季"
        : "防守蓄能季";
    return {
      quarter: q.quarter,
      months: q.months,
      dominantElement: q.el,
      score: qScore,
      rating,
      bestFor: isXi
        ? `當令【${q.el}】正合你喜用！最利簽約、提案、發表新作品與擴大曝光。`
        : isJi
        ? `【${q.el}】氣偏旺屬忌神考驗期，宜做內部覆盤、流程優化與精簡開支。`
        : `五行氣場中和，適合穩健交付既定專案、深耕客戶關係與技能升級。`,
      avoid: isJi
        ? "避免在情緒壓力高峰倉促加碼、借貸或做不可逆重大變動。"
        : "避免因進展順遂而輕忽合約細節與時間排程。",
    };
  });

  const divergentDims = crossDimensions.filter((d) => d.signalType === "矛盾信號");
  const wealthRiskMatrix = {
    incomeEngine: `以八字【${dm.patternName}】× 紫微財帛【${wealthStarsText}】× 星盤天頂【${natalChart.midheavenSign}】為核心變現引擎，最適合靠專業定價權與可複用系統創造主動現金流。`,
    leakageRisk: `忌神【${dm.jiShen.join("、")}】當令或紫微流年壓力高檔（${pressureScore}/100）時，最易因「人情面子、情緒性消費或追高短線項目」出現無謂損耗。`,
    leveragePoint: `姓名總格【${nameology.fiveGrids.zongGe.num}畫・${nameology.fiveGrids.zongGe.luck}】搭配人類圖【${humanDesign.type}（${humanDesign.channels.length}條通道）】，在喜用【${dm.xiYong[0]}】大運或季度放大槓桿勝率最高。`,
    defenseFloor: `任何單筆高風險投入不超過可支配資產 15%，並優先保留 6 個月緊急預備金；簽約前必核對人類圖【${humanDesign.authority.split("（")[0]}】與奇門利方【${qimen.auspiciousDirection}】。`,
  };

  const decisionProtocol = [
    {
      step: "01・能量啟動檢核",
      system: `人類圖 · ${humanDesign.type}`,
      rule: `先確認是否符合你的原廠策略【${humanDesign.strategy}】，絕不因焦慮或他人催促強行發起。`,
    },
    {
      step: "02・內在權威拍板",
      system: `人類圖 · ${humanDesign.authority.split("（")[0]}`,
      rule: `重大決定務必經由【${humanDesign.authority.split("（")[0]}】確認，同時觀察月亮【${natalChart.moonSign}】是否處於過度情緒放大狀態。`,
    },
    {
      step: "03・天時五行對頻",
      system: `八字喜用 · ${dm.xiYong.join("／")}`,
      rule: `優先將關鍵談判、簽約或上線排在【${quarterlyCalendar.find((q) => q.rating === "黃金進攻季")?.quarter || "Q1"}】或「未來 7 日擇吉」上吉日。`,
    },
    {
      step: "04・空間方位與反證",
      system: `奇門遁甲 · ${qimen.zhiShiDoor.split("（")[0]}`,
      rule: `重要會面可借力【${qimen.auspiciousDirection}】方位，並針對本命反證風險預先寫下「最壞情境止損線」。`,
    },
  ];

  const divergenceArbitration =
    divergentDims.length > 0
      ? `七脈交叉驗證在【${divergentDims.map((d) => d.dimension).join("、")}】偵測到東西分歧：代表「高回報機會與結構阻力並存」。專業解法為「雙軌試水溫法」——先以 20% 資源小步實測 30 天，以真實數據驗證後再決定是否加碼。`
      : `七脈交叉驗證整體方向高度一致（共振 ${overallResonanceScore}%，無劇烈矛盾分歧），可將 80% 精力直接投入核心主戰場，無需過度猶豫內耗。`;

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
    `命造：${userName}｜推算流年：${targetYear} 年（${kPoint?.ganZhi || ""}）`,
    `命格定調：${dmMeta.title}（${overallGrade}・綜合指數 ${overallScore}/100）`,
    `古典批詩：${coupletLine1}；${coupletLine2}。`,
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
    proStrategicDossier,
    plainTextBrief,
  };
}

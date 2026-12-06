import { Solar } from "lunar-typescript";
import { SIXTY_JIAZI_DB } from "../data/baziSixtyJiazi";
import { ZIWEI_STARS_DB } from "../data/ziweiStarsDB";
import type {
  BaziResult,
  ElementName,
  GoldenDecadeItem,
  HumanDesignResult,
  MonthlyFortuneItem,
  NameologyResult,
  NatalChartResult,
  PersonalDeepProfile,
  PersonalTopicReading,
  ZiWeiResult,
} from "../types";
import { composeDaYunReading, computePersonalYearNum } from "../data/annualNarrativeDB";
import { evaluateMonthlyTransit } from "./monthlyTransitEngine";
import {
  BRANCHES,
  clampScore,
  computeTenGod,
  ELEMENT_COLORS,
  ELEMENT_INDUSTRY,
  ELEMENT_TCM_WELLNESS,
  GAN_ELEMENT,
  STEMS,
  ZHI_ELEMENT,
  ZHI_MAIN_STEM,
} from "../utils/ganZhiCore";

const PATTERN_CAREER_TRACK: Record<string, string> = {
  正官格: "體系領導、高階管理、合規審計、品牌公信力建立與制度型顧問",
  七殺格: "高壓破局創業、危機轉型操盤、獨立戰略顧問、競技投資與開荒業務",
  正財格: "穩健實業經營、資產配置、訂閱制現金流產品與財務運營管理",
  偏財格: "跨界商機整合、資源撮合、流量變現、波段投資與多元品牌矩陣",
  食神格: "深度內容創作、知識付費產品、美學設計、產品研發與口碑型個人品牌",
  傷官格: "反共識評論、創意破框產品、技術創新、自媒體影響力與顛覆型創業",
  正印格: "學術研究、專業培訓、企業幕僚、高信任顧問與長期智慧資產沉澱",
  偏印格: "冷門硬核技術、數據分析、玄學心理洞察、獨立研究與小眾高利基市場",
  建祿格: "獨立專業執業、合夥創業主導、憑個人硬實力打造不可替代壁壘",
  "月刃格（陽刃格）": "高執行強度開拓、主導型團隊領導、強競爭賽道搶占市佔率",
};

function buildMonthlyForecast(
  targetYear: number,
  bazi: BaziResult
): MonthlyFortuneItem[] {
  const dayGan = bazi.dayMaster.gan;
  const dayZhi = bazi.pillars[2].zhi;
  const monthZhi = bazi.pillars[1].zhi;
  const yearZhi = bazi.pillars[0].zhi;
  const dayKongWang = bazi.pillars[2].kongWang;
  const targetYearZhi = bazi.annualTransit?.ganZhi?.[1] || "午";
  const xiYong = bazi.dayMaster.xiYong;
  const jiShen = bazi.dayMaster.jiShen;
  const personalYearNum = computePersonalYearNum(
    bazi.trueSolar.solarDate.month,
    bazi.trueSolar.solarDate.day,
    targetYear
  );
  const items: MonthlyFortuneItem[] = [];

  for (let m = 1; m <= 12; m++) {
    const solar = Solar.fromYmd(targetYear, m, 15);
    const lunar = solar.getLunar();
    const gz = lunar.getMonthInGanZhiExact();
    const g = gz[0] || "甲";
    const z = gz[1] || "寅";
    const evaluated = evaluateMonthlyTransit({
      gan: g,
      zhi: z,
      dayGan,
      dayZhi,
      monthZhi,
      yearZhi,
      targetYearZhi,
      dayKongWang,
      xiYong,
      jiShen,
      personalYearNum,
    });
    const zEl = evaluated.zhiElement;
    const tenGod = evaluated.ganTenGod;
    const isClash = evaluated.isClash;
    const isCombo = evaluated.isCombo;
    const score = evaluated.score;

    const level: MonthlyFortuneItem["level"] =
      score >= 80
        ? "大吉衝刺"
        : score >= 70
        ? "順風上揚"
        : score >= 58
        ? "平穩積累"
        : "謹慎守成";

    let tag = `${tenGod}×${evaluated.zhiTenGod}`;
    if (isClash) tag = "日支逢沖・防變動";
    else if (evaluated.natalTriggers.some((t) => t.startsWith("歲破月"))) tag = "歲破月・守成為上";
    else if (evaluated.shenShaTags.includes("天乙貴人月") && score >= 72) tag = "天乙貴人・利合作";
    else if (isCombo && score >= 72) tag = "六合貴人・利結盟";
    else if (score >= 80) tag = `喜${zEl}爆發・利推進`;
    else if (["正財", "偏財"].includes(tenGod) && score >= 68) tag = "財星發力・利談單";
    else if (evaluated.shenShaTags.includes("文昌靈感月")) tag = "文昌開智・利提案";
    else if (score < 56) tag = `忌${zEl}承壓・控節奏`;

    items.push({
      monthIndex: m,
      year: targetYear,
      month: m,
      monthLabel: `${m} 月`,
      ganZhi: gz,
      tenGod,
      zhiTenGod: evaluated.zhiTenGod,
      element: zEl,
      score,
      level,
      tag,
      tip: evaluated.tip,
      isClash,
      structureTag: evaluated.structureTag,
      shenShaTags: evaluated.shenShaTags,
      natalTriggers: evaluated.natalTriggers,
      monthlyFlyingStar: evaluated.monthlyFlyingStar,
      personalMonthNum: evaluated.personalMonthNum,
      domainScores: evaluated.domainScores,
      doActions: evaluated.doActions,
      avoidActions: evaluated.avoidActions,
      luckyElementTip: evaluated.luckyElementTip,
    });
  }

  return items;
}

export function buildPersonalDeepProfile(params: {
  userName: string;
  targetYear: number;
  bazi: BaziResult;
  ziwei: ZiWeiResult;
  natalChart: NatalChartResult;
  humanDesign: HumanDesignResult;
  nameology: NameologyResult;
}): PersonalDeepProfile {
  const { userName, targetYear, bazi, ziwei, natalChart, humanDesign, nameology } = params;

  const dm = bazi.dayMaster;
  const dayPillar = bazi.pillars[2];
  const jiazi = SIXTY_JIAZI_DB[dayPillar.ganZhi];

  const mingPalace = ziwei.palaces.find((p) => p.name === "命宮") || ziwei.palaces[0];
  const careerPalace = ziwei.palaces.find((p) => p.name === "官祿宮") || ziwei.palaces[0];
  const wealthPalace = ziwei.palaces.find((p) => p.name === "財帛宮") || ziwei.palaces[0];
  const brotherPalace = ziwei.palaces.find((p) => p.name === "兄弟宮") || ziwei.palaces[0];
  const propertyPalace = ziwei.palaces.find((p) => p.name === "田宅宮") || ziwei.palaces[0];
  const spousePalace = ziwei.palaces.find((p) => p.name === "夫妻宮") || ziwei.palaces[0];
  const healthPalace = ziwei.palaces.find((p) => p.name === "疾厄宮") || ziwei.palaces[0];
  const friendsPalace = ziwei.palaces.find((p) => p.name === "交友宮" || p.name === "僕役宮" || p.name === "奴僕宮") || ziwei.palaces[0];
  const travelPalace = ziwei.palaces.find((p) => p.name === "遷移宮") || ziwei.palaces[0];

  const mingMainStar = mingPalace.majorStars[0]?.name || "紫微";
  const mingStarInfo = ZIWEI_STARS_DB[mingMainStar];
  const careerStars = careerPalace.majorStars.map((s) => s.name).join("・") || "借星彈局";
  const wealthStars = wealthPalace.majorStars.map((s) => s.name).join("・") || "借星蓄財";
  const spouseStars = spousePalace.majorStars.map((s) => s.name).join("・") || "空宮借星";
  const propertyStars = propertyPalace.majorStars.map((s) => s.name).join("・") || "借星守庫";
  const healthStars = healthPalace.majorStars.map((s) => s.name).join("・") || "平穩借星";
  const friendsStars = friendsPalace.majorStars.map((s) => s.name).join("・") || "彈選知交";
  const travelStars = travelPalace.majorStars.map((s) => s.name).join("・") || "外緣機動";

  const venus = natalChart.planets.find((p) => p.key === "Venus");
  const mercury = natalChart.planets.find((p) => p.key === "Mercury");
  const mars = natalChart.planets.find((p) => p.key === "Mars");
  const saturn = natalChart.planets.find((p) => p.key === "Saturn");
  const jupiter = natalChart.planets.find((p) => p.key === "Jupiter");

  // 12-Month Calendar Forecast (Single Source of Truth with baziEngine)
  const monthlyForecast = buildMonthlyForecast(targetYear, bazi);
  const sortedByScore = [...monthlyForecast].sort((a, b) => b.score - a.score);
  const topMonths = sortedByScore.slice(0, 3);
  const lowMonths = sortedByScore.slice(-3).reverse();

  // Golden Decades Roadmap — Multi-Factor Age-Stage × Dual-TenGod × Natal-Link × ZiWei Decadal Palace
  const natalStemsTuple: [string, string, string, string] = [
    bazi.pillars[0].gan,
    bazi.pillars[1].gan,
    bazi.pillars[2].gan,
    bazi.pillars[3].gan,
  ];
  const natalBranchesTuple: [string, string, string, string] = [
    bazi.pillars[0].zhi,
    bazi.pillars[1].zhi,
    bazi.pillars[2].zhi,
    bazi.pillars[3].zhi,
  ];

  const goldenDecades: GoldenDecadeItem[] = bazi.daYun.map((dy) => {
    const g = dy.ganZhi[0] || dm.gan;
    const z = dy.ganZhi[1] || dayPillar.zhi;
    const ganTenGod = dy.ganTenGod || computeTenGod(dm.gan, g);
    const zhiTenGod = computeTenGod(dm.gan, ZHI_MAIN_STEM[z] || dm.gan);

    const midAge = Math.round((dy.startAge + dy.endAge) / 2);
    const matchedPalace = ziwei.palaces.find(
      (p) => midAge >= p.decadalRange[0] && midAge <= p.decadalRange[1]
    );
    const ziweiDecadal = matchedPalace
      ? `${matchedPalace.name}（${matchedPalace.majorStars.map((s) => s.name).slice(0, 2).join("・") || "借星"}）`
      : undefined;

    const decadeYearScores: { yr: number; gz: string; s: number }[] = [];
    for (let yr = dy.startYear; yr <= dy.endYear; yr++) {
      const kMatch = bazi.fortuneKLine.find((k) => k.year === yr);
      const yrGz =
        kMatch?.ganZhi ||
        STEMS[((yr - 4) % 10 + 10) % 10] + BRANCHES[((yr - 4) % 12 + 12) % 12];
      const yrScore =
        kMatch?.close ??
        60 +
          (dm.xiYong.includes(GAN_ELEMENT[yrGz[0]]) ? 10 : dm.jiShen.includes(GAN_ELEMENT[yrGz[0]]) ? -8 : 0) +
          (dm.xiYong.includes(ZHI_ELEMENT[yrGz[1]]) ? 14 : dm.jiShen.includes(ZHI_ELEMENT[yrGz[1]]) ? -12 : 0);
      decadeYearScores.push({ yr, gz: yrGz, s: yrScore });
    }
    const peakYears = decadeYearScores
      .sort((a, b) => b.s - a.s)
      .slice(0, 2)
      .map((item) => `${item.yr} ${item.gz}`);

    const reading = composeDaYunReading({
      ganZhi: dy.ganZhi,
      startAge: dy.startAge,
      endAge: dy.endAge,
      ganTenGod,
      zhiTenGod,
      xiYong: dm.xiYong,
      jiShen: dm.jiShen,
      natalStems: natalStemsTuple,
      natalBranches: natalBranchesTuple,
      ziweiDecadal,
    });

    return {
      ganZhi: dy.ganZhi,
      ageRange: `${dy.startAge}–${dy.endAge} 歲`,
      yearRange: `${dy.startYear}–${dy.endYear}`,
      rating: reading.rating,
      score: reading.score,
      focus: reading.summary,
      stageLabel: reading.stageLabel,
      themeTitle: reading.themeTitle,
      ganTenGod,
      zhiTenGod,
      firstFiveYears: reading.firstFiveYears,
      lastFiveYears: reading.lastFiveYears,
      natalTrigger: reading.natalTrigger,
      ziweiDecadal,
      peakYears,
      caution: reading.caution,
    };
  });

  // Persona Style Tagline & Core Keywords
  const primaryXi = dm.xiYong[0] || "木";
  const secondaryXi = dm.xiYong[1] || primaryXi;
  const primaryJi = dm.jiShen[0] || "金";
  const hdAuthShort = humanDesign.authority.split("（")[0];
  const dominantAstroEl =
    Object.entries(natalChart.elementsBalance).sort((a, b) => b[1] - a[1])[0]?.[0] || "火";

  // Find strongest & weakest BaZi five elements for health calibration
  const sortedElements = (["木", "火", "土", "金", "水"] as ElementName[]).sort(
    (a, b) => (bazi.elements[b]?.pct ?? 0) - (bazi.elements[a]?.pct ?? 0)
  );
  const strongestEl = sortedElements[0];
  const weakestEl = sortedElements[sortedElements.length - 1];
  const watchEl: ElementName = dm.jiShen[0] || strongestEl;
  const watchTcm = ELEMENT_TCM_WELLNESS[watchEl];
  const weakTcm = ELEMENT_TCM_WELLNESS[weakestEl];

  const mbtiStyleMapping =
    dominantAstroEl === "火"
      ? "開創直覺行動型（偏 ENTJ / ENFP 節奏）"
      : dominantAstroEl === "土"
      ? "務實結構築底型（偏 ISTJ / ESTJ 節奏）"
      : dominantAstroEl === "風"
      ? "策略思辨連結型（偏 ENTP / INTJ 節奏）"
      : "深度洞察共鳴型（偏 INFJ / INFP 節奏）";

  const coreKeywords = [
    `${dayPillar.ganZhi}日柱・${jiazi?.archetype.split("・")[0] || dm.patternName}`,
    `${ziwei.patternBadges[0]}`,
    `${humanDesign.type} ${humanDesign.profile}`,
    `天頂${natalChart.midheavenSign}`,
    `喜用${dm.xiYong.join("")}`,
  ];

  // 6 Comprehensive, Ultra-Practical Personal Life Topics
  const topics: PersonalTopicReading[] = [
    {
      key: "personality",
      title: "本命性格與潛意識操作手冊",
      subtitle: "外在氣場 × 內在情緒開關 × 壓力反應機制",
      score: clampScore(72 + (humanDesign.channels.length >= 2 ? 10 : 4)),
      archetypeBadge: `${jiazi?.archetype || dm.patternName} · ${humanDesign.type}`,
      summary: `${userName}外顯是【上升${natalChart.ascendantSign}】配【${mingMainStar}坐命】的清晰主見，內在卻靠【月亮${natalChart.moonSign}】與【${dayPillar.ganZhi}日柱】校準安全感——你不是怕吃苦，而是最受不了「沒有自主權與看不到長期意義」的消耗。`,
      deepParagraphs: [
        `八字底盤上，【${dayPillar.ganZhi}】日柱於《三命通會》評為「${jiazi?.archetype || "本命根基"}」：${jiazi?.classicalNote || "重誠信與自身原則"}。配合紫微命宮主星【${mingMainStar}】（${mingStarInfo?.huaQi || "核心主星"}），${mingStarInfo?.mingTrait || "對個人定位具明確要求"}。`,
        `西洋星盤顯示你的思考決策由【水星${mercury?.sign || natalChart.sunSign}（第${mercury?.house || 1}宮）】主導，重視邏輯、效率與事實；而在長期考驗下，【土星${saturn?.sign || "水瓶座"}（第${saturn?.house || 10}宮）】逼迫你把直覺打磨成可重複複製的專業方法論。`,
        `人類圖直接給出你的「零內耗使用說明書」：身為【${humanDesign.type}（${humanDesign.profile} ${humanDesign.profileName}）】，正確的決策永遠要經過【${hdAuthShort}】；一旦腦袋搶先拍板，很快就會浮現「${humanDesign.notSelf}」警訊。`,
      ],
      practicalScenario: `當你面臨兩難選擇、腦中反覆內耗超過 24 小時：第一步先遠離外界催促，按「${humanDesign.strategy}」靜置一晚；第二步問自己「這件事能讓我在 3 年後擁有更多自主權嗎？」；若身體或情緒仍出現「${humanDesign.notSelf}」，直接當作紅燈婉拒。`,
      redFlags: [
        `為了證明自己或顧及面子，答應不符合【${hdAuthShort}】的急迫請求`,
        `忽略【月亮${natalChart.moonSign}】的情緒飽食度，長期把委屈壓到最後一次爆發`,
      ],
      actionTips: [
        `重大決定嚴格遵守「${humanDesign.strategy}」，別讓焦慮頭腦搶走身體權威的方向盤。`,
        `效率驟降時，先給【月亮${natalChart.moonSign}】30 分鐘獨處充電，比硬撐加班 3 小時更有效。`,
        `日常工作環境與常用配件融入【${dm.xiYong.join("、")}】色系（${ELEMENT_COLORS[primaryXi]}），穩定專注磁場。`,
      ],
      idealMatchOrTrack: `高頻狀態指標：${humanDesign.signature} ｜ 核心心智模型：${mbtiStyleMapping}`,
      citations: [`日柱 ${dayPillar.ganZhi}`, `紫微命宮 ${mingMainStar}`, `太陽${natalChart.sunSign}/月亮${natalChart.moonSign}`, `人類圖 ${humanDesign.profile}`],
    },
    {
      key: "career",
      title: "事業賽道・談薪升遷與變現藍圖",
      subtitle: "高溢價賺錢模式・體系 vs 創業・黃金衝刺窗口",
      score: clampScore(70 + (careerPalace.majorStars.length > 0 ? 12 : 6) + (dm.strengthScore >= 45 ? 6 : 2)),
      archetypeBadge: `${dm.patternName} × 天頂${natalChart.midheavenSign}`,
      summary: `你的職涯天花板絕不是「工時更長」，而是把【${dm.patternName}】的專業判斷力與【天頂${natalChart.midheavenSign}】的社會聲望結合，從「賣時間執行者」升級為「掌握定價權的解決方案提供者」。`,
      deepParagraphs: [
        `八字格局定為【${dm.patternName}】，最具勝率的變現賽道為「${PATTERN_CAREER_TRACK[dm.patternName] || "複合專業壁壘與策略顧問"}」。搭配核心喜用【${primaryXi}】與【${secondaryXi}】，順勢紅利最大的產業為：${ELEMENT_INDUSTRY[primaryXi]}；第二延伸戰場為：${ELEMENT_INDUSTRY[secondaryXi]}。`,
        `紫微官祿宮坐【${careerStars}】${careerPalace.isEmptyPalace ? "（空宮借星，代表你跨界整合彈性極強，千萬別把自己鎖死在單一狹窄職稱裡）" : "（主星直接坐鎮，適合爭取關鍵專案主導權或獨立負責一條業務線）"}；星盤天頂【${natalChart.midheavenSign}】配木星【${jupiter?.sign || "處女座"}第${jupiter?.house || 10}宮】，說明你的貴人與大單來自「可被公開看見的代表作與口碑」。`,
        `工作節拍上，人類圖【${humanDesign.type}】提醒你：${humanDesign.typePlainGuide.slice(0, 92)}`,
      ],
      practicalScenario: `談薪、調職或對客戶報價前，先把過去 6 個月「替團隊省下多少成本／帶來多少業績」整理成 1 頁數據戰績表，選在【${topMonths.map((m) => m.monthLabel).join("或")}】主動提出；談條件時給出「標準方案＋高階顧問方案」雙選項，放大你的專業議價權。`,
      redFlags: [
        `只顧埋頭苦幹卻不累積公開作品集或向上管理，讓功勞被他人收割`,
        `在低潮守月（${lowMonths.slice(0, 2).map((m) => m.monthLabel).join("／")}）一時衝動裸辭或無準備跨行`,
      ],
      actionTips: [
        `優先鎖定「${ELEMENT_INDUSTRY[primaryXi].split("、").slice(0, 3).join("／")}」高槓桿專案，逐步淘汰純消耗體力的低價雜事。`,
        `每季打造 1 個可複用的模板、產品或深度公開分享，讓天頂【${natalChart.midheavenSign}】持續為你帶來被動詢問。`,
        `今年三大進攻月【${topMonths.map((m) => m.monthLabel).join("、")}】全力推發表、提案與轉職談判。`,
      ],
      idealMatchOrTrack: `天賦變現主賽道：${ELEMENT_INDUSTRY[primaryXi]}`,
      citations: [`八字 ${dm.patternName}`, `官祿宮 ${careerStars}`, `星盤天頂 ${natalChart.midheavenSign}`, `木星第${jupiter?.house || 10}宮`],
    },
    {
      key: "wealth",
      title: "財富結構・現金流配置與投資風控",
      subtitle: "三財宮（財帛／兄弟／田宅）× 八字承財力實戰規則",
      score: clampScore(
        68 +
          (bazi.pillars.some((p) => p.tenGod.includes("財")) ? 10 : 4) +
          (wealthPalace.majorStars.some((s) => ["武曲", "天府", "太陰", "紫微"].includes(s.name)) ? 10 : 4)
      ),
      archetypeBadge: `財帛${wealthStars} × 田宅${propertyStars}`,
      summary: `真正決定淨資產的不是帳面收入（財帛宮【${wealthStars}】），而是手邊流動現金池（兄弟宮）與資產留存庫（田宅宮【${propertyStars}】）。你的致富鐵律是「喜用年放大核心底倉、忌神月鎖死現金絕不加槓桿」。`,
      deepParagraphs: [
        `八字層面，你屬【${dm.strengthLabel}】結構：${dm.strengthScore >= 52 ? "身強能任財，具備主動開拓與把握波段紅利的承載力，最適合『高毛利主業現金流＋順勢波段配置』雙引擎" : "身偏弱須借力成勢，最忌單打獨鬥高槓桿硬扛；透過『團隊平台分潤＋自動化定投＋長期複利資產』反而能穩穩累積大庫"}。`,
        `紫微三財宮合參：財帛宮【${wealthStars}】主生財手段，兄弟宮【${brotherPalace.majorStars.map((s) => s.name).join("・") || "借星"}】主短期週轉與現金水位，田宅宮【${propertyStars}】則是最終淨值沉澱。${ziwei.huaJiAlerts.length > 0 ? `重點風險警示：${ziwei.huaJiAlerts[0].description}` : "三財宮無重度化忌直破財庫，只要守住紀律，資產留存力優於多數人。"}`,
        `星盤金星落【${venus?.sign || "處女座"}第${venus?.house || 12}宮】，說明你在自己真正研究透的領域眼光精準，但最容易在情緒焦慮或社群 FOMO 時買入看不懂的短線標的。`,
      ],
      practicalScenario: `建議採用「60 / 25 / 15 現金流鐵律」：60% 放入低波動長期複利資產與不動產／指數底倉，25% 作為 6 個月以上高流動緊急預備金，僅以不超過 15% 資金在旺月（${topMonths.slice(0, 2).map((m) => m.monthLabel).join("、")}）操作高彈性波段；每次買入前先寫下出場價位。`,
      redFlags: [
        `在忌神偏重的【${lowMonths.map((m) => m.monthLabel).join("、")}】融資加槓桿、替親友作保或口頭合夥出資`,
        `缺乏分帳機制，把營運週轉金與個人生活費混在同一帳戶導致隱性漏財`,
      ],
      actionTips: [
        `立刻建立「只進不出底倉帳戶」，每筆收入入帳日自動先轉存 20% 以上。`,
        `大額消費或合夥出資超過月薪 2 倍時，強制執行 72 小時冷靜期並核對書面合約。`,
        `把高風險波段操作集中在喜用大運與旺運月，忌神月專心累積專業主動收入。`,
      ],
      idealMatchOrTrack: `財富加速器：${dm.strengthScore >= 52 ? "主動開拓＋波段收割" : "專業現金流＋長期資產定投"}（喜用：${dm.xiYong.join("、")}）`,
      citations: [`八字 ${dm.strengthLabel}`, `紫微財帛 ${wealthStars}`, `田宅宮 ${propertyStars}`, `金星第${venus?.house || 12}宮`],
    },
    {
      key: "love",
      title: "親密關係・伴侶畫像與長期相處協議",
      subtitle: "情感核心需求 × 衝突降溫話術 × 互補對象篩選",
      score: clampScore(
        74 - (spousePalace.majorStars.some((s) => s.mutagen === "忌") ? 9 : 0) + (spousePalace.isEmptyPalace ? -3 : 5)
      ),
      archetypeBadge: `夫妻宮${spouseStars} × 金星${venus?.sign || natalChart.sunSign}`,
      summary: `你真正渴望的不是短暫激情，而是【月亮${natalChart.moonSign}】的情緒被懂，加上【夫妻宮${spouseStars}】的現實並肩——選對能補益你【${primaryXi}】行氣場、且溝通直接不玩猜心的對象，感情與事業會同步起飛。`,
      deepParagraphs: [
        `八字夫妻宮落在日支【${dayPillar.zhi}】（藏干主氣【${dayPillar.hiddenStems[0]?.tenGod || "比肩"}】），配紫微夫妻宮【${spouseStars}】${spousePalace.isEmptyPalace ? "（空宮借星，代表你的伴侶標準隨人生閱歷升級，非常看重雙方的成長節奏是否同步）" : ""}，你在親密關係裡講義氣、重承諾，但也極度需要保有個人空間與相互尊重。`,
        `星盤顯示你的心動與審美由【金星${venus?.sign || "處女座"}】引導，而決定能不能走長遠的是【月亮${natalChart.moonSign}】的安全感——你欣賞有獨立思想、能一起討論未來藍圖的隊友，最消耗你的是情緒反覆與雙重標準。`,
        `從五行互補實務來看，對方命局若帶有充足【${dm.xiYong.join("或")}】氣場（可至「風水合盤」頁直接實測），相處時能自然緩解你的緊繃，形成「越在一起越旺」的正循環。`,
      ],
      practicalScenario: `意見不合時，切忌當場翻舊帳或直接冷戰消失。試著套用這句降溫句型：「我現在有點卡住（月亮${natalChart.moonSign}需要緩衝），給我 30 分鐘整理思緒，等等我們一起找兩個都能接受的方案。」——既守住邊界又給足安全感。`,
      redFlags: [
        `因為心軟或沉沒成本，長期忍受價值觀與金錢觀嚴重衝突的關係`,
        `在關係初期把對方的「潛力」當作「現況」，忽略實際相處時的尊重與履約度`,
      ],
      actionTips: [
        `確定長期伴侶或商業合夥前，先在「風水合盤」頁輸入雙方生辰檢核五行互補與日柱合沖。`,
        `在平靜時先談妥「金錢分工、原生家庭界線、吵架冷靜機制」三大相處協議。`,
        `若一段關係讓你持續陷入「${humanDesign.notSelf}」情緒，立刻啟動誠實對話或止損。`,
      ],
      idealMatchOrTrack: `最合拍伴侶畫像：命局補【${dm.xiYong.join("／")}】氣場、情緒穩定、有獨立生活能力且重視承諾`,
      citations: [`八字日支 ${dayPillar.zhi}`, `紫微夫妻宮 ${spouseStars}`, `金星${venus?.sign || ""}`, `月亮${natalChart.moonSign}`],
    },
    {
      key: "health",
      title: "健康精力・五臟調候與抗壓修復節律",
      subtitle: "《黃帝內經》五行強弱 × 紫微疾厄宮 × 精力過載停機線",
      score: clampScore(84 - ziwei.targetYearInfo.pressureScore * 0.28 + (bazi.elements[primaryXi]?.pct >= 12 ? 6 : 0)),
      archetypeBadge: `重護${watchEl}（${watchTcm.organ.split("、")[0]}） × 補${weakestEl}`,
      summary: `命盤裡最容易拉低你整年運勢的不是外在對手，而是「精力透支後的決策變形」。你的體質結構須優先防護【${watchEl}行（${watchTcm.organ}）】過勞，並日常溫補最弱的【${weakestEl}行（${weakTcm.organ}）】。`,
      deepParagraphs: [
        `八字五行能量分佈顯示，你原局以【${strongestEl}（${bazi.elements[strongestEl]?.pct ?? 20}%）】最旺、而【${weakestEl}（${bazi.elements[weakestEl]?.pct ?? 10}%）】最薄弱；依《黃帝內經》「過亢傷其所克、不足則本臟虛」法則，壓力高峰時特別容易出現「${watchTcm.symptom}」。`,
        `紫微疾厄宮坐【${healthStars}】且 ${targetYear} 年流年壓力指數為 ${ziwei.targetYearInfo.pressureScore}/100；搭配星盤火星落【${mars?.sign || "金牛座"}第${mars?.house || 6}宮】，代表你的疲勞多半屬於「腦力高速運轉卻忽略身體微警訊」的累積型耗損。`,
        `人類圖提醒：當你長時間違背【${hdAuthShort}】硬撐，身體會用淺眠、肩頸鎖死或「${humanDesign.notSelf}」強制亮紅燈——提早修復睡眠與節律，本身就是回報率最高的開運工程。`,
      ],
      practicalScenario: `建立「90 分鐘高專注＋10 分鐘離屏活動」的工作節拍；每天睡前 45 分鐘把手機放到臥室門外充電，改做 5 分鐘伸展或溫水泡腳。只要連續兩晚睡眠低於 6 小時，隔天嚴禁做重大財務或人事拍板。`,
      redFlags: [
        `靠過量咖啡因、含糖飲或深夜報復性滑手機硬撐精神，惡化「${watchTcm.symptom}」`,
        `把「身體不舒服」當作可以靠意志力硬扛的小事，拖到旺運月反而沒體力衝刺`,
      ],
      actionTips: [
        `每日落實【${watchEl}行保養】：${watchTcm.habit}。`,
        `飲食調候重點：${weakTcm.diet}，並同步參考「八字姓名 → 五行通關・內經養生」專屬食療。`,
        `在流年壓力較高的【${lowMonths.slice(0, 2).map((m) => m.monthLabel).join("、")}】安排年度健檢與固定運動課表。`,
      ],
      idealMatchOrTrack: `精力守護主軸：調護【${watchTcm.organ}】＋ 溫補【${weakTcm.organ}】`,
      citations: [`五行強弱 ${strongestEl}旺/${weakestEl}弱`, `紫微疾厄宮 ${healthStars}`, `火星第${mars?.house || 6}宮`, `流年壓力 ${ziwei.targetYearInfo.pressureScore}`],
    },
    {
      key: "social",
      title: "貴人磁場・職場人際與合夥篩選指南",
      subtitle: "貴人方位特徵 × 小人辨識雷達 × 高價值人脈槓桿",
      score: clampScore(70 + (friendsPalace.majorStars.length > 0 ? 8 : 4) + (travelPalace.majorStars.length > 0 ? 6 : 2)),
      archetypeBadge: `遷移${travelStars} × 交友${friendsStars}`,
      summary: `你不需要討好所有人，只需要精準對接「能放大你專業價值的 5 位核心貴人」。紫微遷移宮【${travelStars}】與交友宮【${friendsStars}】顯示，你的破圈資源多半來自「專業交流場域」而非無效應酬。`,
      deepParagraphs: [
        `紫微交友宮坐【${friendsStars}】、遷移宮坐【${travelStars}】：在外給人的第一印象具專業分量，吸引來的往往是看重實力與信用的合作夥伴；但若無篩選機制，也容易吸引想免費借光或情緒依賴你的人。`,
        `八字結構上，凡是命局或行業屬性帶【${primaryXi}】與【${secondaryXi}】特質的人（務實互補、資源型或專業型領袖），最容易成為你關鍵時刻推你一把的實戰貴人；反之，過度浮誇、愛催促決策、界線模糊的人往往對應忌神【${primaryJi}】消耗磁場。`,
        `結合星盤木星（第${jupiter?.house || 10}宮）與人類圖【${humanDesign.profile} ${humanDesign.profileName}】特質：你最有效的人脈經營法不是群發問候，而是「持續輸出專業觀點＋主動給核心夥伴介紹精準資源」。`,
      ],
      practicalScenario: `面對新合作或人脈邀約，用「三問過濾器」在 5 分鐘內篩選：① 對方過去有沒有可查證的交付紀錄？② 權責利能否一開始寫進文字？③ 聊完後我是感到能量充實還是被掏空？只要兩項為否，禮貌婉拒即可。`,
      redFlags: [
        `礙於人情替不熟或信用不明的對象背書、牽線或承擔隱性風險`,
        `把大量週末花在無主題的消耗型聚會，卻疏於維護真正能互助成長的 5 位核心戰友`,
      ],
      actionTips: [
        `盤點通訊錄選出「5 位高頻戰友」，每季約一次深度 1 對 1 交流近況與資源需求。`,
        `重要客戶拜訪或陌生開發優先鎖定【${primaryXi}／${secondaryXi}】相關產業圈與專業社群。`,
        `合夥分工前堅持「先小人後君子」，談清退出機制比談分紅比例更保護情誼。`,
      ],
      idealMatchOrTrack: `核心貴人畫像：務實履約、深耕【${primaryXi}／${secondaryXi}】領域且尊重邊界的長期主義者`,
      citations: [`紫微遷移宮 ${travelStars}`, `紫微交友宮 ${friendsStars}`, `人類圖 ${humanDesign.profile}`, `喜用 ${dm.xiYong.join("・")}`],
    },
  ];

  const practicalTopDo = [
    `把今年最關鍵的提案、轉職或上線集中排在【${topMonths.map((m) => m.monthLabel).join("、")}】，全力深挖【${ELEMENT_INDUSTRY[primaryXi].split("、").slice(0, 2).join("／")}】高溢價主線。`,
    `建立「先存 20% 底倉＋6 個月緊急預備金」自動分帳，重要決策嚴格執行【${hdAuthShort}】檢核。`,
    `針對【${watchTcm.organ}】落實每週修復節律（${watchTcm.habit.slice(0, 28)}），並深耕 5 位核心高頻戰友。`,
  ];

  const practicalTopDont = [
    `嚴禁在守成控險月【${lowMonths.map((m) => m.monthLabel).join("、")}】融資加槓桿、口頭合夥出資或情緒化裸辭。`,
    `拒絕被外界催促拍板——只要出現「${humanDesign.notSelf}」警訊，強制延後 48 小時再回覆。`,
    `停止用熬夜與無效應酬換取偽安全感，絕不同時開超過兩條分散精力的戰線。`,
  ];

  return {
    personaTagline: `${dayPillar.ganZhi}日柱・${dm.patternName} × ${ziwei.patternBadges[0]} × ${humanDesign.type} ${humanDesign.profile}`,
    mbtiStyleMapping,
    coreKeywords,
    topics,
    monthlyForecast,
    goldenDecades,
    bestMonthsSummary: `${targetYear} 年三大黃金衝刺月：${topMonths.map((m) => `${m.monthLabel}(${m.ganZhi}・${m.score}分)`).join("、")}`,
    cautionMonthsSummary: `${targetYear} 年三大風控守成月：${lowMonths.map((m) => `${m.monthLabel}(${m.ganZhi}・${m.score}分)`).join("、")}`,
    practicalTopDo,
    practicalTopDont,
  };
}

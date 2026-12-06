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

const ELEMENT_INDUSTRY: Record<ElementName, string> = {
  木: "教育培訓、內容出版、健康醫療、品牌文創、設計美學與綠色科技",
  火: "AI 科技、自媒體流量、能源電子、行銷公關、演藝傳播與餐飲體驗",
  土: "不動產資產、平台架構、企業顧問、供應鏈管理、信任金融與長期實業",
  金: "金融投資、量化交易、硬體工程、法律合規、精密製造與高階管理",
  水: "跨國貿易、資訊流與軟體、物流航運、策略研究、靈活資本與旅遊服務",
};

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

function clamp(n: number, min = 32, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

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
  // Derive birth month/day cleanly from bazi.trueSolar.solarDate so personalYearNum matches baziEngine 100%!
  const personalYearNum = computePersonalYearNum(
    bazi.trueSolar.solarDate.month,
    bazi.trueSolar.solarDate.day,
    targetYear
  );
  const items: MonthlyFortuneItem[] = [];

  for (let m = 1; m <= 12; m++) {
    // Mid-month (15th) reflects the primary solar-term month pillar cleanly
    const solar = Solar.fromYmd(targetYear, m, 15);
    const lunar = solar.getLunar();
    const gz = lunar.getMonthInGanZhiExact();
    const g = gz[0] || "甲";
    const z = gz[1] || "寅";
    // Unified Single-Source-of-Truth v11 Multi-System monthly engine (100% synced with baziEngine!)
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

  const mingMainStar = mingPalace.majorStars[0]?.name || "紫微";
  const mingStarInfo = ZIWEI_STARS_DB[mingMainStar];
  const careerStars = careerPalace.majorStars.map((s) => s.name).join("・") || "借星彈局";
  const wealthStars = wealthPalace.majorStars.map((s) => s.name).join("・") || "借星蓄財";
  const spouseStars = spousePalace.majorStars.map((s) => s.name).join("・") || "空宮借星";
  const propertyStars = propertyPalace.majorStars.map((s) => s.name).join("・") || "借星守庫";

  const venus = natalChart.planets.find((p) => p.key === "Venus");
  const mercury = natalChart.planets.find((p) => p.key === "Mercury");
  const saturn = natalChart.planets.find((p) => p.key === "Saturn");
  const jupiter = natalChart.planets.find((p) => p.key === "Jupiter");

  // 12-Month Calendar Forecast
  const monthlyForecast = buildMonthlyForecast(targetYear, bazi);
  const sortedByScore = [...monthlyForecast].sort((a, b) => b.score - a.score);
  const topMonths = sortedByScore.slice(0, 3);
  const lowMonths = sortedByScore.slice(-3).reverse();

  // Golden Decades Roadmap — Multi-Factor Age-Stage × Dual-TenGod × Natal-Link × ZiWei Decadal Palace
  const STEMS_P = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const BRANCHES_P = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const ZHI_MAIN_P: Record<string, string> = {
    子: "癸", 丑: "己", 寅: "甲", 卯: "乙", 辰: "戊", 巳: "丙",
    午: "丁", 未: "己", 申: "庚", 酉: "辛", 戌: "戊", 亥: "壬",
  };
  const GAN_EL_P: Record<string, ElementName> = {
    甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
    己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
  };
  const ZHI_EL_P: Record<string, ElementName> = {
    寅: "木", 卯: "木", 巳: "火", 午: "火", 辰: "土", 戌: "土",
    丑: "土", 未: "土", 申: "金", 酉: "金", 亥: "水", 子: "水",
  };
  const getTgLocal = (g: string): string => {
    const di = STEMS_P.indexOf(dm.gan);
    const oi = STEMS_P.indexOf(g);
    if (di < 0 || oi < 0) return "正印";
    const samePol = di % 2 === oi % 2;
    const diff = (Math.floor(oi / 2) - Math.floor(di / 2) + 5) % 5;
    if (diff === 0) return samePol ? "比肩" : "劫財";
    if (diff === 1) return samePol ? "食神" : "傷官";
    if (diff === 2) return samePol ? "偏財" : "正財";
    if (diff === 3) return samePol ? "七殺" : "正官";
    return samePol ? "偏印" : "正印";
  };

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
    const ganTenGod = dy.ganTenGod || getTgLocal(g);
    const zhiTenGod = getTgLocal(ZHI_MAIN_P[z] || dm.gan);

    // Match overlapping ZiWei decadal palace (紫微大限)
    const midAge = Math.round((dy.startAge + dy.endAge) / 2);
    const matchedPalace = ziwei.palaces.find(
      (p) => midAge >= p.decadalRange[0] && midAge <= p.decadalRange[1]
    );
    const ziweiDecadal = matchedPalace
      ? `${matchedPalace.name}（${matchedPalace.majorStars.map((s) => s.name).slice(0, 2).join("・") || "借星"}）`
      : undefined;

    // Identify top 2 peak years inside this 10-year decade
    const decadeYearScores: { yr: number; gz: string; s: number }[] = [];
    for (let yr = dy.startYear; yr <= dy.endYear; yr++) {
      const kMatch = bazi.fortuneKLine.find((k) => k.year === yr);
      const yrGz =
        kMatch?.ganZhi ||
        STEMS_P[((yr - 4) % 10 + 10) % 10] + BRANCHES_P[((yr - 4) % 12 + 12) % 12];
      const yrScore =
        kMatch?.close ??
        (60 +
          (dm.xiYong.includes(GAN_EL_P[yrGz[0]]) ? 10 : dm.jiShen.includes(GAN_EL_P[yrGz[0]]) ? -8 : 0) +
          (dm.xiYong.includes(ZHI_EL_P[yrGz[1]]) ? 14 : dm.jiShen.includes(ZHI_EL_P[yrGz[1]]) ? -12 : 0));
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
  const dominantAstroEl = Object.entries(natalChart.elementsBalance).sort((a, b) => b[1] - a[1])[0]?.[0] || "火";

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

  // 4 Commercial Deep Personal Life Topics
  const topics: PersonalTopicReading[] = [
    {
      key: "personality",
      title: "本命性格與潛意識原廠剖析",
      subtitle: "外在氣場 × 內在安全感 × 壓力反應機制",
      score: clamp(72 + (humanDesign.channels.length >= 2 ? 10 : 4)),
      archetypeBadge: `${jiazi?.archetype || dm.patternName} · ${humanDesign.type}`,
      summary: `${userName}外在展現【上升${natalChart.ascendantSign}】與【${mingMainStar}坐命】的清晰辨識度，內在情緒則由【月亮${natalChart.moonSign}】與【${dayPillar.ganZhi}日柱】驅動，是典型的「外顯有格調、內在有主見」複合型人格。`,
      deepParagraphs: [
        `在八字底盤上，【${dayPillar.ganZhi}】日柱於《三命通會》評為「${jiazi?.archetype || "本命根基"}」：${jiazi?.classicalNote || "重誠信與自身原則"}。配合紫微命宮主星【${mingMainStar}】（${mingStarInfo?.huaQi || "核心主星"}），${mingStarInfo?.mingTrait || "對個人定位具明確要求"}。`,
        `西洋星盤顯示你的思維溝通受【水星${mercury?.sign || natalChart.sunSign}（第${mercury?.house || 1}宮）】主導，處事講求邏輯與實效；而面對長期責任與壓力時，【土星${saturn?.sign || "水瓶座"}（第${saturn?.house || 10}宮）】會逼迫你在反覆驗證中長出極強的專業護城河。`,
        `人類圖則直接點破你的能量操作手冊：身為【${humanDesign.type}（${humanDesign.profile} ${humanDesign.profileName}）】，你最順流的決策依賴【${humanDesign.authority.split("（")[0]}】；只要一出現「${humanDesign.notSelf}」，就是偏離原廠設定的明確警訊。`,
      ],
      actionTips: [
        `重大決定嚴格遵守「${humanDesign.strategy}」，別讓焦慮頭腦搶走身體權威的方向盤。`,
        `情緒緊繃或效率下滑時，優先滿足【月亮${natalChart.moonSign}】的安全感需求，而非硬撐加班。`,
        `善用姓名【${nameology.analyzedName}】與【${dm.xiYong.join("、")}】色系強化日常氣場穩定度。`,
      ],
      idealMatchOrTrack: `最佳個人狀態：${humanDesign.signature}（高頻）｜核心思維節奏：${mbtiStyleMapping}`,
      citations: [`日柱 ${dayPillar.ganZhi}`, `紫微命宮 ${mingMainStar}`, `太陽${natalChart.sunSign}/月亮${natalChart.moonSign}`, `人類圖 ${humanDesign.profile}`],
    },
    {
      key: "career",
      title: "事業賽道與天賦變現藍圖",
      subtitle: "最適合的賺錢模式・創業 vs 體系・貴人方向",
      score: clamp(70 + (careerPalace.majorStars.length > 0 ? 12 : 6) + (bazi.dayMaster.strengthScore >= 45 ? 6 : 2)),
      archetypeBadge: `${dm.patternName} × 天頂${natalChart.midheavenSign}`,
      summary: `你的事業天花板不在於「拼命賣時間」，而在於把【${dm.patternName}】的專業判斷力與【天頂${natalChart.midheavenSign}】的社會舞台結合，建立高溢價的系統化影響力。`,
      deepParagraphs: [
        `八字格局定為【${dm.patternName}】，對應最具勝率的職業路徑為「${PATTERN_CAREER_TRACK[dm.patternName] || "複合專業壁壘與策略顧問"}」。搭配你的核心喜用五行【${primaryXi}】與【${secondaryXi}】，最能順勢借力的黃金產業落在：${ELEMENT_INDUSTRY[primaryXi]}；次選延伸領域為：${ELEMENT_INDUSTRY[secondaryXi]}。`,
        `紫微官祿宮坐【${careerStars}】${careerPalace.isEmptyPalace ? "（空宮借星，代表跨界彈性極高、不適合被死板單一職位綁死）" : "（主星直接坐鎮，適合掌握核心話語權與專業主導）"}；同時西洋星盤代表社會最高成就的天頂（MC）落入【${natalChart.midheavenSign}】，且木星落【${jupiter?.sign || "處女座"}第${jupiter?.house || 10}宮】，說明你的貴人與擴張紅利來自深耕可被公開驗證的專業作品。`,
        `在工作模式上，人類圖【${humanDesign.type}】提醒你：${humanDesign.typePlainGuide.slice(0, 90)}`,
      ],
      actionTips: [
        `優先鎖定「${ELEMENT_INDUSTRY[primaryXi].split("、").slice(0, 3).join("／")}」相關高槓桿項目，拒絕純消耗體力的低價重複勞動。`,
        `把專業經驗打包成可複製的產品、系統或內容資產，放大天頂【${natalChart.midheavenSign}】的長期複利。`,
        `今年重點衝刺月份落在【${topMonths.map((m) => m.monthLabel).join("、")}】，把提案、發表與關鍵談判排在這三個月。`,
      ],
      idealMatchOrTrack: `天賦變現主賽道：${ELEMENT_INDUSTRY[primaryXi]}`,
      citations: [`八字 ${dm.patternName}`, `官祿宮 ${careerStars}`, `星盤天頂 ${natalChart.midheavenSign}`, `木星第${jupiter?.house || 10}宮`],
    },
    {
      key: "wealth",
      title: "財富格局・守財力與投資風控",
      subtitle: "正財 vs 偏財基因・財帛／兄弟／田宅三宮總判",
      score: clamp(68 + (bazi.pillars.some((p) => p.tenGod.includes("財")) ? 10 : 4) + (wealthPalace.majorStars.some((s) => ["武曲", "天府", "太陰", "紫微"].includes(s.name)) ? 10 : 4)),
      archetypeBadge: `財帛${wealthStars} × 田宅${propertyStars}`,
      summary: `現代實戰財富不只看賺錢流量（財帛宮【${wealthStars}】），更看現金流動池（兄弟宮）與資產留存庫（田宅宮【${propertyStars}】）。你的致富關鍵在於「順喜用波段重擊、逆風忌神月鎖死現金」。`,
      deepParagraphs: [
        `八字層面，你屬於【${dm.strengthLabel}】結構，財富邏輯為「${dm.strengthScore >= 52 ? "身強能任財，具備主動擴張與把握波動機會的籌碼承載力，最喜食傷生財與財官相生" : "先壯大自身專業與印比根基，透過團隊、平台與系統化現金流穩健滾雪球，忌單打獨鬥高槓桿硬扛"}」。`,
        `紫微三財宮對照：財帛宮【${wealthStars}】決定你的生財手段，兄弟宮【${brotherPalace.majorStars.map((s) => s.name).join("・") || "借星"}】掌管手邊流動資金周轉，田宅宮【${propertyStars}】則是最終資產存量。${ziwei.huaJiAlerts.length > 0 ? `特別注意：${ziwei.huaJiAlerts[0].description}` : "三財宮無重度化忌直接破庫，長期複利留存力穩健。"}`,
        `星盤金星落【${venus?.sign || "處女座"}第${venus?.house || 12}宮】，揭示你的金錢價值觀重視「質感、回報確定性與長期可控」，切忌因外界 FOMO 情緒跟風買入自己看不懂的標的。`,
      ],
      actionTips: [
        `建立「核心底倉（長線複利）＋ 機動倉（順勢波段）」雙帳戶，把 ${targetYear} 年的風險回撤鎖定在可承受範圍。`,
        `在忌神偏重的【${lowMonths.map((m) => m.monthLabel).join("、")}】嚴禁融資加槓桿、衝動借貸或倉促合夥出資。`,
        `每逢喜用大運（參考下方「黃金十年路線圖」）可大膽放大核心資產配置比例。`,
      ],
      idealMatchOrTrack: `財富加速器：${dm.strengthScore >= 52 ? "主動開拓＋波段收割" : "專業現金流＋長期資產定投"}（喜用五行：${dm.xiYong.join("、")}）`,
      citations: [`八字 ${dm.strengthLabel}`, `紫微財帛 ${wealthStars}`, `田宅宮 ${propertyStars}`, `金星第${venus?.house || 12}宮`],
    },
    {
      key: "love",
      title: "親密關係・靈魂伴侶與合夥畫像",
      subtitle: "情感需求模式・理想對象特質・長期相處解方",
      score: clamp(74 - (spousePalace.majorStars.some((s) => s.mutagen === "忌") ? 9 : 0) + (spousePalace.isEmptyPalace ? -3 : 5)),
      archetypeBadge: `夫妻宮${spouseStars} × 金星${venus?.sign || natalChart.sunSign}`,
      summary: `你在關係中最看重的不是表面浪漫，而是【月亮${natalChart.moonSign}】的情緒安全感與【夫妻宮${spouseStars}】的長期價值同頻——找對五行補益【${primaryXi}】的伴侶或合夥人，能讓人生直接提速。`,
      deepParagraphs: [
        `八字夫妻宮落在日支【${dayPillar.zhi}】（藏干主氣【${dayPillar.hiddenStems[0]?.tenGod || "比肩"}】），加上紫微夫妻宮坐【${spouseStars}】${spousePalace.isEmptyPalace ? "（空宮借星，對伴侶標準會隨人生階段成熟而進化，極受對方背景與互動環境影響）" : ""}，代表你在感情與深度合夥中既有投入熱誠，也極需要對等的尊重與清楚邊界。`,
        `西洋星盤顯示你的愛與審美偏好受【金星${venus?.sign || "處女座"}】引導，而真正讓你感到安心被接住的關鍵在於【月亮${natalChart.moonSign}】——你欣賞獨立有見地、能與你在思想和現實目標上並肩作戰的對象，而非只靠情緒勒索維繫的關係。`,
        `從五行互補原則來看，與你最容易形成「彼此帶旺、越處越順」的對象，命局通常帶有充足的【${dm.xiYong.join("或")}】五行氣場，能自然緩衝你的壓力並放大你的事業格局。`,
      ],
      actionTips: [
        `無論是長期伴侶或商業合夥，先在「合盤擇吉」頁輸入對方生辰檢驗五行互補與日柱合沖。`,
        `重大金錢觀、分工與生活界線務必在蜜月期就攤開聊透，避免積累成隱性怨懟。`,
        `留意人類圖「${humanDesign.notSelf}」訊號：當一段關係讓你長期陷入此情緒，代表互動模式必須立刻重設。`,
      ],
      idealMatchOrTrack: `最合拍伴侶／合夥人畫像：命局喜補【${dm.xiYong.join("／")}】氣場、情緒穩定且重視長期承諾`,
      citations: [`八字日支 ${dayPillar.zhi}`, `紫微夫妻宮 ${spouseStars}`, `金星${venus?.sign || ""}`, `月亮${natalChart.moonSign}`],
    },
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
  };
}

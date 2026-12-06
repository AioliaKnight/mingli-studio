/**
 * Five Elements (WuXing 五行) Comprehensive Database & TongGuan (通關) Analysis Engine
 *
 * Synthesized from open-source GitHub WuXing & TCM skills:
 * - bazi-mingli / saibo-suanming-skill (WuXing TongGuan & Career Mapping)
 * - metaphysics-classics-guide (《黃帝內經·素問》五臟五志五味五音 × 子午流注)
 * - veritasian/colorlife (理氣五行色系、節氣體質與環境補運)
 */

import type { BaziResult, ElementName } from "../types";

export interface WuXingTcmProfile {
  element: ElementName;
  zangFu: string;         // 五臟六腑
  emotion: string;        // 五志
  emotionRemedy: string;  // 《素問》以情勝情調節法
  taste: string;          // 五味
  tone: string;           // 五音
  meridianWindow: string; // 子午流注養護黃金時段
  foods: string[];
  excessWarning: string;
  deficitWarning: string;
  dailyHabit: string;
}

export interface WuXingCareerLifestyle {
  element: ElementName;
  season: string;
  direction: string;
  colors: { name: string; hex: string }[];
  materials: string;
  industries: string[];
  workRoles: string[];
  microRemedies: string[];
}

export const WUXING_TCM_DB: Record<ElementName, WuXingTcmProfile> = {
  木: {
    element: "木",
    zangFu: "肝、膽（主筋、開竅於目）",
    emotion: "怒（舒暢條達則生仁慈創意）",
    emotionRemedy: "《素問》「悲勝怒」或透過深呼吸與伸展拉筋疏泄肝氣，避免悶氣鬱結。",
    taste: "酸（適量入肝，過酸反傷脾）",
    tone: "角音（清越生發・木管弦樂）",
    meridianWindow: "膽經 23:00–01:00｜肝經 01:00–03:00（務必入睡養肝血）",
    foods: ["深綠葉菜", "青花菜", "枸杞菊花茶", "青梅", "毛豆"],
    excessWarning: "木氣偏旺易肝陽上亢、思慮過急、肩頸緊繃或眼壓偏高，宜降火舒緩並多作有氧排汗。",
    deficitWarning: "木氣偏弱易決斷猶豫、筋骨僵硬、眼睛乾澀或晨起提不起勁，宜早睡養肝並多接觸自然綠意。",
    dailyHabit: "每晚 23:30 前放下螢幕，晨間拉筋 5 分鐘＋補充深綠色蔬果。",
  },
  火: {
    element: "火",
    zangFu: "心、小腸（主血脈、開竅於舌）",
    emotion: "喜（平和明朗則生禮節熱情）",
    emotionRemedy: "《素問》「恐勝喜」——情緒亢奮或過度焦躁時，以冷靜覆盤風險與靜坐收神降溫。",
    taste: "苦（清心降火，適量微苦最安神）",
    tone: "徵音（明快昂揚・提振心氣）",
    meridianWindow: "心經 11:00–13:00（午休閉目養神 15 分鐘最護心）",
    foods: ["紅棗", "蓮子百合", "番茄", "黑巧克力（微苦）", "紅豆"],
    excessWarning: "火氣偏旺易心煩失眠、口乾舌燥、情緒急躁透支，宜減少辛辣熬夜並補水降燥。",
    deficitWarning: "火氣偏弱易手腳冰涼、循環偏慢、動力不足或容易悲觀，宜適度曬晨間太陽與溫熱飲食。",
    dailyHabit: "午間閉目養神 10–15 分鐘，睡前 1 小時遠離高刺激資訊以安神助眠。",
  },
  土: {
    element: "土",
    zangFu: "脾、胃（主肌肉運化、開竅於口）",
    emotion: "思（清明沈穩則生誠信承載）",
    emotionRemedy: "《素問》「怒勝思」——陷入過度反芻空想時，用果斷行動與戶外快走打破思慮內耗。",
    taste: "甘（天然甘溫健脾，忌過量精製甜食生濕）",
    tone: "宮音（渾厚寬廣・安定脾胃）",
    meridianWindow: "胃經 07:00–09:00（務必吃溫熱早餐）｜脾經 09:00–11:00",
    foods: ["小米南瓜", "山藥", "地瓜", "蓮藕", "茯苓四神湯"],
    excessWarning: "土氣過厚易思慮過度、體濕沉重、固執難轉彎或代謝趨緩，宜增加流汗運動與飲食清淡。",
    deficitWarning: "土氣偏弱易胃口不穩、消化敏感、作息失序或缺乏安全感，宜定時定量溫食、少喝冰飲。",
    dailyHabit: "每日 07:00–09:00 攝取溫熱早餐，餐後散步 10 分鐘助脾胃運化。",
  },
  金: {
    element: "金",
    zangFu: "肺、大腸（主皮毛呼吸、開竅於鼻）",
    emotion: "憂悲（收斂清明則生義氣果斷）",
    emotionRemedy: "《素問》「喜勝憂」——秋涼或壓力鬱悶時，主動安排愉悅社交與陽光運動提振陽氣。",
    taste: "辛（微辛宣肺，過燥則傷津液）",
    tone: "商音（清亮澄澈・助呼吸節奏）",
    meridianWindow: "肺經 03:00–05:00｜大腸經 05:00–07:00（晨起喝溫水助排濁）",
    foods: ["白木耳", "雪梨", "百合杏仁", "白蘿蔔", "山藥薏仁"],
    excessWarning: "金氣過旺易自律過度、皮膚乾燥過敏、呼吸敏感或對己對人過於苛刻，宜潤燥補水並放寬標準。",
    deficitWarning: "金氣偏弱易過敏鼻塞、換季易倦、原則界線容易鬆動，宜深呼吸擴胸與補充白色潤肺食材。",
    dailyHabit: "晨起一杯溫開水＋練習 4-7-8 腹式深呼吸，維持室內空氣流通濕潤。",
  },
  水: {
    element: "水",
    zangFu: "腎、膀胱（主骨生髓藏精、開竅於耳）",
    emotion: "恐（沈靜定力則生深層智慧）",
    emotionRemedy: "《素問》「思勝恐」——面對未知恐懼時，把焦慮拆解成白紙黑字的事實清單與備案。",
    taste: "鹹（天然微鹹入腎，忌高鈉重口味）",
    tone: "羽音（沉靜深遠・安撫神經系統）",
    meridianWindow: "膀胱經 15:00–17:00｜腎經 17:00–19:00（傍晚適度伸展護腰腎）",
    foods: ["黑芝麻", "黑豆", "核桃", "海帶紫菜", "桑椹"],
    excessWarning: "水氣過旺易想太多、情緒低落、寒濕畏冷或拖延觀望，宜補火暖身並強化實體行動節奏。",
    deficitWarning: "水氣偏弱易腰痠疲倦、記憶專注下降、熬夜恢復慢或焦躁缺水，宜充足補水與黑色食材滋陰。",
    dailyHabit: "足量溫水、傍晚避免過量咖啡因，睡前溫水泡腳 10 分鐘固護腎陽。",
  },
};

export const WUXING_CAREER_LIFESTYLE_DB: Record<ElementName, WuXingCareerLifestyle> = {
  木: {
    element: "木",
    season: "春季・生發成長",
    direction: "正東、東南",
    colors: [
      { name: "松石綠", hex: "#1b664f" },
      { name: "竹青", hex: "#4a8c6f" },
      { name: "原木棕", hex: "#8b6944" },
    ],
    materials: "天然原木、竹藤、純棉亞麻、活體綠植",
    industries: ["教育培訓與知識出版", "醫療生技與中醫健康", "ESG 永續環保", "文創設計與品牌孵化", "農業園藝與茶飲"],
    workRoles: ["產品成長策劃", "內容主編／講師", "組織人才發展", "創意總監"],
    microRemedies: ["書桌左方（青龍位）擺放小型常綠植物", "重要提案日穿搭加入松石綠／原木配件", "以紙本筆記梳理長期成長地圖"],
  },
  火: {
    element: "火",
    season: "夏季・綻放影響",
    direction: "正南",
    colors: [
      { name: "硃砂紅", hex: "#a62c22" },
      { name: "琥珀橘", hex: "#c96f28" },
      { name: "暖赤金", hex: "#d49b27" },
    ],
    materials: "暖光照明、絲綢、皮革、香氛蠟燭、光學電子",
    industries: ["AI 軟體與雲端算力", "短影音自媒體與演藝行銷", "新能源／光電半導體", "餐飲烘焙與美學品牌", "社群電商"],
    workRoles: ["個人品牌創作者", "成長行銷／公關發言人", "商業演講與銷售領袖", "視覺體驗設計"],
    microRemedies: ["保持工作空間光線明亮溫暖（3000K–4000K）", "關鍵會議配戴暖紅／琥珀色飾品提氣", "主動公開發表作品擴大舞台能見度"],
  },
  土: {
    element: "土",
    season: "四季之末・承載整合",
    direction: "本地居中、西南、東北",
    colors: [
      { name: "宣紙米", hex: "#d8c49e" },
      { name: "赭石褐", hex: "#8a4b16" },
      { name: "陶土黃", hex: "#b88a44" },
    ],
    materials: "陶瓷器皿、天然玉石、黃水晶、厚實布藝、磚石建築",
    industries: ["不動產與空間建築", "企業營運顧問與專案管理", "資產託管與保險信託", "供應鏈倉儲", "在地生活平台"],
    workRoles: ["營運長／專案總控（PMO）", "財富信託顧問", "系統架構與中台整合", "長期品牌資產管理者"],
    microRemedies: ["辦公桌使用陶瓷杯或溫潤玉石鎮紙穩氣", "以季度 OKR 與清單建立穩定複利系統", "優先深耕熟悉的核心圈層與實體口碑"],
  },
  金: {
    element: "金",
    season: "秋季・收斂精準",
    direction: "正西、西北",
    colors: [
      { name: "象牙白", hex: "#ece5d5" },
      { name: "古銅金", hex: "#9a6c16" },
      { name: "冷月銀", hex: "#9aa5b1" },
    ],
    materials: "不鏽鋼／鈦金屬、機械腕錶、極簡白金、精密硬體",
    industries: ["金融投資與量化交易", "法律合規與審計風控", "精密製造／晶片硬體", "資訊安全與架構工程", "珠寶鐘錶"],
    workRoles: ["金融分析師／交易員", "系統工程師／資安架構", "法務合規與商業談判", "精益品質優化專家"],
    microRemedies: ["工作桌面維持極簡俐落、定期斷捨離雜物", "配戴金屬腕錶或使用銀白簡潔工具強化果斷力", "重大決策前設立明確量化停損與驗收紅線"],
  },
  水: {
    element: "水",
    season: "冬季・智慧流動",
    direction: "正北",
    colors: [
      { name: "花青靛", hex: "#254f7a" },
      { name: "深海藍", hex: "#1b3b5c" },
      { name: "玄墨黑", hex: "#2d2a26" },
    ],
    materials: "玻璃水晶、流動水景、黑曜石／海藍寶、深色流線織品",
    industries: ["跨境貿易與國際物流", "數據科學與策略研究", "旅遊旅宿與跨國遠距服務", "心理諮詢與深度溝通", "飲品水產"],
    workRoles: ["商業策略研究員", "跨境商務拓展（BD）", "資料分析與 AI 提示架構", "跨界資源連結者"],
    microRemedies: ["在書桌或居家正北方放置清澈水杯或水晶球", "穿搭引入深藍／墨黑增添沉著專業氣場", "多透過跨界交流、旅行與閱讀保持靈感活水"],
  },
};

export interface TongGuanDiagnosis {
  flowScore: number; // 0-100 Five-Element circulation harmony
  flowLabel: "五行流通" | "局部失衡" | "兩強交戰・急須通關";
  hasClash: boolean;
  clashPair?: [ElementName, ElementName]; // [attacker, defender]
  bridgeElement?: ElementName;            // 通關用神
  bridgeFormula?: string;                 // e.g. "金生水 → 水生木"
  headline: string;
  soupPhilosophyNote: string;             // 一鍋湯平衡哲學（破除「缺啥補啥」迷思）
  remediationSteps: string[];
  excessElements: ElementName[];
  deficitElements: ElementName[];
}

const PRODUCES: Record<ElementName, ElementName> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
const CONTROLS: Record<ElementName, ElementName> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };

/**
 * Deterministic WuXing TongGuan (通關) & One-Pot Balance Diagnosis
 */
export function analyzeWuXingTongGuan(bazi: BaziResult): TongGuanDiagnosis {
  const els: ElementName[] = ["木", "火", "土", "金", "水"];
  const pctMap = Object.fromEntries(els.map((e) => [e, bazi.elements[e].pct])) as Record<ElementName, number>;

  const sorted = [...els].sort((a, b) => pctMap[b] - pctMap[a]);
  const excessElements = els.filter((e) => pctMap[e] >= 30);
  const deficitElements = els.filter((e) => pctMap[e] <= 10);

  // Detect strongest active Controlling Clash while RESPECTING BaZi XiYong / JiShen (Zero Algorithm Conflict!):
  // Pass 1: Prefer clashes whose TongGuan bridge element IS in bazi.dayMaster.xiYong
  // Pass 2: Otherwise accept clashes whose bridge is NOT in bazi.dayMaster.jiShen
  let clashPair: [ElementName, ElementName] | undefined;
  let bridgeElement: ElementName | undefined;
  const xiSet = new Set(bazi.dayMaster.xiYong);
  const jiSet = new Set(bazi.dayMaster.jiShen);

  for (const attacker of sorted) {
    const defender = CONTROLS[attacker];
    const candidateBridge = PRODUCES[attacker];
    if (pctMap[attacker] >= 22 && pctMap[defender] >= 18 && xiSet.has(candidateBridge)) {
      clashPair = [attacker, defender];
      bridgeElement = candidateBridge;
      break;
    }
  }

  if (!clashPair) {
    for (const attacker of sorted) {
      const defender = CONTROLS[attacker];
      const candidateBridge = PRODUCES[attacker];
      if (pctMap[attacker] >= 24 && pctMap[defender] >= 18 && !jiSet.has(candidateBridge)) {
        clashPair = [attacker, defender];
        bridgeElement = candidateBridge;
        break;
      }
    }
  }

  if (!clashPair) {
    const top = sorted[0];
    const target = CONTROLS[top];
    const candidateBridge = PRODUCES[top];
    if (
      pctMap[top] >= 32 &&
      (target === bazi.dayMaster.element || xiSet.has(target)) &&
      !jiSet.has(candidateBridge)
    ) {
      clashPair = [top, target];
      bridgeElement = candidateBridge;
    }
  }

  // Circulation score based on standard deviation from ideal 20% + presence of XiYong
  const variance = els.reduce((s, e) => s + Math.pow(pctMap[e] - 20, 2), 0) / 5;
  const stdDev = Math.sqrt(variance);
  const zeroCount = els.filter((e) => pctMap[e] === 0).length;
  const flowScore = Math.max(36, Math.min(96, Math.round(92 - stdDev * 1.9 - zeroCount * 6)));

  const xiList = bazi.dayMaster.xiYong;
  const soupPhilosophyNote =
    deficitElements.length > 0 && !deficitElements.some((d) => xiList.includes(d))
      ? `《子平》「一鍋湯」原則：你命局雖缺【${deficitElements.join("、")}】，但該五行並非你的核心喜用神（喜用為【${xiList.join("、")}】），切忌盲目「缺啥補啥」，應以扶抑與調候為主軸平衡整鍋湯的氣勢。`
      : `《子平》「一鍋湯」原則：你命局偏弱的【${deficitElements.length ? deficitElements.join("、") : xiList[0]}】正好與核心喜用神【${xiList.join("、")}】同向，針對性補強將同時帶來順風與平衡雙重紅利！`;

  if (clashPair && bridgeElement) {
    const [atk, def] = clashPair;
    const bridgeFormula = `${atk}生${bridgeElement} → ${bridgeElement}生${def}`;
    const career = WUXING_CAREER_LIFESTYLE_DB[bridgeElement];
    return {
      flowScore,
      flowLabel: "兩強交戰・急須通關",
      hasClash: true,
      clashPair,
      bridgeElement,
      bridgeFormula,
      headline: `檢出【${atk}克${def}】張力對峙（${atk} ${pctMap[atk]}% vs ${def} ${pctMap[def]}%）→ 最佳通關用神為【${bridgeElement}】`,
      soupPhilosophyNote,
      remediationSteps: [
        `以【${bridgeElement}】為核心通關橋樑（${bridgeFormula}），將原本硬碰硬的內耗轉化為生生不息的推進動能。`,
        `日常環境與穿搭優先加入「${career.colors.map((c) => c.name).join("／")}」色系與「${career.materials.split("、").slice(0, 2).join("、")}」材質，並善用【${career.direction}】方位。`,
        `職場協作優先引進【${bridgeElement}】屬性方法論（如${career.industries[0]}思維或對應特質的合夥人）居中潤滑。`,
      ],
      excessElements,
      deficitElements,
    };
  }

  const primaryXi = xiList[0] || "木";
  const xiCareer = WUXING_CAREER_LIFESTYLE_DB[primaryXi];
  return {
    flowScore,
    flowLabel: flowScore >= 72 ? "五行流通" : "局部失衡",
    hasClash: false,
    bridgeElement: primaryXi,
    bridgeFormula: `${bazi.dayMaster.element}日主 × 喜用【${xiList.join("・")}】順流`,
    headline:
      flowScore >= 72
        ? `原局五行氣脈流暢（流通度 ${flowScore}/100），順著喜用【${xiList.join("、")}】放大複利即可`
        : `原局呈【${sorted[0]}旺（${pctMap[sorted[0]]}%）】偏枯結構，宜以喜用【${xiList.join("、")}】精準調平衡`,
    soupPhilosophyNote,
    remediationSteps: [
      `鎖定第一喜用神【${primaryXi}】賽道：優先布局「${xiCareer.industries.slice(0, 2).join("、")}」或發揮「${xiCareer.workRoles[0]}」優勢。`,
      `日常視覺與空間補氣：多運用「${xiCareer.colors.map((c) => c.name).join("／")}」色系與【${xiCareer.direction}】辦公位。`,
      `配合《窮通寶典》季節調候：${bazi.dayMaster.tiaoHou}`,
    ],
    excessElements,
    deficitElements,
  };
}

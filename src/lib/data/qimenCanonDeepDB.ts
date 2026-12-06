/**
 * 奇門遁甲深層原典庫（《奇門遁甲統宗 × 御定奇門寶鑑》八門・九星・八神・擊刑・門迫・入墓・九遁吉格）
 *
 * 確定性古典核帳規則：
 * - 六儀擊刑（戊震3、己坤2、庚艮8、辛離9、壬巽4、癸巽4）
 * - 八門門迫（門克宮：休離9、生死坎1、傷杜坤2艮8、景乾6兌7、驚開震3巽4）
 * - 十干入墓（丙戊乙乾6、庚丁己艮8、壬辛巽4、癸坤2）
 * - 九遁吉格（天遁・地遁・人遁・神遁・鬼遁・龍遁・虎遁・風遁・雲遁）
 */

import type { ElementName } from "@/lib/types";

export interface QimenDoorCanon {
  name: string;
  element: ElementName;
  homePalace: number;
  tier: "大吉" | "中吉" | "平" | "凶";
  archetype: string;
  career: string;
  wealth: string;
  love: string;
  negotiation: string;
}

export interface QimenStarCanon {
  name: string;
  element: ElementName;
  homePalace: number;
  tier: "大吉" | "中吉" | "平" | "凶";
  trait: string;
}

export interface QimenDeityCanon {
  name: string;
  tier: "吉神" | "中性" | "凶神";
  trait: string;
}

export interface QimenPalaceConditionAudit {
  jiXing: string | null; // 六儀擊刑
  menPo: string | null; // 八門門迫
  ruMu: string | null; // 天盤入墓
  jiuDun: string[]; // 命中之九遁吉格
  scoreDelta: number;
  warnings: string[];
  bonuses: string[];
}

export const QIMEN_PALACE_ELEMENT: Record<number, ElementName> = {
  1: "水",
  2: "土",
  3: "木",
  4: "木",
  5: "土",
  6: "金",
  7: "金",
  8: "土",
  9: "火",
};

export const QIMEN_DOORS_CANON: Record<string, QimenDoorCanon> = {
  開門: {
    name: "開門",
    element: "金",
    homePalace: 6,
    tier: "大吉",
    archetype: "萬象開展・公開立業（三吉門之首）",
    career: "極利開業、求職面試、升遷答辯與新專案正式啟動。",
    wealth: "適合公開透明之正財事業、門市開業與正式合約簽署。",
    love: "態度坦蕩開朗，適合正式表白、公開關係或拜見雙方家長。",
    negotiation: "主導氣勢強，開門見山提出核心條件最易拍板。",
  },
  休門: {
    name: "休門",
    element: "水",
    homePalace: 1,
    tier: "大吉",
    archetype: "貴人人和・以柔克剛（三吉門）",
    career: "利於拜訪長官貴人、跨部門調和、休養生息與尋找伯樂。",
    wealth: "穩健長線收益與顧問服務財，忌急躁短線投機。",
    love: "柔情體貼、氣氛融洽，最適合約會和好與婚姻商議。",
    negotiation: "以合作共贏取代對抗，營造輕鬆氛圍更能拿下好條件。",
  },
  生門: {
    name: "生門",
    element: "土",
    homePalace: 8,
    tier: "大吉",
    archetype: "生機財源・置產增長（三吉門）",
    career: "業務擴張、業績衝刺、新市場開發與團隊招募首選。",
    wealth: "奇門第一財門！極利求財交易、不動產置業與商業報價。",
    love: "感情充滿活力與未來感，利於確認長期承諾與共同規劃。",
    negotiation: "聚焦「共同把餅做大與長期回報」，最容易促成簽單。",
  },
  景門: {
    name: "景門",
    element: "火",
    homePalace: 9,
    tier: "中吉",
    archetype: "文昌明麗・策劃曝光",
    career: "極利簡報提案、內容發表、品牌行銷、考試與媒體專訪。",
    wealth: "靠名聲、流量、智慧財產與視覺企劃變現，防虛浮花費。",
    love: "浪漫有儀式感、吸引目光，留意別只重外表而忽略磨合。",
    negotiation: "把簡報數據與視覺呈現做到極致，聲勢上即先贏一半。",
  },
  杜門: {
    name: "杜門",
    element: "木",
    homePalace: 4,
    tier: "平",
    archetype: "閉關研發・保密防禦",
    career: "適合技術攻關、秘密籌備、策略覆盤與避開辦公室雜音。",
    wealth: "宜守財儲蓄與防風險，不宜在此時大舉對外投資。",
    love: "內心有所保留或溝通較悶，適合給彼此獨處冷靜空間。",
    negotiation: "保守底牌、先聽對方出招，不適合過早攤牌讓步。",
  },
  傷門: {
    name: "傷門",
    element: "木",
    homePalace: 3,
    tier: "凶",
    archetype: "銳氣競逐・催收破局",
    career: "僅利競技比賽、業務搶單、催收欠款或強力改革整頓。",
    wealth: "易有競爭折損或意外開支，重大投資先按兵不動。",
    love: "言語容易帶刺或好勝心強，互動切忌翻舊帳傷感情。",
    negotiation: "氣場偏硬易擦槍走火，保持專業禮貌防口舌對立。",
  },
  驚門: {
    name: "驚門",
    element: "金",
    homePalace: 7,
    tier: "凶",
    archetype: "口舌辯論・突發警訊",
    career: "利於律師辯論、演說公關或危機預警，餘事多生虛驚。",
    wealth: "市場波動或帳務細節易生變數，逐條核驗條款防漏財。",
    love: "易因誤會猜疑而起爭執，務必直白查證勿聽信傳言。",
    negotiation: "防對方臨時變卦或條款暗藏陷阱，簽字前必做二審。",
  },
  死門: {
    name: "死門",
    element: "土",
    homePalace: 2,
    tier: "凶",
    archetype: "歸零收斂・止損斷捨離",
    career: "忌開新局或貿然轉職；最適合結束虧損專案、清倉止損。",
    wealth: "極利資產盤點、收回死帳與不動產過戶收尾，忌盲目擴張。",
    love: "互動停滯或執念難放，須先放下過去包袱才能重啟生機。",
    negotiation: "對方立場僵固難鬆動，宜先冷處理或改期再談。",
  },
  中宮: {
    name: "中宮",
    element: "土",
    homePalace: 5,
    tier: "平",
    archetype: "中五皇極・寄坤二宮",
    career: "全局氣脈樞紐，轉盤法寄於坤二宮與天芮同行。",
    wealth: "重基本盤穩固與核心資金安全。",
    love: "回歸自身內在定力與重心。",
    negotiation: "站穩自身核心底線即可。",
  },
};

export const QIMEN_STARS_CANON: Record<string, QimenStarCanon> = {
  天心: { name: "天心", element: "金", homePalace: 6, tier: "大吉", trait: "領袖謀略、醫藥療癒與高階組織策劃第一吉星。" },
  天任: { name: "天任", element: "土", homePalace: 8, tier: "大吉", trait: "厚德載物、穩健踏實、利置產與長期信任累積。" },
  天輔: { name: "天輔", element: "木", homePalace: 4, tier: "大吉", trait: "文昌教育、雅正輔助、最利學習考試與團隊協作。" },
  天沖: { name: "天沖", element: "木", homePalace: 3, tier: "中吉", trait: "雷厲風行、果敢破冰、適合搶佔先機與高速執行。" },
  天禽: { name: "天禽", element: "土", homePalace: 5, tier: "大吉", trait: "中宮端正大吉之星，轉盤常隨天芮寄宮，能化凶為平。" },
  天英: { name: "天英", element: "火", homePalace: 9, tier: "平", trait: "名聲禮樂、視覺魅力強，惟須防急躁虎頭蛇尾。" },
  天蓬: { name: "天蓬", element: "水", homePalace: 1, tier: "凶", trait: "膽大謀深、破格冒險，吉門配之成大智，凶門防投機失控。" },
  天芮: { name: "天芮", element: "土", homePalace: 2, tier: "凶", trait: "病符亦主師道交友！利拜師學藝結盟，須防健康細節與漏洞。" },
  天柱: { name: "天柱", element: "金", homePalace: 7, tier: "凶", trait: "剛直能言、能撐危局，利演說辯護，防口舌剛折。" },
};

export const QIMEN_DEITIES_CANON: Record<string, QimenDeityCanon> = {
  值符: { name: "值符", tier: "吉神", trait: "八神之首（百惡消散）：代表高層貴人、權威背書與最大護持。" },
  九天: { name: "九天", tier: "吉神", trait: "威揚高遠：利於公開亮相、主動出擊、遠行拓展與高調宣示。" },
  九地: { name: "九地", tier: "吉神", trait: "厚載潛藏：利於長期屯守、隱密佈局、房產穩健累積。" },
  太陰: { name: "太陰", tier: "吉神", trait: "細膩暗助：利於幕後策劃、私下貴人牽線與精密思考。" },
  六合: { name: "六合", tier: "吉神", trait: "和合媒合：極利合夥簽約、婚姻感情、公關仲介與談判成交。" },
  騰蛇: { name: "騰蛇", tier: "凶神", trait: "虛驚多變：思緒反覆、訊息真假難辨，宜反覆查證切忌焦慮。" },
  白虎: { name: "白虎", tier: "凶神", trait: "剛猛壓力：能量強硬果決但易起衝突血光，談判與出行宜穩。" },
  玄武: { name: "玄武", tier: "凶神", trait: "暗昧耗損：防小人暗算、資訊不對稱、遺失或帳務模糊。" },
  中樞: { name: "中樞", tier: "中性", trait: "中五宮中樞定點，隨坤二宮神將連動。" },
};

// 六儀擊刑精確落宮表（《奇門遁甲統宗》）
const JIXING_MAP: Record<string, { palace: number; note: string }> = {
  戊: { palace: 3, note: "甲子戊落震三宮（子卯無禮之刑）：資金或核心資源受損卡關" },
  己: { palace: 2, note: "甲戌己落坤二宮（戌未恃勢之刑）：私心糾葛或內部策劃受挫" },
  庚: { palace: 8, note: "甲申庚落艮八宮（申寅無恩之刑）：剛碰剛衝突、阻力劇增" },
  辛: { palace: 9, note: "甲午辛落離九宮（午午自刑）：容易因自己失誤或急躁惹是非" },
  壬: { palace: 4, note: "甲辰壬落巽四宮（辰辰自刑）：變動中自我糾結、行程易卡" },
  癸: { palace: 4, note: "甲寅癸落巽四宮（寅巳相刑）：隱憂外洩或細部疏漏" },
};

// 八門門迫精確落宮表（門五行克宮五行）
const MENPO_MAP: Record<string, number[]> = {
  休門: [9], // 水克火
  生門: [1], // 土克水
  死門: [1], // 土克水
  傷門: [2, 8], // 木克土
  杜門: [2, 8], // 木克土
  景門: [6, 7], // 火克金
  驚門: [3, 4], // 金克木
  開門: [3, 4], // 金克木
};

// 天盤奇儀入墓宮表（正宗奇門十干長生墓庫）
const RUMU_MAP: Record<string, { palace: number; label: string }> = {
  乙: { palace: 6, label: "乙入乾戌墓（才華受抑、暫難施展）" },
  丙: { palace: 6, label: "丙入乾戌墓（光芒暫斂、不宜硬衝）" },
  戊: { palace: 6, label: "戊入乾戌墓（資金凍結、周轉放慢）" },
  庚: { palace: 8, label: "庚入艮丑墓（阻礙入庫、硬碰反滯）" },
  丁: { palace: 8, label: "丁入艮丑墓（文書消息延遲、宜耐心等）" },
  己: { palace: 8, label: "己入艮丑墓（想法藏心、宜梳理再說）" },
  壬: { palace: 4, label: "壬入巽辰墓（流動放緩、先穩住陣腳）" },
  辛: { palace: 4, label: "辛入巽辰墓（舊錯難釋、宜複盤修正）" },
  癸: { palace: 2, label: "癸入坤未墓（資訊渾濁、防暗中阻隔）" },
};

export function auditQimenPalaceConditions(params: {
  palaceNum: number;
  heavenStem: string;
  earthStem: string;
  carriedStem?: string;
  door: string;
  deity: string;
}): QimenPalaceConditionAudit {
  const { palaceNum, heavenStem, earthStem, carriedStem, door, deity } = params;
  if (palaceNum === 5) {
    return { jiXing: null, menPo: null, ruMu: null, jiuDun: [], scoreDelta: 0, warnings: [], bonuses: [] };
  }

  const warnings: string[] = [];
  const bonuses: string[] = [];
  let scoreDelta = 0;

  // 1. 擊刑檢測（同時檢查天盤干與寄干）
  let jiXing: string | null = null;
  for (const st of [heavenStem, carriedStem].filter(Boolean) as string[]) {
    const jx = JIXING_MAP[st];
    if (jx && jx.palace === palaceNum) {
      jiXing = `${st}擊刑`;
      warnings.push(`擊刑（${jx.note}）`);
      scoreDelta -= 9;
      break;
    }
  }

  // 2. 門迫檢測
  let menPo: string | null = null;
  if (MENPO_MAP[door]?.includes(palaceNum)) {
    menPo = `${door}迫宮`;
    warnings.push(`門迫（${door}克本宮：吉門減力、凶門宜嚴守）`);
    scoreDelta -= 8;
  }

  // 3. 入墓檢測
  let ruMu: string | null = null;
  const rm = RUMU_MAP[heavenStem];
  if (rm && rm.palace === palaceNum) {
    ruMu = `${heavenStem}入墓`;
    warnings.push(`入墓（${rm.label}）`);
    scoreDelta -= 5;
  }

  // 4. 九遁吉格檢測（天・地・人・神・鬼・龍・虎・風・雲）
  const jiuDun: string[] = [];
  const isThreeLuckyDoor = door === "開門" || door === "休門" || door === "生門";
  if (heavenStem === "丙" && earthStem === "丁" && door === "生門") jiuDun.push("天遁");
  if (heavenStem === "乙" && earthStem === "己" && door === "開門") jiuDun.push("地遁");
  if (heavenStem === "丁" && deity === "太陰" && door === "休門") jiuDun.push("人遁");
  if (heavenStem === "丙" && deity === "九天" && door === "生門") jiuDun.push("神遁");
  if (heavenStem === "丁" && deity === "九地" && (door === "杜門" || isThreeLuckyDoor)) jiuDun.push("鬼遁");
  if (heavenStem === "乙" && isThreeLuckyDoor && (palaceNum === 1 || earthStem === "癸")) jiuDun.push("龍遁");
  if (
    (heavenStem === "乙" && isThreeLuckyDoor && palaceNum === 8) ||
    (heavenStem === "庚" && earthStem === "辛" && door === "開門")
  ) {
    jiuDun.push("虎遁");
  }
  if (heavenStem === "乙" && isThreeLuckyDoor && palaceNum === 4) jiuDun.push("風遁");
  if (heavenStem === "乙" && isThreeLuckyDoor && earthStem === "辛") jiuDun.push("雲遁");

  if (jiuDun.length > 0) {
    bonuses.push(`成【${jiuDun.join("・")}】上吉奇格`);
    scoreDelta += 10;
  }

  return { jiXing, menPo, ruMu, jiuDun, scoreDelta, warnings, bonuses };
}

/** 評估日干落宮（求測人／我方）與時干落宮（事體／對方）之五行生剋關係 */
export function evaluateQimenHostGuestRelation(
  dayPalaceNum: number,
  timePalaceNum: number
): { relationLabel: string; verdict: string; tone: "jade" | "gold" | "cinnabar" | "indigo" } {
  const dayEl = QIMEN_PALACE_ELEMENT[dayPalaceNum] || "土";
  const timeEl = QIMEN_PALACE_ELEMENT[timePalaceNum] || "土";

  if (dayPalaceNum === timePalaceNum) {
    return {
      relationLabel: "日時同宮（人與事合一）",
      verdict: "求測人與所問之事落於同宮，代表你已置身核心現場、掌握直接資訊，成敗取決於該宮門星吉凶。",
      tone: "gold",
    };
  }
  if (dayEl === timeEl) {
    return {
      relationLabel: `比和（我方${dayEl} ⇄ 事體${timeEl}）`,
      verdict: "人與事同氣比和、步調一致，合作推進順暢無阻，適合乘勢定案。",
      tone: "jade",
    };
  }
  const produces: Record<ElementName, ElementName> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
  const controls: Record<ElementName, ElementName> = { 木: "土", 火: "金", 土: "水", 金: "木", 水: "火" };

  if (produces[timeEl] === dayEl) {
    return {
      relationLabel: `事生人（事體${timeEl} 生 我方${dayEl}）`,
      verdict: "上上主客關係！局勢與外部資源主動向你靠攏，事半功倍、最易收成。",
      tone: "jade",
    };
  }
  if (produces[dayEl] === timeEl) {
    return {
      relationLabel: `人生事（我方${dayEl} 生 事體${timeEl}）`,
      verdict: "你需要主動投入心力或資源去推動這件事；只要門吉有回報，主動出擊可成。",
      tone: "indigo",
    };
  }
  if (controls[dayEl] === timeEl) {
    return {
      relationLabel: `人克事（我方${dayEl} 克 事體${timeEl}）`,
      verdict: "掌控權在你手上，雖需花一番力氣協調推進，但耐心堅持終能拿下主導權。",
      tone: "gold",
    };
  }
  return {
    relationLabel: `事克人（事體${timeEl} 克 我方${dayEl}）`,
    verdict: "外部條件或對手壓力較大，忌強行硬衝；宜借吉門方位與貴人迂迴化解。",
    tone: "cinnabar",
  };
}

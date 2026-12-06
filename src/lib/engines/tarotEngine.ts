import { MAJOR_ARCANA, TAROT_78_DECK, type TarotCardDef, type TarotElement } from "../data/tarot78DB";
import { getTarotEsotericMeta } from "../data/tarotDeepSystemsDB";
import {
  analyzePictorialInteractions,
  getCardPictorialMeta,
} from "../data/tarotPictorialInteractionDB";
import {
  analyzeNumerologyProgression,
  analyzeSpreadVisualAndArchetypes,
  estimateTarotTiming,
  evaluateYesNoPolarity,
  getCourtCardProfile,
  getMinorNumerologyStage,
  getTarotVisualSymbolism,
  MAJOR_META_THINKING,
} from "../data/tarotAdvancedMeta";
import type {
  BirthInput,
  DrawnTarotCard,
  ElementName,
  NatalTarotSummary,
  TarotCardRelation,
  TarotChoiceComparison,
  TarotClarifierCard,
  TarotClarifierRecommendation,
  TarotDignityPath,
  TarotMissingElementDetail,
  TarotMissingElementsReport,
  TarotNarrativeArc,
  TarotQuintessenceCard,
  TarotSpreadId,
  TarotSpreadResult,
} from "../types";

/**
 * 嚴格遵守黃金黎明古典規範：
 * 元素尊貴（Elemental Dignities）僅適用於具備清晰「左右護衛夾擊主牌」幾何結構的三類牌陣：
 * 1. three_time（三張聖三角時間流 — 單路徑三元組）
 * 2. simple_cross（五張小十字陣 — 橫軸＋縱軸雙路徑）
 * 3. choice_two（五張二選一抉擇陣 — 選項 A＋選項 B 雙路徑）
 * 其餘牌陣（單張、四張月相/陰影、五張事業/感情、七張馬蹄鐵、十張凱爾特）一律不混用黃金黎明元素尊貴！
 */
export const ELEMENTAL_DIGNITY_SPREADS = new Set<TarotSpreadId>([
  "three_time",
  "simple_cross",
  "choice_two",
]);

export interface SpreadPositionDef {
  label: string;
  role: string;
  lens: "鏡子・現況" | "窗戶・盲點" | "門・行動" | "錨・根基";
  keyPosition?: boolean;
  uprightBias?: boolean;
}

export interface SpreadDefinition {
  id: TarotSpreadId;
  name: string;
  subtitle: string;
  cardCount: number;
  positions: SpreadPositionDef[];
}

export const TAROT_SPREADS: SpreadDefinition[] = [
  {
    id: "single",
    name: "單牌指引・當下速占",
    subtitle: "今日能量定調、單一問題快判與核心提醒",
    cardCount: 1,
    positions: [{ label: "核心指引牌", role: "直指當下最重要的訊號與行動關鍵", lens: "鏡子・現況", keyPosition: true }],
  },
  {
    id: "three_time",
    name: "聖三角時間流（3張・元素尊貴）",
    subtitle: "經典三元組（左過去・中現在・右未來），正統適用黃金黎明元素尊貴",
    cardCount: 3,
    positions: [
      { label: "過去因由", role: "造成現狀的根源與前期累積（左護衛牌）", lens: "錨・根基" },
      { label: "現在核心", role: "此刻正在發生的關鍵能量與焦點（主牌）", lens: "鏡子・現況", keyPosition: true },
      { label: "未來趨勢", role: "沿目前軌跡推進最可能迎來的結果（右護衛牌）", lens: "門・行動", uprightBias: true },
    ],
  },
  {
    id: "simple_cross",
    name: "五張小十字陣（5張・雙路徑元素尊貴）",
    subtitle: "黃金黎明正統雙路徑十字：橫軸（左阻↔核心↔右助）× 縱軸（下根↔核心↔上勢）",
    cardCount: 5,
    positions: [
      { label: "現狀核心", role: "橫縱兩軸交會的主牌，代表事件核心本質", lens: "鏡子・現況", keyPosition: true },
      { label: "橫軸左翼・阻力", role: "外在阻力、過去牽絆或拉扯力量（橫軸左護衛）", lens: "窗戶・盲點" },
      { label: "橫軸右翼・助力", role: "外在支援、貴人或可借勢的資源（橫軸右護衛）", lens: "門・行動" },
      { label: "縱軸下根・潛因", role: "底層根基、長期條件與真實動機（縱軸下護衛）", lens: "錨・根基" },
      { label: "縱軸上頂・趨勢", role: "順勢演變的顯化方向與階段落點（縱軸上護衛）", lens: "門・行動", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "moon_cycle",
    name: "月相週期陣（4張）",
    subtitle: "依新月播種、上弦突破、滿月顯化、下弦斷捨離校準節奏",
    cardCount: 4,
    positions: [
      { label: "新月・播種", role: "本週期最值得許願與啟動的新意圖", lens: "錨・根基", keyPosition: true },
      { label: "上弦・推進", role: "推動進展時必須跨過的關鍵行動關卡", lens: "門・行動" },
      { label: "滿月・顯化", role: "即將迎來的高峰成果或被照亮的真相", lens: "鏡子・現況", keyPosition: true },
      { label: "下弦・釋放", role: "該果斷放下、斷捨離與清理的舊能量", lens: "窗戶・盲點", uprightBias: true },
    ],
  },
  {
    id: "shadow_work",
    name: "陰影療癒探索陣（4張）",
    subtitle: "心理塔羅深層自我覺察：拆解盲點、馴化執念與喚醒潛能",
    cardCount: 4,
    positions: [
      { label: "表層面具", role: "你對外呈現或自己以為的當下狀態", lens: "鏡子・現況" },
      { label: "潛意識陰影", role: "藏在背後默默拉扯你的恐懼或舊信念", lens: "窗戶・盲點", keyPosition: true },
      { label: "隱藏金礦", role: "被低估或壓抑的強大內在天賦資源", lens: "錨・根基" },
      { label: "整合療癒", role: "將陰影轉化為自信與突破的具體一步", lens: "門・行動", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "choice_two",
    name: "二選一抉擇陣（5張・雙路徑元素尊貴）",
    subtitle: "選項 A / B 兩條黃金黎明路徑量化對照，最多可補 1 張破局建議牌",
    cardCount: 5,
    positions: [
      { label: "核心現況", role: "你目前的立場、籌碼與心態底色（雙路徑起點）", lens: "鏡子・現況", keyPosition: true },
      { label: "選項 A 走向", role: "選擇方案 A 的發展過程與機會（A 路徑主牌）", lens: "門・行動" },
      { label: "選項 B 走向", role: "選擇方案 B 的發展過程與機會（B 路徑主牌）", lens: "門・行動" },
      { label: "隱藏變數", role: "你尚未注意到的盲點或外部干擾", lens: "窗戶・盲點" },
      { label: "最終建議", role: "綜合權衡後的決策錨點（雙路徑終點・最多限補 1 張）", lens: "錨・根基", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "career_wealth",
    name: "事業與現實突破陣（5張）",
    subtitle: "針對求職、職涯轉型、學業專案與現實規劃的實戰推演",
    cardCount: 5,
    positions: [
      { label: "現況根基", role: "目前工作、學業或現實處境的真實底盤", lens: "錨・根基", keyPosition: true },
      { label: "最大阻力", role: "卡住進展或容易造成耗損的盲點", lens: "窗戶・盲點" },
      { label: "隱藏資源", role: "可借力的貴人、優勢或被低估條件", lens: "鏡子・現況" },
      { label: "破局策略", role: "現在最應該執行的關鍵動作", lens: "門・行動", uprightBias: true },
      { label: "階段結果", role: "照此策略推進 1–3 個月可見成果", lens: "鏡子・現況", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "love_bond",
    name: "關係合拍深度陣（5張）",
    subtitle: "檢視感情、婚姻或重要合夥的雙向狀態與未來",
    cardCount: 5,
    positions: [
      { label: "你的狀態", role: "你在此段關係中的真實期待與心態", lens: "鏡子・現況" },
      { label: "對方狀態", role: "對方內在想法與外顯互動節奏", lens: "窗戶・盲點" },
      { label: "關係現況", role: "兩人之間目前最真實的相處張力", lens: "鏡子・現況", keyPosition: true },
      { label: "核心課題", role: "決定這段關係能否升級的關鍵功課", lens: "錨・根基" },
      { label: "未來走向", role: "近期關係發展方向與相處建議", lens: "門・行動", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "horseshoe",
    name: "馬蹄形時空陣（7張）",
    subtitle: "經典七牌進階時間線：兼顧遠因、阻力、外部環境與建議",
    cardCount: 7,
    positions: [
      { label: "遠期根源", role: "塑造此局勢的深層背景與歷史軌跡", lens: "錨・根基" },
      { label: "近期脈動", role: "剛發生的關鍵事件或心境轉折", lens: "錨・根基" },
      { label: "當下焦點", role: "目前最核心的課題與能量核心", lens: "鏡子・現況", keyPosition: true },
      { label: "隱藏考驗", role: "須提前拆解的障礙或潛在變數", lens: "窗戶・盲點" },
      { label: "外界環境", role: "他人態度、市場風向或外在支援", lens: "窗戶・盲點", keyPosition: true },
      { label: "最佳行動", role: "本週至本月最關鍵的切入動作", lens: "門・行動", uprightBias: true },
      { label: "最終走向", role: "順勢落實後的階段性成果與收穫", lens: "鏡子・現況", keyPosition: true, uprightBias: true },
    ],
  },
  {
    id: "celtic_cross",
    name: "凱爾特十字全景陣（10張）",
    subtitle: "塔羅最高階十牌全景推演：內外潛意識、阻力與終局一覽無遺",
    cardCount: 10,
    positions: [
      { label: "核心現況", role: "事件當下的真實核心與主體狀態", lens: "鏡子・現況", keyPosition: true },
      { label: "交叉考驗", role: "橫亙眼前的阻力、挑戰或催化劑", lens: "窗戶・盲點" },
      { label: "意識目標", role: "你明確渴望達成的理想與外在目標", lens: "門・行動" },
      { label: "潛意識根基", role: "內心深層驅動力與過往積累底盤", lens: "錨・根基" },
      { label: "近期過去", role: "正在淡出但仍有餘韻的前期影響", lens: "錨・根基" },
      { label: "近期未來", role: "接下來數週即將浮現的新契機", lens: "門・行動", keyPosition: true },
      { label: "自我姿態", role: "你在這場局勢中的真實力量與盲點", lens: "鏡子・現況" },
      { label: "外在環境", role: "周邊關鍵人物、團隊與大環境氣候", lens: "窗戶・盲點" },
      { label: "希望與恐懼", role: "內心最深切的期盼與最擔憂的顧慮", lens: "窗戶・盲點" },
      { label: "最終歸宿", role: "綜合所有因果後最可能落地的長線結果", lens: "門・行動", keyPosition: true, uprightBias: true },
    ],
  },
];

// Classical High-Significance Tarot Pair Combinations (Golden Dawn / RWS / GitHub tarot-skill synthesis)
const CLASSIC_COMBINATIONS: { a: string; b: string; meaning: string; type: TarotCardRelation["relationType"] }[] = [
  { a: "major-13", b: "major-17", meaning: "「死神 × 星星」經典組合：徹底告別舊階段後的深層療癒與新生希望。", type: "經典組合" },
  { a: "major-16", b: "major-17", meaning: "「高塔 × 星星」經典組合：打破虛假安全感後的清醒重建，越破越明朗。", type: "經典組合" },
  { a: "major-13", b: "major-20", meaning: "「死神 × 審判」經典組合：徹底結束舊週期並迎來人生級的方向覺醒重估。", type: "經典組合" },
  { a: "major-18", b: "major-19", meaning: "「月亮 × 太陽」經典組合：迷霧與不安即將被徹底照亮，真相水落石出。", type: "經典組合" },
  { a: "major-15", b: "major-8", meaning: "「惡魔 × 力量」經典組合：馴化內在執念與誘惑，將慾望轉化為強大執行定力。", type: "經典組合" },
  { a: "major-2", b: "major-1", meaning: "「女祭司 × 魔術師」經典組合：內在直覺與外在行動精準校時，想清楚立刻顯化。", type: "經典組合" },
  { a: "major-9", b: "major-6", meaning: "「隱者 × 戀人」經典組合：先釐清獨處時的真實價值觀，關係與選擇才會真正對頻。", type: "經典組合" },
  { a: "major-4", b: "major-10", meaning: "「皇帝 × 命運之輪」經典組合：既有控制架構遇上外部大勢洗牌，剛柔並濟者勝。", type: "經典組合" },
  { a: "major-11", b: "major-10", meaning: "「正義 × 命運之輪」經典組合：過往的選擇與信用正迎來精準的時機回響。", type: "經典組合" },
  { a: "major-16", b: "swords-10", meaning: "「高塔 × 寶劍十」經典組合：耗損已久的舊結構徹底畫下句點，徹底放下即是重生起點。", type: "經典組合" },
  { a: "major-0", b: "major-21", meaning: "「愚者 × 世界」靈魂首尾呼應：一個大圓滿週期落幕，同時開啟全新高維冒險。", type: "鏡像" },
  { a: "major-1", b: "major-7", meaning: "「魔術師 × 戰車」強推組合：資源齊備加上意志集中，極利快速攻城略地。", type: "經典組合" },
  { a: "major-3", b: "pentacles-9", meaning: "「皇后 × 星幣九」豐盛組合：憑自身品味、專業與獨立經營迎來實質富足。", type: "經典組合" },
  { a: "major-12", b: "major-14", meaning: "「倒吊人 × 節制」沉澱組合：換個角度暫緩衝刺，透過調和資源反能以柔克剛。", type: "經典組合" },
];

type TimeFactorKey = "morning" | "afternoon" | "night";

const TIME_FACTOR_META: Record<TimeFactorKey, { label: string; boost: ("火" | "水" | "風" | "土" | "major")[] }> = {
  morning: { label: "晨曦時分（火・風顯化微幅共振）", boost: ["火", "風"] },
  afternoon: { label: "午後時分（水・土落地微幅共振）", boost: ["水", "土"] },
  night: { label: "星夜時分（大阿爾克那深層直覺共振）", boost: ["major"] },
};

function detectTimeFactor(hour = new Date().getHours()): TimeFactorKey {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "night";
}

/**
 * Universal Cryptographically Seeded Deterministic PRNG (Works in Node.js, Edge & Browser)
 * Uses globalThis.crypto.getRandomValues for CSPRNG entropy + deterministic FNV-1a / Mulberry32
 * so every draw is cryptographically unbiased AND 100% reproducible given `seed` + `timeFactor`.
 */
function fnv1a32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function generateSecureSeed(question: string): string {
  const bytes = new Uint8Array(12);
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const qMix = fnv1a32(`${question}|${Date.now()}`);
  bytes[0] ^= (qMix >>> 24) & 0xff;
  bytes[1] ^= (qMix >>> 16) & 0xff;
  bytes[2] ^= (qMix >>> 8) & 0xff;
  bytes[3] ^= qMix & 0xff;
  return Array.from(bytes.slice(0, 6))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function createSeededRng(seedStr: string): () => number {
  let a = fnv1a32(seedStr) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function reduceTarotNumber(n: number): number {
  let cur = Math.abs(Math.floor(n));
  while (cur > 22) {
    cur = String(cur)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return cur === 22 ? 0 : cur;
}

/**
 * Authentic Mary K. Greer Birth Soul Card & Annual Year Card Calculation
 */
export function calculateNatalTarot(
  input: BirthInput,
  xiYong: ElementName[]
): NatalTarotSummary {
  const [y, m, d] = input.date.split("-").map(Number);
  const targetYear = input.targetYear || new Date().getFullYear();

  const soulNum = reduceTarotNumber((y || 1992) + (m || 8) + (d || 18));
  const yearNum = reduceTarotNumber(targetYear + (m || 8) + (d || 18));

  const soul = MAJOR_ARCANA[soulNum] || MAJOR_ARCANA[0];
  const year = MAJOR_ARCANA[yearNum] || MAJOR_ARCANA[0];

  const baziToTarotEl: Record<ElementName, string> = {
    木: "權杖（火・生發）與聖杯（水・滋養）",
    火: "權杖（火・行動顯化）",
    土: "星幣（土・務實落地）",
    金: "寶劍（風・決斷策略）與星幣（土・守成）",
    水: "聖杯（水・直覺流動）",
  };

  return {
    soulCard: {
      number: soul.number,
      roman: soul.roman,
      name: soul.name,
      nameEn: soul.nameEn,
      element: soul.element,
      astro: soul.astro,
      meaning: soul.uprightMeaning,
    },
    yearCard: {
      number: year.number,
      roman: year.roman,
      name: year.name,
      nameEn: year.nameEn,
      element: year.element,
      astro: year.astro,
      meaning: year.uprightMeaning,
    },
    tarotElementAdvice: `你的八字喜用【${xiYong.join("、")}】，在塔羅占卜中每逢抽到「${baziToTarotEl[xiYong[0] || "木"]}」正位牌時，通常代表該選項與你的先天好運高度同頻。`,
  };
}

/**
 * Golden Dawn Elemental Dignity evaluator for adjacent or clarifier cards
 */
export function evaluateElementalDignity(
  elA: TarotElement,
  elB: TarotElement
): {
  dignity: TarotCardRelation["dignity"];
  relationType: TarotCardRelation["relationType"];
  label: string;
  note: string;
} {
  if (elA === elB) {
    return {
      dignity: "同象強化",
      relationType: "遞進",
      label: `同象雙${elA}共振`,
      note: `兩張同屬${elA}象能量疊加放大，該面向主題非常集中鮮明，但也須防單一面向過載失衡。`,
    };
  }
  const pair = [elA, elB].sort().join("-");
  if (pair === "火-風") {
    return {
      dignity: "相生助力",
      relationType: "遞進",
      label: "火風相助（靈感點燃行動）",
      note: "風助火勢！清晰的策略思維正強力放大行動爆發力，推動阻力低、效率極高。",
    };
  }
  if (pair === "土-水") {
    return {
      dignity: "相生助力",
      relationType: "因果",
      label: "水土相養（情感與務實互托）",
      note: "水潤沃土！感性信任與實質資源相互滋養，有利於長期關係沉澱與穩定變現。",
    };
  }
  if (pair === "水-火") {
    return {
      dignity: "相克張力",
      relationType: "轉折",
      label: "水火相沖（衝動與情緒拉扯）",
      note: "水火對立形成蒸發消耗：一邊想快速衝鋒、一邊內在感性猶豫，務必先安撫情緒再做決斷。",
    };
  }
  if (pair === "土-風") {
    return {
      dignity: "相克張力",
      relationType: "轉折",
      label: "風土相阻（理想邏輯撞上現實）",
      note: "想法走得比現實快，或過度守舊卡住新思維——解法是把抽象構想拆成最小可行步驟落地。",
    };
  }
  if (pair === "土-火") {
    return {
      dignity: "結構轉化",
      relationType: "對話",
      label: "火土鍛造（熱情須轉成現實成果）",
      note: "熱情動能遇上現實門檻，別只停在口號，把衝勁投入具體流程與日常實作就能鍛造成器。",
    };
  }
  // 水-風
  return {
    dignity: "結構轉化",
    relationType: "對話",
    label: "水風對話（直覺與理性校準）",
    note: "內心感受與頭腦分析正在對話，適合透過寫下來或坦誠溝通，把情緒轉化為清晰共識。",
  };
}

function evaluateGoldenDawnTriad(
  pathName: string,
  left: DrawnTarotCard,
  principal: DrawnTarotCard,
  right: DrawnTarotCard
): TarotDignityPath {
  const leftDig = evaluateElementalDignity(left.element, principal.element);
  const rightDig = evaluateElementalDignity(principal.element, right.element);

  const isFriendly = (d: TarotCardRelation["dignity"]) => d === "相生助力" || d === "同象強化";
  const isHostile = (d: TarotCardRelation["dignity"]) => d === "相克張力";

  let dignityLevel: TarotDignityPath["dignityLevel"] = "中性專注（同象或中性）";
  let plainInsight = "";

  if (isFriendly(leftDig.dignity) && isFriendly(rightDig.dignity)) {
    dignityLevel = "極強尊貴（雙側友善）";
    plainInsight = `古典黃金黎明判定【主牌 ${principal.name}（${principal.element}）】獲左右兩側【${left.name}（${left.element}）】與【${right.name}（${right.element}）】雙重友善護持（Well-Dignified），能量極度流暢且顯化力道放大！`;
  } else if (isHostile(leftDig.dignity) && isHostile(rightDig.dignity)) {
    dignityLevel = "弱勢受制（雙側敵對削弱）";
    plainInsight = `古典黃金黎明判定【主牌 ${principal.name}（${principal.element}）】受兩側【${left.name}（${left.element}）】與【${right.name}（${right.element}）】雙重敵對削弱（Ill-Dignified），即使主牌本身是正位也會感到推不動或內耗加倍，須先拆解兩側阻力。`;
  } else if (
    (isFriendly(leftDig.dignity) && isHostile(rightDig.dignity)) ||
    (isHostile(leftDig.dignity) && isFriendly(rightDig.dignity))
  ) {
    dignityLevel = "張力平衡（友善與敵對並存）";
    const supporter = isFriendly(leftDig.dignity) ? left : right;
    const blocker = isHostile(leftDig.dignity) ? left : right;
    plainInsight = `主牌【${principal.name}（${principal.element}）】一側獲【${supporter.name}（${supporter.element}）】相助、另一側遇【${blocker.name}（${blocker.element}）】相克，形成拉鋸平衡——善用「${supporter.keywords[0]}」去緩衝「${blocker.keywords[0]}」的摩擦。`;
  } else if (isFriendly(leftDig.dignity) || isFriendly(rightDig.dignity)) {
    dignityLevel = "尊貴助力（單側護持）";
    const supporter = isFriendly(leftDig.dignity) ? left : right;
    plainInsight = `主牌【${principal.name}（${principal.element}）】獲得【${supporter.name}（${supporter.element}）】友善強化，另一側呈中性不干擾，整體氣流順暢有利穩步推進。`;
  } else {
    dignityLevel = "中性專注（同象或中性）";
    plainInsight = `主牌【${principal.name}（${principal.element}）】與兩側呈中性對話（${leftDig.label.split("（")[0]} / ${rightDig.label.split("（")[0]}），能量不受強烈外力扭曲，依主牌本身牌義獨立判讀即可。`;
  }

  return {
    pathName,
    leftLabel: `${left.positionLabel}：${left.name}(${left.element})`,
    principalLabel: `${principal.positionLabel}：${principal.name}(${principal.element})`,
    rightLabel: `${right.positionLabel}：${right.name}(${right.element})`,
    leftRelation: leftDig.label,
    rightRelation: rightDig.label,
    dignityLevel,
    plainInsight,
  };
}

function buildGoldenDawnDignityPaths(
  spreadId: TarotSpreadId,
  cards: DrawnTarotCard[]
): { eligible: boolean; note: string; paths: TarotDignityPath[] } {
  if (!ELEMENTAL_DIGNITY_SPREADS.has(spreadId)) {
    return {
      eligible: false,
      note: "本牌陣屬獨立牌位結構，每張牌仍完整保留黃金黎明單牌占星、十度區間與卡巴拉底色；而《Book T》鄰牌夾擊「元素尊貴」僅適用於三張三元陣、五張小十字雙路徑與二選一雙路徑，故本局採全陣元素分佈與獨立牌位深讀，兩者分層互補、互不衝突。",
      paths: [],
    };
  }

  if (spreadId === "three_time" && cards.length >= 3) {
    return {
      eligible: true,
      note: "黃金黎明《Book T》三元夾擊法：在單牌占星底色之上，以「過去因由（左）」與「未來趨勢（右）」兩張護衛牌，檢驗「現在核心（主牌）」獲強化或受制衡的真實力道。",
      paths: [
        evaluateGoldenDawnTriad(
          "時間軸三元路徑（過去 ↔ 現在核心 ↔ 未來）",
          cards[0],
          cards[1],
          cards[2]
        ),
      ],
    };
  }

  if (spreadId === "simple_cross" && cards.length >= 5) {
    return {
      eligible: true,
      note: "黃金黎明《Book T》五張小十字雙路徑法：分「橫軸（外緣阻助）」與「縱軸（根基趨勢）」兩條獨立三元路徑，檢驗中央核心主牌的元素尊貴強弱。",
      paths: [
        evaluateGoldenDawnTriad(
          "路徑一・橫軸外緣（左翼阻力 ↔ 現狀核心 ↔ 右翼助力）",
          cards[1],
          cards[0],
          cards[2]
        ),
        evaluateGoldenDawnTriad(
          "路徑二・縱軸時間（下根潛因 ↔ 現狀核心 ↔ 上頂趨勢）",
          cards[3],
          cards[0],
          cards[4]
        ),
      ],
    };
  }

  if (spreadId === "choice_two" && cards.length >= 5) {
    return {
      eligible: true,
      note: "黃金黎明《Book T》二選一雙路徑法：將選項 A 與選項 B 拆為兩條獨立三元路徑，各自檢驗「核心現況」與「最終建議」對選項主牌的友善護持或敵對拉扯。",
      paths: [
        evaluateGoldenDawnTriad(
          "路徑 A（核心現況 ↔ 選項 A 走向 ↔ 最終建議）",
          cards[0],
          cards[1],
          cards[4]
        ),
        evaluateGoldenDawnTriad(
          "路徑 B（核心現況 ↔ 選項 B 走向 ↔ 最終建議）",
          cards[0],
          cards[2],
          cards[4]
        ),
      ],
    };
  }

  return { eligible: false, note: "", paths: [] };
}

const MISSING_ELEMENT_GUIDE: Record<TarotElement, TarotMissingElementDetail> = {
  火: {
    element: "火",
    suitLabel: "權杖・火象（行動力與點火意願）",
    blindSpot: "缺乏主動點火、果決拍板與推進熱情",
    dailyPattern: "容易停在分析、觀望或等待外在推一把，導致想法很好卻遲遲沒有跨出第一步。",
    rebalanceAction: "刻意設定一個 48 小時倒數小目標，不等 100% 完美就先發出第一版原型或主動敲門。",
  },
  水: {
    element: "水",
    suitLabel: "聖杯・水象（情感連結與內在直覺）",
    blindSpot: "容易忽略內心真實感受、同理溫度與人際情緒訊號",
    dailyPattern: "過度用效率、邏輯或利弊計算來衡量事情，雖然理性卻可能讓自己感到空虛或讓對方覺得疏離。",
    rebalanceAction: "做決定前多問一句「這件事讓我真心覺得舒服且有熱情嗎？」，並主動給關鍵夥伴一句真誠的回饋。",
  },
  風: {
    element: "風",
    suitLabel: "寶劍・風象（理性思辨與清晰溝通）",
    blindSpot: "容易憑直覺、慣性或情緒做決定，缺少客觀拆解與明文溝通",
    dailyPattern: "對潛在風險或合約條款抱持「應該沒問題吧」的模糊假設，或話沒說清楚留下誤解空間。",
    rebalanceAction: "把核心利弊、底線條件與最壞情況寫在紙上，並與相關人把權責白紙黑字確認清楚。",
  },
  土: {
    element: "土",
    suitLabel: "星幣・土象（務實落地與現實根基）",
    blindSpot: "靈感、想法或情緒很飽滿，但缺乏具體排程、現實步驟與可驗證產出",
    dailyPattern: "計畫宏大卻沒顧好時間節奏、實際資源邊界或日常執行紀律，容易虎頭蛇尾。",
    rebalanceAction: "立刻補上一份極簡落地清單（資源上限、本週 3 個具體產出、明確截止日）把能量錨定到現實。",
  },
};

function buildMissingElementsReport(
  cards: DrawnTarotCard[],
  elementDistribution: Record<TarotElement, number>
): TarotMissingElementsReport {
  const missingEls = (["火", "水", "風", "土"] as TarotElement[]).filter(
    (el) => elementDistribution[el] === 0
  );
  const isSignificant = cards.length >= 4;

  const sourceLineage =
    "流派來源與參考資訊：現代心理塔羅與網路主流派「全陣元素統計法」（參考 Rachel Pollack《78 Degrees of Wisdom》、Mary K. Greer《Tarot for Your Self》、Benebell Wen《Holistic Tarot》）。此法為現代整體心理平衡視角，與古典黃金黎明「鄰牌元素尊貴」屬不同體系。";

  const statisticalNote =
    cards.length <= 3
      ? `統計校準提醒：本牌陣僅 ${cards.length} 張牌，數學上必然缺少至少 ${Math.max(1, 4 - cards.length)} 種元素，因此下列缺席元素僅作「溫和情境參考」，切勿過度放大為命理缺陷。`
      : `統計權重說明：本牌陣共 ${cards.length} 張牌，四元素原本皆有機會出現；若某元素完全缺席，具明確的盲點與失衡提醒價值。`;

  return {
    sourceLineage,
    statisticalNote,
    isSignificant,
    missingItems: missingEls.map((el) => MISSING_ELEMENT_GUIDE[el]),
    allBalancedNote:
      missingEls.length === 0
        ? "本牌陣「火、水、風、土」四元素俱全！代表行動、情感、思辨與務實落地四條維度皆已啟動，無明顯單一元素盲區。"
        : undefined,
  };
}

function getCardNumericValue(def: TarotCardDef): number {
  if (def.suit === "major") return def.number; // 0..21
  if (def.number <= 10) return def.number; // Ace=1..10
  return 0; // Traditional Mary K. Greer Quintessence treats Court cards as 0 (or symbolic figure)
}

function analyzeCardRelations(
  drawnDefs: { def: TarotCardDef; card: DrawnTarotCard }[]
): {
  relations: TarotCardRelation[];
  numerologyPatterns: string[];
  courtCount: number;
  quintessenceCard: TarotQuintessenceCard;
} {
  const relations: TarotCardRelation[] = [];

  // 1. Check Classic Named Combinations across entire spread (universal RWS tradition)
  const idSet = new Map<string, DrawnTarotCard>();
  for (const { card } of drawnDefs) idSet.set(card.cardId, card);

  for (const combo of CLASSIC_COMBINATIONS) {
    const cA = idSet.get(combo.a);
    const cB = idSet.get(combo.b);
    if (cA && cB) {
      relations.push({
        pairLabel: `${cA.positionLabel} × ${cB.positionLabel}`,
        cardsLabel: `${cA.name} × ${cB.name}`,
        relationType: combo.type,
        basis: "經典名組合（現代／偉特通用）",
        dignity: "結構轉化",
        insight: combo.meaning,
      });
    }
  }

  // 2. Check Major Arcana Mirror Pairs (numberA + numberB === 21)
  for (let i = 0; i < drawnDefs.length; i++) {
    for (let j = i + 1; j < drawnDefs.length; j++) {
      const a = drawnDefs[i];
      const b = drawnDefs[j];
      if (a.def.suit === "major" && b.def.suit === "major" && a.def.number + b.def.number === 21) {
        relations.push({
          pairLabel: `${a.card.positionLabel} ↔ ${b.card.positionLabel}`,
          cardsLabel: `${a.card.name}(${a.def.number}) ↔ ${b.card.name}(${b.def.number})`,
          relationType: "鏡像",
          basis: "大牌對位鏡像（編號和 = 21）",
          dignity: "結構轉化",
          insight: `兩張大主牌編號總和恰好為 21，形成深層對位鏡像張力：外在看到的「${b.card.name}」其實正映照你內在「${a.card.name}」的核心功課。`,
        });
      }
    }
  }

  // 3. Adjacent Pair Relations:
  //    - Fool's Journey (Major -> Major) & Same Suit Number Journey apply across multi-card spreads
  //    - Golden Dawn Elemental Dignities ONLY emit for ELEMENTAL_DIGNITY_SPREADS (three_time / simple_cross / choice_two)!
  const maxAdj = Math.min(drawnDefs.length - 1, 5);
  for (let i = 0; i < maxAdj; i++) {
    const cur = drawnDefs[i];
    const nxt = drawnDefs[i + 1];

    if (cur.def.suit === "major" && nxt.def.suit === "major") {
      const diff = nxt.def.number - cur.def.number;
      relations.push({
        pairLabel: `${cur.card.positionLabel} → ${nxt.card.positionLabel}`,
        cardsLabel: `${cur.card.name} → ${nxt.card.name}`,
        relationType: diff > 0 ? "遞進" : "轉折",
        basis: `愚人之旅（大牌 ${cur.def.number}→${nxt.def.number}）`,
        dignity: diff > 0 ? "相生助力" : "結構轉化",
        insight:
          diff > 0
            ? `大牌順行推進（${cur.card.name} → ${nxt.card.name}），象徵局勢正往更高階的成長階段演進。`
            : `大牌逆序回溯（${cur.card.name} → ${nxt.card.name}），提醒先回頭補齊前期尚未解決的底層功課再衝刺。`,
      });
    } else if (cur.def.suit === nxt.def.suit && cur.def.suit !== "major") {
      relations.push({
        pairLabel: `${cur.card.positionLabel} → ${nxt.card.positionLabel}`,
        cardsLabel: `${cur.card.name} → ${nxt.card.name}`,
        relationType: nxt.def.number > cur.def.number ? "遞進" : "轉折",
        basis: `同花色數字演進（${cur.def.suitLabel} ${cur.def.number}→${nxt.def.number}）`,
        dignity: nxt.def.number > cur.def.number ? "同象強化" : "結構轉化",
        insight:
          nxt.def.number > cur.def.number
            ? `同一花色能量由 ${cur.def.number} 推進至 ${nxt.def.number}，脈絡連貫順行；${
                cur.def.number === 5 || nxt.def.number === 5
                  ? "其中「5 號牌」為必經的壓力測試關卡，跨過即大幅升級。"
                  : "穩定推進即可收割階段成果。"
              }`
            : `同花色數值由 ${cur.def.number} 回撤至 ${nxt.def.number}，象徵需要先收斂簡化、回到初心打好基本功。`,
      });
    }
  }

  // 4. Numerology Resonance Clusters & Court Card Density
  const numerologyPatterns: string[] = [];
  const rankMap = new Map<number, string[]>();
  let courtCount = 0;

  for (const { def, card } of drawnDefs) {
    if (def.suit !== "major") {
      if (def.number >= 11) {
        courtCount += 1;
      } else {
        const list = rankMap.get(def.number) || [];
        list.push(card.name);
        rankMap.set(def.number, list);
      }
    }
  }

  const RANK_MEANING: Record<number, string> = {
    1: "多張「王牌（Ace）」共振：純粹的新起點與高度爆發潛能正在打開，切忌猶豫錯失首發紅利。",
    2: "多張「2 號牌」共振：正處於權衡、合作結盟或二選一的關鍵平衡期。",
    3: "多張「3 號牌」共振：初期構想正進入協作擴張與初步成形階段。",
    4: "多張「4 號牌」共振：強調結構穩固與安全邊界，同時須防過度僵化停滯。",
    5: "多張「5 號牌」共振：代表劇烈變動、競爭摩擦與壓力測試，穩住心態即能化險為夷。",
    6: "多張「6 號牌」共振：能量趨向和諧交流、互惠協助與階段性順流回報。",
    7: "多張「7 號牌」共振：內在評估、策略防禦與暗中布局的深度反思期。",
    8: "多張「8 號牌」共振：高強度推進、專注打磨技能與加速轉化的關鍵階段。",
    9: "多張「9 號牌」共振：接近大週期尾聲的獨立收成與最終考驗。",
    10: "多張「10 號牌」共振：一個完整週期即將封頂交卷，準備迎向全新循環。",
  };

  for (const [rank, names] of rankMap.entries()) {
    if (names.length >= 2 && RANK_MEANING[rank]) {
      numerologyPatterns.push(`【${names.join(" × ")}】${RANK_MEANING[rank]}`);
    }
  }

  if (courtCount >= 2) {
    numerologyPatterns.push(
      `【宮廷牌密集（${courtCount} 張）】此事高度取決於「關鍵人物態度、團隊互動與你展現的成熟角色姿態」，人際對齊比埋頭苦幹更重要。`
    );
  }

  // 5. Mary K. Greer Quintessence Card (Sum of card numbers reduced to 1..21 Major Arcana)
  const rawSum = drawnDefs.reduce((acc, { def }) => acc + getCardNumericValue(def), 0);
  const qNum = rawSum === 0 ? 0 : reduceTarotNumber(rawSum);
  const qDef = MAJOR_ARCANA[qNum] || MAJOR_ARCANA[0];
  const quintessenceCard: TarotQuintessenceCard = {
    number: qDef.number,
    roman: qDef.roman,
    cardId: qDef.id,
    name: qDef.name,
    nameEn: qDef.nameEn,
    element: qDef.element,
    astro: qDef.astro,
    meaning: qDef.uprightMeaning,
    sumTotal: rawSum,
  };

  return {
    relations: relations.slice(0, 6),
    numerologyPatterns,
    courtCount,
    quintessenceCard,
  };
}

const CHALLENGING_OPTION_IDS = new Set([
  "major-12", "major-13", "major-15", "major-16", "major-18",
  "swords-3", "swords-5", "swords-7", "swords-8", "swords-9", "swords-10",
  "cups-5", "cups-7", "pentacles-5", "wands-5", "wands-10",
]);

const HIGH_MANIFEST_OPTION_IDS = new Set([
  "major-1", "major-3", "major-7", "major-10", "major-17", "major-19", "major-21",
  "wands-1", "wands-6", "cups-1", "cups-2", "cups-9", "cups-10",
  "pentacles-1", "pentacles-9", "pentacles-10",
]);

function matchesUserXiYong(tarotEl: TarotElement, xiYong?: ElementName[]): boolean {
  if (!xiYong || xiYong.length === 0) return false;
  const map: Record<TarotElement, ElementName[]> = {
    火: ["火", "木"],
    水: ["水", "金"],
    風: ["木", "金"],
    土: ["土", "火"],
  };
  return map[tarotEl].some((el) => xiYong.includes(el));
}

/**
 * Generates an anti-Barnum Clarifier insight linking a Clarifier card to its target card.
 */
export function buildClarifierInsight(
  clarifier: DrawnTarotCard,
  targetCard?: DrawnTarotCard,
  customTargetLabel?: string,
  spreadId?: TarotSpreadId
): { targetLabel: string; dignityWithTarget: string; clarifierInsight: string } {
  const targetLabel =
    customTargetLabel ||
    (targetCard ? `第 ${targetCard.positionIndex} 位【${targetCard.positionLabel}】` : "最終破局建議位");

  if (!targetCard) {
    return {
      targetLabel,
      dignityWithTarget: `${clarifier.element}象單張補強`,
      clarifierInsight: `單張補牌抽出【${clarifier.roman}. ${clarifier.name}（${clarifier.isReversed ? "逆位" : "正位"}）】：為整局補上一把具體鑰匙——聚焦「${clarifier.keywords.slice(0, 2).join("、")}」，${clarifier.isReversed && clarifier.remediationKey ? clarifier.remediationKey : clarifier.interpretation}`,
    };
  }

  const useGoldenDawn = !spreadId || ELEMENTAL_DIGNITY_SPREADS.has(spreadId);
  if (!useGoldenDawn) {
    return {
      targetLabel,
      dignityWithTarget: `${clarifier.element}象細探補充`,
      clarifierInsight: `針對 ${targetLabel}（${targetCard.name}）限量補抽 1 張【${clarifier.roman}. ${clarifier.name}（${clarifier.isReversed ? "逆位" : "正位"}）】：此牌補充了該牌位背後的具體細節——聚焦「${clarifier.keywords.slice(0, 2).join("、")}」，${clarifier.isReversed && clarifier.remediationKey ? clarifier.remediationKey : clarifier.interpretation}`,
    };
  }

  const dig = evaluateElementalDignity(targetCard.element, clarifier.element);
  const relationAction =
    dig.dignity === "相生助力"
      ? `與原牌【${targetCard.name}】形成黃金黎明「${dig.label}」，代表此方向獲得額外順風助力，可放心聚焦「${clarifier.keywords[0]}」推進。`
      : dig.dignity === "相克張力"
      ? `與原牌【${targetCard.name}】形成黃金黎明「${dig.label}」，提醒這條路存在隱藏拉扯或代價，必須先處理「${clarifier.keywords[0]}」再加碼投入。`
      : dig.dignity === "同象強化"
      ? `與原牌【${targetCard.name}】形成黃金黎明「${dig.label}」，訊號雙倍放大——核心關鍵高度鎖定在「${clarifier.keywords.slice(0, 2).join("、")}」。`
      : `與原牌【${targetCard.name}】形成黃金黎明「${dig.label}」，建議用「${clarifier.keywords[0]}」作為橋樑，把原本卡住的局面轉化落地。`;

  return {
    targetLabel,
    dignityWithTarget: `黃金黎明・${dig.label}`,
    clarifierInsight: `針對 ${targetLabel} 限量補抽 1 張【${clarifier.roman}. ${clarifier.name}（${clarifier.isReversed ? "逆位" : "正位"}）】：${relationAction}`,
  };
}

/**
 * Evaluates Option A vs Option B for the Two-Choice Spread (supports dynamic live re-scoring with Clarifiers!)
 */
export function evaluateChoiceComparison(
  cards: DrawnTarotCard[],
  userXiYong?: ElementName[],
  clarifiers: TarotClarifierCard[] = []
): TarotChoiceComparison | undefined {
  if (cards.length < 5) return undefined;
  const coreCard = cards[0];
  const optA = cards[1];
  const optB = cards[2];
  const adviceCard = cards[4];

  const scoreOption = (
    opt: DrawnTarotCard,
    targetIdx: number
  ): { score: number; tags: string[]; summary: string } => {
    let score = 60;
    const tags: string[] = [];
    const isChallenging = CHALLENGING_OPTION_IDS.has(opt.cardId);
    const isStrong = HIGH_MANIFEST_OPTION_IDS.has(opt.cardId);
    const isReliefRev = opt.isReversed && opt.reversalLens === "解脫翻轉";

    if (isChallenging) {
      if (opt.isReversed) {
        score += 6;
        tags.push("逆位解脫・觸底回升");
      } else {
        score -= 16;
        tags.push("壓力摩擦・須設界線");
      }
    } else if (isStrong) {
      if (!opt.isReversed) {
        score += 18;
        tags.push("高顯化動能");
      } else {
        score -= 7;
        tags.push("顯化延遲・先調校");
      }
    } else if (!opt.isReversed) {
      score += 8;
      tags.push("正位穩健推進");
    } else {
      score -= 10;
      tags.push("能量內耗・須釐清");
    }

    if (opt.isMajor && !opt.isReversed && !isChallenging) {
      score += 5;
      tags.push("大牌長期紅利");
    }

    const coreDig = evaluateElementalDignity(coreCard.element, opt.element);
    if (coreDig.dignity === "相生助力") {
      score += 9;
      tags.push(`與現況${coreDig.label.split("（")[0]}`);
    } else if (coreDig.dignity === "同象強化") {
      score += 5;
      tags.push(`與現況同象共鳴`);
    } else if (coreDig.dignity === "相克張力") {
      score -= 8;
      tags.push(`與現況${coreDig.label.split("（")[0]}`);
    }

    const advDig = evaluateElementalDignity(opt.element, adviceCard.element);
    if (advDig.dignity === "相生助力") score += 6;
    else if (advDig.dignity === "相克張力") score -= 5;

    // 註：二選一勝率評分嚴格採「純粹偉特塔羅＋黃金黎明元素尊貴」計算，
    // 不將東方八字五行混入古典塔羅評分；東西方對照另於下方「現代流行跨系統延伸參考」獨立呈現！
    void userXiYong;

    // Apply any Clarifier cards drawn specifically for this Option!
    const optClarifiers = clarifiers.filter((cl) => cl.targetPositionIndex === targetIdx);
    for (const cl of optClarifiers) {
      const clChallenging = CHALLENGING_OPTION_IDS.has(cl.cardId);
      const clStrong = HIGH_MANIFEST_OPTION_IDS.has(cl.cardId);
      const clDig = evaluateElementalDignity(opt.element, cl.element);
      let delta = 0;
      if (clChallenging) delta += cl.isReversed ? 4 : -10;
      else if (clStrong) delta += cl.isReversed ? -3 : 11;
      else delta += cl.isReversed ? -5 : 5;
      if (clDig.dignity === "相生助力") delta += 4;
      else if (clDig.dignity === "相克張力") delta -= 4;
      score += delta;
      tags.push(`補牌「${cl.name}${cl.isReversed ? "逆" : "正"}」${delta >= 0 ? "加分" : "示警"}`);
    }

    const clamped = Math.max(18, Math.min(96, Math.round(score)));
    const summary = `以【${opt.roman}. ${opt.name}（${opt.isReversed ? "逆位" : "正位"}）】主導，核心關鍵在「${opt.keywords.slice(0, 2).join("、")}」；${
      optClarifiers.length > 0
        ? `經補牌【${optClarifiers.map((c) => c.name).join("、")}】細探後，方向輪廓更清晰。`
        : coreDig.dignity === "相生助力"
        ? `與你當前處境形成「${coreDig.label.split("（")[0]}」，啟動順手。`
        : coreDig.dignity === "相克張力"
        ? `與你當前處境存在「${coreDig.label.split("（")[0]}」，切換成本較高。`
        : `走勢可控，關鍵在執行節奏與心態紀律。`
    }`;

    return { score: clamped, tags: tags.slice(0, 3), summary };
  };

  const aRes = scoreOption(optA, 2);
  const bRes = scoreOption(optB, 3);
  const margin = Math.abs(aRes.score - bRes.score);

  let verdict: TarotChoiceComparison["verdict"] = "勢均力敵・建議補牌定調";
  let tieBreakAdvice =
    "選項 A 與選項 B 能量勢均力敵（分差小於 8 分），兩者各有利弊——依嚴格算牌規則，最多可從剩餘牌堆補抽 1 張「破局補牌」（選定最終建議或猶豫選項），找出決定性砝碼。";

  if (margin >= 8) {
    if (aRes.score > bRes.score) {
      verdict = "偏向選項 A";
      tieBreakAdvice = `目前「選項 A（${optA.name}）」領先 ${margin} 分，整體阻力較低且黃金黎明路徑較貼合現況與終局建議；若仍需確認執行細節，依規則最多可補抽 1 張牌驗證。`;
    } else {
      verdict = "偏向選項 B";
      tieBreakAdvice = `目前「選項 B（${optB.name}）」領先 ${margin} 分，長期顯化動能與黃金黎明路徑尊貴度更佔優勢；拍板前可留意第 4 位隱藏變數【${cards[3].name}】，必要時最多補抽 1 張確認第一步。`;
    }
  }

  return {
    optionALabel: `選項 A · ${optA.name}${optA.isReversed ? "（逆）" : ""}`,
    optionBLabel: `選項 B · ${optB.name}${optB.isReversed ? "（逆）" : ""}`,
    optionAScore: aRes.score,
    optionBScore: bRes.score,
    margin,
    verdict,
    optionASummary: aRes.summary,
    optionBSummary: bRes.summary,
    optionATags: aRes.tags,
    optionBTags: bRes.tags,
    tieBreakAdvice,
  };
}

function buildClarifierRecommendation(
  spreadId: TarotSpreadId,
  cards: DrawnTarotCard[],
  relations: TarotCardRelation[],
  majorRatio: number,
  choiceComparison?: TarotChoiceComparison
): TarotClarifierRecommendation {
  const finalCard = cards[cards.length - 1];

  if (spreadId === "choice_two" && choiceComparison && choiceComparison.verdict === "勢均力敵・建議補牌定調") {
    return {
      recommended: true,
      urgency: "強烈建議補牌",
      suggestedTargetIndex: 0,
      suggestedTargetLabel: "最終破局建議位",
      reason: `選項 A（${choiceComparison.optionAScore}分）與選項 B（${choiceComparison.optionBScore}分）勢均力敵，補抽 1 張「最終破局補牌」或針對猶豫選項補牌，能立刻打破膠著。`,
    };
  }

  if (finalCard.isReversed && finalCard.reversalLens !== "解脫翻轉") {
    return {
      recommended: true,
      urgency: "強烈建議補牌",
      suggestedTargetIndex: finalCard.positionIndex,
      suggestedTargetLabel: `第 ${finalCard.positionIndex} 位【${finalCard.positionLabel}】`,
      reason: `終局關鍵位【${finalCard.positionLabel}】出現「${finalCard.name}逆位（${finalCard.reversalLens || "能量內化"}）」，建議從剩餘牌堆補抽 1 張釐清解鎖鑰匙。`,
    };
  }

  const clashRel = ELEMENTAL_DIGNITY_SPREADS.has(spreadId)
    ? relations.find((r) => r.dignity === "相克張力")
    : undefined;
  if (clashRel) {
    return {
      recommended: true,
      urgency: "建議補牌細探",
      suggestedTargetIndex: 0,
      suggestedTargetLabel: "最終破局建議位",
      reason: `盤面出現黃金黎明高張力相位【${clashRel.cardsLabel}（${clashRel.basis}）】，依規則最多可補抽 1 張調和補牌尋找落地橋樑。`,
    };
  }

  if (majorRatio >= 0.6 && cards.length >= 3) {
    return {
      recommended: true,
      urgency: "建議補牌細探",
      suggestedTargetIndex: finalCard.positionIndex,
      suggestedTargetLabel: `第 ${finalCard.positionIndex} 位【${finalCard.positionLabel}】`,
      reason: "主牌（大阿爾克那）比例超過 60%，代表格局偏宏觀課題——最多可補抽 1 張將高層啟示落地為具體行動。",
    };
  }

  return {
    recommended: false,
    urgency: "能量已明朗・可選補牌",
    suggestedTargetIndex: 0,
    suggestedTargetLabel: "最終破局建議位",
    reason: "目前主牌陣訊號已相當清晰，不需強行補牌；若對單一牌位仍有疑問，依嚴格算牌規則最多僅限補抽 1 張。",
  };
}

export interface DrawTarotInput {
  spreadId: TarotSpreadId;
  question: string;
  deckMode?: "full78" | "major22";
  allowReversed?: boolean;
  userXiYong?: ElementName[];
  seed?: string;
  timeFactor?: TimeFactorKey;
  manualCards?: { cardId: string; isReversed?: boolean }[];
  drawSource?: "digital_fan" | "physical_deck";
}

export function drawTarotSpread(input: DrawTarotInput): TarotSpreadResult {
  const spread = TAROT_SPREADS.find((s) => s.id === input.spreadId) || TAROT_SPREADS[1];
  const deckMode = input.deckMode === "major22" ? "major22" : "full78";
  const allowReversed = input.allowReversed !== false;
  const cleanQuestion = input.question?.trim() || "請指引我當前最需要看見的關鍵訊息與行動方向";

  const seed = input.seed?.trim() || generateSecureSeed(cleanQuestion);
  const timeFactor: TimeFactorKey =
    input.timeFactor && TIME_FACTOR_META[input.timeFactor] ? input.timeFactor : detectTimeFactor();
  const timeMeta = TIME_FACTOR_META[timeFactor];
  const rng = createSeededRng(`${seed}|${timeFactor}|${spread.id}`);

  // Weighted Without-Replacement Cryptographic Draw OR Physical-Deck Human-Drawn Intake (alrex5401/claude-tarot)
  const pool: TarotCardDef[] = [...(deckMode === "major22" ? MAJOR_ARCANA : TAROT_78_DECK)];
  const pickedDefs: TarotCardDef[] = [];
  const manualFlags: (boolean | undefined)[] = [];
  const isPhysicalDeck =
    Array.isArray(input.manualCards) && input.manualCards.length === spread.positions.length;

  if (isPhysicalDeck && input.manualCards) {
    for (const mc of input.manualCards) {
      const idxInPool = pool.findIndex((c) => c.id === mc.cardId);
      if (idxInPool >= 0) {
        pickedDefs.push(pool.splice(idxInPool, 1)[0]);
        manualFlags.push(Boolean(mc.isReversed));
      } else {
        const fallback = TAROT_78_DECK.find((c) => c.id === mc.cardId) || pool.splice(0, 1)[0];
        pickedDefs.push(fallback);
        manualFlags.push(Boolean(mc.isReversed));
      }
    }
  } else {
    for (const pos of spread.positions) {
      const weights = pool.map((card) => {
        const isMajor = card.suit === "major";
        // Subtle Major affinity on key structural positions (only in 78-card mode)
        const keyW = deckMode === "full78" && pos.keyPosition && isMajor ? 1.45 : 1.0;
        const timeHit =
          (timeMeta.boost.includes("major") && isMajor) ||
          timeMeta.boost.includes(card.element);
        return keyW * (timeHit ? 1.08 : 1.0);
      });

      const totalW = weights.reduce((a, b) => a + b, 0);
      let target = rng() * totalW;
      let chosenIdx = 0;
      for (let i = 0; i < weights.length; i++) {
        target -= weights[i];
        if (target <= 0) {
          chosenIdx = i;
          break;
        }
      }
      pickedDefs.push(pool.splice(chosenIdx, 1)[0]);
      manualFlags.push(undefined);
    }
  }

  const elementDistribution: Record<TarotElement, number> = { 火: 0, 水: 0, 風: 0, 土: 0 };
  let majorCount = 0;
  let reversedCount = 0;

  const drawnPairs = pickedDefs.map((card, idx) => {
    const pos = spread.positions[idx];
    const reversedProb = pos.uprightBias ? 0.28 : 0.36;
    const isReversed =
      manualFlags[idx] !== undefined
        ? Boolean(manualFlags[idx])
        : allowReversed
        ? rng() < reversedProb
        : false;
    elementDistribution[card.element] += 1;
    if (card.suit === "major") majorCount += 1;
    if (isReversed) reversedCount += 1;
    const esoteric = getTarotEsotericMeta(card.id, card.suit, card.number, card.element);

    const drawnCard: DrawnTarotCard = {
      positionIndex: idx + 1,
      positionLabel: pos.label,
      positionRole: pos.role,
      cardId: card.id,
      roman: card.roman,
      name: card.name,
      nameEn: card.nameEn,
      suitLabel: card.suitLabel,
      element: card.element,
      astro: card.astro,
      symbol: card.symbol,
      isMajor: card.suit === "major",
      isReversed,
      keywords: isReversed ? card.reversedKeywords : card.uprightKeywords,
      interpretation: isReversed ? card.reversedMeaning : card.uprightMeaning,
      classicalEssence: card.classicalEssence,
      loveAdvice: card.loveAdvice,
      careerWealthAdvice: card.careerWealthAdvice,
      readingLens: pos.lens,
      kabbalahOrDecan: esoteric.kabbalahOrDecan,
      goldenDawnTitle: esoteric.goldenDawnTitle,
      reversalLens: esoteric.reversalLens,
      reversalDecode: esoteric.reversalDecode,
      remediationKey: esoteric.remediationKey,
      courtProfile: getCourtCardProfile(card),
      metaThinking: card.suit === "major" ? MAJOR_META_THINKING[card.number] : undefined,
      visualSymbolism: getTarotVisualSymbolism(card, isReversed),
      numerologyStage: getMinorNumerologyStage(card),
      pictorialMeta: getCardPictorialMeta(card.id, isReversed),
    };

    return { def: card, card: drawnCard };
  });

  // Draw the authentic Bottom-of-Deck Shadow Card (牌底暗牌 — removed from pool so Clarifiers NEVER duplicate!)
  let shadowCard: DrawnTarotCard | undefined;
  if (pool.length > 0) {
    const shadowIdx = Math.floor(rng() * pool.length);
    const sDef = pool.splice(shadowIdx, 1)[0];
    const sEsoteric = getTarotEsotericMeta(sDef.id, sDef.suit, sDef.number, sDef.element);
    shadowCard = {
      positionIndex: 0,
      positionLabel: "牌底暗牌（陰影底色）",
      positionRole: "切牌後藏在牌組最底部的潛意識背景能量與未被說出的底層驅力",
      cardId: sDef.id,
      roman: sDef.roman,
      name: sDef.name,
      nameEn: sDef.nameEn,
      suitLabel: sDef.suitLabel,
      element: sDef.element,
      astro: sDef.astro,
      symbol: sDef.symbol,
      isMajor: sDef.suit === "major",
      isReversed: false,
      keywords: sDef.uprightKeywords,
      interpretation: sDef.uprightMeaning,
      classicalEssence: sDef.classicalEssence,
      loveAdvice: sDef.loveAdvice,
      careerWealthAdvice: sDef.careerWealthAdvice,
      readingLens: "窗戶・盲點",
      kabbalahOrDecan: sEsoteric.kabbalahOrDecan,
      goldenDawnTitle: sEsoteric.goldenDawnTitle,
      reversalLens: sEsoteric.reversalLens,
      reversalDecode: sEsoteric.reversalDecode,
      remediationKey: sEsoteric.remediationKey,
      visualSymbolism: getTarotVisualSymbolism(sDef, false),
      numerologyStage: getMinorNumerologyStage(sDef),
      pictorialMeta: getCardPictorialMeta(sDef.id, false),
    };
  }

  // Pre-commit STRICTLY MAX 1 non-repeating Clarifier Card from the exact remaining shuffled deck (seed-reproducible!)
  const clarifierPool: TarotClarifierCard[] = [];
  const maxClarifiers = Math.min(1, pool.length);
  for (let cIdx = 0; cIdx < maxClarifiers; cIdx++) {
    const pickIdx = Math.floor(rng() * pool.length);
    const cDef = pool.splice(pickIdx, 1)[0];
    const isRev = allowReversed ? rng() < 0.30 : false;
    const cEsoteric = getTarotEsotericMeta(cDef.id, cDef.suit, cDef.number, cDef.element);
    clarifierPool.push({
      clarifierIndex: cIdx + 1,
      positionIndex: spread.positions.length + cIdx + 1,
      positionLabel: `補牌建議 #${cIdx + 1}`,
      positionRole: "從同一副剩餘牌堆直抽的破局補強指引牌，用來細探膠著選項或拆解盲點",
      cardId: cDef.id,
      roman: cDef.roman,
      name: cDef.name,
      nameEn: cDef.nameEn,
      suitLabel: cDef.suitLabel,
      element: cDef.element,
      astro: cDef.astro,
      symbol: cDef.symbol,
      isMajor: cDef.suit === "major",
      isReversed: isRev,
      keywords: isRev ? cDef.reversedKeywords : cDef.uprightKeywords,
      interpretation: isRev ? cDef.reversedMeaning : cDef.uprightMeaning,
      classicalEssence: cDef.classicalEssence,
      loveAdvice: cDef.loveAdvice,
      careerWealthAdvice: cDef.careerWealthAdvice,
      readingLens: "門・行動",
      kabbalahOrDecan: cEsoteric.kabbalahOrDecan,
      goldenDawnTitle: cEsoteric.goldenDawnTitle,
      reversalLens: cEsoteric.reversalLens,
      reversalDecode: cEsoteric.reversalDecode,
      remediationKey: cEsoteric.remediationKey,
      courtProfile: getCourtCardProfile(cDef),
      metaThinking: cDef.suit === "major" ? MAJOR_META_THINKING[cDef.number] : undefined,
      visualSymbolism: getTarotVisualSymbolism(cDef, isRev),
      numerologyStage: getMinorNumerologyStage(cDef),
      pictorialMeta: getCardPictorialMeta(cDef.id, isRev),
    });
  }

  const cards = drawnPairs.map((x) => x.card);
  const numerologyProgression = analyzeNumerologyProgression(cards);
  const visualArchetypeSynthesis = analyzeSpreadVisualAndArchetypes(cards);
  const pictorialInteraction = analyzePictorialInteractions(cards);
  const missingElements = (["火", "水", "風", "土"] as TarotElement[]).filter(
    (el) => elementDistribution[el] === 0
  );
  const missingElementsReport = buildMissingElementsReport(cards, elementDistribution);
  const goldenDawnDignity = buildGoldenDawnDignityPaths(spread.id, cards);

  // Run Universal RWS Card Relations (Classic Combinations, Mirror Pairs, Fool's Journey, Same-Suit)
  // Note: Golden Dawn Elemental Dignities are evaluated STRICTLY along geometric triad paths in buildGoldenDawnDignityPaths!
  const { relations, numerologyPatterns, courtCount, quintessenceCard } =
    analyzeCardRelations(drawnPairs);

  const reversedRatio = reversedCount / cards.length;
  const majorRatio = majorCount / cards.length;

  // Choice-Two A vs B Quantitative Showdown & Smart Clarifier Recommendation
  const choiceComparison =
    spread.id === "choice_two"
      ? evaluateChoiceComparison(cards, input.userXiYong, [])
      : undefined;
  const clarifierRecommendation = buildClarifierRecommendation(
    spread.id,
    cards,
    relations,
    majorRatio,
    choiceComparison
  );
  const firstCard = cards[0];
  const midCard = cards[Math.floor(cards.length / 2)];
  const finalCard = cards[cards.length - 1];
  const yesNoSignal = evaluateYesNoPolarity(finalCard, cards);
  const timingEstimate = estimateTarotTiming(finalCard);

  let overallTendency: TarotSpreadResult["overallTendency"] = "轉折契機";
  let energyMotto = "順勢破局";
  if (reversedRatio <= 0.25 && !finalCard.isReversed) {
    overallTendency = "順風顯化";
    energyMotto = majorRatio >= 0.5 ? "天時開卷" : "乘風破浪";
  } else if (reversedRatio >= 0.6) {
    overallTendency = "防風控險";
    energyMotto = "守穩止漏";
  } else if (majorRatio >= 0.5) {
    overallTendency = "轉折契機";
    energyMotto = "破舊立新";
  } else {
    overallTendency = "沉澱調整";
    energyMotto = "蓄勢校準";
  }

  const dominantEl = (Object.entries(elementDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] || "火") as TarotElement;
  const elTheme: Record<TarotElement, string> = {
    火: "火象（權杖／行動）偏旺：重在果斷執行、開創氣勢與掌握時效，防急躁耗損。",
    水: "水象（聖杯／情感）偏旺：重在人際共鳴、直覺感知與傾聽內心，防過度情緒化。",
    風: "風象（寶劍／思維）偏旺：重在理性分析、合約條款與溝通策略，防思慮過密內耗。",
    土: "土象（星幣／務實）偏旺：重在踏實耕耘、技能打磨與日常落地，防過度保守錯失改變契機。",
  };

  // Five-Stage Narrative Arc (起點 -> 張力 -> 轉折 -> 出口 -> 回響)
  const tensionRelation = relations.find((r) => r.dignity === "相克張力" || r.relationType === "轉折");
  const narrativeArc: TarotNarrativeArc = {
    origin: `從【${firstCard.positionLabel}：${firstCard.name}${firstCard.isReversed ? "逆位" : "正位"}】起步，反映現階段核心底色是「${firstCard.keywords.slice(0, 2).join("、")}」。`,
    tension: tensionRelation
      ? `牌陣最大張力來自【${tensionRelation.cardsLabel}（${tensionRelation.basis}）】：${tensionRelation.insight}`
      : reversedCount > 0
      ? `盤面出現 ${reversedCount} 張逆位牌（${cards.filter((c) => c.isReversed).map((c) => c.name).join("、")}），代表能量仍有內耗、延遲或未說出口的盲點需先鬆開。`
      : `盤面能量流動順暢無劇烈內耗，最大風險反而是「想太多而錯失最佳出手窗口」。`,
    turning: `中段焦點落在【${midCard.positionLabel}：${midCard.name}（${midCard.isReversed ? "逆位" : "正位"}）】，關鍵突破點在於能否圍繞「${midCard.keywords.slice(0, 2).join("、")}」主動調整節奏。`,
    exit: `本週具體出口：圍繞終局主牌「${finalCard.name}」的核心關鍵（${finalCard.keywords.slice(0, 2).join("、")}），在 48 小時內完成一個可驗證的小步實測動作，不要停留在空想。`,
    echo: `主牌陣終局指向【${finalCard.positionLabel}：${finalCard.name}${finalCard.isReversed ? "逆" : "正"}】——記住，塔羅是映照當下能量的鏡子而非宿命鐵律，你的每一次具體選擇都能改寫走向。`,
  };

  // Build comprehensive, multi-layered human editorial synthesis (zero AI buzzwords!)
  const dignitySynthesisPart =
    goldenDawnDignity.eligible && goldenDawnDignity.paths.length > 0
      ? `就《Book T》元素尊貴互動來看，${goldenDawnDignity.paths
          .map((p) => `「${p.pathName.split("（")[0]}」呈【${p.dignityLevel}】（${p.leftRelation}／${p.rightRelation}）`)
          .join("；")}，意味著主牌能量會隨周遭條件與關鍵人物的配合度而被放大或牽制。`
      : `就黃金黎明單牌占星底色與全陣四元素來看，本局由【${dominantEl}象（${elementDistribution[dominantEl]}張）】主導氣場，各牌位獨立呼應、無須強套鄰牌夾擊。`;

  const courtNote =
    courtCount >= 2
      ? `盤面同時浮現 ${courtCount} 張宮廷牌，顯示此局成敗高度繫於「關鍵人物互動、溝通姿態或你選擇扮演的角色位置」。`
      : "";

  const missingNote =
    missingElementsReport.isSignificant && missingElementsReport.missingItems.length > 0
      ? `心理平衡面留意缺席【${missingElementsReport.missingItems.map((m) => `${m.element}象`).join("、")}】，推進時宜刻意補上對應的節奏與防線。`
      : "";

  const firstMajorMeta = cards.find((c) => c.metaThinking)?.metaThinking;
  const metaNote = firstMajorMeta
    ? `思維校準提醒：大牌「${cards.find((c) => c.metaThinking)?.name}」特別提醒留意「${firstMajorMeta.biasBroken}」，拍板前先反問一次再定案。`
    : "";

  const synthesisVerdict =
    `本次【${spread.name}】以主牌陣定調全局（佔 85%+ 決斷權重），共見 ${majorCount} 張大阿爾克那（${
      majorRatio >= 0.5
        ? "超過半數，屬具深遠影響的階段轉折"
        : majorRatio >= 0.3
        ? "大局趨勢與個人選擇並重"
        : "以眼前可控實務為主，主動權充分掌握在你手中"
    }）與 ${reversedCount} 張逆位牌（整體步調屬「${overallTendency} · ${energyMotto}」）。` +
    `${dignitySynthesisPart}${courtNote}${missingNote}${metaNote}` +
    `終局核心落點在【${finalCard.positionLabel}：${finalCard.name}（${finalCard.isReversed ? "逆位" : "正位"}｜占星${finalCard.astro}）】，參考流速為「${timingEstimate.windowLabel}」：${finalCard.interpretation}`;

  // Candid Balanced Honest Verdict (好壞明講・不報喜不報憂・必有結論)
  const uprightCards = cards.filter((c) => !c.isReversed);
  const reversedCards = cards.filter((c) => c.isReversed);
  const honestVerdict = {
    stanceLabel:
      overallTendency === "順風顯化"
        ? "中立直斷：優勢明顯，但防自滿與疏漏"
        : overallTendency === "防風控險"
        ? "中立直斷：阻力大於推力，先止血再談進攻"
        : overallTendency === "轉折契機"
        ? "中立直斷：好壞並陳，成敗全看關鍵抉擇"
        : "中立直斷：節奏放緩，宜沉澱校準莫硬衝",
    brightSide:
      `${
        uprightCards.length > 0
          ? `盤面正位亮點集中在【${uprightCards.slice(0, 2).map((c) => `${c.positionLabel}・${c.name}`).join("、")}】（關鍵動能：${uprightCards[0].keywords.slice(0, 2).join("、")}）。`
          : `雖全陣逆位壓力較重，但這正是迫使你停下檢視、重整節奏與看清真相的轉機。`
      }${pictorialInteraction.honestGood}`,
    hardTruth:
      `${
        reversedCards.length > 0
          ? `不可迴避的阻力出在【${reversedCards.slice(0, 2).map((c) => `${c.positionLabel}・${c.name}逆`).join("、")}】（盲點：${reversedCards[0].keywords.slice(0, 2).join("、")}）。`
          : `全盤正位看似順風，最大暗傷反而是低估執行細節或因過於樂觀而少了退路。`
      }${
        missingElementsReport.isSignificant && missingElementsReport.missingItems.length > 0
          ? `且全陣缺席【${missingElementsReport.missingItems.map((m) => `${m.element}象`).join("、")}】——${missingElementsReport.missingItems[0].blindSpot} `
          : ""
      }${pictorialInteraction.honestBad}`,
    decisiveConclusion:
      `綜合【${yesNoSignal.verdict}】與終局牌【${finalCard.name}（${finalCard.isReversed ? "逆位" : "正位"}）】：${
        finalCard.isReversed
          ? `現階段不建議憑一時衝動急著拍板，先處理「${reversedCards[0]?.name || finalCard.name}」暴露的卡點，等關鍵條件補齊再出手。`
          : overallTendency === "順風顯化"
          ? `大方向站得住腳，把 48 小時內最該做的具體動作立刻落地，趁【${timingEstimate.windowLabel}】窗口拿結果。`
          : `這件事成不成取決於你是否願意主動調整作法——用「${finalCard.keywords[0]}」取代慣性應對，局勢就會明顯打開。`
      }`,
  };

  // Clearly distinguish Modern East-West Extension from Classical Golden Dawn!
  const eastWestLinkNote = input.userXiYong?.length
    ? `本陣主導氣場為${elTheme[dominantEl]} 若延伸對照你的東方八字喜用【${input.userXiYong.join("、")}】（${matchesUserXiYong(dominantEl, input.userXiYong) ? "目前主導元素與八字喜用方向相合相助" : "目前主導元素與八字喜用屬性有別，可藉作息與環境色調微調平衡"}），此為現代東西合參補充視角，與西方黃金黎明原法各自獨立、不改變主牌陣定調。`
    : `${elTheme[dominantEl]}（此為全陣四元素整體氣場視角，與古典《Book T》鄰牌尊貴法各自獨立互補。）`;

  const auxiliaryRoleNote =
    "權重與白話說明：下方「牌底隱藏暗牌」與「靈數精髓牌」屬於現代直覺／心理塔羅的【低權重輔助參考（≤15%）】——就像藏在桌子底下的背景音樂或潛意識旁白，用來補充情境風味，絕不推翻上方主牌陣本身的好壞與勝負結論。";

  const actionChecklist = [
    `48 小時內落實「${finalCard.positionLabel}（${finalCard.name}${finalCard.isReversed ? "逆" : "正"}）」關鍵行動：聚焦「${finalCard.keywords.slice(0, 2).join("、")}」。`,
    reversedCount > 0
      ? `先拆除主牌陣逆位阻力（${cards.filter((c) => c.isReversed).map((c) => c.name).join("、")}）——列出 1 個最耗神的盲點並設好清楚界線。`
      : "主牌陣全盤正位動能順暢，趁勢直接發出一則關鍵訊息、提案或啟動實作第一步。",
    input.spreadId === "love_bond" ? finalCard.loveAdvice : finalCard.careerWealthAdvice,
  ];

  const reflectionPrompt = `如果這組主牌陣只是你內心早已知道的答案的一面鏡子，面對終局核心「${finalCard.name}」，你本週最願意跨出哪一個最小卻最真實的改變？`;

  const journalPrompts = [
    finalCard.visualSymbolism?.journalPrompt || reflectionPrompt,
    ...(firstCard.cardId !== finalCard.cardId && firstCard.visualSymbolism?.journalPrompt
      ? [firstCard.visualSymbolism.journalPrompt]
      : []),
    ...(firstMajorMeta?.sharpPrompt ? [`元思維自省：${firstMajorMeta.sharpPrompt}`] : []),
  ].slice(0, 3);

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const castTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  return {
    spreadId: spread.id,
    spreadName: spread.name,
    question: cleanQuestion,
    castTime,
    seed,
    timeFactor,
    timeFactorLabel: timeMeta.label,
    deckMode,
    drawSource: input.drawSource || (isPhysicalDeck ? "physical_deck" : "digital_fan"),
    cards,
    elementDistribution,
    missingElements,
    missingElementsReport,
    elementalDignityEligible: goldenDawnDignity.eligible,
    elementalDignityNote: goldenDawnDignity.note,
    elementalDignityPaths: goldenDawnDignity.paths,
    majorCount,
    reversedCount,
    courtCount,
    overallTendency,
    energyMotto,
    cardRelations: relations,
    numerologyPatterns,
    numerologyProgression,
    visualArchetypeSynthesis,
    quintessenceCard,
    shadowCard,
    auxiliaryRoleNote,
    clarifierPool,
    clarifierRecommendation,
    choiceComparison,
    yesNoSignal,
    timingEstimate,
    narrativeArc,
    journalPrompts,
    reflectionPrompt,
    synthesisVerdict,
    honestVerdict,
    pictorialInteraction,
    eastWestLinkNote,
    actionChecklist,
  };
}

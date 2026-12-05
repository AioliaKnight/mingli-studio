import { MAJOR_ARCANA, TAROT_78_DECK, type TarotCardDef, type TarotElement } from "../data/tarot78DB";
import type {
  BirthInput,
  DrawnTarotCard,
  ElementName,
  NatalTarotSummary,
  TarotSpreadId,
  TarotSpreadResult,
} from "../types";

export interface SpreadDefinition {
  id: TarotSpreadId;
  name: string;
  subtitle: string;
  cardCount: number;
  positions: { label: string; role: string }[];
}

export const TAROT_SPREADS: SpreadDefinition[] = [
  {
    id: "single",
    name: "單牌指引・當下速占",
    subtitle: "今日能量定調、單一問題快判與核心提醒",
    cardCount: 1,
    positions: [{ label: "核心指引牌", role: "直指當下最重要的訊號與行動關鍵" }],
  },
  {
    id: "three_time",
    name: "聖三角時間流（3張）",
    subtitle: "看清事情的前因、現況與近期發展走向",
    cardCount: 3,
    positions: [
      { label: "過去因由", role: "造成現狀的根源與前期累積" },
      { label: "現在核心", role: "此刻正在發生的關鍵能量與焦點" },
      { label: "未來趨勢", role: "沿目前軌跡推進最可能迎來的結果" },
    ],
  },
  {
    id: "choice_two",
    name: "二選一抉擇陣（5張）",
    subtitle: "比較方案 A 與方案 B 的實際發展與隱藏盲點",
    cardCount: 5,
    positions: [
      { label: "核心現況", role: "你目前的立場、籌碼與心態底色" },
      { label: "選項 A 走向", role: "選擇方案 A 的發展過程與機會" },
      { label: "選項 B 走向", role: "選擇方案 B 的發展過程與機會" },
      { label: "隱藏變數", role: "你尚未注意到的盲點或外部干擾" },
      { label: "最終建議", role: "綜合權衡後最有利於你的決策心法" },
    ],
  },
  {
    id: "career_wealth",
    name: "事業財富突破陣（5張）",
    subtitle: "針對求職、轉型、創業與投資布局的實戰推演",
    cardCount: 5,
    positions: [
      { label: "現況根基", role: "目前事業或資金的真實處境" },
      { label: "最大阻力", role: "卡住成長或容易破財的風險點" },
      { label: "隱藏資源", role: "可借力的貴人、優勢或被低估籌碼" },
      { label: "破局策略", role: "現在最應該執行的關鍵動作" },
      { label: "階段結果", role: "照此策略推進 1–3 個月可見成果" },
    ],
  },
  {
    id: "love_bond",
    name: "關係合拍深度陣（5張）",
    subtitle: "檢視感情、婚姻或重要合夥的雙向狀態與未來",
    cardCount: 5,
    positions: [
      { label: "你的狀態", role: "你在此段關係中的真實期待與心態" },
      { label: "對方狀態", role: "對方內在想法與外顯互動節奏" },
      { label: "關係現況", role: "兩人之間目前最真實的相處張力" },
      { label: "核心課題", role: "決定這段關係能否升級的關鍵功課" },
      { label: "未來走向", role: "近期關係發展方向與相處建議" },
    ],
  },
];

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
    土: "星幣（土・資產落地）",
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

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface DrawTarotInput {
  spreadId: TarotSpreadId;
  question: string;
  deckMode?: "full78" | "major22";
  allowReversed?: boolean;
  userXiYong?: ElementName[];
}

export function drawTarotSpread(input: DrawTarotInput): TarotSpreadResult {
  const spread = TAROT_SPREADS.find((s) => s.id === input.spreadId) || TAROT_SPREADS[1];
  const deckMode = input.deckMode === "major22" ? "major22" : "full78";
  const allowReversed = input.allowReversed !== false;

  const pool: TarotCardDef[] = deckMode === "major22" ? MAJOR_ARCANA : TAROT_78_DECK;
  const shuffled = fisherYatesShuffle(pool);
  const picked = shuffled.slice(0, spread.cardCount);

  const elementDistribution: Record<TarotElement, number> = { 火: 0, 水: 0, 風: 0, 土: 0 };
  let majorCount = 0;
  let reversedCount = 0;

  const cards: DrawnTarotCard[] = picked.map((card, idx) => {
    // Authentic ~32% reversed rate when allowReversed is enabled
    const isReversed = allowReversed ? Math.random() < 0.32 : false;
    const pos = spread.positions[idx];
    elementDistribution[card.element] += 1;
    if (card.suit === "major") majorCount += 1;
    if (isReversed) reversedCount += 1;

    return {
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
      loveAdvice: card.loveAdvice,
      careerWealthAdvice: card.careerWealthAdvice,
    };
  });

  // Synthesize Spread Verdict
  const reversedRatio = reversedCount / cards.length;
  const majorRatio = majorCount / cards.length;
  const finalCard = cards[cards.length - 1];

  let overallTendency: TarotSpreadResult["overallTendency"] = "轉折契機";
  if (reversedRatio <= 0.25 && !finalCard.isReversed) {
    overallTendency = "順風顯化";
  } else if (reversedRatio >= 0.6) {
    overallTendency = "防風控險";
  } else if (majorRatio >= 0.5) {
    overallTendency = "轉折契機";
  } else {
    overallTendency = "沉澱調整";
  }

  const dominantEl = (Object.entries(elementDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] || "火") as TarotElement;
  const elTheme: Record<TarotElement, string> = {
    火: "火象（權杖／行動）偏旺：重在果斷執行、開創氣勢與掌握時效，防急躁耗損。",
    水: "水象（聖杯／情感）偏旺：重在人際共鳴、直覺感知與傾聽內心，防過度情緒化。",
    風: "風象（寶劍／思維）偏旺：重在理性分析、合約條款與溝通策略，防思慮過密內耗。",
    土: "土象（星幣／實業）偏旺：重在現金流、技能打磨與務實落地，防過度保守錯失浪潮。",
  };

  const synthesisVerdict =
    `本次【${spread.name}】共抽出 ${majorCount} 張大阿爾克那（${majorRatio >= 0.5 ? "屬命運級重要轉折議題，影響深遠" : "屬日常可控範圍，透過具體行動即可改寫結果"}）與 ${reversedCount} 張逆位牌。` +
    `最終核心指向「${finalCard.name}（${finalCard.isReversed ? "逆位" : "正位"}）」：${finalCard.interpretation}`;

  const eastWestLinkNote = input.userXiYong?.length
    ? `【東西方元素合參】牌面主導能量為${elTheme[dominantEl]} 搭配你的八字喜用【${input.userXiYong.join("、")}】，建議以此牌陣的「${cards[cards.length - 1].positionLabel}」作為本週行動準繩，並在重大拍板前同步核對人類圖內在權威。`
    : `【牌陣元素診斷】${elTheme[dominantEl]}`;

  const actionChecklist = [
    `優先落實「${finalCard.positionLabel}（${finalCard.name}${finalCard.isReversed ? "逆" : "正"}）」關鍵字：${finalCard.keywords.slice(0, 2).join("、")}。`,
    reversedCount > 0
      ? `留意逆位牌（${cards.filter((c) => c.isReversed).map((c) => c.name).join("、")}）提示的內在阻力或隱藏風險，先止漏再加速。`
      : "全盤正位流動順暢，別過度猶豫，48 小時內跨出第一個具體動作即可放大順風。",
    input.spreadId === "love_bond" ? finalCard.loveAdvice : finalCard.careerWealthAdvice,
  ];

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const castTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  return {
    spreadId: spread.id,
    spreadName: spread.name,
    question: input.question?.trim() || "請指引我當前最需要看見的關鍵訊息與行動方向",
    castTime,
    deckMode,
    cards,
    elementDistribution,
    majorCount,
    reversedCount,
    overallTendency,
    synthesisVerdict,
    eastWestLinkNote,
    actionChecklist,
  };
}

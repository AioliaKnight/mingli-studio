import type { TarotCardDef, TarotElement } from "./tarot78DB";
import {
  analyzeSpreadVisualAndArchetypes,
  TAROT_78_VISUAL_JUNG_DB,
} from "./tarotVisualJungDB";
import type {
  DrawnTarotCard,
  TarotCourtProfile,
  TarotNumerologyProgression,
  TarotQuestionReframe,
  TarotSpreadId,
  TarotTimingEstimate,
  TarotVisualSymbolism,
  TarotYesNoSignal,
} from "../types";

export { analyzeSpreadVisualAndArchetypes, TAROT_78_VISUAL_JUNG_DB };

/**
 * Tarot Master v5.5 — Multi-Skill Advanced Metadata Module
 * Synthesizes 12+ GitHub open-source Tarot skills & engines:
 * - sidtheone/tarot-skills (22 Major Arcana Meta-Thinking cognitive bias breakers)
 * - gokimedia/claude-skill-tarot & @deckaura/tarot-mcp-server (Yes/No polarity + spread matching)
 * - ctrlaltjakub/Toth-Tarot-Handbook (Golden Dawn suit velocity & Decan timing windows)
 * - YuanZHAO321/tarot-waite.skill & daman-ovo-0404/tarot-skill (Gender-neutral 16 Court Card 4-tier decoder)
 * - SemantikosLab/semantikoslab-tarot & henryperkins/tarot (RWS Visual Iconography & Jungian Archetypes)
 * - King7D/Tarot & julianduque/tarot-arcana (Minor Arcana 1–10 Numerological Lifecycle Progression)
 * - alrex5401/claude-tarot (Physical-Deck Human-Drawn Intake workflow)
 * - trailofbits/skills & benbenzhangai/claude-tarot-skill (Guided Question Reframing & Tarot Journal Prompts)
 */

// 1. 22 Major Arcana Meta-Thinking Bias Breakers (inspired by sidtheone/tarot-skills)
export const MAJOR_META_THINKING: Record<
  number,
  { biasBroken: string; sharpPrompt: string }
> = {
  0: { biasBroken: "破除「準備 100% 才敢開始」的專家癱瘓", sharpPrompt: "如果把這件事當成一次低成本實驗，你今天就能先邁出哪一個零包袱第一步？" },
  1: { biasBroken: "破除「等待別人授權或條件齊備」的被動心態", sharpPrompt: "你桌上其實已經湊齊了所需工具——你還在等誰點頭才肯自己開工？" },
  2: { biasBroken: "破除「急著靠吵雜外部意見掩蓋直覺」的躁動", sharpPrompt: "關掉所有人的建議 24 小時，你心裡最早浮現的那個安靜答案是什麼？" },
  3: { biasBroken: "破除「必須苦幹才配得上豐盛」的匱乏信念", sharpPrompt: "有哪些事情其實可以靠美感、品味與自然滋養放大，而不必硬拼消耗？" },
  4: { biasBroken: "破除「情緒化臨場應變」的無秩序習慣", sharpPrompt: "如果把這件事交給專業執行長來管，他第一個會立下哪一條硬邊界或 SOP？" },
  5: { biasBroken: "破除「盲從舊規或盲目反叛」的二元慣性", sharpPrompt: "這件事裡哪 20% 是值得借鏡的成熟前輩經驗，哪 80% 可以按你的方式創新？" },
  6: { biasBroken: "破除「兩邊都想討好、遲遲不表態」的拖延", sharpPrompt: "拿掉他人期待與短期面子，哪個選擇才真正對齊你核心的價值觀？" },
  7: { biasBroken: "破除「目標分散、同時開五條戰線」的失焦", sharpPrompt: "若接下來 30 天只能攻下一座山頭，你願意把全部火力鎖定在哪一個座標？" },
  8: { biasBroken: "破除「靠硬碰硬或壓抑情緒控制局面」的內耗", sharpPrompt: "如果不急著用強硬手段逼結果，怎麼用溫和而堅定的長期耐力馴服眼前難題？" },
  9: { biasBroken: "破除「跟著市場雜訊與同溫層起舞」的從眾效應", sharpPrompt: "退後一步獨處覆盤，你真正驗證過的客觀事實究竟有哪些？" },
  10: { biasBroken: "破除「以為現在的好運或低谷會永遠不變」的線性錯覺", sharpPrompt: "大週期齒輪正在轉動——此刻你該乘勢加碼，還是預留安全墊迎接換季？" },
  11: { biasBroken: "破除「自我合理化與確認偏誤」的盲區", sharpPrompt: "把主觀情緒抽乾、只看白紙黑字的證據與投入產出比，公平的結論是什麼？" },
  12: { biasBroken: "破除「卡住時只會更用力踩油門」的慣性思維", sharpPrompt: "如果故意把現有假設倒過來看（從對手或用戶視角），盲點立刻出現在哪裡？" },
  13: { biasBroken: "破除「對已過期專案或關係的沉沒成本執念」", sharpPrompt: "如果今天從零開始，你還會再簽一次這個選項嗎？不會，就該果斷體面收尾。" },
  14: { biasBroken: "破除「非黑即白、極端衝刺或徹底擺爛」的擺盪", sharpPrompt: "在這兩個極端方案之間，是否存在一個融合雙方優點的 60/40 黃金配比？" },
  15: { biasBroken: "破除「假裝自己沒選擇」的無力感與成癮依賴", sharpPrompt: "困住你的究竟是真實不可破的限制，還是你不願放手的面子、恐懼或短期甜頭？" },
  16: { biasBroken: "破除「粉飾太平、逃避結構裂縫」的虛假安全感", sharpPrompt: "與其等外力把脆弱地基震垮，不如現在主動拆掉哪一個早已失靈的舊假設？" },
  17: { biasBroken: "破除「一次受挫就對未來悲觀」的創傷外推", sharpPrompt: "經歷過這輪考驗後，你手中留下的最純粹長期願景與方向燈是什麼？" },
  18: { biasBroken: "破除「把腦補恐懼當成既定事實」的災難化思考", sharpPrompt: "你現在擔心的事裡，哪部分有真實證據，哪部分只是還沒求證的迷霧想像？" },
  19: { biasBroken: "破除「過度謙虛隱藏實力」的自我設限", sharpPrompt: "這件事其實比你想的更單純明朗——你願意大方站上檯面把真實主張亮出來嗎？" },
  20: { biasBroken: "破除「用十年前的舊身分定義今天的自己」", sharpPrompt: "如果把這次事件當作人生升級的召喚，你準備告別哪一個舊版操作模式？" },
  21: { biasBroken: "破除「永遠覺得還差一點、不懂收官交付」的完美主義", sharpPrompt: "這個階段已經足夠完整——如何漂亮結案收割成果，並把經驗帶往更大舞台？" },
};

// 2. 16 Gender-Neutral Court Card 4-Tier Role Decoder (Page / Knight / Queen / King)
const COURT_RANK_META: Record<
  number,
  {
    rankLabel: string;
    subElement: string;
    internalState: string;
    externalPerson: string;
    stageRole: string;
  }
> = {
  11: {
    rankLabel: "侍者（Page · 訊使／學徒階）",
    subElement: "土之顯化（訊息與萌芽）",
    internalState: "代表你正處於「初學探索、收到新訊號、保持好奇心試水溫」的起點心態。",
    externalPerson: "可能象徵帶來關鍵消息的聯絡人、年輕／資淺夥伴，或一段剛萌芽的提案與邀約。",
    stageRole: "適合先小額驗證與快速學習，切忌假裝已經全盤精通。",
  },
  12: {
    rankLabel: "騎士（Knight · 行動／推進階）",
    subElement: "火之動能（專注衝刺）",
    internalState: "代表你正處於「高度投入、單點突破、快速移動」的執行狀態，但須防過衝失衡。",
    externalPerson: "可能象徵風格鮮明、說幹就幹的推動者、業務／談判窗口，或節奏極快的事件變化。",
    stageRole: "把握推進速度，同時為自己加裝剎車與方向校準機制。",
  },
  13: {
    rankLabel: "皇后（Queen · 內化／滋養掌控階）",
    subElement: "水之深度（成熟磁場）",
    internalState: "代表你已具備「由內而外的穩定自信、細膩洞察與高質感吸引資源」的成熟姿態。",
    externalPerson: "可能象徵擅長協調資源、重品質與信任的核心決策者、顧問或溫暖有邊界的貴人（無關性別）。",
    stageRole: "以柔克剛、用專業磁場與長期信任感吸納好機會，不必焦躁硬搶。",
  },
  14: {
    rankLabel: "國王（King · 統御／結果拍板階）",
    subElement: "風／火之主導（全域架構）",
    internalState: "代表你已來到「拉高格局、制定規則、承擔最終責任與拍板定案」的領袖位階。",
    externalPerson: "可能象徵握有決定權的領導者、資深專家、長輩或規則制定者（無關性別）。",
    stageRole: "拿出明確標準、清楚界線與全局視野，用結構與實力說話。",
  },
};

const SUIT_COURT_FLAVOR: Record<TarotElement, string> = {
  火: "權杖火象（企圖心・行動・熱情開創）",
  水: "聖杯水象（共情・直覺・情感信任）",
  風: "寶劍風象（邏輯・溝通・理性決斷）",
  土: "星幣土象（技藝・穩定・務實落地）",
};

export function getCourtCardProfile(def: TarotCardDef): TarotCourtProfile | undefined {
  if (def.suit === "major" || def.number < 11) return undefined;
  const meta = COURT_RANK_META[def.number];
  if (!meta) return undefined;
  return {
    rankLabel: meta.rankLabel,
    elementCombo: `${SUIT_COURT_FLAVOR[def.element]} × ${meta.subElement}`,
    internalState: meta.internalState,
    externalPerson: meta.externalPerson,
    stageRole: meta.stageRole,
  };
}

// 3. Modern Practical Yes/No Polarity Evaluator (inspired by @deckaura/tarot-mcp-server)
const STRONG_YES_IDS = new Set([
  "major-1", "major-3", "major-6", "major-7", "major-8", "major-10", "major-17", "major-19", "major-21",
  "wands-1", "wands-3", "wands-4", "wands-6", "cups-1", "cups-2", "cups-9", "cups-10",
  "pentacles-1", "pentacles-3", "pentacles-9", "pentacles-10", "swords-1",
]);

const CLEAR_NO_IDS = new Set([
  "major-15", "major-16", "major-18",
  "swords-3", "swords-5", "swords-7", "swords-8", "swords-9", "swords-10",
  "cups-5", "pentacles-5", "wands-10",
]);

const MAYBE_WAIT_IDS = new Set([
  "major-2", "major-9", "major-11", "major-12", "major-14",
  "swords-2", "swords-4", "cups-4", "cups-7", "pentacles-2", "pentacles-7", "wands-2",
]);

export function evaluateYesNoPolarity(
  finalCard: DrawnTarotCard,
  cards: DrawnTarotCard[]
): TarotYesNoSignal {
  let score = 0;
  const scoreCard = (c: DrawnTarotCard, weight: number) => {
    const isReliefRev = c.isReversed && c.reversalLens === "解脫翻轉";
    if (STRONG_YES_IDS.has(c.cardId)) score += (c.isReversed ? -0.4 : 1.5) * weight;
    else if (CLEAR_NO_IDS.has(c.cardId)) score += (isReliefRev ? 0.5 : -1.5) * weight;
    else if (MAYBE_WAIT_IDS.has(c.cardId)) score += (c.isReversed ? -0.3 : 0.1) * weight;
    else score += (c.isReversed ? -0.6 : 0.7) * weight;
  };

  // Final outcome card holds 60% weight; remaining main spread holds 40%
  scoreCard(finalCard, 0.6);
  const others = cards.slice(0, -1);
  if (others.length > 0) {
    for (const oc of others) scoreCard(oc, 0.4 / others.length);
  }

  let verdict: TarotYesNoSignal["verdict"] = "視條件而定（Maybe）";
  let conditionNote = `目前訊號偏中性或仍在蘊釀，關鍵取決於你是否主動對齊【${finalCard.name}】的核心條件「${finalCard.keywords.slice(0, 2).join("、")}」。`;

  if (score >= 0.75) {
    verdict = "明確偏向「是」（Yes）";
    conditionNote = `主牌陣與終局位【${finalCard.name}】動能暢通且顯化度高，順勢落實「${finalCard.keywords[0]}」勝率佳。`;
  } else if (score >= 0.22) {
    verdict = "溫和偏向「是」（Leaning Yes）";
    conditionNote = `大方向有利可推進，但需同步顧及細節節奏與「${finalCard.keywords[0]}」的執行品質。`;
  } else if (score <= -0.55) {
    verdict = "偏向「否／暫緩」（No / Pause）";
    conditionNote = `盤面阻力或耗損訊號明顯，此刻硬推勝率偏低；建議先暫緩、修正條件或設好界線再重估。`;
  }

  return {
    verdict,
    confidenceLabel: "現代實用派是非速判（僅反映當下軌跡，非絕對宿命）",
    conditionNote,
  };
}

// 4. Classical Suit Velocity & Timing Window Estimator (Golden Dawn / Thoth speed heuristics)
export function estimateTarotTiming(finalCard: DrawnTarotCard): TarotTimingEstimate {
  const speedMap: Record<
    TarotElement,
    { pace: TarotTimingEstimate["pace"]; unit: string; season: string; note: string }
  > = {
    火: {
      pace: "快速啟動（天～數週）",
      unit: "數天至 2–4 週內",
      season: "春季／火象活躍期（牡羊・獅子・射手月）",
      note: "權杖火象代表高動能與急迫感，訊號往往來得快、反應迅速，宜把握黃金窗口趁熱推進。",
    },
    風: {
      pace: "敏捷轉折（週～月）",
      unit: "1–6 週內見明朗消息",
      season: "秋季／風象轉折期（雙子・天秤・水瓶月）",
      note: "寶劍風象主溝通、決策與突發資訊揭曉，一旦關鍵對話或條款落地，局面會迅速明朗。",
    },
    水: {
      pace: "自然發酵（數週～一季）",
      unit: "1–3 個月內漸進熟成",
      season: "夏季／水象滋養期（巨蟹・天蠍・雙魚月）",
      note: "聖杯水象講求情感與信任累積，無法靠催促跳級，順著自然互動節奏會逐步開花結果。",
    },
    土: {
      pace: "穩健長線（一季～半年）",
      unit: "3–6 個月紮實顯化",
      season: "冬季／土象築基期（金牛・處女・摩羯月）",
      note: "星幣土象代表現實根基、專業技藝與踏實累積，起步較慢但成果最穩固持久。",
    },
  };

  const base = speedMap[finalCard.element];
  const windowLabel = finalCard.isReversed
    ? `${base.unit}（逆位提醒：進度可能延後 1 個節拍，須先解除卡點）`
    : finalCard.isMajor
    ? `${base.unit}（大主牌對應【${finalCard.astro}】能量週期，屬較具份量的轉折節點）`
    : base.unit;

  return {
    pace: base.pace,
    windowLabel,
    seasonRef: base.season,
    plainNote: `${base.note}（註：塔羅應期反映「事件能量流速」而非固定日曆日期，主動行動可縮短等待時間。）`,
  };
}

// 5. Smart Question-to-Spread Auto Recommender (inspired by gokimedia/claude-skill-tarot)
export function recommendTarotSpread(question: string): {
  spreadId: TarotSpreadId;
  spreadName: string;
  reason: string;
} | null {
  const q = question.trim();
  if (q.length < 3) return null;

  if (/還是|或者|二選一|選項\s*[abAB]|留任|跳槽|哪個好|vs|VS|要.*不要/.test(q)) {
    return {
      spreadId: "choice_two",
      spreadName: "二選一抉擇陣（5張・雙路徑元素尊貴）",
      reason: "屬於兩難比較題型，最適合用 A/B 雙路徑量化對照",
    };
  }
  if (/阻力|助力|十字|全面|卡在哪|核心問題|怎麼破局/.test(q)) {
    return {
      spreadId: "simple_cross",
      spreadName: "五張小十字陣（5張・雙路徑元素尊貴）",
      reason: "屬於阻助與破局分析，契合黃金黎明橫縱雙路徑十字陣",
    };
  }
  if (/感情|愛情|對象|伴侶|喜歡|復合|曖昧|婚姻|合夥人|關係/.test(q)) {
    return {
      spreadId: "love_bond",
      spreadName: "關係合拍深度陣（5張）",
      reason: "屬於雙向關係議題，可同時映照雙方狀態與核心課題",
    };
  }
  if (/工作|事業|轉職|創業|升遷|財運|專案|業績|加薪|副業|學業|考試/.test(q)) {
    return {
      spreadId: "career_wealth",
      spreadName: "事業與現實突破陣（5張）",
      reason: "屬於工作、學業與現實規劃主題，精準拆解根基、阻力、資源與策略",
    };
  }
  if (/內耗|焦慮|陰影|盲點|害怕|為什麼總是|卡關|療癒|自我/.test(q)) {
    return {
      spreadId: "shadow_work",
      spreadName: "陰影療癒探索陣（4張）",
      reason: "屬於內在覺察議題，適合從面具直探潛意識金礦",
    };
  }
  if (/長期|一年|全年|深度|全景|大局|未來一年|人生/.test(q)) {
    return {
      spreadId: "celtic_cross",
      spreadName: "凱爾特十字全景陣（10張）",
      reason: "屬於長線全景議題，建議展開十牌凱爾特完整格局",
    };
  }
  if (/滿月|新月|這個月|本月|週期|斷捨離/.test(q)) {
    return {
      spreadId: "moon_cycle",
      spreadName: "月相週期陣（4張）",
      reason: "屬於月度節奏議題，對應播種、推進、顯化與釋放",
    };
  }
  if (/今天|今日|馬上|能不能|可不可以|會不會/.test(q)) {
    return {
      spreadId: "single",
      spreadName: "單牌指引・當下速占",
      reason: "屬於單一即時提問，抽 1 張核心牌即可俐落定調",
    };
  }
  return {
    spreadId: "three_time",
    spreadName: "聖三角時間流（3張・元素尊貴）",
    reason: "適合用經典過去→現在→未來三元組與黃金黎明元素尊貴判讀",
  };
}

// 6. Complete 78-Card Pamela Colman Smith RWS Visual Symbolism & Carl Jung Archetypes
// Powered by dedicated 78/78 database in tarotVisualJungDB.ts (zero generic fallback!)

// 7. Minor Arcana 1-10 Numerological Lifecycle Progression (King7D/Tarot + julianduque/tarot-arcana)
const NUMEROLOGY_1_TO_10: Record<
  number,
  { stageTitle: string; lifecycleNote: string; phaseKey: "seed1to3" | "test4to6" | "craft7to9" | "climax10" }
> = {
  1: { stageTitle: "數字 1・王牌萌芽期（純粹種子）", lifecycleNote: "能量剛從源頭湧現，是全新契機、第一道火花與未受污染的起點。", phaseKey: "seed1to3" },
  2: { stageTitle: "數字 2・二元十字路口（平衡抉擇）", lifecycleNote: "兩股力量交會對照，進入權衡、合作談判或必須表態的關鍵分岔口。", phaseKey: "seed1to3" },
  3: { stageTitle: "數字 3・初次顯化擴張（協作開花）", lifecycleNote: "創意與想法開始落地成可見雛形，向外協作、分享與擴大影響力。", phaseKey: "seed1to3" },
  4: { stageTitle: "數字 4・建構穩固期（秩序與邊界）", lifecycleNote: "把早期成果收斂成穩定結構與安全墊，同時留意不可過度僵化守舊。", phaseKey: "test4to6" },
  5: { stageTitle: "數字 5・摩擦試煉期（破框重估）", lifecycleNote: "固有結構面臨張力、競爭或失落考驗，是逼出真正升級的必要轉折。", phaseKey: "test4to6" },
  6: { stageTitle: "數字 6・回流調和期（療癒與平衡）", lifecycleNote: "走過低谷或衝突後重新找回節奏，進入善意互惠、過渡與正向流動。", phaseKey: "test4to6" },
  7: { stageTitle: "數字 7・策略檢視期（獨立盤點）", lifecycleNote: "不再只靠蠻力推進，而是檢視籌碼、拆穿幻象、調整打法與站穩立場。", phaseKey: "craft7to9" },
  8: { stageTitle: "數字 8・精進加速期（專注突破）", lifecycleNote: "能量高度集中於工藝打磨、快速推進或掙脫心智束縛的臨界加速。", phaseKey: "craft7to9" },
  9: { stageTitle: "數字 9・獨立收成前夕（臨門校準）", lifecycleNote: "距離完滿僅差最後一哩，考驗獨立定力、成果守護或克服臨門焦慮。", phaseKey: "craft7to9" },
  10: { stageTitle: "數字 10・週期圓滿收官（盛極而轉）", lifecycleNote: "該元素走到最終完成態或承載極限，既代表大局定案，也預告新週期將啟。", phaseKey: "climax10" },
};

export function getMinorNumerologyStage(
  def: TarotCardDef
): { stageNumber: number; stageTitle: string; lifecycleNote: string } | undefined {
  if (def.suit === "major" || def.number < 1 || def.number > 10) return undefined;
  const info = NUMEROLOGY_1_TO_10[def.number];
  if (!info) return undefined;
  return {
    stageNumber: def.number,
    stageTitle: info.stageTitle,
    lifecycleNote: info.lifecycleNote,
  };
}

export function getTarotVisualSymbolism(
  def: TarotCardDef,
  isReversed: boolean
): TarotVisualSymbolism {
  const rec = TAROT_78_VISUAL_JUNG_DB[def.id];
  if (rec) {
    return {
      palette: rec.palette,
      colorTemp: rec.colorTemp,
      gazeAndPosture: rec.gazeAndPosture,
      keyMotifs: rec.symbolicElements.map((s) => `${s.symbol}（${s.meaning}）`).join("；"),
      symbolicElements: rec.symbolicElements,
      motifTags: rec.motifTags,
      jungianFamily: rec.jungianFamily,
      jungianArchetype: rec.jungianArchetype,
      lightExpression: rec.lightExpression,
      shadowExpression: rec.shadowExpression,
      journalPrompt: isReversed
        ? `逆位陰影覺察：${rec.journalPrompt}（檢視自己是否正觸發陰影面：${rec.shadowExpression}）`
        : rec.journalPrompt,
    };
  }

  return {
    palette: "古典羊皮紙 × 金線構圖",
    colorTemp: "neutral",
    gazeAndPosture: "觀察牌面人物視線與工具位置，辨識能量的流向。",
    keyMotifs: "依循 1910 偉特原畫地景、物件與色彩直觀共鳴",
    symbolicElements: [],
    motifTags: [],
    jungianFamily: "自性整合 (Self)",
    jungianArchetype: "內在原型映照",
    lightExpression: "以清醒自覺回應當前課題。",
    shadowExpression: "留意情緒慣性或逃避現實的盲點。",
    journalPrompt: "凝視這張牌十秒鐘，畫面裡第一個抓住你目光的物件在提醒你什麼？",
  };
}

export function analyzeNumerologyProgression(
  cards: DrawnTarotCard[]
): TarotNumerologyProgression {
  const counts = { seed1to3: 0, test4to6: 0, craft7to9: 0, climax10: 0, major: 0, court: 0 };
  for (const c of cards) {
    if (c.isMajor) {
      counts.major += 1;
    } else if (c.courtProfile) {
      counts.court += 1;
    } else if (c.numerologyStage) {
      const info = NUMEROLOGY_1_TO_10[c.numerologyStage.stageNumber];
      if (info) counts[info.phaseKey] += 1;
    }
  }

  const minorPipTotal = counts.seed1to3 + counts.test4to6 + counts.craft7to9 + counts.climax10;
  let dominantPhase = "宏觀大牌主導期";
  let stageSummary = "本局以大阿爾克那為主軸，焦點在於人生方向、核心價值與結構級轉折，而非零碎瑣事。";

  if (minorPipTotal > 0) {
    const phases: { key: keyof typeof counts; label: string; desc: string }[] = [
      { key: "seed1to3", label: "萌芽開創期（1–3 號牌偏旺）", desc: "事件仍處於啟動、試水溫與早期協作階段，可塑性極高，適合積極定錨並快速驗證。" },
      { key: "test4to6", label: "建構試煉期（4–6 號牌偏旺）", desc: "局勢正從建立秩序走向摩擦調整與回流修復，重在穩住底盤並把考驗轉成經驗值。" },
      { key: "craft7to9", label: "深耕收成前夕（7–9 號牌偏旺）", desc: "前期投入已接近熟化門檻，現在拼的是策略精準度、專注耐力與最後一哩的臨門穩健。" },
      { key: "climax10", label: "週期圓滿與換檔期（10 號牌顯現）", desc: "某段長期歷程已逼近收官或承載臨界點，適合漂亮結案、減負並為下一個王牌新局留白。" },
    ];
    const top = phases.sort((a, b) => counts[b.key] - counts[a.key])[0];
    if (counts[top.key] > 0) {
      dominantPhase = top.label;
      stageSummary = top.desc;
    }
  } else if (counts.court >= 2) {
    dominantPhase = "關鍵人物互動期（宮廷牌偏旺）";
    stageSummary = "牌面高度聚焦人物角色與溝通互動，這件事的破口往往不在流程本身，而在關鍵人的對話與定位。";
  }

  return { dominantPhase, stageSummary, counts };
}

// 8. Guided Question Reframer (inspired by trailofbits/skills & benbenzhangai/claude-tarot-skill)
export function reframeTarotQuestion(question: string): TarotQuestionReframe | null {
  const q = question.trim();
  if (q.length < 3) return null;

  if (/愛不愛|喜不喜歡|會不會回來|是不是真愛/.test(q)) {
    return {
      needsReframe: true,
      issueTag: "提問潤飾參考（把被動猜心轉為主動洞察）",
      reframedQuestion: "我與對方目前在互動中最核心的真實狀態是什麼？接下來一個月我能怎麼調整讓關係更明朗？",
      whyBetter: "開放式問法能同時看清彼此狀態與可控做法，解讀比單純是非題深入許多。",
    };
  }
  if (/會不會成功|會不會發財|能不能賺大錢|會不會錄取|會不會過/.test(q)) {
    return {
      needsReframe: true,
      issueTag: "提問潤飾參考（從被動等結果轉為拆解成功關鍵）",
      reframedQuestion: "為了讓這件事順利推進，我目前最大的優勢、潛在盲點與未來一季最關鍵的破局動作是什麼？",
      whyBetter: "塔羅最擅長指出核心卡點與關鍵切入點，讓你在重要時期主動打開局面。",
    };
  }
  if (/^(會不會|能不能|是不是|有沒有|可不可以|好不好)/.test(q) && q.length < 18) {
    return {
      needsReframe: true,
      issueTag: "提問潤飾參考（補上時間範圍與行動視角）",
      reframedQuestion: `針對「${q.replace(/[？?]+$/, "")}」，未來 1–3 個月我最需要看見的核心趨勢與務實建議是什麼？`,
      whyBetter: "加上時間範圍與「如何行動」的視角，牌面給出的線索會更具體可落地。",
    };
  }
  return null;
}

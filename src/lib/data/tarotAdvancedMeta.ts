import type { TarotCardDef, TarotElement } from "./tarot78DB";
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
    externalPerson: "可能象徵握有預算或拍板權的主管、投資人、資深專家或規則制定者（無關性別）。",
    stageRole: "拿出明確標準、清晰報價與戰略視野，用結構與結果說話。",
  },
};

const SUIT_COURT_FLAVOR: Record<TarotElement, string> = {
  火: "權杖火象（企圖心・行動・品牌開創）",
  水: "聖杯水象（共情・直覺・情感信任）",
  風: "寶劍風象（邏輯・談判・條款決斷）",
  土: "星幣土象（現金流・資產・務實落地）",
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
    conditionNote = `盤面阻力或耗損訊號明顯，此刻硬推勝率偏低；建議先暫緩、修正條件或設好止損再重估。`;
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
      note: "星幣土象代表實體資產、現金流與專業複利，起步較慢但成果最穩固持久。",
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
  if (/工作|事業|轉職|創業|升遷|財運|投資|專案|業績|加薪|副業/.test(q)) {
    return {
      spreadId: "career_wealth",
      spreadName: "事業財富突破陣（5張）",
      reason: "屬於事業／財富主題，精準拆解根基、阻力、資源與策略",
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

// 6. Pamela Colman Smith RWS Visual Symbolism & Jungian Archetype Atlas (SemantikosLab + henryperkins/tarot)
const MAJOR_VISUAL_ATLAS: Record<
  number,
  { palette: string; keyMotifs: string; jungianArchetype: string; journalPrompt: string }
> = {
  0: { palette: "澄黃晴空 × 潔白玫瑰", keyMotifs: "懸崖邊緣、白玫瑰（純淨初心）、輕便行囊、腳邊警覺白犬", jungianArchetype: "永恆赤子（The Innocent Explorer）", journalPrompt: "如果放下「必須一次做對」的包袱，哪個輕量嘗試最讓你眼睛發亮？" },
  1: { palette: "明黃背景 × 紅袍白衣", keyMotifs: "頭頂無限符號 ∞、桌案四元素聖器齊備、紅玫瑰（意志）與白百合（清澈心智）", jungianArchetype: "顯化創造者（The Sovereign Creator）", journalPrompt: "盤點你手上現有的資源、人脈與技能，哪兩項組合起來就能立刻產生價值？" },
  2: { palette: "深藍帷幔 × 銀白新月", keyMotifs: "黑白雙柱（B/J 二元平衡）、石榴帷幔（潛意識入口）、足下彎月與手中卷軸", jungianArchetype: "內在先知（The Intuitive Oracle）", journalPrompt: "先不急著對外表態，你心裡其實早已察覺卻尚未說出口的真實感受是什麼？" },
  3: { palette: "金黃麥田 × 翠綠森林", keyMotifs: "十二星冠、流水瀑布、豐饒麥穗與金星盾牌，象徵自然滋養與創造力", jungianArchetype: "豐盛大地之母（The Nurturing Creator）", journalPrompt: "最近有哪些能滋養你身心與品味的小事，被忙碌的行程排擠掉了？" },
  4: { palette: "熾紅權袍 × 灰岩群山", keyMotifs: "牡羊石座、安卡生命十字權杖、雄偉荒山，象徵疆界、秩序與責任", jungianArchetype: "秩序守護者（The Architect Ruler）", journalPrompt: "在這件事裡，你最需要劃清哪一條界線或訂下哪一項明確規則？" },
  5: { palette: "暖灰聖殿 × 朱紅法衣", keyMotifs: "雙柱殿堂、交叉金銀鑰匙、兩位求道者，象徵傳承、體制與共享共識", jungianArchetype: "智者導師（The Tradition Keeper）", journalPrompt: "這領域裡有哪些成熟可靠的方法值得借鏡，又有哪些舊規矩該被你更新？" },
  6: { palette: "燦金陽光 × 蔚藍天幕", keyMotifs: "大天使祝禱、知識之樹與生命之樹、遠方高峰，象徵核心價值對齊與抉擇", jungianArchetype: "結合與誓約（The Sacred Choice）", journalPrompt: "當你不再討好外界眼光，哪一個選擇最貼近你心底重視的價值觀？" },
  7: { palette: "星辰華蓋 × 黑白雙獅身人面", keyMotifs: "無韁繩雙色斯芬克斯、城邦背景、鎧甲新月肩章，象徵以意志駕馭對立拉力", jungianArchetype: "破陣征服者（The Focused Driver）", journalPrompt: "眼前兩股拉扯你的力量，如何靠一個清晰目標整合為前進動能？" },
  8: { palette: "金黃暖陽 × 潔白長袍", keyMotifs: "溫柔撫獅、頭頂無限符號、花環腰帶，象徵柔韌定力勝過蠻力對抗", jungianArchetype: "柔韌馴心者（The Compassionate Force）", journalPrompt: "如果收起焦躁與硬碰硬，你會如何用沉穩耐力陪伴這件事成熟？" },
  9: { palette: "冷灰雪峰 × 孤星明燈", keyMotifs: "六芒星提燈（內在智慧微光）、長杖、雪山之巔，象徵抽離喧囂後的清明", jungianArchetype: "獨行智者（The Solitary Sage）", journalPrompt: "給自己一段不被打擾的安靜時間，把這件事的客觀事實寫下來，你看見了什麼？" },
  10: { palette: "晴藍雲海 × 黃金轉輪", keyMotifs: "四角固定星座神獸、生命轉輪與煉金符號，象徵週期切換與時勢起伏", jungianArchetype: "週期契機（The Turning Cycle）", journalPrompt: "在這波不可控的外部變化裡，哪個切入點恰好是你可以順勢借力的窗口？" },
  11: { palette: "朱紅法袍 × 鐵灰石柱", keyMotifs: "高舉雙刃劍（明斷）、黃金天平（對等因果）、紫色帷幕，象徵客觀公允", jungianArchetype: "清明裁決者（The Fair Arbiter）", journalPrompt: "只看白紙黑字的條件與長期公平性，最站得住腳的決定是什麼？" },
  12: { palette: "淺灰天空 × 頭頂金光", keyMotifs: "T 形活木倒懸、從容交叉雙腿、頭頂光環，象徵主動暫停換來視角頓悟", jungianArchetype: "逆向悟道者（The Perspective Shifter）", journalPrompt: "若把你現在執著的解法刻意擱置三天，反過來思考會出現哪種新出路？" },
  13: { palette: "黑甲白馬 × 遠方朝陽", keyMotifs: "五瓣白玫瑰黑旗（蛻變新生）、倒下王冠、地平線升起的金色日出", jungianArchetype: "蛻變斷捨離（The Transformer）", journalPrompt: "哪一個早已失去活力的舊模式，其實在等你體面放手好讓新局進場？" },
  14: { palette: "晴空遠山 × 金杯活水", keyMotifs: "一足踏水一足踏岸、雙杯傾注黃金流光、鳶尾花與太陽王冠，象徵精準調和", jungianArchetype: "煉金調和者（The Alchemist）", journalPrompt: "如何把你身上兩種看似矛盾的需求（如穩定與突破）調和成可行比例？" },
  15: { palette: "墨黑洞穴 × 熾紅火炬", keyMotifs: "寬鬆套在頸上的鎖鏈（其實可自行取下）、倒五芒星，象徵執念與誘惑覺察", jungianArchetype: "陰影鏡像（The Shadow Mirror）", journalPrompt: "讓你遲遲無法抽身的，究竟是真實利益，還是不甘心與恐懼？" },
  16: { palette: "暗夜閃電 × 金色火花", keyMotifs: "雷擊石塔、墜落王冠、22 道金色火花，象徵拆毀虛假結構後的真實解放", jungianArchetype: "破局覺醒者（The Awakening Bolt）", journalPrompt: "這場突如其來的震盪，替你提前暴露了哪一個早就該修補的脆弱地基？" },
  17: { palette: "深藍星夜 × 澄澈清泉", keyMotifs: "一顆八芒大星與七顆小星、雙壺同時滋養水池與大地、樹上朱鷺，象徵療癒與長遠願景", jungianArchetype: "希望引路星（The Guiding Star）", journalPrompt: "經歷起伏之後，哪一個單純而真實的長期願景依然讓你感到平靜與篤定？" },
  18: { palette: "幽藍月光 × 蜿蜒小徑", keyMotifs: "滿月月蝕、岸邊巨蟹（潛意識浮現）、家犬與野狼（馴服與本能）、遠方雙塔", jungianArchetype: "潛意識深海（The Dream Navigator）", journalPrompt: "把你現在擔憂的清單拆成「已驗證事實」與「尚未求證的想像」，各佔幾成？" },
  19: { palette: "耀眼金陽 × 向日葵牆", keyMotifs: "笑臉紅日、高牆上盛開的向日葵、白馬與紅旗赤子，象徵坦蕩光明與單純喜悅", jungianArchetype: "明朗赤子（The Radiant Self）", journalPrompt: "這件事裡有哪些亮點其實值得你大方展示、不必再過度謙虛或猜疑？" },
  20: { palette: "冰藍雲端 × 金色號角", keyMotifs: "天使吹響十字旗號角、眾人起身回應召喚、遠方雪山，象徵高階複盤與人生升級", jungianArchetype: "覺醒召喚（The Higher Calling）", journalPrompt: "站在一年後回頭看今天，你希望自己此刻做出哪一個不會後悔的升級選擇？" },
  21: { palette: "天藍光環 × 月桂花圈", keyMotifs: "月桂花環舞者、四角固定星座完整歸位，象徵一個大週期的圓滿整合與新舞台", jungianArchetype: "圓滿整合者（The Integrated Whole）", journalPrompt: "這個階段你已經修成哪些具體成果？準備好如何漂亮收官並跨入下一章？" },
};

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

const SUIT_VISUAL_MOTIFS: Record<
  TarotElement,
  { palette: string; motif: string; archetypePrefix: string; promptFocus: string }
> = {
  火: { palette: "暖金沙丘 × 熾熱赤紅", motif: "萌芽權杖、遠方曠野與火焰動能（行動力與熱情）", archetypePrefix: "火象拓荒者", promptFocus: "行動魄力、主導權與節奏拿捏" },
  水: { palette: "澄藍水岸 × 柔光金杯", motif: "流動水域、蓮花與聖杯承載（情感、直覺與信任）", archetypePrefix: "水象共情者", promptFocus: "真實感受、關係邊界與內心共鳴" },
  風: { palette: "清冷雲天 × 銳利雙刃", motif: "高空疾風、遠山與明晰寶劍（邏輯、溝通與決斷）", archetypePrefix: "風象策略家", promptFocus: "客觀事實、溝通條款與思維盲點" },
  土: { palette: "翠綠莊園 × 沉穩星幣", motif: "豐饒庭園、城鎮與雕花金幣（現金流、專業與實業）", archetypePrefix: "土象建築師", promptFocus: "長期積累、務實回報與資源配置" },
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
  if (def.suit === "major" && MAJOR_VISUAL_ATLAS[def.number]) {
    const m = MAJOR_VISUAL_ATLAS[def.number];
    return {
      palette: m.palette,
      keyMotifs: m.keyMotifs,
      jungianArchetype: m.jungianArchetype,
      journalPrompt: isReversed
        ? `逆位覺察：${m.journalPrompt}（留意自己是否正壓抑或過度放大這股特質）`
        : m.journalPrompt,
    };
  }
  const suitMeta = SUIT_VISUAL_MOTIFS[def.element];
  if (def.number >= 11) {
    const courtMeta = COURT_RANK_META[def.number];
    return {
      palette: suitMeta.palette,
      keyMotifs: `${suitMeta.motif}；人物姿態對應「${courtMeta?.rankLabel || "宮廷位階"}」之成熟度與互動視角`,
      jungianArchetype: `${suitMeta.archetypePrefix} · ${courtMeta?.rankLabel.split("（")[0] || "人物原型"}`,
      journalPrompt: isReversed
        ? `回頭檢視你在「${suitMeta.promptFocus}」上是否過於退縮或用力過猛，如何調回從容姿態？`
        : `在「${suitMeta.promptFocus}」這個面向，你現在最適合展現哪一種成熟角色風範？`,
    };
  }
  const numMeta = NUMEROLOGY_1_TO_10[def.number];
  return {
    palette: suitMeta.palette,
    keyMotifs: `${suitMeta.motif}；畫面構圖體現「${numMeta?.stageTitle || `數字 ${def.number}`}」之能量階段`,
    jungianArchetype: `${suitMeta.archetypePrefix} · ${numMeta?.stageTitle.split("・")[1]?.split("（")[0] || "歷程階段"}`,
    journalPrompt: isReversed
      ? `逆位自省：在「${suitMeta.promptFocus}」推進到第 ${def.number} 階時，哪一個卡點需要你先放慢調整？`
      : `對應目前來到第 ${def.number} 階，你在「${suitMeta.promptFocus}」上最該抓緊的下一步是什麼？`,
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
      whyBetter: "塔羅最擅長指出卡點與槓桿動作，讓你在關鍵期主動拉高勝率。",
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

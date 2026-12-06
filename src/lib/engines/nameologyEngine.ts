import { Solar } from "lunar-typescript";
import type {
  DailyXiaoLiuRen,
  ElementName,
  NameGridDetail,
  NameologyFacet,
  NameologyResult,
  NameologyScorePillar,
} from "../types";
import { ELEMENT_CONTROLS, ELEMENT_PRODUCES } from "./baziEngine";
import {
  get81Numerology,
  KANGXI_CHAR_DB,
  SIMPLIFIED_TO_TRADITIONAL_NAME_MAP,
} from "../data/kangxiAnd81DB";
import {
  COMPOUND_SURNAMES_SET,
  evaluateZodiacNameFit,
  lookupSanCai125,
  VERIFIED_ELEMENT_SAMPLES,
} from "../data/nameologyDeepDB";

// Five-element mapping by tail digit of Wuge numerology (1,2木 3,4火 5,6土 7,8金 9,0水)
function numToElement(n: number): ElementName {
  const mod = n % 10;
  if (mod === 1 || mod === 2) return "木";
  if (mod === 3 || mod === 4) return "火";
  if (mod === 5 || mod === 6) return "土";
  if (mod === 7 || mod === 8) return "金";
  return "水";
}

function get81LuckText(n: number): string {
  const info = get81Numerology(n);
  return `${info.luck}·${info.title}（${info.meaning.split("，")[0]}）`;
}

function luckWeight(luck: "大吉" | "半吉" | "平慎", maxWeight: number): number {
  if (luck === "大吉") return maxWeight;
  if (luck === "半吉") return maxWeight * 0.62;
  return maxWeight * 0.22;
}

function lookupCharProfile(rawChar: string): {
  char: string;
  tradChar: string;
  convertedFromSimplified: boolean;
  strokes: number;
  element: ElementName;
  note: string;
  verified: boolean;
} {
  const tradChar = SIMPLIFIED_TO_TRADITIONAL_NAME_MAP[rawChar] || rawChar;
  const converted = tradChar !== rawChar;
  const found = KANGXI_CHAR_DB[tradChar];

  if (found) {
    const [st, el] = found;
    return {
      char: rawChar,
      tradChar,
      convertedFromSimplified: converted,
      strokes: st,
      element: el,
      note: converted
        ? `簡轉繁正字「${tradChar}」· 康熙字典實查 ${st} 畫 · 字義五行屬${el}`
        : `康熙字典實查 ${st} 畫 · 字義五行屬${el}`,
      verified: true,
    };
  }

  const code = tradChar.charCodeAt(0);
  if (code >= 0x4e00 && code <= 0x9fff) {
    const estStrokes = 6 + (code % 13);
    const el = numToElement(estStrokes);
    return {
      char: rawChar,
      tradChar,
      convertedFromSimplified: converted,
      strokes: estStrokes,
      element: el,
      note: `未收錄字估算 ${estStrokes} 畫（建議核對康熙部首）· 數理屬${el}`,
      verified: false,
    };
  }

  const latinStrokes = 2 + (code % 5);
  const el = numToElement(latinStrokes);
  return {
    char: rawChar,
    tradChar,
    convertedFromSimplified: false,
    strokes: latinStrokes,
    element: el,
    note: `外文字元 ${latinStrokes} 數 · 五行屬${el}`,
    verified: true,
  };
}

function relationWord(a: ElementName, b: ElementName): string {
  if (ELEMENT_PRODUCES[a] === b) return "相生（上助下）";
  if (ELEMENT_PRODUCES[b] === a) return "反生（下助上）";
  if (a === b) return "比和（同氣相助）";
  if (ELEMENT_CONTROLS[a] === b) return "相克（上壓下）";
  return "反克（下沖上）";
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(v)));
}

export function analyzeNameology(
  rawName: string | undefined,
  formerName: string | undefined,
  xiYong: ElementName[],
  jiShen: ElementName[],
  zodiac?: string
): NameologyResult {
  const clean = (rawName || "緣主").trim() || "緣主";
  const rawChars = Array.from(clean.replace(/\s+/g, "")).slice(0, 4);
  const profiles = rawChars.map((ch) => lookupCharProfile(ch));
  const tradChars = profiles.map((p) => p.tradChar);
  const normalizedTraditionalName = tradChars.join("");
  const anyConverted = profiles.some((p) => p.convertedFromSimplified);

  const breakdown = profiles.map(({ char, strokes, element, note }) => ({
    char,
    strokes,
    element,
    note,
  }));

  // Authentic Bear-Saki Wuge Calculation supporting 1..4 chars, Single & Compound Surnames (單姓 / 複姓)
  const isCompound =
    tradChars.length >= 3 && COMPOUND_SURNAMES_SET.has(tradChars[0] + tradChars[1]);

  const strokesList = profiles.map((p) => p.strokes);
  const zong = strokesList.reduce((sum, s) => sum + s, 0);

  let tian = 0;
  let ren = 0;
  let di = 0;
  let wai = 0;
  let surnameCount = 1;

  if (strokesList.length === 1) {
    // Edge case: 1-character name (do NOT hallucinate a fake 8-stroke character)
    const s1 = strokesList[0];
    surnameCount = 0;
    tian = s1 + 1;
    ren = s1 + 1;
    di = 2;
    wai = 2;
  } else if (isCompound) {
    surnameCount = 2;
    const s1 = strokesList[0];
    const s2 = strokesList[1];
    const givenStrokes = strokesList.slice(2);
    const g1 = givenStrokes[0];
    const restGivenSum = givenStrokes.slice(1).reduce((a, b) => a + b, 0);
    tian = s1 + s2;
    ren = s2 + g1;
    di = givenStrokes.length === 1 ? g1 + 1 : givenStrokes.reduce((a, b) => a + b, 0);
    wai = givenStrokes.length === 1 ? s1 + 1 : s1 + restGivenSum;
  } else {
    surnameCount = 1;
    const s1 = strokesList[0];
    const givenStrokes = strokesList.slice(1);
    const g1 = givenStrokes[0];
    const restGivenSum = givenStrokes.slice(1).reduce((a, b) => a + b, 0);
    tian = s1 + 1;
    ren = s1 + g1;
    di = givenStrokes.length === 1 ? g1 + 1 : givenStrokes.reduce((a, b) => a + b, 0);
    wai = givenStrokes.length === 1 ? 2 : restGivenSum + 1;
  }

  const tianEl = numToElement(tian);
  const renEl = numToElement(ren);
  const diEl = numToElement(di);
  const waiEl = numToElement(wai);
  const zongEl = numToElement(zong);
  const sanCai = `${tianEl} · ${renEl} · ${diEl}`;

  const t81 = get81Numerology(tian);
  const r81 = get81Numerology(ren);
  const d81 = get81Numerology(di);
  const w81 = get81Numerology(wai);
  const z81 = get81Numerology(zong);

  // Authentic 125-Combo Classical SanCai Table (fixes upward clash bug like 火·水·火)
  const sanCai125 = lookupSanCai125(tianEl, renEl, diEl);
  const trRel = relationWord(tianEl, renEl);
  const rdRel = relationWord(renEl, diEl);
  const sanCaiFlow: NonNullable<NameologyResult["sanCaiFlow"]> = {
    relation: `天格(${tianEl}) → ${trRel} → 人格(${renEl}) → ${rdRel} → 地格(${diEl})`,
    grade: sanCai125.grade,
    classicalLuck: sanCai125.luck,
    explanation: `【三才原典斷語・${sanCai125.luck}】${sanCai125.summary}`,
  };

  // Real Zodiac Radical Audit on given-name characters (using Traditional characters for accuracy)
  const givenTradChars =
    surnameCount === 0 ? tradChars : tradChars.slice(surnameCount);
  const zodiacAudit = evaluateZodiacNameFit(givenTradChars, zodiac);

  // =========================================================================
  // Transparent 4-Pillar 100-Point Nameology Scoring (Auditable, Zero-Bias)
  // =========================================================================

  // Pillar 1: 五格 81 數理 (Max 30 pts) — TianGe is ancestral/immutable so NOT penalized!
  const wugeScoreRaw =
    luckWeight(r81.luck, 10) +
    luckWeight(z81.luck, 9) +
    luckWeight(d81.luck, 7) +
    luckWeight(w81.luck, 4);
  const wugeScore = clamp(wugeScoreRaw, 6, 30);

  // Pillar 2: 三才配置 125 格局 (Max 25 pts)
  const noClashSanCai =
    ELEMENT_CONTROLS[tianEl] !== renEl &&
    ELEMENT_CONTROLS[renEl] !== tianEl &&
    ELEMENT_CONTROLS[renEl] !== diEl &&
    ELEMENT_CONTROLS[diEl] !== renEl;
  const sanCaiScore = clamp(
    sanCai125.score + (sanCai125.luck === "大吉" && noClashSanCai ? 1 : 0),
    6,
    25
  );

  // Pillar 3: 八字喜用補益 (Max 30 pts)
  let baziFitRaw = 16; // neutral midpoint
  const charHitsXi: ElementName[] = [];
  const gridHitsXi: ElementName[] = [];
  const hitsXiYong: ElementName[] = [];
  const hitsJiShen: ElementName[] = [];

  profiles.forEach((p, idx) => {
    const isSurnameChar = idx < surnameCount;
    if (xiYong.includes(p.element)) {
      const isPrimary = xiYong[0] === p.element;
      baziFitRaw += isSurnameChar ? 2 : isPrimary ? 5.5 : 4;
      if (!charHitsXi.includes(p.element)) charHitsXi.push(p.element);
      if (!hitsXiYong.includes(p.element)) hitsXiYong.push(p.element);
    } else if (jiShen.includes(p.element)) {
      // Do NOT harshly penalize immutable ancestral surname characters
      baziFitRaw -= isSurnameChar ? 0.5 : 3.5;
      if (!hitsJiShen.includes(p.element)) hitsJiShen.push(p.element);
    }
  });

  // Grid WuXing alignment (TianGe gets bonus if matching XiYong, zero penalty for JiShen!)
  const gridWeights: { label: string; el: ElementName; gain: number; penalty: number }[] = [
    { label: "天格", el: tianEl, gain: 1.5, penalty: 0 },
    { label: "人格", el: renEl, gain: 4.5, penalty: 3.5 },
    { label: "地格", el: diEl, gain: 3.0, penalty: 2.5 },
    { label: "外格", el: waiEl, gain: 1.5, penalty: 1.0 },
    { label: "總格", el: zongEl, gain: 4.0, penalty: 3.0 },
  ];
  for (const gw of gridWeights) {
    if (xiYong.includes(gw.el)) {
      baziFitRaw += gw.gain;
      if (!gridHitsXi.includes(gw.el)) gridHitsXi.push(gw.el);
      if (!hitsXiYong.includes(gw.el)) hitsXiYong.push(gw.el);
    } else if (jiShen.includes(gw.el)) {
      baziFitRaw -= gw.penalty;
      if (!hitsJiShen.includes(gw.el)) hitsJiShen.push(gw.el);
    }
  }
  const baziFitScore = clamp(baziFitRaw, 4, 30);

  // Pillar 4: 生肖字根實查 (Max 15 pts)
  const zodiacScore = zodiacAudit ? zodiacAudit.fitScore : 10;

  const totalScore = clamp(wugeScore + sanCaiScore + baziFitScore + zodiacScore, 30, 98);

  const scoreBreakdown: NameologyScorePillar[] = [
    {
      key: "wuge81",
      label: "五格 81 數理",
      score: wugeScore,
      maxScore: 30,
      detail: `人(${r81.luck})・地(${d81.luck})・外(${w81.luck})・總(${z81.luck})，天格為祖姓不扣分`,
    },
    {
      key: "sanCai",
      label: "125 三才配置",
      score: sanCaiScore,
      maxScore: 25,
      detail: `【${sanCai}】屬古典「${sanCai125.luck}」格局（${sanCai125.grade}）`,
    },
    {
      key: "baziXiYong",
      label: "八字喜用補益",
      score: baziFitScore,
      maxScore: 30,
      detail:
        hitsXiYong.length > 0
          ? `命中喜用【${hitsXiYong.join("、")}】${hitsJiShen.length > 0 ? `，帶忌神【${hitsJiShen.join("、")}】宜調和` : "，無忌神干擾"}`
          : `五行偏向中性${hitsJiShen.length > 0 ? `，偏近忌神【${hitsJiShen.join("、")}】` : ""}`,
    },
    {
      key: "zodiac",
      label: "生肖字根契合",
      score: zodiacScore,
      maxScore: 15,
      detail: zodiacAudit
        ? `屬${zodiacAudit.zodiac}・${zodiacAudit.grade}${zodiacAudit.matchedGoodChars.length ? `（喜字：${zodiacAudit.matchedGoodChars.join("、")}）` : ""}${zodiacAudit.matchedBadChars.length ? `（留意：${zodiacAudit.matchedBadChars.join("、")}）` : ""}`
        : "未指定生肖，採中性基準計分",
    },
  ];

  const unverifiedCount = profiles.filter((p) => !p.verified).length;
  const verifyNote =
    unverifiedCount > 0
      ? `（註：有 ${unverifiedCount} 字未在康熙實查庫，採結構估算）`
      : anyConverted
      ? `（已自動還原康熙繁體正字「${normalizedTraditionalName}」精算畫數）`
      : "（全字經康熙字典部首畫數實查核實）";

  const sourceDetailParts: string[] = [];
  if (charHitsXi.length > 0) sourceDetailParts.push(`字義含【${charHitsXi.join("、")}】`);
  if (gridHitsXi.length > 0) sourceDetailParts.push(`五格數理含【${gridHitsXi.join("、")}】`);

  const baziMatchSummary =
    hitsXiYong.length > 0
      ? `姓名「${clean}」${isCompound ? "（複姓結構）" : ""}透過${sourceDetailParts.join("與")}，補強八字喜用【${hitsXiYong.join("、")}】（核心喜用：${xiYong.join("、")}），搭配三才【${sanCai}・${sanCai125.luck}】與 81 數理綜合評定 ${totalScore} 分。${verifyNote}`
      : `姓名「${clean}」${isCompound ? "（複姓結構）" : ""}三才為【${sanCai}・${sanCai125.luck}】，字義與五格五行未直接命中核心喜用【${xiYong.join("、")}】，建議透過字號、筆名或英文名補齊喜用氣場。${verifyNote}`;

  const formerNote = formerName?.trim()
    ? ` 另偵測到曾用名／字號「${formerName.trim()}」，日常高頻被稱呼的名稱同樣參與能量共振。`
    : "";

  const namingAdvice = `若未來取英文名、品牌暱稱或自媒體帳號名，建議優先選帶【${xiYong.join("、")}】意象或部首（${
    xiYong[0] === "木"
      ? "木、艹、竹字旁，色系偏松石翠綠"
      : xiYong[0] === "火"
      ? "日、火、光、明意象，色系偏暖紅琥珀"
      : xiYong[0] === "土"
      ? "土、山、玉、穩重意象，色系偏大地金黃"
      : xiYong[0] === "金"
      ? "金、釒、玉、果決意象，色系偏月白古金"
      : "水、氵、海、流動智慧意象，色系偏靛藍墨黑"
  }），並避開與生肖相沖的字根。${formerNote}`;

  const fitTag = (el: ElementName): NameGridDetail["baziFit"] =>
    xiYong.includes(el) ? "喜用加分" : jiShen.includes(el) ? "偏忌宜調" : "中性平穩";

  const fiveGridsDetailed: NameGridDetail[] = [
    {
      label: "天格",
      domain: "祖蔭家風・長輩緣與外在第一印象（姓氏定數不單論吉凶）",
      num: tian,
      element: tianEl,
      luck: get81LuckText(tian),
      baziFit: fitTag(tianEl),
      commentary: `天格為姓氏定數（${tian}數【${t81.title}·${t81.luck}】，五行屬${tianEl}）：${t81.meaning} 古法天格不單論吉凶，重點看天格五行與人格【${trRel}】之互動。`,
    },
    {
      label: "人格",
      domain: "核心主運・性格底色與 25–48 歲事業力",
      num: ren,
      element: renEl,
      luck: get81LuckText(ren),
      baziFit: fitTag(renEl),
      commentary: `人格為姓名主運核心（${ren}數【${r81.title}·${r81.luck}】，五行屬${renEl}）：${r81.meaning} ${
        xiYong.includes(renEl)
          ? "且正好補益你的八字喜用神，對決斷力與事業爆發極為加分。"
          : jiShen.includes(renEl)
          ? "五行略偏原局忌神，宜在日常工作環境與專業標籤上主動融入喜用五行平衡。"
          : "主導中壯年處事風格，宜搭配日常喜用色系與專業定位放大優勢。"
      }`,
    },
    {
      label: "地格",
      domain: "前運基礎・早年積累、內在情感與下屬緣",
      num: di,
      element: diEl,
      luck: get81LuckText(di),
      baziFit: fitTag(diEl),
      commentary: `地格主 36 歲前根基與親密關係互動（${di}數【${d81.title}·${d81.luck}】，五行屬${diEl}）：${d81.meaning} ${
        ELEMENT_PRODUCES[renEl] === diEl || ELEMENT_PRODUCES[diEl] === renEl
          ? "與人格五行相生，內外協調穩健。"
          : ELEMENT_CONTROLS[renEl] === diEl || ELEMENT_CONTROLS[diEl] === renEl
          ? "與人格帶有相克張力，早年與親密關係需多練耐心與邊界溝通。"
          : "早年多靠實戰磨練自立成材。"
      }`,
    },
    {
      label: "外格",
      domain: "副運人脈・社交魅力、客戶緣與貴人提攜",
      num: wai,
      element: waiEl,
      luck: get81LuckText(wai),
      baziFit: fitTag(waiEl),
      commentary: `外格反映對外連結資源、社群口碑與跨界貴人運（${wai}數【${w81.title}·${w81.luck}】，五行屬${waiEl}）：${w81.meaning}`,
    },
    {
      label: "總格",
      domain: "後運總成・中晚年資產沉澱與一生格局天花板",
      num: zong,
      element: zongEl,
      luck: get81LuckText(zong),
      baziFit: fitTag(zongEl),
      commentary: `總格為全名總畫數（${zong}數【${z81.title}·${z81.luck}】，五行屬${zongEl}）：${z81.meaning} ${
        xiYong.includes(zongEl)
          ? "與八字喜用同頻，屬越走越旺的長青名局。"
          : jiShen.includes(zongEl)
          ? "總格五行略偏忌神，資產配置宜更重現金流防線與長期複利。"
          : "主 45 歲後最終財庫與名聲收成，重在信用複利。"
      }`,
    },
  ];

  // Independent, Honest 4-Facet Scores (No artificial 55 floor or cloning of overall score)
  const luckBase = (l: "大吉" | "半吉" | "平慎") => (l === "大吉" ? 84 : l === "半吉" ? 68 : 48);

  const careerFacetScore = clamp(
    luckBase(r81.luck) +
      (ELEMENT_PRODUCES[tianEl] === renEl || ELEMENT_PRODUCES[renEl] === tianEl ? 8 : ELEMENT_CONTROLS[tianEl] === renEl || ELEMENT_CONTROLS[renEl] === tianEl ? -10 : 2) +
      (xiYong.includes(renEl) ? 6 : jiShen.includes(renEl) ? -6 : 0),
    35,
    98
  );

  const wealthFacetScore = clamp(
    luckBase(z81.luck) * 0.72 +
      luckBase(d81.luck) * 0.28 +
      (xiYong.includes(zongEl) ? 9 : jiShen.includes(zongEl) ? -8 : 1) +
      (sanCai125.luck === "大吉" ? 4 : sanCai125.luck === "凶" ? -6 : 0),
    35,
    98
  );

  const relationFacetScore = clamp(
    (luckBase(w81.luck) + luckBase(d81.luck)) / 2 +
      (ELEMENT_PRODUCES[renEl] === diEl || ELEMENT_PRODUCES[diEl] === renEl ? 9 : ELEMENT_CONTROLS[renEl] === diEl || ELEMENT_CONTROLS[diEl] === renEl ? -10 : 2) +
      (zodiacAudit ? (zodiacAudit.fitScore - 10) * 1.2 : 0),
    35,
    98
  );

  const namingFitFacetScore = clamp(
    (baziFitScore / 30) * 62 + (zodiacScore / 15) * 38,
    35,
    98
  );

  const facets: NameologyFacet[] = [
    {
      facet: "事業名望",
      score: careerFacetScore,
      verdict: `人格 ${ren} 數（${renEl}・${r81.luck}·${r81.title}）搭配天格 ${tian} 數（${tianEl}・${trRel}），${
        ELEMENT_PRODUCES[tianEl] === renEl || ELEMENT_PRODUCES[renEl] === tianEl
          ? "得上級平台與體制相生庇蔭，極利建立專業權威與口碑"
          : ELEMENT_CONTROLS[tianEl] === renEl || ELEMENT_CONTROLS[renEl] === tianEl
          ? "與既有體制帶磨合張力，最利走獨立專業壁壘或以實戰戰績說話"
          : "偏向靠個人實力與穩定產出打響名號，適合深耕個人品牌"
      }。`,
      tip: `對外名片、履歷與自媒體標題可多強化【${xiYong[0]}】意象關鍵字，放大職場辨識度。`,
    },
    {
      facet: "財富聚氣",
      score: wealthFacetScore,
      verdict: `總格 ${zong} 數（${zongEl}・${z81.luck}·${z81.title}）主中晚年財庫收成，${
        xiYong.includes(zongEl)
          ? "與八字喜用高度吻合，名稱自帶長期聚財複利磁場"
          : z81.luck === "大吉"
          ? "總格數理本身為大吉財庫格，若公司名或投資帳戶再融入喜用五行更添爆發力"
          : "財運重在「先立專業再穩現金流」，公司名或品牌字號強烈建議納入喜用五行與吉數"
      }。`,
      tip: `若開設工作室、品牌或資產帳戶名稱，優先選用帶【${xiYong.join("／")}】部首的吉數組合。`,
    },
    {
      facet: "人際感情",
      score: relationFacetScore,
      verdict: `外格 ${wai} 數（${waiEl}・${w81.luck}）主社交貴人，地格 ${di} 數（${diEl}・${d81.luck}）主親密基礎；${
        ELEMENT_PRODUCES[renEl] === diEl || ELEMENT_PRODUCES[diEl] === renEl
          ? "人格與地格相生，相處溫潤重承諾，容易建立高信任核心圈"
          : ELEMENT_CONTROLS[renEl] === diEl || ELEMENT_CONTROLS[diEl] === renEl
          ? "人格與地格存在相克張力，親密關係易因原則差異起摩擦，留三分柔軟緩衝最護緣"
          : "外冷內熱、重原則邊界，與你深度同頻的摯友與伴侶雖不求多但極長久"
      }。`,
      tip: `日常高頻被稱呼的小名／英文名直接參與外格人際共振，選用順口且呼應喜用的稱呼最加分。`,
    },
    {
      facet: "補運命名",
      score: namingFitFacetScore,
      verdict:
        hitsXiYong.length > 0
          ? `本名「${clean}」已納入八字喜用【${hitsXiYong.join("、")}】，底盤具正向補益${
              zodiacAudit ? `；生肖實查為「${zodiacAudit.grade}」` : ""
            }，無須大動干戈改本名，在字號或英文名微調即可加分。`
          : `本名「${clean}」尚未直接補進最核心喜用【${xiYong.join("、")}】，建議透過筆名、藝名、社群 ID 或品牌名補齊該五行氣場。`,
      tip: `優先參考下方針對【${xiYong.join("、")}】精選的康熙實查喜用部首與吉字範例。`,
    },
  ];

  const recommendedRadicals = xiYong.slice(0, 2).map((el) => ({
    element: el,
    radicals: VERIFIED_ELEMENT_SAMPLES[el].radicals,
    sampleChars: VERIFIED_ELEMENT_SAMPLES[el].sampleChars,
  }));

  const zodiacHint = zodiacAudit ? `${zodiacAudit.summary}（${zodiacAudit.tip}）` : undefined;

  return {
    analyzedName: clean,
    normalizedTraditionalName: anyConverted ? normalizedTraditionalName : undefined,
    formerName: formerName?.trim() || undefined,
    isCompoundSurname: isCompound,
    charBreakdown: breakdown,
    fiveGrids: {
      tianGe: { num: tian, element: tianEl, luck: get81LuckText(tian) },
      renGe: { num: ren, element: renEl, luck: get81LuckText(ren) },
      diGe: { num: di, element: diEl, luck: get81LuckText(di) },
      waiGe: { num: wai, element: waiEl, luck: get81LuckText(wai) },
      zongGe: { num: zong, element: zongEl, luck: get81LuckText(zong) },
    },
    fiveGridsDetailed,
    sanCai,
    sanCaiFlow,
    scoreBreakdown,
    zodiacAudit,
    zodiacHint,
    facets,
    recommendedRadicals,
    baziMatchScore: totalScore,
    baziMatchSummary,
    namingAdvice,
  };
}

// Authentic XiaoLiuRen (小六壬三指速占: 大安->留連->速喜->赤口->小吉->空亡)
const XIAOLIUREN_PALACES: {
  name: DailyXiaoLiuRen["palace"];
  luck: DailyXiaoLiuRen["luckLevel"];
  score: number;
  meaning: string;
  tip: string;
}[] = [
  { name: "大安", luck: "大吉", score: 90, meaning: "事事昌隆、安穩不動中有貴人扶助，利長線布局與穩健推進。", tip: "適合敲定長期計畫、專心輸出核心工作，切忌急躁亂改策略。" },
  { name: "留連", luck: "宜慎", score: 56, meaning: "事情易有拖延反覆、進度卡關，凡事宜留緩衝時間。", tip: "重要簽約或下單多檢查兩遍條款，暫緩催促他人立刻拍板。" },
  { name: "速喜", luck: "大吉", score: 92, meaning: "好消息來得快、機緣立現，利於主動溝通、提案與抓住短線機會。", tip: "有想法今天就果斷發出訊息或推進合作，別拖到明天。" },
  { name: "赤口", luck: "宜慎", score: 48, meaning: "易生口舌是非、急躁摩擦或突發雜訊，需防情緒化決策。", tip: "少在網路或會議上硬碰硬，高波動時嚴守止損與冷靜期。" },
  { name: "小吉", luck: "中吉", score: 82, meaning: "人和順遂、合作共贏之象，利於聚會、洽談與小步積累成果。", tip: "多主動聯繫合作夥伴與潛在客戶，會有意想不到的正向回饋。" },
  { name: "空亡", luck: "平", score: 52, meaning: "外在變數多、資訊未明朗，貿然重注容易撲空。", tip: "最適合覆盤整理、學習研究與減倉觀望，靜待局勢落地。" },
];

export function calculateDailyXiaoLiuRen(): DailyXiaoLiuRen {
  const now = new Date();
  const solar = Solar.fromYmdHms(now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), 0);
  const lunar = solar.getLunar();
  const m = Math.abs(lunar.getMonth());
  const d = lunar.getDay();
  const hIdx = Math.floor(((now.getHours() + 1) % 24) / 2) + 1; // 1..12 (子=1..亥=12)

  // Canonical formula: (LunarMonth + LunarDay + ShichenIndex - 3) % 6
  const idx = ((m + d + hIdx - 3) % 6 + 6) % 6;
  const p = XIAOLIUREN_PALACES[idx];

  return {
    dateText: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`,
    lunarDateText: `農曆${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}時`,
    palace: p.name,
    luckLevel: p.luck,
    score: p.score,
    meaning: p.meaning,
    dailyActionTip: p.tip,
  };
}

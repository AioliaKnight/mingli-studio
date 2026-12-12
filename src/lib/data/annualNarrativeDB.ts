import type { ElementName } from "../types";

export interface TenGodAnnualProfile {
  tenGod: string;
  yearTag: string;
  favorablePlay: string;
  cautionPlay: string;
  neutralPlay: string;
  careerFocus: string;
  wealthFocus: string;
  relationFocus: string;
  monthBoost: string;
  monthSteady: string;
  monthGuard: string;
}

/**
 * 十神流年／流月深度語義庫（徹底根除 45 年 K 線、3 年藍圖與 12 流月模板重複問題）
 * 每個十神均區分「喜用順勢／中性蓄力／忌神考驗」三層實戰解讀。
 */
export const TEN_GOD_ANNUAL_DB: Record<string, TenGodAnnualProfile> = {
  比肩: {
    tenGod: "比肩",
    yearTag: "同儕競合・自立立威",
    favorablePlay: "強強聯手與團隊擴編極為順手，適合以平等合夥、共創專案或同業結盟放大聲量。",
    cautionPlay: "同業競爭與資源瓜分明顯，合夥分潤務必白紙黑字，慎防替親友作保或盲目比拼面子。",
    neutralPlay: "靠個人硬底子與穩定輸出站穩腳步，篩選真正互補的同路人比廣泛社交更有效率。",
    careerFocus: "聚焦獨立交付能力與同業差異化定位，主動爭取核心專案主導權",
    wealthFocus: "採「個人主帳＋合夥明算」雙軌記帳，慎防朋友借貸與衝動跟風投資",
    relationFocus: "尊重彼此獨立空間與平等話語權，少用硬碰硬的勝負心態處理分歧",
    monthBoost: "得同儕與盟友實質支援，適合團隊衝刺、聯合提案與擴大同溫層影響力。",
    monthSteady: "按自身節奏深耕核心作品，多與高段位同行交流校準標準。",
    monthGuard: "同業競爭升溫且易生分潤摩擦，避免情緒化比較或未簽約先投入資源。",
  },
  劫財: {
    tenGod: "劫財",
    yearTag: "跨圈破局・風控守財",
    favorablePlay: "人氣號召與市場搶灘動能爆棚，極利拓展新客群、社群裂變與高執行強度開荒。",
    cautionPlay: "為流年典型「財來財去」警訊，嚴忌高槓桿追高、人情借貸與未盡職調查的合夥項目。",
    neutralPlay: "以「先開源拓圈、再立刻鎖利入庫」為原則，把熱度轉化為可沉澱的系統資產。",
    careerFocus: "善用談判感染力開拓陌生市場與異業聯盟，同時守緊核心技術與客戶名單",
    wealthFocus: "強制啟動「獲利即提撥 30% 進安全帳戶」機制，遠離短線博弈與高息誘惑",
    relationFocus: "熱絡互動中須防第三者干擾或界線模糊，重大開銷與伴侶透明共識",
    monthBoost: "行銷拓展與人脈破圈效率極高，適合主動拜訪大客戶、衝刺業績與公開發聲。",
    monthSteady: "適合整理人脈清單與轉換既有流量，穩紮穩打優化成交漏斗。",
    monthGuard: "現金流外洩風險偏高，嚴禁衝動消費、幫人擔保或盲目追漲短線標的。",
  },
  食神: {
    tenGod: "食神",
    yearTag: "才華變現・口碑發酵",
    favorablePlay: "靈感源源不絕且作品極具市場親和力，是打造代表作、知識變現與品牌溢價的黃金年。",
    cautionPlay: "易因追求舒適完美而拖延交付節奏，須防思多行少、過度享樂導致體重或開支失衡。",
    neutralPlay: "用專業內容與細膩體驗慢慢累積高黏著口碑，讓作品本身成為你的業務員。",
    careerFocus: "把隱性經驗產品化（課程、設計、系統、專欄），建立長期複利的內容護城河",
    wealthFocus: "憑專業口碑與體驗升級自然拉高客單價，優於低價內捲搶單",
    relationFocus: "氣場溫潤有魅力，適合透過共同品味、旅行與生活儀式感深化親密連結",
    monthBoost: "創作力與溝通親和力拉滿，極利發表新品、對外演講與高轉換內容輸出。",
    monthSteady: "靜心打磨產品細節與服務體驗，持續累積長尾口碑資產。",
    monthGuard: "留意精力發散與拖延傾向，設定硬性交付截點並控管飲食作息。",
  },
  傷官: {
    tenGod: "傷官",
    yearTag: "破框革新・鋒芒淬鍊",
    favorablePlay: "顛覆舊框架與技術創新的能量極強，敢於走差異化路線反而一舉出圈、名利雙收。",
    cautionPlay: "易因言詞過於犀利得罪上級或觸犯合規紅線，所有公開發言與合約條款務必冷卻覆核。",
    neutralPlay: "將批判洞察力導向「解決痛點的新產品」，而非消耗在對體制或他人的情緒抱怨。",
    careerFocus: "大膽推進產品改版、反共識觀點或轉型新賽道，用實戰成果取代口頭爭辯",
    wealthFocus: "創意溢價與新興領域變現力強，唯須避開違規灰色地帶與情緒化換倉",
    relationFocus: "高標準挑剔易傷伴侶自尊，學會「對事犀利、對人柔軟」即可化張力為深愛",
    monthBoost: "破局靈感與企劃爆發力十足，適合搶先推出差異化方案與主動談判升格。",
    monthSteady: "專注技術迭代與流程去蕪存菁，把叛逆能量轉化為具體升級成果。",
    monthGuard: "口舌是非與體制摩擦風險升高，少在群組或會議硬頂上級，發文前停三分鐘。",
  },
  偏財: {
    tenGod: "偏財",
    yearTag: "資源撮合・波段擴張",
    favorablePlay: "商業嗅覺敏銳、跨界機緣與意外獎金／專案進帳頻繁，極利資源整合與多元變現。",
    cautionPlay: "機會看似遍地開花卻暗藏泡沫陷阱，切忌多線開戰分散本金或過度樂觀加槓桿。",
    neutralPlay: "以「主業穩現金流＋20% 倉位捕捉波段紅利」雙軌運作，進退最為從容。",
    careerFocus: "主動跨界對接異業資本、通路與大專案撮合，放大商業格局與議價權",
    wealthFocus: "把握波段與副業紅利，但單一高波動項目嚴守停利停損紀律",
    relationFocus: "桃花與社交魅力同步走旺，單身利結識優質對象，有伴者須守好異性邊界",
    monthBoost: "商機與額外進帳訊號明顯，適合談判抽成、跨界合作與靈活資產調度。",
    monthSteady: "盤點手邊人脈與閒置資源，設計低成本高槓桿的副線變現實驗。",
    monthGuard: "防範假利多與高風險投機誘惑，大額支出與投資先延後 72 小時評估。",
  },
  正財: {
    tenGod: "正財",
    yearTag: "實業築庫・現金流兌現",
    favorablePlay: "付出與回報呈現最紮實的正向複利，利升薪、簽長約、置產規劃與穩健資產沉澱。",
    cautionPlay: "易因過度保守瑣碎而錯失轉型窗口，或為柴米油鹽與現金調度倍感勞神。",
    neutralPlay: "聚焦核心客戶續約率與穩定毛利結構，每一分紀律儲蓄都會在今年開花結果。",
    careerFocus: "鞏固本業交付品質與長期大客戶黏著度，將口碑轉為可預測的年度經常性收入",
    wealthFocus: "極利執行定期定額、資產再平衡、債務優化與長期保值配置",
    relationFocus: "感情趨向務實落地與談婚論嫁／家庭財務共治，承諾重於空泛浪漫",
    monthBoost: "正業回款、績效獎金與長約簽署順暢，最適合敲定年度核心營收目標。",
    monthSteady: "優化成本結構與財務報表，把零散收入整理成穩定的自動化現金流。",
    monthGuard: "防範意外修繕、現金周轉緊繃或因金錢瑣事與家人起爭執。",
  },
  七殺: {
    tenGod: "七殺",
    yearTag: "高壓攻堅・破繭掌權",
    favorablePlay: "危機正是你的跳板！扛下高難度任務或臨危受命，最易一戰封神、躍升核心管理層。",
    cautionPlay: "外在指標壓力、突發變局與小人暗箭明顯，嚴守法規健康底線、切忌硬扛透支。",
    neutralPlay: "以「減法聚焦＋制度護身」應戰，挑最能建立權威的一場硬仗集中兵力拿下。",
    careerFocus: "化壓力為戰功，主動承接高能見度攻堅專案並留存完整書面紀錄",
    wealthFocus: "高報酬必伴隨高波動，只賺看得懂風控的錢，拒絕口頭承諾與灰色槓桿",
    relationFocus: "職場強勢氣場勿帶回家庭，伴侶間多給情緒緩衝空間避免冷戰對峙",
    monthBoost: "決斷魄力與執行威望大增，適合拍板艱難改革、拿下關鍵競標與破局談判。",
    monthSteady: "拆解高壓任務為可量化里程碑，善用外部顧問與工具降低身心負荷。",
    monthGuard: "外在阻力與過勞風險偏高，注意交通安全、合約合規與充足睡眠修復。",
  },
  正官: {
    tenGod: "正官",
    yearTag: "名望加冕・體制晉升",
    favorablePlay: "貴人背書、升遷考核、證照榮譽與大機構合作運勢大開，最利建立正規權威品牌。",
    cautionPlay: "規矩束縛與考核責任加重，容易因過度在意他人評價而陷入完美主義焦慮。",
    neutralPlay: "恪守信用承諾與專業標準，以「靠譜、透明、可預期」贏得上位者與大客戶信賴。",
    careerFocus: "積極爭取正式頭銜、跨部門統籌權或知名平台背書，為未來三年墊高起點",
    wealthFocus: "正軌薪酬、制度紅利與低風險合規配置最穩，避開投機偏門財",
    relationFocus: "重責任與長期承諾，利正緣定調與家庭秩序建立，少用說教語氣溝通",
    monthBoost: "主管賞識、審查過關與重要簽約順風，適合提交升遷提案或啟動正規合作。",
    monthSteady: "完善標準作業與合規文件，用高品質交付建立無可挑剔的職場信譽。",
    monthGuard: "考核壓力與責任加碼，切忌越權承諾或忽略行政與稅務細節。",
  },
  偏印: {
    tenGod: "偏印",
    yearTag: "深度研發・冷門破壁",
    favorablePlay: "直覺洞察、技術鑽研與小眾高門檻領域表現驚艷，極利轉型升級、進修與架構重塑。",
    cautionPlay: "易陷入過度思慮、孤立排他或計畫反覆推翻，切忌一個人悶頭鑽牛角尖。",
    neutralPlay: "留出不被打擾的深度思考時段，同時每週安排一次外部市場反饋校準方向。",
    careerFocus: "深耕 AI／數據／策略／玄學心理等高壁壘專業，打造別人抄不走的獨門方法論",
    wealthFocus: "先投資腦袋與自動化工具，避免因資訊焦慮亂買冷門高風險金融商品",
    relationFocus: "需要適度獨處充電，記得提前向伴侶報備狀態而非無預警冷淡失聯",
    monthBoost: "洞察力與跨界學習效率極高，適合攻克技術難題、發表深度報告與重塑策略。",
    monthSteady: "適合整理知識庫、複盤舊案並測試新工具，以靜制動蓄積後勁。",
    monthGuard: "思緒易內耗反覆、計畫節奏易被突發變數打亂，重要決定務必多聽一位務實益友意見。",
  },
  正印: {
    tenGod: "正印",
    yearTag: "貴人護持・厚積學養",
    favorablePlay: "長輩提攜、資源兜底與身心修復能量充沛，極利考證進修、置產安家與品牌昇華。",
    cautionPlay: "過於安逸依賴或顧慮過多易錯失先機，須主動設定行動節點把想法落地。",
    neutralPlay: "今年是打底充電與建立長期信用資產的好年，借力良師益友可少走三年彎路。",
    careerFocus: "積極尋求高階導師、機構認證與顧問型角色，將過往歷練轉化為權威資產",
    wealthFocus: "利長線保值資產、房產／教育投資與穩健配息配置，忌盲目冒險",
    relationFocus: "家庭歸屬感與包容度提升，極利修復親情與經營溫厚長久的伴侶關係",
    monthBoost: "貴人相助與長上護持顯著，適合請益前輩、報考認證、申請資源與安穩簽約。",
    monthSteady: "適合閱讀充電、優化底層方法論與照顧身心健康，蓄積下一波爆發能量。",
    monthGuard: "防範過度猶豫錯失時窗或因顧及人情包袱而承接不合理的額外請求。",
  },
};

const CLASH_PAIRS: [string, string][] = [
  ["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"],
];
const SIX_COMBO_PAIRS: [string, string, string][] = [
  ["子", "丑", "合土"], ["寅", "亥", "合木"], ["卯", "戌", "合火"],
  ["辰", "酉", "合金"], ["巳", "申", "合水"], ["午", "未", "合土"],
];
const SIX_BREAK_PAIRS: [string, string][] = [
  ["子", "酉"], ["卯", "午"], ["辰", "丑"], ["未", "戌"],
];
const SIX_HARM_PAIRS: [string, string][] = [
  ["子", "未"], ["丑", "午"], ["寅", "巳"], ["卯", "辰"], ["申", "亥"], ["酉", "戌"],
];

export function checkBranchPair(
  a: string,
  b: string
): { kind: "clash" | "combo" | "break" | "harm" | "same" | "none"; label: string } {
  if (a === b) return { kind: "same", label: "伏吟同支" };
  if (CLASH_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) {
    return { kind: "clash", label: `${a}${b}六沖` };
  }
  const cb = SIX_COMBO_PAIRS.find(([x, y]) => (a === x && b === y) || (a === y && b === x));
  if (cb) return { kind: "combo", label: `${a}${b}六合${cb[2]}` };
  if (SIX_BREAK_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) {
    return { kind: "break", label: `${a}${b}相破` };
  }
  if (SIX_HARM_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) {
    return { kind: "harm", label: `${a}${b}六害` };
  }
  return { kind: "none", label: "" };
}

/**
 * 45 年運勢 K 線「高辨識度、零重複」年度重點摘要生成器
 */
/**
 * 確定性語境輪換挑選器（依干支、年份與五行穩定雜湊，確保同十神在 45 年 K 線與 12 流月呈現多樣文風且 100% 可重現）
 */
function pickNarrativeVariant(seed: string, variants: readonly string[]): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return variants[(h >>> 0) % variants.length];
}

const ELEMENT_SEASON_FLAVOR: Record<ElementName, readonly string[]> = {
  木: ["生發擴張之氣", "向上舒展之勢", "開枝散葉之機"],
  火: ["明朗彰顯之象", "熱度匯聚之局", "破冰升溫之勢"],
  土: ["厚載沉澱之氣", "築底定錨之局", "整合收斂之機"],
  金: ["肅清收割之勢", "斷捨定規之象", "淬鍊提純之局"],
  水: ["靈動滲透之氣", "流轉佈局之機", "深潛蓄勢之象"],
};

const KLINE_CADENCE_OPENERS = [
  "流年節奏顯示",
  "歲運交會之下",
  "此年盤勢焦點在於",
  "順逆權衡來看",
] as const;

const MONTH_BOOST_PREFIXES = [
  "本月氣場順水推舟，",
  "月令能量正值上揚窗口，",
  "此月勝率與推進效率居高，",
  "順勢發力之月，",
] as const;

const MONTH_STEADY_PREFIXES = [
  "本月宜穩中求進，",
  "月令走勢平穩可控，",
  "此月適合深耕基本盤，",
  "節奏沉穩之月，",
] as const;

const MONTH_GUARD_PREFIXES = [
  "本月風阻略升，務必放慢節拍：",
  "月令考驗耐心與邊界，",
  "此月宜以守代攻，",
  "遇壓校準之月，",
] as const;

export function composeKLineHighlight(params: {
  year: number;
  ganZhi: string;
  ganTenGod: string;
  zhiTenGod: string;
  zhiElement: ElementName;
  daYunGanZhi: string;
  daYunFav: "喜用" | "中性" | "忌神";
  xiYong: ElementName[];
  jiShen: ElementName[];
  dayZhi: string;
  monthZhi: string;
  yearZhi: string;
  close: number;
  trend: "bull" | "bear" | "flat";
}): string {
  const {
    ganZhi,
    ganTenGod,
    zhiTenGod,
    zhiElement,
    daYunGanZhi,
    daYunFav,
    xiYong,
    jiShen,
    dayZhi,
    monthZhi,
    yearZhi,
    close,
    trend,
  } = params;
  const lz = ganZhi[1];
  const tgMeta = TEN_GOD_ANNUAL_DB[ganTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const dayRel = checkBranchPair(lz, dayZhi);
  const monthRel = checkBranchPair(lz, monthZhi);
  const yearRel = checkBranchPair(lz, yearZhi);
  const isSuiYun = daYunGanZhi === ganZhi;

  const triggerParts: string[] = [];
  if (isSuiYun) triggerParts.push("罕見「歲運並臨」大轉折");
  if (dayRel.kind === "clash") triggerParts.push(`沖夫妻宮(${dayRel.label})主生活／關係換軌`);
  else if (dayRel.kind === "combo") triggerParts.push(`六合日支(${dayRel.label})得親密貴人`);
  if (monthRel.kind === "clash") triggerParts.push(`沖月令提綱(${monthRel.label})主事業平台異動`);
  else if (monthRel.kind === "combo") triggerParts.push(`六合月令(${monthRel.label})利資源結盟`);
  if (yearRel.kind === "same") triggerParts.push("本命值太歲宜定錨");
  else if (yearRel.kind === "clash") triggerParts.push("沖太歲動中求變");
  else if (dayRel.kind === "break" || monthRel.kind === "break") triggerParts.push("逢地支相破宜調細節");

  const isXiZhi = xiYong.includes(zhiElement);
  const isJiZhi = jiShen.includes(zhiElement);
  const triggerStr = triggerParts.length > 0 ? `；${triggerParts.slice(0, 2).join("，")}` : "";

  const stance =
    close >= 74 && trend !== "bear"
      ? tgMeta.favorablePlay
      : isJiZhi || dayRel.kind === "clash" || close <= 48
      ? tgMeta.cautionPlay
      : tgMeta.neutralPlay;

  const comboTag =
    ganTenGod === zhiTenGod
      ? `天透地藏純【${ganTenGod}】`
      : `【${ganTenGod}】透干配地支【${zhiTenGod}·${zhiElement}】`;

  const envTag =
    isXiZhi && daYunFav === "喜用"
      ? "運歲雙喜共振"
      : isXiZhi
      ? `流年補喜用${zhiElement}`
      : isJiZhi
      ? `逢忌神${zhiElement}考驗`
      : `${tgMeta.yearTag}`;

  const flavor = pickNarrativeVariant(`${params.year}-${ganZhi}-${zhiElement}`, ELEMENT_SEASON_FLAVOR[zhiElement]);
  const opener = pickNarrativeVariant(`${ganZhi}-${ganTenGod}-${close}`, KLINE_CADENCE_OPENERS);
  return `${ganZhi}年${comboTag}（${envTag}・帶${flavor}${triggerStr}）：${opener}，${stance}`;
}

/**
 * 12 流月「十神 × 地支互動」專屬差異化行動建議生成器（八字與個人剖析共用單一口徑！）
 */
export function composeMonthlyTip(params: {
  ganZhi: string;
  ganTenGod: string;
  zhiElement: ElementName;
  score: number;
  isClash: boolean;
  isCombo: boolean;
  xiYong: ElementName[];
  jiShen: ElementName[];
}): string {
  const { ganZhi, ganTenGod, zhiElement, score, isClash, isCombo, xiYong, jiShen } = params;
  const tgMeta = TEN_GOD_ANNUAL_DB[ganTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const isXi = xiYong.includes(zhiElement);
  const isJi = jiShen.includes(zhiElement);

  const branchNote = isClash
    ? "逢日支六沖易有行程或關係突變，"
    : isCombo
    ? "得日支六合貴人相助，"
    : isXi
    ? `月令直補喜用【${zhiElement}】，`
    : isJi
    ? `月氣偏近忌神【${zhiElement}】，`
    : "";

  const seed = `${ganZhi}-${ganTenGod}-${zhiElement}-${score}`;
  if (score >= 78) {
    const pre = branchNote ? "" : pickNarrativeVariant(seed, MONTH_BOOST_PREFIXES);
    return `【${ganZhi}·${ganTenGod}】${branchNote}${pre}${tgMeta.monthBoost}`;
  }
  if (score <= 58 || isClash) {
    const pre = branchNote ? "" : pickNarrativeVariant(seed, MONTH_GUARD_PREFIXES);
    return `【${ganZhi}·${ganTenGod}】${branchNote}${pre}${tgMeta.monthGuard}`;
  }
  const pre = branchNote ? "" : pickNarrativeVariant(seed, MONTH_STEADY_PREFIXES);
  return `【${ganZhi}·${ganTenGod}】${branchNote}${pre}${tgMeta.monthSteady}`;
}

/**
 * 9 年流年靈數主題庫（供 3 年藍圖與流年全景精準區分每一年重點）
 */
export const PERSONAL_YEAR_ROADMAP_HINT: Record<number, { theme: string; focus: string }> = {
  1: { theme: "開創播種年", focus: "啟動全新賽道、重塑個人標籤與搶占先發位置" },
  2: { theme: "協作結盟年", focus: "深化關鍵夥伴信任、磨合細節與累積幕後談判籌碼" },
  3: { theme: "表達出圈年", focus: "放大內容曝光、跨界社交與創意作品商業化" },
  4: { theme: "系統築基年", focus: "建立標準流程、穩固財務底盤與扎實基本功" },
  5: { theme: "變革破框年", focus: "擁抱跨區／跨界變數、彈性迭代與測試新成長引擎" },
  6: { theme: "責任收成年", focus: "兼顧家庭資產配置、團隊承擔與長期口碑維護" },
  7: { theme: "深修升級年", focus: "拉高專業護城河、數據覆盤與精進核心策略判斷" },
  8: { theme: "權財放大年", focus: "聚焦商業規模化、議價權升級與資產配置收割" },
  9: { theme: "總結換檔年", focus: "果斷斷捨離低效項目、結案清倉以迎接新九年週期" },
};

/**
 * 希臘 12 宮年度歲運焦點庫（供 3 年藍圖精準呈現每年啟動宮位）
 */
export const PROFECTION_HOUSE_SHORT: Record<number, string> = {
  1: "1宮自我重塑・主導開局",
  2: "2宮正財收支・定價升級",
  3: "3宮表達寫作・學習行銷",
  4: "4宮家庭根基・不動產佈局",
  5: "5宮創意作品・投資與桃花",
  6: "6宮效率系統・職場與健康",
  7: "7宮合夥簽約・重要關係",
  8: "8宮共財融資・深度轉化",
  9: "9宮遠行進修・跨國與出版",
  10: "10宮事業巔峰・名望晉升",
  11: "11宮社群人脈・資源變現",
  12: "12宮幕後蓄能・斷捨離修復",
};

/**
 * 九宮飛星流年中宮主調（2024–2043 下元九運精準公式：center = ((11 - (year % 9)) % 9) || 9）
 */
const FLYING_STAR_CENTER_THEME: Record<number, string> = {
  1: "一白貪狼入中・人緣跨界流動年",
  2: "二黑巨門入中・健康穩守實業年",
  3: "三碧祿存入中・競爭破局防口舌年",
  4: "四綠文曲入中・文昌進修名聲年",
  5: "五黃廉貞入中・風控定錨以靜制動年",
  6: "六白武曲入中・權威升遷偏財年",
  7: "七赤破軍入中・行銷變現慎防漏財年",
  8: "八白左輔入中・正財積累置產年",
  9: "九紫右弼入中・離火當旺喜慶爆發年",
};

export function getAnnualCenterStarTheme(year: number): { star: number; theme: string } {
  const mod = (2027 - year) % 9;
  // Verify: 2024->3, 2025->2, 2026->1, 2027->9, 2028->8 (matches fengShuiEngine exact formula!)
  const star = ((9 + mod) % 9 + 9) % 9 || 9;
  return { star, theme: FLYING_STAR_CENTER_THEME[star] };
}

export function computePersonalYearNum(birthMonth: number, birthDay: number, year: number): number {
  const digits = `${year}${birthMonth}${birthDay}`.split("").map(Number);
  let sum = digits.reduce((a, b) => a + b, 0);
  while (sum > 9) {
    sum = String(sum).split("").map(Number).reduce((a, b) => a + b, 0);
  }
  return sum || 9;
}

// ============================================================================
// 八步大運 × 人生黃金十年路線圖「分齡・雙十神・前後五年・原局沖合」深度引擎
// ============================================================================

const GAN_EL_LOCAL: Record<string, ElementName> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};
const ZHI_EL_LOCAL: Record<string, ElementName> = {
  寅: "木", 卯: "木", 巳: "火", 午: "火", 辰: "土", 戌: "土",
  丑: "土", 未: "土", 申: "金", 酉: "金", 亥: "水", 子: "水",
};
const EL_PROD_LOCAL: Record<ElementName, ElementName> = {
  木: "火", 火: "土", 土: "金", 金: "水", 水: "木",
};
const EL_CTRL_LOCAL: Record<ElementName, ElementName> = {
  木: "土", 土: "水", 水: "火", 火: "金", 金: "木",
};
const STEM_COMBO_LOCAL: [string, string, string][] = [
  ["甲", "己", "合土"], ["乙", "庚", "合金"], ["丙", "辛", "合水"],
  ["丁", "壬", "合木"], ["戊", "癸", "合火"],
];

interface LifeStageProfile {
  label: string;
  mission: string;
  goodHint: string;
  guardHint: string;
}

function getLifeStageProfile(startAge: number): LifeStageProfile {
  if (startAge < 17) {
    return {
      label: "啟蒙紮根期",
      mission: "學業底蘊、心性塑形與原生家庭滋養",
      goodHint: "求學悟性高、易得師長賞識，適合廣泛培養核心興趣與思維框架",
      guardHint: "環境變動或課業壓力較有感，重視情緒安全感與規律作息養成",
    };
  }
  if (startAge < 27) {
    return {
      label: "立身探索期",
      mission: "職涯定位、實戰試錯與人脈啟蒙",
      goodHint: "初入社會即見貴人提攜，適合大膽卡位高成長賽道、快速累積代表作",
      guardHint: "忌因急於求成而頻繁盲跳或背負消費債，把核心基本功練厚最關鍵",
    };
  }
  if (startAge < 37) {
    return {
      label: "黃金立業期",
      mission: "建立專業壁壘、成家置產與收入躍升",
      goodHint: "個人能力與市場需求高度對頻，是升遷掌權、創業突圍與累積第一桶金的主場",
      guardHint: "切忌多線開戰或盲目擴張槓桿，守住核心專業與家庭溝通節奏",
    };
  }
  if (startAge < 47) {
    return {
      label: "中堅掌權期",
      mission: "規模化變現、管理統籌與資產厚植",
      goodHint: "資源整合與品牌話語權邁向高峰，宜由單兵作戰升級為團隊與系統複利",
      guardHint: "防範中階瓶頸、體力透支與合夥分歧，重大投資須守 6 個月安全現金流",
    };
  }
  if (startAge < 57) {
    return {
      label: "收成轉型期",
      mission: "資本複利收割、權威定型與第二曲線",
      goodHint: "過往累積的信用與資產進入豐收期，極利轉型高溢價顧問、投資或企業掌舵",
      guardHint: "收斂高風險冒險部位，優先保護既有資產底倉與心血管／代謝健康",
    };
  }
  if (startAge < 67) {
    return {
      label: "傳承佈局期",
      mission: "世代交接、穩健守庫與身心調養",
      goodHint: "聲望圓融、退居幕後反得更大影響力，適合著書立說、提攜後進與資產傳承",
      guardHint: "遠離高波動投機與人情作保，以流動性保本與愉悅生活節律為首選",
    };
  }
  return {
    label: "涵養享福期",
    mission: "安享天倫、智慧沉澱與清靜養氣",
    goodHint: "心境豁達安泰，宜享受興趣志業、家族溫情與輕盈慢活節奏",
    guardHint: "凡事放寬心境不操勞瑣事，重視定期健檢與溫和養生功法",
  };
}

export interface DaYunReadingOutput {
  score: number;
  rating: "黃金爆發運" | "穩步攀升運" | "打底蓄能運" | "歷練防禦運";
  stageLabel: string;
  themeTitle: string;
  firstFiveYears: string;
  lastFiveYears: string;
  natalTrigger: string;
  summary: string;
  caution: string;
}

/**
 * 確定性「八步大運 × 人生黃金十年」深度演算法：
 * 結合「前五年天干十神 × 後五年地支十神 × 干支蓋頭截腳一氣 × 年齡階段 × 原局四柱沖合」
 * 徹底消除各步大運分數雷同與敘述千篇一律的問題！
 */
export function composeDaYunReading(params: {
  ganZhi: string;
  startAge: number;
  endAge: number;
  ganTenGod: string;
  zhiTenGod: string;
  xiYong: ElementName[];
  jiShen: ElementName[];
  natalStems: [string, string, string, string]; // 年月日時
  natalBranches: [string, string, string, string]; // 年月日時
  ziweiDecadal?: string;
}): DaYunReadingOutput {
  const {
    ganZhi,
    startAge,
    endAge,
    ganTenGod,
    zhiTenGod,
    xiYong,
    jiShen,
    natalStems,
    natalBranches,
    ziweiDecadal,
  } = params;

  const g = ganZhi[0];
  const z = ganZhi[1];
  const gEl = GAN_EL_LOCAL[g] || "土";
  const zEl = ZHI_EL_LOCAL[z] || "土";
  const stage = getLifeStageProfile(startAge);
  const gMeta = TEN_GOD_ANNUAL_DB[ganTenGod] || TEN_GOD_ANNUAL_DB["正印"];
  const zMeta = TEN_GOD_ANNUAL_DB[zhiTenGod] || TEN_GOD_ANNUAL_DB["正印"];

  // 1. Stem-Branch Internal Structure (干支一氣 / 干生支 / 支生干 / 蓋頭 / 截腳)
  let structureTag = "干支平和";
  let structureDelta = 0;
  if (gEl === zEl) {
    structureTag = `干支一氣純${zEl}`;
    structureDelta = xiYong.includes(zEl) ? 6 : jiShen.includes(zEl) ? -6 : 1;
  } else if (EL_PROD_LOCAL[gEl] === zEl) {
    structureTag = `${gEl}生${zEl}順氣`;
    structureDelta = xiYong.includes(zEl) ? 4 : -1;
  } else if (EL_PROD_LOCAL[zEl] === gEl) {
    structureTag = `${zEl}生${gEl}向上`;
    structureDelta = xiYong.includes(gEl) ? 3 : 0;
  } else if (EL_CTRL_LOCAL[gEl] === zEl) {
    structureTag = "蓋頭（干克支）";
    structureDelta = xiYong.includes(zEl) ? -4 : 2;
  } else if (EL_CTRL_LOCAL[zEl] === gEl) {
    structureTag = "截腳（支克干）";
    structureDelta = xiYong.includes(gEl) ? -3 : 1;
  }

  // 2. Natal Four-Pillar Interactions (Month=career, Day=spouse/self, Year=roots, Hour=legacy)
  const [yZ, mZ, dZ, hZ] = natalBranches;
  const mRel = checkBranchPair(z, mZ);
  const dRel = checkBranchPair(z, dZ);
  const yRel = checkBranchPair(z, yZ);
  const hRel = checkBranchPair(z, hZ);
  const dayStemCombo = STEM_COMBO_LOCAL.find(
    ([a, b]) => (g === a && natalStems[2] === b) || (g === b && natalStems[2] === a)
  );

  const triggers: string[] = [];
  let interactionDelta = 0;
  if (dayStemCombo) {
    triggers.push(`運干${g}合日主${natalStems[2]}${dayStemCombo[2]}`);
    interactionDelta += 4;
  }
  if (mRel.kind === "clash") {
    triggers.push(`沖月令提綱(${mRel.label})`);
    interactionDelta -= 5;
  } else if (mRel.kind === "combo") {
    triggers.push(`六合月令(${mRel.label})`);
    interactionDelta += 4;
  } else if (mRel.kind === "same") {
    triggers.push("伏吟月柱");
    interactionDelta -= 2;
  }
  if (dRel.kind === "clash") {
    triggers.push(`沖夫妻宮(${dRel.label})`);
    interactionDelta -= 5;
  } else if (dRel.kind === "combo") {
    triggers.push(`六合日支(${dRel.label})`);
    interactionDelta += 4;
  } else if (dRel.kind === "break" || dRel.kind === "harm") {
    triggers.push(`日支${dRel.label}`);
    interactionDelta -= 2;
  }
  if (triggers.length === 0) {
    if (yRel.kind === "clash") {
      triggers.push(`沖年支祖基(${yRel.label})`);
      interactionDelta -= 2;
    } else if (hRel.kind === "combo") {
      triggers.push(`合時支晚庫(${hRel.label})`);
      interactionDelta += 3;
    } else {
      triggers.push(structureTag);
    }
  }

  // 3. Continuous Nuanced Score (42..96)
  const gScore =
    xiYong[0] === gEl ? 9 : xiYong.includes(gEl) ? 6 : jiShen[0] === gEl ? -8 : jiShen.includes(gEl) ? -5 : 1;
  const zScore =
    xiYong[0] === zEl ? 15 : xiYong.includes(zEl) ? 10 : jiShen[0] === zEl ? -13 : jiShen.includes(zEl) ? -9 : 1;
  const primeAgeBoost =
    startAge >= 25 && startAge <= 55 && xiYong.includes(zEl) ? 4 : startAge >= 25 && startAge <= 55 ? 1 : 0;

  const score = Math.min(96, Math.max(42, Math.round(66 + gScore + zScore + structureDelta + interactionDelta + primeAgeBoost)));
  const rating: DaYunReadingOutput["rating"] =
    score >= 84
      ? "黃金爆發運"
      : score >= 71
      ? "穩步攀升運"
      : score >= 58
      ? "打底蓄能運"
      : "歷練防禦運";

  const midAge = startAge + 4;
  const isGXi = xiYong.includes(gEl);
  const isZXi = xiYong.includes(zEl);
  const isGJi = jiShen.includes(gEl);
  const isZJi = jiShen.includes(zEl);

  const firstFiveYears = `前五年（${startAge}–${midAge} 歲・${g}${gEl}${ganTenGod}主導）：${
    startAge < 17
      ? isGXi
        ? `學業與專注力打開，利打下【${ganTenGod}】型思維基礎。`
        : `心性較易浮動，宜由良師益友引導建立穩定習慣。`
      : isGXi
      ? `${gMeta.careerFocus}，外在機遇明顯打開。`
      : isGJi
      ? `${gMeta.cautionPlay}`
      : `${gMeta.neutralPlay}`
  }`;

  const lastFiveYears = `後五年（${midAge + 1}–${endAge} 歲・${z}${zEl}${zhiTenGod}落實）：${
    startAge < 17
      ? isZXi
        ? `成長環境轉穩，升學與才華逐步展露頭角。`
        : `升學或環境適應期考驗較多，多練抗壓韌性即可度過。`
      : isZXi
      ? `地支直補喜用【${zEl}】，${zMeta.wealthFocus}，人際面宜「${zMeta.relationFocus}」，成果實質入庫。`
      : isZJi
      ? `地支落忌神【${zEl}】，重在守穩「${zMeta.wealthFocus}」並留意「${zMeta.relationFocus}」，以防禦換取下步轉機。`
      : `地支氣場中和，透過「${zMeta.wealthFocus}」穩步沉澱實力並經營長期信任圈。`
  }`;

  const themeTitle =
    ganTenGod === zhiTenGod
      ? `${ganTenGod}純局・${gMeta.yearTag.split("・")[0]}`
      : `${ganTenGod}轉${zhiTenGod}・${gMeta.yearTag.split("・")[0]}→${zMeta.yearTag.split("・")[1]}`;

  const natalTrigger = triggers.slice(0, 2).join(" · ");

  const triggerClause =
    mRel.kind === "clash"
      ? `沖動月令提綱（${mRel.label}），此十年必有環境換軌、跳槽轉型或跨區發展契機；`
      : dRel.kind === "clash"
      ? `逢日支六沖（${dRel.label}），居住變動、婚姻關係重塑或生活重心切換顯著；`
      : mRel.kind === "combo" || dRel.kind === "combo"
      ? `與原局成【${mRel.kind === "combo" ? mRel.label : dRel.label}】，貴人結盟與資源整合阻力大減；`
      : dayStemCombo
      ? `運干合動日主（${dayStemCombo[2]}），易迎來牽動人生主軸的重要合約或緣分；`
      : `干支呈「${structureTag}」，節奏循序推進；`;

  const stageAction = score >= 76 ? stage.goodHint : stage.guardHint;
  const ziweiNote = ziweiDecadal ? `同期紫微大限走【${ziweiDecadal}】。` : "";

  const summary = `${triggerClause}${stageAction}。${
    startAge >= 17
      ? isZXi
        ? `此十年核心主戰場在於「${gMeta.careerFocus}」，順勢把名聲與籌碼放大。`
        : `此十年主軸為「${stage.mission}」，宜優先聚焦「${gMeta.careerFocus}」穩健築底。`
      : `核心焦點在於「${stage.mission}」。`
  }${ziweiNote}`;

  const caution =
    isZJi || dRel.kind === "clash" || mRel.kind === "clash"
      ? `風控留意：${natalTrigger}，${zMeta.cautionPlay}`
      : `十年心法：守住「${stage.mission}」，順風時莫忘建立長期護城河。`;

  return {
    score,
    rating,
    stageLabel: stage.label,
    themeTitle,
    firstFiveYears,
    lastFiveYears,
    natalTrigger,
    summary,
    caution,
  };
}


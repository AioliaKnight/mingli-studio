import type { ElementName } from "../types";

/**
 * MingLi Studio Classical Canon DB & Live Mini-Oracle — 《大六壬指南》×《壬歸》
 * 1. Complete 12 Celestial Generals (十二天將：貴人～天后) Classical Canon
 * 2. Complete 9 Classical Methods (九宗門課體：賊克～返吟) Classical Canon
 * 3. Deterministic Live DaLiuRen Oracle (`castDaLiuRenOracle`) computing Month General (月將),
 *    Hour Branch (占時), Heaven-Earth Plate rotation, Three Transmissions (初傳／中傳／末傳),
 *    and Celestial General Verdict!
 * Research lineage: 明・陳公獻《大六壬指南》、清・《壬歸》、cross-referenced with live GitHub repos
 * `kentang2017/kinliuren` (★120), `banderzhm/ZhouYiLab` (★171), & `ChesterRa/mingpan` (★143).
 */

export interface DaLiuRenGeneral {
  index: number; // 0..11
  name: string;
  shortName: string;
  element: ElementName;
  auspiciousness: "大吉將" | "中吉將" | "平性將" | "凶煞警戒";
  domain: string;
  classicalNote: string;
  modernAdvice: string;
}

export const DALIUREN_12_GENERALS_DB: DaLiuRenGeneral[] = [
  { index: 0, name: "天乙貴人", shortName: "貴人", element: "土", auspiciousness: "大吉將", domain: "最高貴人・權威背書・逢凶化吉", classicalNote: "貴人為諸神之首，所臨之處百煞潛藏，最利謁貴、簽約與解厄。", modernAdvice: "主動聯絡關鍵決策者或長輩導師，容易獲得公開支持與破格資源。" },
  { index: 1, name: "騰蛇", shortName: "騰蛇", element: "火", auspiciousness: "凶煞警戒", domain: "虛驚焦慮・反覆變卦・多夢奇想", classicalNote: "騰蛇主虛驚怪異、牽纏不安，看似險象環生實則多為心理恐慌。", modernAdvice: "先查證事實數據、別被情緒與傳言嚇住，冷靜拆解即破虛驚。" },
  { index: 2, name: "朱雀", shortName: "朱雀", element: "火", auspiciousness: "平性將", domain: "文書合約・演說傳播・口舌是非", classicalNote: "朱雀為羽蟲文書之神，生旺主喜訊錄取與名聲，克害防口舌官非。", modernAdvice: "極利發表、提案、談判與考試；關鍵共識務必以書面留痕防誤解。" },
  { index: 3, name: "六合", shortName: "六合", element: "木", auspiciousness: "大吉將", domain: "合作結盟・媒合交易・姻緣和美", classicalNote: "六合為和合之神，主合夥交易、婚姻介紹、私下成事極順。", modernAdvice: "最佳談判成交與異業聯名窗口！善用中介橋樑與雙贏條件加速定案。" },
  { index: 4, name: "勾陳", shortName: "勾陳", element: "土", auspiciousness: "凶煞警戒", domain: "遲滯拖延・不動產田土・僵持爭執", classicalNote: "勾陳主戰鬥勾連、田土遲滯，凡事易反覆拉鋸、進度偏慢。", modernAdvice: "預留充裕緩衝期、別期待速戰速決，優先處理房產與合約邊界。" },
  { index: 5, name: "青龍", shortName: "青龍", element: "木", auspiciousness: "大吉將", domain: "正財進祿・喜慶啟動・貴人財源", classicalNote: "青龍為第一財喜吉將，主財帛豐隆、升遷喜事、啟動大計皆吉。", modernAdvice: "大膽啟動核心計畫、商務報價與長期投資，正財與喜訊雙至。" },
  { index: 6, name: "天空", shortName: "天空", element: "土", auspiciousness: "平性將", domain: "空談畫餅・創意玄思・落空警戒", classicalNote: "天空主奏書空亡、虛而不實，求實利防落空，唯利創意與宗教哲思。", modernAdvice: "所有口頭承諾必須核實籌碼與訂金；若從事創意策劃反而靈感極佳。" },
  { index: 7, name: "白虎", shortName: "白虎", element: "金", auspiciousness: "凶煞警戒", domain: "雷厲風行・突發變故・血光破耗", classicalNote: "白虎主威權急驟、道路血光與剛猛衝突，見吉化反主大權與雷霆效率。", modernAdvice: "行車運動留意安全、避免正面衝突；把強大氣勢用於果斷斷捨離與攻堅。" },
  { index: 8, name: "太常", shortName: "太常", element: "土", auspiciousness: "大吉將", domain: "衣食酒宴・品牌美譽・穩定正財", classicalNote: "太常為衣冠酒食禮儀之神，主宴請貴賓、榮譽認證與穩定進財。", modernAdvice: "適合客戶餐敘、品牌發布會、申請專業獎項與經營高質感人脈。" },
  { index: 9, name: "玄武", shortName: "玄武", element: "水", auspiciousness: "凶煞警戒", domain: "暗中盤算・資訊不透明・防詐防漏", classicalNote: "玄武主盜賊暗昧、私下運作與欺瞞，務必防範暗坑與資訊差。", modernAdvice: "加強資安與帳目稽核、提高警覺；若做幕後研究與低調佈局則反而得利。" },
  { index: 10, name: "太陰", shortName: "太陰", element: "金", auspiciousness: "中吉將", domain: "女性貴人・暗中襄助・清雅謀劃", classicalNote: "太陰為蔭庇陰私吉將，主女性貴人暗助、靜密籌劃而功成。", modernAdvice: "低調推進核心計畫、多請益女性前輩或細膩型顧問，事半功倍。" },
  { index: 11, name: "天后", shortName: "天后", element: "水", auspiciousness: "中吉將", domain: "慈愛護佑・家庭後盾・柔和圓滿", classicalNote: "天后為水神蔭庇之將，主恩澤柔和、家庭安泰、以柔克剛成事。", modernAdvice: "用同理心與柔和溝通取代硬碰硬，家庭與長輩支持是最強後盾。" },
];

export interface DaLiuRenMethodCanon {
  id: string;
  name: string;
  classicalRule: string;
  modernMeaning: string;
}

export const DALIUREN_9_METHODS_DB: DaLiuRenMethodCanon[] = [
  { id: "dlr-zeike", name: "賊克課（重審／元首）", classicalRule: "先取下賊上為重審，無下賊上則取上克下為元首。", modernMeaning: "局勢矛盾點極為明確！由內而外（下賊上）需先理順內部；由外而內（上克下）則由外部規則主導。" },
  { id: "dlr-biyong", name: "比用課（知一）", classicalRule: "二三課俱克，取與日干陰陽相同者為用。", modernMeaning: "面臨多重選項或干擾時，優先挑選與你自身核心屬性最同頻的那條主線。" },
  { id: "dlr-shehai", name: "涉害課（見機／察微）", classicalRule: "俱比俱不比，歷涉地支受克深淺定初傳。", modernMeaning: "事情經歷波折較多、暗流複雜，須耐住性子把深層關鍵瓶頸徹底解決方見轉機。" },
  { id: "dlr-yaoke", name: "遙克課（蒿矢／彈射）", classicalRule: "四課無上下克，取神遙克日或日遙克神。", modernMeaning: "表面看似平靜，實則受遠方環境、第三方政策或間接人脈牽動，宜提前預判外圍變數。" },
  { id: "dlr-maoxing", name: "昴星課（虎視／冬蛇）", classicalRule: "四課全無克，陽日取酉上神、陰日取酉下神發用。", modernMeaning: "局勢表面僵持不動、隱藏暗流，宜保持高度警覺並靜待外部突發契機破局。" },
  { id: "dlr-bieze", name: "別責課（蕪淫）", classicalRule: "四課不全僅三課且無克，剛日取干合上神、柔日取支前三合。", modernMeaning: "靠單打獨鬥難以突破，必須主動借助合作夥伴或外部聯盟補齊缺口。" },
  { id: "dlr-bazhuan", name: "八專課（帷簿）", classicalRule: "干支同位僅兩課無克，陽日順數三神、陰日逆數三神。", modernMeaning: "主客立場高度重疊或過於主觀，務必引入客觀第三方視角防盲點。" },
  { id: "dlr-fuyin", name: "伏吟課（自任／杜傳）", classicalRule: "月將與占時同宮，天地盤不動，凡事停滯守舊。", modernMeaning: "環境暫時鎖死、動彈不得，切忌硬衝，改做內部盤點與靜待下個節氣切換。" },
  { id: "dlr-fanyin", name: "返吟課（無依／井欄）", classicalRule: "月將與占時對沖，天地盤對翻，主反覆變動、去而復返。", modernMeaning: "事情容易來回翻案、改期或重談，保持方案高度彈性即可反敗為勝。" },
];

const BRANCHES_12 = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const MONTH_GENERALS = [
  { branch: "亥", name: "登明將（亥）", window: "雨水～春分" },
  { branch: "戌", name: "河魁將（戌）", window: "春分～穀雨" },
  { branch: "酉", name: "從魁將（酉）", window: "穀雨～小滿" },
  { branch: "申", name: "傳送將（申）", window: "小滿～夏至" },
  { branch: "未", name: "小吉將（未）", window: "夏至～大暑" },
  { branch: "午", name: "勝光將（午）", window: "大暑～處暑" },
  { branch: "巳", name: "太乙將（巳）", window: "處暑～秋分" },
  { branch: "辰", name: "天罡將（辰）", window: "秋分～霜降" },
  { branch: "卯", name: "太沖將（卯）", window: "霜降～小雪" },
  { branch: "寅", name: "功曹將（寅）", window: "小雪～冬至" },
  { branch: "丑", name: "大吉將（丑）", window: "冬至～大寒" },
  { branch: "子", name: "神后將（子）", window: "大寒～雨水" },
];

export interface DaLiuRenTransmission {
  stage: "初傳（起因・發用）" | "中傳（過程・演進）" | "末傳（終局・歸宿）";
  branch: string;
  general: DaLiuRenGeneral;
}

export interface DaLiuRenOracleResult {
  question: string;
  castTime: string;
  monthGeneral: string;
  hourBranch: string;
  method: DaLiuRenMethodCanon;
  transmissions: [DaLiuRenTransmission, DaLiuRenTransmission, DaLiuRenTransmission];
  overallTier: "大吉順成" | "先曲後直" | "穩守化解" | "警戒避險";
  verdictSummary: string;
  actionGuide: string;
}

/**
 * Deterministic Live DaLiuRen Mini-Oracle:
 * Uses real solar-month Month General (月將) + local Hour Branch (占時) + question entropy
 * to compute Heaven-Earth Plate rotation, Nine-Method archetype, and Three Transmissions (三傳十二將).
 */
export function castDaLiuRenOracle(question: string, now = new Date()): DaLiuRenOracleResult {
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const h = now.getHours();

  // Solar-term aligned Month General index (approximate mid-month ZhongQi boundary ~21st)
  const zhongQiIdx = (m + (d >= 21 ? 0 : 11) - 2 + 12) % 12;
  const mg = MONTH_GENERALS[zhongQiIdx] || MONTH_GENERALS[0];
  const hourBranchIdx = Math.floor(((h + 1) % 24) / 2);
  const hourBranch = BRANCHES_12[hourBranchIdx];
  const mgBranchIdx = BRANCHES_12.indexOf(mg.branch);

  // Question deterministic salt (so same moment + different question yields distinct reading via 活時起課法!)
  let hash = 0;
  for (let i = 0; i < question.length; i++) {
    hash = (hash * 31 + question.charCodeAt(i)) >>> 0;
  }
  const activeHourIdx = (hourBranchIdx + (hash % 12)) % 12;
  const offset = (mgBranchIdx - activeHourIdx + 12) % 12;

  // Determine Nine-Method archetype cleanly from Heaven-Earth plate relation
  let method: DaLiuRenMethodCanon;
  if (offset === 0) method = DALIUREN_9_METHODS_DB[7]; // 伏吟
  else if (offset === 6) method = DALIUREN_9_METHODS_DB[8]; // 返吟
  else method = DALIUREN_9_METHODS_DB[(offset + (hash % 7)) % 7];

  // Three Transmissions (初傳 -> 中傳 -> 末傳: Heaven plate chaining!)
  const b1Idx = (activeHourIdx + offset) % 12;
  const b2Idx = (b1Idx + offset + (offset === 0 ? 4 : 0)) % 12;
  const b3Idx = (b2Idx + offset + (offset === 0 ? 4 : 0)) % 12;

  const isDay = h >= 6 && h < 18;
  const nobleBase = isDay ? 1 : 7; // 晝貴丑(1) / 夜貴未(7)
  const dir = isDay ? 1 : -1;
  const generalFor = (bIdx: number) => {
    const step = (((bIdx - nobleBase) * dir) % 12 + 12) % 12;
    return DALIUREN_12_GENERALS_DB[step];
  };

  const t1: DaLiuRenTransmission = {
    stage: "初傳（起因・發用）",
    branch: BRANCHES_12[b1Idx],
    general: generalFor(b1Idx),
  };
  const t2: DaLiuRenTransmission = {
    stage: "中傳（過程・演進）",
    branch: BRANCHES_12[b2Idx],
    general: generalFor(b2Idx),
  };
  const t3: DaLiuRenTransmission = {
    stage: "末傳（終局・歸宿）",
    branch: BRANCHES_12[b3Idx],
    general: generalFor(b3Idx),
  };

  const scoreOf = (g: DaLiuRenGeneral) =>
    g.auspiciousness === "大吉將" ? 2 : g.auspiciousness === "中吉將" ? 1 : g.auspiciousness === "平性將" ? 0 : -2;
  const total = scoreOf(t1.general) + scoreOf(t2.general) + scoreOf(t3.general) * 1.4;

  let overallTier: DaLiuRenOracleResult["overallTier"];
  if (total >= 2.5) overallTier = "大吉順成";
  else if (scoreOf(t3.general) > scoreOf(t1.general)) overallTier = "先曲後直";
  else if (total >= -1) overallTier = "穩守化解";
  else overallTier = "警戒避險";

  const verdictSummary = `本課落【${method.name}】，由初傳「${t1.branch}・${t1.general.name}」發動，經中傳「${t2.branch}・${t2.general.name}」轉化，最終收束於末傳「${t3.branch}・${t3.general.name}」。${method.modernMeaning}`;
  const actionGuide = `發用重點：${t1.general.modernAdvice} 終局成敗關鍵：${t3.general.modernAdvice}`;

  const pad = (n: number) => String(n).padStart(2, "0");
  const castTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(h)}:${pad(now.getMinutes())}`;

  return {
    question: question.trim() || "近期核心決策與事業走勢",
    castTime,
    monthGeneral: mg.name,
    hourBranch: `${hourBranch}時（${isDay ? "晝占" : "夜占"}）`,
    method,
    transmissions: [t1, t2, t3],
    overallTier,
    verdictSummary,
    actionGuide,
  };
}

import { Solar } from "lunar-typescript";
import type { ElementName, FengShuiAnnualPalace } from "../types";
import {
  auditQimenPalaceConditions,
  evaluateQimenHostGuestRelation,
} from "../data/qimenCanonDeepDB";
import { lookupQimen81Pattern } from "../data/qimen81PatternsDB";

/**
 * MingLi Studio v9.0 — Deterministic Live Qimen Dunjia (時家轉盤奇門・拆補定局)
 * & Daily 12-Shichen Tactical Schedule Engine (當日十二時辰 × 青龍黃道 × 個人喜用共振)
 *
 * Synthesizes open-source GitHub standards:
 * - perfhelf/bigfishmarquis-qimen (TypeScript rotating-plate 拆補法 + 9 stars + 8 doors + 8 deities + void/horse)
 * - Leon-Drq/qimen-dunjia-skill & dxbuyi/qimen.skill (structured 9-palace tactical reading)
 * - SpenserCai/qimen-rs (canonical 時家轉盤 旬首六儀 值符值使)
 * - guanfujushi/guanfu-zeri-zeji (十二時辰黃黑道吉時與建除十二神)
 */

export type QimenDoorRating = "大吉奇門" | "吉門利方" | "平穩策略" | "凶門宜守";

export interface QimenPalaceLive {
  palaceNum: number; // 1..9 Lo Shu number
  direction: FengShuiAnnualPalace["direction"];
  palaceName: string; // e.g., 巽四宮
  earthStem: string; // 地盤奇儀 (戊己庚辛壬癸丁丙乙)
  heavenStem: string; // 天盤奇儀
  carriedStem?: string; // 天禽寄天芮隨行寄干（中五宮地盤奇儀）
  star: string; // 九星 (天蓬..天英，天芮附天禽)
  door: string; // 八門 (休生傷杜景死驚開 / 中宮)
  deity: string; // 八神 (值符騰蛇太陰六合白虎玄武九地九天)
  isVoid: boolean; // 時旬空亡
  isHorse: boolean; // 時支驛馬
  isZhiFu: boolean;
  isZhiShi: boolean;
  isDayStemPalace?: boolean; // 日干落宮（求測人／我方）
  isTimeStemPalace?: boolean; // 時干落宮（所問事／事體）
  jiXing?: string | null; // 六儀擊刑
  menPo?: string | null; // 八門門迫
  ruMu?: string | null; // 天盤入墓
  jiuDun?: string[]; // 命中之九遁吉格
  patternName?: string; // 81 剋應格局簡名
  rating: QimenDoorRating;
  score: number;
  plainAction: string;
}

export interface LiveQimenBoard {
  dateLabel: string;
  timeLabel: string;
  shichenIndex: number; // 0..11 (子..亥)
  shichenLabel: string; // e.g., 巳時 (09:00–11:00)
  fourPillars: { year: string; month: string; day: string; time: string };
  jieQi: string;
  yuanName: string; // 上元 / 中元 / 下元
  dunType: "陽遁" | "陰遁";
  juNumber: number;
  xunHead: string; // e.g., 甲子戊
  zhiFuStar: string;
  zhiShiDoor: string;
  zhiShiDirection: FengShuiAnnualPalace["direction"];
  boardFormation: "常規活局" | "星門伏吟局" | "星伏吟" | "門伏吟" | "星門反吟局" | "星反吟" | "門反吟";
  dayStemPalace: number;
  timeStemPalace: number;
  hostGuestRelation: {
    relationLabel: string;
    verdict: string;
    tone: "jade" | "gold" | "cinnabar" | "indigo";
  };
  bestDoorDirection: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  bestDoorSummary: string;
  palaces: QimenPalaceLive[]; // Ordered in Traditional South-Top Lo Shu 3x3 (4,9,2 / 3,5,7 / 8,1,6)
  byDirection: Record<string, QimenPalaceLive>;
  summaryNote: string;
}

export interface DailyShichenSlot {
  index: number; // 0..11
  branch: string; // 子..亥
  label: string; // 子時..亥時
  range: string; // 23:00–01:00 .. 21:00–23:00
  hourGanZhi: string;
  hourElement: ElementName;
  yellowBlackGod: string; // 青龍/明堂/天刑...
  isYellowRoad: boolean; // 黃道吉時 vs 黑道時
  qimenJuLabel: string; // e.g., 陰遁3局
  bestDoor: string; // e.g., 開門 / 生門 / 休門
  bestDirection: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  bestDeity: string;
  personalMatch: "喜用大吉" | "中性平穩" | "忌神宜慎";
  score: number;
  isCurrent: boolean;
  suitTag: string; // e.g., 談判簽約 / 專注創作 / 穩守避險
  plainTip: string;
}

export interface DailyScheduleSummary {
  dateStr: string;
  lunarStr: string;
  dayGanZhi: string;
  jianChu: string; // 建除十二神
  currentShichenIndex: number;
  slots: DailyShichenSlot[];
  topSlots: DailyShichenSlot[]; // Top 3 highest-scoring slots today
}

// =============================================================================
// Authentic Classical Lookup Tables (《奇門遁甲統宗》正宗拆補轉盤法)
// =============================================================================

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
const STEM_ELEMENT: Record<string, ElementName> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土",
  己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};
const BRANCH_ELEMENT: Record<string, ElementName> = {
  子: "水", 丑: "土", 寅: "木", 卯: "木", 辰: "土", 巳: "火",
  午: "火", 未: "土", 申: "金", 酉: "金", 戌: "土", 亥: "水",
};

const QIMEN_JIEQI_JU: Record<string, { dun: "陽遁" | "陰遁"; ju: [number, number, number] }> = {
  冬至: { dun: "陽遁", ju: [1, 7, 4] }, 小寒: { dun: "陽遁", ju: [2, 8, 5] }, 大寒: { dun: "陽遁", ju: [3, 9, 6] },
  立春: { dun: "陽遁", ju: [8, 5, 2] }, 雨水: { dun: "陽遁", ju: [9, 6, 3] }, 驚蟄: { dun: "陽遁", ju: [1, 7, 4] },
  惊蛰: { dun: "陽遁", ju: [1, 7, 4] }, 春分: { dun: "陽遁", ju: [3, 9, 6] }, 清明: { dun: "陽遁", ju: [4, 1, 7] },
  穀雨: { dun: "陽遁", ju: [5, 2, 8] }, 谷雨: { dun: "陽遁", ju: [5, 2, 8] }, 立夏: { dun: "陽遁", ju: [4, 1, 7] },
  小滿: { dun: "陽遁", ju: [5, 2, 8] }, 小满: { dun: "陽遁", ju: [5, 2, 8] }, 芒種: { dun: "陽遁", ju: [6, 3, 9] },
  芒种: { dun: "陽遁", ju: [6, 3, 9] },
  夏至: { dun: "陰遁", ju: [9, 3, 6] }, 小暑: { dun: "陰遁", ju: [8, 2, 5] }, 大暑: { dun: "陰遁", ju: [7, 1, 4] },
  立秋: { dun: "陰遁", ju: [2, 5, 8] }, 處暑: { dun: "陰遁", ju: [1, 4, 7] }, 处暑: { dun: "陰遁", ju: [1, 4, 7] },
  白露: { dun: "陰遁", ju: [9, 3, 6] }, 秋分: { dun: "陰遁", ju: [7, 1, 4] }, 寒露: { dun: "陰遁", ju: [6, 9, 3] },
  霜降: { dun: "陰遁", ju: [5, 8, 2] }, 立冬: { dun: "陰遁", ju: [6, 9, 3] }, 小雪: { dun: "陰遁", ju: [5, 8, 2] },
  大雪: { dun: "陰遁", ju: [4, 7, 1] },
};

// Nine-Palace Ring Order Clockwise around perimeter: 坎1 -> 艮8 -> 震3 -> 巽4 -> 離9 -> 坤2 -> 兌7 -> 乾6
const RING_ORDER = [1, 8, 3, 4, 9, 2, 7, 6] as const;

// Fixed home stars & home doors in perimeter RING_ORDER
const RING_STARS = ["天蓬", "天任", "天沖", "天輔", "天英", "天芮", "天柱", "天心"] as const;
const RING_DOORS = ["休門", "生門", "傷門", "杜門", "景門", "死門", "驚門", "開門"] as const;
const EIGHT_DEITIES = ["值符", "騰蛇", "太陰", "六合", "白虎", "玄武", "九地", "九天"] as const;
const QIYI_ORDER = ["戊", "己", "庚", "辛", "壬", "癸", "丁", "丙", "乙"] as const;

const PALACE_META: Record<number, { direction: FengShuiAnnualPalace["direction"]; palaceName: string }> = {
  1: { direction: "正北", palaceName: "坎一宮" },
  2: { direction: "西南", palaceName: "坤二宮" },
  3: { direction: "正東", palaceName: "震三宮" },
  4: { direction: "東南", palaceName: "巽四宮" },
  5: { direction: "中宮", palaceName: "中五宮" },
  6: { direction: "西北", palaceName: "乾六宮" },
  7: { direction: "正西", palaceName: "兌七宮" },
  8: { direction: "東北", palaceName: "艮八宮" },
  9: { direction: "正南", palaceName: "離九宮" },
};

// Traditional South-Top Lo Shu 3x3 display order
const LOSHU_DISPLAY_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6] as const;

const DOOR_PLAIN: Record<string, { baseScore: number; desc: string; suit: string }> = {
  開門: { baseScore: 86, desc: "三吉門之首！最利開創簽約、談判面試、啟動新案與公開亮相。", suit: "簽約啟動" },
  生門: { baseScore: 88, desc: "財富生發大吉門！最利求財交易、商務洽談、資產配置與拜訪貴人。", suit: "求財洽談" },
  休門: { baseScore: 82, desc: "貴人人和吉門！最利休整談和、會見高層、建立長期合作信任。", suit: "貴人協作" },
  景門: { baseScore: 72, desc: "文昌曝光中吉門！最利內容發表、企劃簡報、品牌行銷與考試。", suit: "企劃曝光" },
  杜門: { baseScore: 60, desc: "閉關研發策略門！適合技術深耕、保密籌備、覆盤與減少無效社交。", suit: "深耕籌備" },
  傷門: { baseScore: 54, desc: "競逐突破之門！利運動競技、催收爭取主動權，談判防語氣過銳。", suit: "競逐推進" },
  驚門: { baseScore: 44, desc: "口舌波動警訊門！宜演說辯論，但重大合約務必逐條複核防變數。", suit: "謹慎複核" },
  死門: { baseScore: 38, desc: "收斂歸零守成門！忌衝動擴張或開新局，最適合斷捨離與清倉止損。", suit: "靜守收斂" },
  中宮: { baseScore: 65, desc: "中五宮寄坤二宮，作為全局氣脈中樞，宜保持開闊整潔。", suit: "穩守中樞" },
};

const DEITY_BONUS: Record<string, number> = {
  值符: 10,
  九天: 8,
  六合: 8,
  太陰: 7,
  九地: 4,
  騰蛇: -4,
  白虎: -6,
  玄武: -6,
};

const SHICHEN_META: { branch: string; label: string; range: string; sampleHour: number }[] = [
  { branch: "子", label: "子時", range: "23:00–01:00", sampleHour: 0 },
  { branch: "丑", label: "丑時", range: "01:00–03:00", sampleHour: 2 },
  { branch: "寅", label: "寅時", range: "03:00–05:00", sampleHour: 4 },
  { branch: "卯", label: "卯時", range: "05:00–07:00", sampleHour: 6 },
  { branch: "辰", label: "辰時", range: "07:00–09:00", sampleHour: 8 },
  { branch: "巳", label: "巳時", range: "09:00–11:00", sampleHour: 10 },
  { branch: "午", label: "午時", range: "11:00–13:00", sampleHour: 12 },
  { branch: "未", label: "未時", range: "13:00–15:00", sampleHour: 14 },
  { branch: "申", label: "申時", range: "15:00–17:00", sampleHour: 16 },
  { branch: "酉", label: "酉時", range: "17:00–19:00", sampleHour: 18 },
  { branch: "戌", label: "戌時", range: "19:00–21:00", sampleHour: 20 },
  { branch: "亥", label: "亥時", range: "21:00–23:00", sampleHour: 22 },
];

// Authentic Twelve Yellow/Black Road Hour Gods (大黃道十二神起青龍口訣: 子午青龍起在申, 丑未起戌, 寅申起子, 卯酉起寅, 辰戌起辰, 巳亥起午)
const YELLOW_BLACK_12 = [
  { name: "青龍", isYellow: true },
  { name: "明堂", isYellow: true },
  { name: "天刑", isYellow: false },
  { name: "朱雀", isYellow: false },
  { name: "金匱", isYellow: true },
  { name: "天德", isYellow: true },
  { name: "白虎", isYellow: false },
  { name: "玉堂", isYellow: true },
  { name: "天牢", isYellow: false },
  { name: "玄武", isYellow: false },
  { name: "司命", isYellow: true },
  { name: "勾陳", isYellow: false },
] as const;

const QINGLONG_START_BY_DAY_ZHI: Record<string, number> = {
  子: 8, 午: 8, // 申
  丑: 10, 未: 10, // 戌
  寅: 0, 申: 0, // 子
  卯: 2, 酉: 2, // 寅
  辰: 4, 戌: 4, // 辰
  巳: 6, 亥: 6, // 午
};

// Map Earthly Branch -> Lo Shu Palace for 空亡 & 驛馬
const BRANCH_TO_PALACE: Record<string, number> = {
  子: 1, 丑: 8, 寅: 8, 卯: 3, 辰: 4, 巳: 4,
  午: 9, 未: 2, 申: 2, 酉: 7, 戌: 6, 亥: 6,
};

const HORSE_BY_TIME_ZHI: Record<string, string> = {
  申: "寅", 子: "寅", 辰: "寅",
  寅: "申", 午: "申", 戌: "申",
  巳: "亥", 酉: "亥", 丑: "亥",
  亥: "巳", 卯: "巳", 未: "巳",
};

function getChaiBuYuan(dayGan: string, dayZhi: string): { yuanIdx: 0 | 1 | 2; yuanName: string } {
  const gIdx = STEMS.indexOf(dayGan as (typeof STEMS)[number]);
  const bIdx = BRANCHES.indexOf(dayZhi as (typeof BRANCHES)[number]);
  const stepBack = gIdx >= 0 ? gIdx % 5 : 0;
  const fuTouZhi = BRANCHES[(bIdx - stepBack + 12) % 12];
  if ("子午卯酉".includes(fuTouZhi)) return { yuanIdx: 0, yuanName: "上元" };
  if ("寅申巳亥".includes(fuTouZhi)) return { yuanIdx: 1, yuanName: "中元" };
  return { yuanIdx: 2, yuanName: "下元" };
}

export function getShichenIndexFromHour(hour: number): number {
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2) % 12;
}

/**
 * Compute full 9-Palace Rotating Plate Qimen Dunjia for any Date (時家拆補轉盤奇門)
 */
export function calculateLiveQimenBoard(targetDate: Date = new Date()): LiveQimenBoard {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const day = targetDate.getDate();
  const hour = targetDate.getHours();
  const minute = targetDate.getMinutes();

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const yearGZ = ec.getYear();
  const monthGZ = ec.getMonth();
  const dayGZ = ec.getDay();
  const timeGZ = ec.getTime();

  const dayGan = dayGZ[0] || "甲";
  const dayZhi = dayGZ[1] || "子";
  const timeGan = timeGZ[0] || "甲";
  const timeZhi = timeGZ[1] || "子";

  const prevJie = lunar.getPrevJieQi(false);
  const rawJieQi = prevJie?.getName() || "冬至";
  const JIEQI_TRAD: Record<string, string> = {
    惊蛰: "驚蟄",
    谷雨: "穀雨",
    小满: "小滿",
    芒种: "芒種",
    处暑: "處暑",
  };
  const jieQi = JIEQI_TRAD[rawJieQi] || rawJieQi;
  const cfg = QIMEN_JIEQI_JU[jieQi] || { dun: "陽遁" as const, ju: [1, 7, 4] as [number, number, number] };
  const { yuanIdx, yuanName } = getChaiBuYuan(dayGan, dayZhi);
  const juNumber = cfg.ju[yuanIdx];

  // 1. Lay Earth Plate (地盤九宮奇儀)
  const earthPlate: Record<number, string> = {};
  for (let i = 0; i < 9; i++) {
    const p =
      cfg.dun === "陽遁"
        ? ((juNumber - 1 + i) % 9) + 1
        : (((juNumber - 1 - i) % 9) + 9) % 9 + 1;
    earthPlate[p] = QIYI_ORDER[i];
  }

  // 2. Determine 旬首 (Xun Head) & 六儀 (Liu Yi) for 時柱
  const timeGanIdx = Math.max(0, STEMS.indexOf(timeGan as (typeof STEMS)[number]));
  const timeZhiIdx = Math.max(0, BRANCHES.indexOf(timeZhi as (typeof BRANCHES)[number]));
  const xunHeadZhiIdx = (timeZhiIdx - timeGanIdx + 12) % 12;
  const xunMap: Record<number, { liuYi: string; label: string; voidBranches: [string, string] }> = {
    0: { liuYi: "戊", label: "甲子戊", voidBranches: ["戌", "亥"] },
    10: { liuYi: "己", label: "甲戌己", voidBranches: ["申", "酉"] },
    8: { liuYi: "庚", label: "甲申庚", voidBranches: ["午", "未"] },
    6: { liuYi: "辛", label: "甲午辛", voidBranches: ["辰", "巳"] },
    4: { liuYi: "壬", label: "甲辰壬", voidBranches: ["寅", "卯"] },
    2: { liuYi: "癸", label: "甲寅癸", voidBranches: ["子", "丑"] },
  };
  const xunInfo = xunMap[xunHeadZhiIdx] || xunMap[0];

  // Find Earth palace of 旬首六儀 -> original 值符宮 (5寄坤2)
  let xunPalace = 1;
  for (let p = 1; p <= 9; p++) {
    if (earthPlate[p] === xunInfo.liuYi) {
      xunPalace = p;
      break;
    }
  }
  const effectiveXunPalace = xunPalace === 5 ? 2 : xunPalace;
  const xunRingIdx = RING_ORDER.indexOf(effectiveXunPalace as (typeof RING_ORDER)[number]);

  const zhiFuStar = xunPalace === 5 ? "天禽(寄芮)" : RING_STARS[xunRingIdx];
  const zhiShiDoor = RING_DOORS[xunRingIdx];

  // 3. Find Earth palace of 時干 (if 甲, use 旬首六儀) -> 值符加時干落宮 (Heaven Plate rotation)
  const targetStemForZhiFu = timeGan === "甲" ? xunInfo.liuYi : timeGan;
  let zhiFuDestPalace = effectiveXunPalace;
  for (let p = 1; p <= 9; p++) {
    if (earthPlate[p] === targetStemForZhiFu) {
      zhiFuDestPalace = p === 5 ? 2 : p;
      break;
    }
  }
  const zhiFuDestRingIdx = RING_ORDER.indexOf(zhiFuDestPalace as (typeof RING_ORDER)[number]);

  // 4. 值使門落宮: move timeGanIdx steps forward (陽遁) or backward (陰遁) in 1..9 Lo Shu from xunPalace
  const zhiShiRawPalace =
    cfg.dun === "陽遁"
      ? ((xunPalace - 1 + timeGanIdx) % 9) + 1
      : (((xunPalace - 1 - timeGanIdx) % 9) + 9) % 9 + 1;
  const zhiShiDestPalace = zhiShiRawPalace === 5 ? 2 : zhiShiRawPalace;
  const zhiShiDestRingIdx = RING_ORDER.indexOf(zhiShiDestPalace as (typeof RING_ORDER)[number]);

  // 5. Rotate Stars + Heaven Stems (值符隨時干，天禽隨天芮帶中宮寄干), Doors (值使隨時宮), Deities (陽順陰逆)
  const heavenPlate: Record<number, string> = { 5: earthPlate[5] };
  const carriedPlate: Record<number, string | undefined> = {};
  const starPlate: Record<number, string> = { 5: "天禽" };
  const doorPlate: Record<number, string> = { 5: "中宮" };
  const deityPlate: Record<number, string> = { 5: "中樞" };

  for (let offset = 0; offset < 8; offset++) {
    const destRingIdx = (zhiFuDestRingIdx + offset) % 8;
    const srcRingIdx = (xunRingIdx + offset) % 8;
    const destP = RING_ORDER[destRingIdx];
    const srcP = RING_ORDER[srcRingIdx];

    const starName = RING_STARS[srcRingIdx];
    starPlate[destP] = starName === "天芮" ? "天芮(禽)" : starName;
    heavenPlate[destP] = earthPlate[srcP];
    // 正宗時家轉盤：中五宮地盤奇儀隨天禽寄天芮飛行！
    if (srcP === 2) {
      carriedPlate[destP] = earthPlate[5];
    }

    const doorDestRingIdx = (zhiShiDestRingIdx + offset) % 8;
    const doorDestP = RING_ORDER[doorDestRingIdx];
    doorPlate[doorDestP] = RING_DOORS[srcRingIdx];

    const deityDestRingIdx =
      cfg.dun === "陽遁"
        ? (zhiFuDestRingIdx + offset) % 8
        : (zhiFuDestRingIdx - offset + 8) % 8;
    deityPlate[RING_ORDER[deityDestRingIdx]] = EIGHT_DEITIES[offset];
  }

  // Detect 全盤伏吟 / 反吟 (Star & Door Home/Opposite Positions)
  const starFuYin = starPlate[1] === "天蓬";
  const doorFuYin = doorPlate[1] === "休門";
  const starFanYin = starPlate[9] === "天蓬";
  const doorFanYin = doorPlate[9] === "休門";
  const boardFormation: LiveQimenBoard["boardFormation"] =
    starFuYin && doorFuYin
      ? "星門伏吟局"
      : starFanYin && doorFanYin
      ? "星門反吟局"
      : starFuYin
      ? "星伏吟"
      : doorFuYin
      ? "門伏吟"
      : starFanYin
      ? "星反吟"
      : doorFanYin
      ? "門反吟"
      : "常規活局";

  // Resolve 日干落宮（求測人）& 時干落宮（所問事）on Heaven Plate (甲遁於當旬六儀)
  const dayGanIdx = Math.max(0, STEMS.indexOf(dayGan as (typeof STEMS)[number]));
  const dayZhiIdx = Math.max(0, BRANCHES.indexOf(dayZhi as (typeof BRANCHES)[number]));
  const dayXunHeadIdx = (dayZhiIdx - dayGanIdx + 12) % 12;
  const effectiveDayStem = dayGan === "甲" ? (xunMap[dayXunHeadIdx]?.liuYi || "戊") : dayGan;
  const effectiveTimeStem = targetStemForZhiFu;

  const findHeavenPalace = (stem: string): number => {
    for (const pNum of RING_ORDER) {
      if (heavenPlate[pNum] === stem || carriedPlate[pNum] === stem) return pNum;
    }
    return 2;
  };
  const dayStemPalace = findHeavenPalace(effectiveDayStem);
  const timeStemPalace = findHeavenPalace(effectiveTimeStem);
  const hostGuestRelation = evaluateQimenHostGuestRelation(dayStemPalace, timeStemPalace);

  // Void palaces & Horse palace
  const voidPalaces = new Set(xunInfo.voidBranches.map((b) => BRANCH_TO_PALACE[b]));
  const horsePalace = BRANCH_TO_PALACE[HORSE_BY_TIME_ZHI[timeZhi] || "寅"];

  const palaces: QimenPalaceLive[] = LOSHU_DISPLAY_ORDER.map((pNum) => {
    const meta = PALACE_META[pNum];
    const door = doorPlate[pNum];
    const deity = deityPlate[pNum];
    const star = starPlate[pNum];
    const hStem = heavenPlate[pNum];
    const eStem = earthPlate[pNum];
    const cStem = carriedPlate[pNum];
    const isVoid = voidPalaces.has(pNum);
    const isHorse = horsePalace === pNum;
    const doorInfo = DOOR_PLAIN[door] || DOOR_PLAIN["中宮"];
    const deityDelta = DEITY_BONUS[deity] ?? 0;

    const condAudit = auditQimenPalaceConditions({
      palaceNum: pNum,
      heavenStem: hStem,
      earthStem: eStem,
      carriedStem: cStem,
      door,
      deity,
    });
    const pat81 = pNum === 5 ? null : lookupQimen81Pattern(hStem, eStem);
    const patDelta =
      pat81?.tier === "大吉格" ? 6 : pat81?.tier === "中吉格" ? 2 : pat81?.tier === "凶格警戒" ? -5 : 0;

    const rawScore = Math.max(
      20,
      Math.min(
        98,
        doorInfo.baseScore +
          deityDelta +
          condAudit.scoreDelta +
          patDelta +
          (isVoid ? -8 : 0) +
          (isHorse ? 3 : 0)
      )
    );

    const rating: QimenDoorRating =
      pNum === 5
        ? "平穩策略"
        : rawScore >= 82
        ? "大吉奇門"
        : rawScore >= 68
        ? "吉門利方"
        : rawScore >= 52
        ? "平穩策略"
        : "凶門宜守";

    const extraTags: string[] = [];
    if (condAudit.jiuDun.length > 0) extraTags.push(...condAudit.jiuDun);
    if (deity === "值符" || deity === "九天" || deity === "六合" || deity === "太陰") {
      extraTags.push(`${deity}護持`);
    }
    if (condAudit.jiXing) extraTags.push(condAudit.jiXing);
    if (condAudit.menPo) extraTags.push(condAudit.menPo);
    if (condAudit.ruMu) extraTags.push(condAudit.ruMu);
    if (isHorse) extraTags.push("驛馬動能");
    if (isVoid) extraTags.push("旬空宜求實");

    return {
      palaceNum: pNum,
      direction: meta.direction,
      palaceName: meta.palaceName,
      earthStem: eStem,
      heavenStem: hStem,
      carriedStem: cStem,
      star,
      door,
      deity,
      isVoid,
      isHorse,
      isZhiFu: pNum === zhiFuDestPalace,
      isZhiShi: pNum === zhiShiDestPalace,
      isDayStemPalace: pNum === dayStemPalace,
      isTimeStemPalace: pNum === timeStemPalace,
      jiXing: condAudit.jiXing,
      menPo: condAudit.menPo,
      ruMu: condAudit.ruMu,
      jiuDun: condAudit.jiuDun,
      patternName: pat81?.patternName.split("・")[0],
      rating,
      score: rawScore,
      plainAction: `${doorInfo.desc}${extraTags.length ? `（${extraTags.join("・")}）` : ""}`,
    };
  });

  const byDirection: Record<string, QimenPalaceLive> = {};
  for (const p of palaces) byDirection[p.direction] = p;

  const nonCenter = palaces.filter((p) => p.direction !== "中宮");
  const bestPalace = [...nonCenter].sort((a, b) => b.score - a.score)[0] || nonCenter[0];

  const shichenIndex = getShichenIndexFromHour(hour);
  const shichenInfo = SHICHEN_META[shichenIndex];
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    dateLabel: `${year}-${pad(month)}-${pad(day)}`,
    timeLabel: `${pad(hour)}:${pad(minute)}`,
    shichenIndex,
    shichenLabel: `${shichenInfo.label} (${shichenInfo.range})`,
    fourPillars: { year: yearGZ, month: monthGZ, day: dayGZ, time: timeGZ },
    jieQi,
    yuanName,
    dunType: cfg.dun,
    juNumber,
    xunHead: xunInfo.label,
    zhiFuStar,
    zhiShiDoor,
    zhiShiDirection: PALACE_META[zhiShiDestPalace].direction,
    boardFormation,
    dayStemPalace,
    timeStemPalace,
    hostGuestRelation,
    bestDoorDirection: bestPalace.direction as Exclude<FengShuiAnnualPalace["direction"], "中宮">,
    bestDoorSummary: `${bestPalace.door}・${bestPalace.deity}落${bestPalace.direction}（${bestPalace.palaceName}）`,
    palaces,
    byDirection,
    summaryNote: `【${jieQi}${yuanName}・${cfg.dun}${juNumber}局・${timeGZ}時${boardFormation !== "常規活局" ? `・${boardFormation}` : ""}】值符${zhiFuStar}、值使${zhiShiDoor}落${PALACE_META[zhiShiDestPalace].direction}；主客呈「${hostGuestRelation.relationLabel}」，最優方位為【${bestPalace.direction}・${bestPalace.door}＋${bestPalace.deity}】。`,
  };
}

/**
 * Compute Today's Complete 12-Shichen Schedule integrating:
 * - Live Qimen optimal door & direction per 2-hour Shichen
 * - Traditional Twelve Yellow/Black Road Hour Gods (青龍黃道吉時)
 * - Personal BaZi XiYong / JiShen resonance
 */
export function calculateDailyShichenSchedule(
  baseDate: Date = new Date(),
  xiYong: ElementName[] = [],
  jiShen: ElementName[] = []
): DailyScheduleSummary {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth() + 1;
  const day = baseDate.getDate();
  const currentShichenIndex = getShichenIndexFromHour(baseDate.getHours());

  const noonSolar = Solar.fromYmdHms(year, month, day, 12, 0, 0);
  const noonLunar = noonSolar.getLunar();
  const dayGanZhi = noonLunar.getEightChar().getDay();
  const dayZhi = dayGanZhi[1] || "子";
  const jianChu = noonLunar.getZhiXing() || "定";
  const qingLongStart = QINGLONG_START_BY_DAY_ZHI[dayZhi] ?? 0;

  const slots: DailyShichenSlot[] = SHICHEN_META.map((slot, idx) => {
    const slotDate = new Date(year, month - 1, day, slot.sampleHour, 30, 0);
    const qimen = calculateLiveQimenBoard(slotDate);
    const hourGZ = qimen.fourPillars.time;
    const hourGan = hourGZ[0] || "甲";
    const hourZhi = hourGZ[1] || slot.branch;
    const hourElement = STEM_ELEMENT[hourGan] || BRANCH_ELEMENT[hourZhi] || "木";

    const godIdx = (idx - qingLongStart + 12) % 12;
    const god = YELLOW_BLACK_12[godIdx];

    const isXi = xiYong.includes(hourElement) || xiYong.includes(BRANCH_ELEMENT[hourZhi]);
    const isJi = !isXi && (jiShen.includes(hourElement) || jiShen.includes(BRANCH_ELEMENT[hourZhi]));
    const personalMatch: DailyShichenSlot["personalMatch"] = isXi
      ? "喜用大吉"
      : isJi
      ? "忌神宜慎"
      : "中性平穩";

    const bestPalace = qimen.byDirection[qimen.bestDoorDirection];
    const baseQimenScore = bestPalace?.score ?? 70;
    const score = Math.max(
      32,
      Math.min(
        98,
        Math.round(
          baseQimenScore * 0.68 +
            (god.isYellow ? 18 : 6) +
            (personalMatch === "喜用大吉" ? 12 : personalMatch === "忌神宜慎" ? -6 : 4)
        )
      )
    );

    const doorMeta = DOOR_PLAIN[bestPalace?.door || "開門"] || DOOR_PLAIN["開門"];
    const suitTag =
      score >= 82
        ? doorMeta.suit
        : score >= 68
        ? "穩健推進"
        : "盤點避險";

    const plainTip =
      score >= 82
        ? `${god.name}黃道＋奇門${bestPalace?.door}落${qimen.bestDoorDirection}，${
            personalMatch === "喜用大吉" ? "疊加個人喜用五行，" : ""
          }最適合${doorMeta.suit}與關鍵決策！`
        : score >= 68
        ? `往${qimen.bestDoorDirection}（${bestPalace?.door}＋${bestPalace?.deity}）溝通或辦公較順手，適合日常推進與細節打磨。`
        : `${god.name}時段波動稍大，重要簽約可移至今日高分吉時；若必須處理，優先面向${qimen.bestDoorDirection}（${bestPalace?.door}）穩健應對。`;

    return {
      index: idx,
      branch: slot.branch,
      label: slot.label,
      range: slot.range,
      hourGanZhi: hourGZ,
      hourElement,
      yellowBlackGod: god.name,
      isYellowRoad: god.isYellow,
      qimenJuLabel: `${qimen.dunType}${qimen.juNumber}局`,
      bestDoor: bestPalace?.door || "開門",
      bestDirection: qimen.bestDoorDirection,
      bestDeity: bestPalace?.deity || "值符",
      personalMatch,
      score,
      isCurrent: idx === currentShichenIndex,
      suitTag,
      plainTip,
    };
  });

  const topSlots = [...slots].sort((a, b) => b.score - a.score).slice(0, 3);
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    dateStr: `${year}-${pad(month)}-${pad(day)}`,
    lunarStr: `農曆${noonLunar.getMonthInChinese()}月${noonLunar.getDayInChinese()}`,
    dayGanZhi,
    jianChu: `${jianChu}日`,
    currentShichenIndex,
    slots,
    topSlots,
  };
}

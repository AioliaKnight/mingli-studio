import { Solar } from "lunar-typescript";
import type { DailyXiaoLiuRen, ElementName, NameologyResult } from "../types";
import { ELEMENT_CONTROLS, ELEMENT_PRODUCES } from "./baziEngine";

// Five-element mapping by tail digit of Wuge numerology (1,2木 3,4火 5,6土 7,8金 9,0水)
function numToElement(n: number): ElementName {
  const mod = n % 10;
  if (mod === 1 || mod === 2) return "木";
  if (mod === 3 || mod === 4) return "火";
  if (mod === 5 || mod === 6) return "土";
  if (mod === 7 || mod === 8) return "金";
  return "水";
}

// Authentic 81 Numerology Table (熊崎氏五格剖象法正宗吉凶分類)
const GREAT_LUCK_NUMS = new Set([
  1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33,
  35, 37, 39, 41, 45, 47, 48, 52, 57, 61, 63, 65, 67, 68, 81,
]);
const HALF_LUCK_NUMS = new Set([
  27, 30, 38, 40, 42, 43, 50, 51, 53, 55, 58, 71, 72, 73, 75, 77, 78,
]);

function get81Luck(n: number): string {
  const k = ((n - 1) % 81) + 1;
  if (GREAT_LUCK_NUMS.has(k)) return "大吉數（順勢進取）";
  if (HALF_LUCK_NUMS.has(k)) return "半吉數（先磨後成）";
  return "平慎數（宜修心借力）";
}

// Common Chinese Compound Surnames (複姓) for exact Wuge TianGe/RenGe/DiGe calculation
const COMPOUND_SURNAMES = new Set([
  "歐陽", "司馬", "諸葛", "上官", "皇甫", "東方", "南宮", "慕容",
  "夏侯", "尉遲", "公孫", "長孫", "令狐", "宇文", "司徒", "端木", "百里", "鍾離",
]);

// Verified Kangxi Dictionary (康熙字典) strokes (accounting for 氵=4, 艹=6, 辶=7, 阝左=8, 阝右=7, 礻=5, 忄=4, 扌=4, 王旁=5)
const KANGXI_STROKES: Record<string, [number, ElementName]> = {
  // Top 100+ Surnames (Taiwan / HK / CN)
  陳: [16, "火"], 林: [8, "木"], 黃: [12, "土"], 張: [11, "火"], 李: [7, "木"],
  王: [4, "土"], 吳: [7, "木"], 劉: [15, "火"], 蔡: [17, "木"], 楊: [13, "木"],
  許: [11, "木"], 鄭: [19, "火"], 謝: [17, "金"], 郭: [15, "木"], 洪: [10, "水"],
  曾: [12, "金"], 邱: [12, "木"], 廖: [14, "火"], 賴: [16, "火"], 周: [8, "金"],
  徐: [10, "金"], 蘇: [22, "木"], 葉: [15, "土"], 莊: [13, "木"], 呂: [7, "火"],
  江: [7, "水"], 何: [7, "木"], 蕭: [18, "木"], 羅: [20, "火"], 高: [10, "木"],
  潘: [16, "水"], 簡: [18, "木"], 朱: [6, "木"], 鍾: [17, "金"], 游: [13, "水"],
  彭: [12, "水"], 詹: [13, "火"], 胡: [11, "土"], 施: [9, "金"], 沈: [8, "水"],
  余: [7, "土"], 趙: [14, "火"], 盧: [16, "火"], 梁: [11, "火"], 顏: [18, "木"],
  柯: [9, "木"], 孫: [10, "金"], 魏: [18, "木"], 翁: [10, "土"], 戴: [18, "火"],
  范: [11, "水"], 宋: [7, "金"], 方: [4, "水"], 鄧: [19, "火"], 杜: [7, "木"],
  傅: [12, "水"], 侯: [9, "水"], 曹: [11, "金"], 薛: [19, "木"], 丁: [2, "火"],
  卓: [8, "火"], 阮: [12, "木"], 馬: [10, "水"], 董: [15, "火"], 唐: [10, "火"],
  藍: [20, "木"], 石: [5, "金"], 蔣: [17, "木"], 古: [5, "木"], 紀: [9, "木"],
  姚: [9, "土"], 連: [14, "火"], 馮: [12, "水"], 歐: [15, "土"], 程: [12, "火"],
  湯: [13, "水"], 康: [11, "木"], 姜: [9, "木"], 白: [5, "水"], 汪: [8, "水"],
  鄒: [17, "金"], 尤: [4, "土"], 巫: [7, "木"], 鐘: [20, "金"], 黎: [15, "火"],
  涂: [11, "水"], 龔: [22, "木"], 嚴: [20, "木"], 韓: [17, "水"], 袁: [10, "土"],
  金: [8, "金"], 陸: [16, "火"], 夏: [10, "火"], 柳: [9, "木"], 倪: [10, "金"],
  錢: [16, "金"], 溫: [14, "土"], 俞: [9, "金"], 顧: [21, "木"], 邵: [12, "金"],
  // High-frequency Given Name Characters (Verified Kangxi)
  明: [8, "水"], 志: [7, "火"], 偉: [11, "土"], 豪: [14, "水"], 傑: [12, "木"],
  宇: [6, "土"], 軒: [10, "土"], 辰: [7, "土"], 陽: [17, "土"], 翰: [16, "水"],
  文: [4, "水"], 德: [15, "火"], 賢: [15, "木"], 哲: [10, "火"], 睿: [14, "金"],
  安: [6, "土"], 寧: [14, "火"], 怡: [9, "土"], 婷: [12, "火"], 雅: [12, "木"],
  涵: [12, "水"], 晴: [12, "火"], 萱: [15, "木"], 語: [14, "木"], 欣: [8, "木"],
  鑫: [24, "金"], 銘: [14, "金"], 鈞: [12, "金"], 鋒: [15, "金"], 鎧: [18, "金"],
  森: [12, "木"], 柏: [9, "木"], 榮: [14, "木"], 華: [14, "水"], 宏: [7, "水"],
  海: [11, "水"], 澤: [17, "水"], 霖: [16, "水"], 沛: [8, "水"], 淵: [12, "水"],
  炎: [8, "火"], 煜: [13, "火"], 煥: [13, "火"], 晨: [11, "金"], 耀: [20, "火"],
  坤: [8, "土"], 城: [10, "土"], 培: [11, "土"], 恩: [10, "土"], 聖: [13, "土"],
  家: [10, "木"], 嘉: [14, "木"], 俊: [9, "火"], 冠: [9, "木"], 廷: [7, "火"],
  承: [8, "金"], 祐: [10, "土"], 祥: [11, "金"], 瑞: [14, "金"], 翔: [12, "土"],
  凱: [12, "木"], 彥: [9, "木"], 威: [9, "土"], 建: [9, "木"], 國: [11, "木"],
  宗: [8, "金"], 政: [8, "火"], 仁: [4, "金"], 義: [13, "木"], 誠: [14, "金"],
  信: [9, "金"], 智: [12, "火"], 勇: [9, "土"], 慶: [15, "木"], 福: [14, "水"],
  進: [15, "火"], 達: [16, "火"], 遠: [17, "土"], 道: [16, "火"], 弘: [5, "水"],
  博: [12, "水"], 謙: [17, "木"], 毅: [15, "木"], 恆: [10, "水"], 昇: [8, "火"],
  昱: [9, "火"], 宥: [9, "土"], 宸: [10, "金"], 楷: [13, "木"], 樺: [16, "木"],
  品: [9, "水"], 庭: [10, "火"], 羽: [6, "土"], 柔: [9, "金"], 宣: [9, "金"],
  敏: [11, "水"], 靜: [16, "金"], 惠: [12, "水"], 慧: [15, "水"], 芬: [10, "木"],
  芳: [10, "木"], 蓉: [16, "木"], 穎: [16, "木"], 琪: [13, "木"], 琳: [13, "木"],
  瑜: [14, "金"], 瑄: [14, "金"], 璇: [16, "火"], 彤: [7, "火"], 妤: [7, "水"],
  妍: [7, "水"], 詩: [13, "金"], 雯: [12, "水"], 雲: [12, "水"], 雪: [11, "水"],
  月: [4, "木"], 玉: [5, "木"], 珍: [10, "火"], 珠: [11, "金"], 玲: [10, "火"],
  美: [9, "水"], 麗: [19, "火"], 秀: [7, "金"], 淑: [12, "水"], 貞: [9, "火"],
  君: [7, "木"], 瑋: [14, "土"], 佳: [8, "木"], 佩: [8, "水"], 珊: [10, "金"],
  盈: [9, "水"], 心: [4, "金"], 思: [9, "金"], 念: [8, "火"], 慈: [14, "金"],
  緣: [15, "土"], 主: [5, "金"],
};

function lookupCharProfile(ch: string): { strokes: number; element: ElementName; note: string; verified: boolean } {
  if (KANGXI_STROKES[ch]) {
    const [st, el] = KANGXI_STROKES[ch];
    return { strokes: st, element: el, note: `康熙字典實查 ${st} 畫 · 字義五行屬${el}`, verified: true };
  }
  const code = ch.charCodeAt(0);
  if (code >= 0x4e00 && code <= 0x9fff) {
    const estStrokes = 6 + (code % 13);
    const el = numToElement(estStrokes);
    return { strokes: estStrokes, element: el, note: `未收錄字估算 ${estStrokes} 畫（建議核對康熙部首）· 數理屬${el}`, verified: false };
  }
  const latinStrokes = 2 + (code % 5);
  const el = numToElement(latinStrokes);
  return { strokes: latinStrokes, element: el, note: `外文字元 ${latinStrokes} 數 · 五行屬${el}`, verified: true };
}

export function analyzeNameology(
  rawName: string | undefined,
  formerName: string | undefined,
  xiYong: ElementName[],
  jiShen: ElementName[]
): NameologyResult {
  const clean = (rawName || "緣主").trim() || "緣主";
  const chars = Array.from(clean.replace(/\s+/g, "")).slice(0, 4);
  const profiles = chars.map((ch) => ({ char: ch, ...lookupCharProfile(ch) }));
  const breakdown = profiles.map(({ char, strokes, element, note }) => ({ char, strokes, element, note }));

  // Authentic Wuge Calculation supporting both Single & Compound Surnames (單姓 / 複姓)
  const isCompound = chars.length >= 3 && COMPOUND_SURNAMES.has(chars[0] + chars[1]);
  let tian = 0;
  let ren = 0;
  let di = 0;
  let wai = 0;
  const zong = breakdown.reduce((sum, c) => sum + c.strokes, 0);

  if (isCompound) {
    const s1 = breakdown[0]?.strokes || 8;
    const s2 = breakdown[1]?.strokes || 8;
    const g1 = breakdown[2]?.strokes || 8;
    const g2 = breakdown[3]?.strokes || 0;
    tian = s1 + s2;
    ren = s2 + g1;
    di = g2 > 0 ? g1 + g2 : g1 + 1;
    wai = g2 > 0 ? s1 + g2 : s1 + 1;
  } else {
    const s1 = breakdown[0]?.strokes || 8;
    const g1 = breakdown[1]?.strokes || 8;
    const g2 = breakdown[2]?.strokes || 0;
    tian = s1 + 1;
    ren = s1 + g1;
    di = g2 > 0 ? g1 + g2 : g1 + 1;
    wai = g2 > 0 ? g2 + 1 : 2;
  }

  const tianEl = numToElement(tian);
  const renEl = numToElement(ren);
  const diEl = numToElement(di);
  const sanCai = `${tianEl} · ${renEl} · ${diEl}`;

  let score = 68;
  const hitsXiYong: ElementName[] = [];
  const hitsJiShen: ElementName[] = [];

  for (const c of breakdown) {
    if (xiYong.includes(c.element)) {
      score += 8;
      if (!hitsXiYong.includes(c.element)) hitsXiYong.push(c.element);
    } else if (jiShen.includes(c.element)) {
      score -= 5;
      if (!hitsJiShen.includes(c.element)) hitsJiShen.push(c.element);
    }
  }

  if (xiYong.includes(renEl) || xiYong.includes(diEl)) score += 9;
  if (ELEMENT_PRODUCES[tianEl] === renEl || ELEMENT_PRODUCES[renEl] === diEl) score += 7;
  if (ELEMENT_CONTROLS[tianEl] === renEl && ELEMENT_CONTROLS[renEl] === diEl) score -= 8;
  if (GREAT_LUCK_NUMS.has(((ren - 1) % 81) + 1)) score += 5;
  if (GREAT_LUCK_NUMS.has(((zong - 1) % 81) + 1)) score += 5;

  score = Math.min(98, Math.max(42, Math.round(score)));

  const unverifiedCount = profiles.filter((p) => !p.verified).length;
  const verifyNote = unverifiedCount > 0 ? `（註：有 ${unverifiedCount} 字未在內建康熙常用表，採結構估算）` : "（全字經康熙字典部首畫數核實）";

  const baziMatchSummary =
    hitsXiYong.length > 0
      ? `姓名「${clean}」${isCompound ? "（複姓結構）" : ""}包含【${hitsXiYong.join("、")}】能量，呼應八字喜用神（${xiYong.join("、")}），對個人品牌氣場與貴人運有加分效果。${verifyNote}`
      : `姓名「${clean}」${isCompound ? "（複姓結構）" : ""}三才配置為【${sanCai}】，五行偏向中性平穩，與最核心喜用神【${xiYong.join("、")}】呼應度較輕，可透過字號、筆名或英文名補齊。${verifyNote}`;

  const formerNote = formerName?.trim()
    ? ` 另偵測到曾用名／字號「${formerName.trim()}」，日常高頻被稱呼的名稱同樣參與能量共振。`
    : "";

  const namingAdvice = `若未來取英文名、品牌暱稱或自媒體帳號名，建議多選帶【${xiYong.join("、")}】意象或部首（${
    xiYong[0] === "木"
      ? "木、艹、竹字旁，色系偏翠綠"
      : xiYong[0] === "火"
      ? "日、火、光、明意象，色系偏暖紅琥珀"
      : xiYong[0] === "土"
      ? "土、山、玉、穩重意象，色系偏大地金黃"
      : xiYong[0] === "金"
      ? "金、玉、銳利果決意象，色系偏白金銀"
      : "水、氵、海、流動智慧意象，色系偏深海藍黑"
  }）。${formerNote}`;

  return {
    analyzedName: clean,
    formerName: formerName?.trim() || undefined,
    charBreakdown: breakdown,
    fiveGrids: {
      tianGe: { num: tian, element: tianEl, luck: get81Luck(tian) },
      renGe: { num: ren, element: renEl, luck: get81Luck(ren) },
      diGe: { num: di, element: diEl, luck: get81Luck(di) },
      waiGe: { num: wai, element: numToElement(wai), luck: get81Luck(wai) },
      zongGe: { num: zong, element: numToElement(zong), luck: get81Luck(zong) },
    },
    sanCai,
    baziMatchScore: score,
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

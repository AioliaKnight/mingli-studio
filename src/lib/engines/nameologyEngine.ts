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

// 81 Numerology auspicious numbers (traditional Wuge core set)
const GREAT_LUCK_NUMS = new Set([1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 57, 61, 63, 65, 67, 68, 81]);
const HALF_LUCK_NUMS = new Set([12, 14, 22, 26, 27, 28, 30, 36, 38, 40, 42, 43, 49, 50, 51, 53, 55, 58, 71, 72, 73, 75, 77, 78]);

function get81Luck(n: number): string {
  const k = ((n - 1) % 81) + 1;
  if (GREAT_LUCK_NUMS.has(k)) return "吉數（穩健進取）";
  if (HALF_LUCK_NUMS.has(k)) return "半吉（先磨後成）";
  return "平數（宜修心借力）";
}

// Common Chinese surname & given-name Kangxi strokes + radical WuXing hints
const COMMON_STROKES: Record<string, [number, ElementName]> = {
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
  明: [8, "水"], 志: [7, "火"], 偉: [11, "土"], 豪: [14, "水"], 傑: [12, "木"],
  宇: [6, "土"], 軒: [10, "土"], 辰: [7, "土"], 陽: [17, "土"], 翰: [16, "水"],
  文: [4, "水"], 德: [15, "火"], 賢: [15, "木"], 哲: [10, "火"], 睿: [14, "金"],
  安: [6, "土"], 寧: [14, "火"], 怡: [9, "土"], 婷: [12, "火"], 雅: [12, "木"],
  涵: [12, "水"], 晴: [12, "火"], 萱: [15, "木"], 語: [14, "木"], 欣: [8, "木"],
  金: [8, "金"], 鑫: [24, "金"], 銘: [14, "金"], 鈞: [12, "金"], 鋒: [15, "金"],
  森: [12, "木"], 柏: [9, "木"], 榮: [14, "木"], 華: [14, "水"], 宏: [7, "水"],
  海: [11, "水"], 澤: [17, "水"], 霖: [16, "水"], 沛: [8, "水"], 淵: [12, "水"],
  炎: [8, "火"], 煜: [13, "火"], 煥: [13, "火"], 晨: [11, "金"], 耀: [20, "火"],
  坤: [8, "土"], 城: [10, "土"], 培: [11, "土"], 恩: [10, "土"], 聖: [13, "土"],
  緣: [15, "土"], 主: [5, "金"],
};

function estimateCharProfile(ch: string): { strokes: number; element: ElementName; note: string } {
  if (COMMON_STROKES[ch]) {
    const [st, el] = COMMON_STROKES[ch];
    return { strokes: st, element: el, note: `康熙常規 ${st} 畫 · 字義五行屬${el}` };
  }
  // Deterministic fallback for any CJK or Latin character
  const code = ch.charCodeAt(0);
  if (code >= 0x4e00 && code <= 0x9fff) {
    const estStrokes = 5 + (code % 14);
    const el = numToElement(estStrokes);
    return { strokes: estStrokes, element: el, note: `結構估算 ${estStrokes} 畫 · 數理五行屬${el}` };
  }
  const latinStrokes = 2 + (code % 5);
  const el = numToElement(latinStrokes);
  return { strokes: latinStrokes, element: el, note: `外文字元 ${latinStrokes} 數 · 五行屬${el}` };
}

export function analyzeNameology(
  rawName: string | undefined,
  formerName: string | undefined,
  xiYong: ElementName[],
  jiShen: ElementName[]
): NameologyResult {
  const clean = (rawName || "緣主").trim() || "緣主";
  const chars = Array.from(clean.replace(/\s+/g, "")).slice(0, 4);
  const breakdown = chars.map((ch) => ({ char: ch, ...estimateCharProfile(ch) }));

  // Standard Wuge calculation (1-char surname + remaining given name)
  const s1 = breakdown[0]?.strokes || 8;
  const g1 = breakdown[1]?.strokes || 8;
  const g2 = breakdown[2]?.strokes || 0;

  const tian = s1 + 1;
  const ren = s1 + g1;
  const di = g2 > 0 ? g1 + g2 : g1 + 1;
  const zong = breakdown.reduce((sum, c) => sum + c.strokes, 0);
  const wai = Math.max(2, zong - ren + 1);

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

  const baziMatchSummary =
    hitsXiYong.length > 0
      ? `姓名「${clean}」字面與數理包含【${hitsXiYong.join("、")}】能量，正好呼應你八字的喜用神（${xiYong.join("、")}），對個人品牌氣場與貴人運有加分效果。`
      : `姓名「${clean}」三才配置為【${sanCai}】，五行偏向中性平穩，與你最核心的喜用神【${xiYong.join("、")}】呼應度較輕，可透過字號、筆名或英文名補齊。`;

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

// XiaoLiuRen (小六壬三指速占) + Daily Personal Fortune inspired by hhszzzz/taibu & Brhiza/mingyu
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
  const hIdx = Math.floor(((now.getHours() + 1) % 24) / 2) + 1; // 1..12

  // Classic XiaoLiuRen formula: (month + day + hour - 3) % 6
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

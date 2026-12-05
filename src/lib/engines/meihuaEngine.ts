import { ICHING_64_DB } from "../data/iching64Hexagrams";
import type { ElementName, MeihuaResult } from "../types";

const BINARY_TO_HEX_NAME: Record<string, string> = {
  "111111": "乾為天", "011111": "天風姤", "001111": "天山遁", "000111": "天地否",
  "000011": "風地觀", "000001": "山地剝", "000101": "火地晉", "111101": "火天大有",
  "110110": "兌為澤", "010110": "澤水困", "000110": "澤地萃", "001110": "澤山咸",
  "001010": "水山蹇", "001000": "地山謙", "001100": "雷山小過", "110100": "雷澤歸妹",
  "101101": "離為火", "001101": "火山旅", "011101": "火風鼎", "010101": "火水未濟",
  "010001": "山水蒙", "010011": "風水渙", "010111": "天水訟", "101111": "天火同人",
  "100100": "震為雷", "000100": "雷地豫", "010100": "雷水解", "011100": "雷風恆",
  "011000": "地風升", "011010": "水風井", "011110": "澤風大過", "100110": "澤雷隨",
  "011011": "巽為風", "111011": "風天小畜", "101011": "風火家人", "100011": "風雷益",
  "100111": "天雷無妄", "100101": "火雷噬嗑", "100001": "山雷頤", "011001": "山風蠱",
  "010010": "坎為水", "110010": "水澤節", "100010": "水雷屯", "101010": "水火既濟",
  "101110": "澤火革", "101100": "雷火豐", "101000": "地火明夷", "010000": "地水師",
  "001001": "艮為山", "101001": "山火賁", "111001": "山天大畜", "110001": "山澤損",
  "110101": "火澤睽", "110111": "天澤履", "110011": "風澤中孚", "001011": "風山漸",
  "000000": "坤為地", "100000": "地雷復", "110000": "地澤臨", "111000": "地天泰",
  "111100": "雷天大壯", "111110": "澤天夬", "111010": "水天需", "000010": "水地比",
};

/**
 * 邵康節《梅花易數》體用生克速占引擎
 * Synthesizes best practices from muyen/meihua-yishu & lihongjie0209/meihua-app:
 * - 先天八卦數 (乾1兌2離3震4巽5坎6艮7坤8)
 * - 時間起卦 / 報數起卦 / 文字起卦
 * - 本卦（起點）、互卦（中段過程：2-3-4下互 / 3-4-5上互）、變卦（終局走向）
 * - 體卦（靜卦＝自己）vs 用卦（動卦＝外境事體）五行生克斷吉凶
 */

interface TrigramInfo {
  num: number; // 1..8 先天數
  name: string;
  symbol: string;
  element: ElementName;
  binary: string; // bottom-to-top 3 bits (1=陽, 0=陰)
  image: string;
}

const XIANTIAN_TRIGRAMS: Record<number, TrigramInfo> = {
  1: { num: 1, name: "乾", symbol: "☰", element: "金", binary: "111", image: "天・剛健權威・高階貴人" },
  2: { num: 2, name: "兌", symbol: "☱", element: "金", binary: "110", image: "澤・喜悅口才・洽談收益" },
  3: { num: 3, name: "離", symbol: "☲", element: "火", binary: "101", image: "火・光明文書・曝光品牌" },
  4: { num: 4, name: "震", symbol: "☳", element: "木", binary: "100", image: "雷・行動啟動・突發契機" },
  5: { num: 5, name: "巽", symbol: "☴", element: "木", binary: "011", image: "風・靈活滲透・商務流通" },
  6: { num: 6, name: "坎", symbol: "☵", element: "水", binary: "010", image: "水・智慧考驗・流動資金" },
  7: { num: 7, name: "艮", symbol: "☶", element: "土", binary: "001", image: "山・止守沉澱・不動產根基" },
  8: { num: 8, name: "坤", symbol: "☷", element: "土", binary: "000", image: "地・承載累積・團隊大眾" },
};

const BIN_TO_TRIGRAM = new Map<string, TrigramInfo>(
  Object.values(XIANTIAN_TRIGRAMS).map((t) => [t.binary, t])
);

const EL_PRODUCES: Record<ElementName, ElementName> = {
  木: "火",
  火: "土",
  土: "金",
  金: "水",
  水: "木",
};

const EL_CONTROLS: Record<ElementName, ElementName> = {
  木: "土",
  土: "水",
  水: "火",
  火: "金",
  金: "木",
};

function mod1ToN(val: number, n: number): number {
  const r = Math.abs(Math.floor(val)) % n;
  return r === 0 ? n : r;
}

function lookupHex(binary6: string) {
  const lowerBin = binary6.slice(0, 3);
  const upperBin = binary6.slice(3, 6);
  const lower = BIN_TO_TRIGRAM.get(lowerBin) || XIANTIAN_TRIGRAMS[8];
  const upper = BIN_TO_TRIGRAM.get(upperBin) || XIANTIAN_TRIGRAMS[1];
  const hexName = BINARY_TO_HEX_NAME[binary6] || `${upper.name}${lower.name}卦`;
  const found = ICHING_64_DB[hexName];
  return {
    name: found?.name || hexName,
    fullTitle: found ? `第 ${found.kingWen} 卦 · ${upper.name}上${lower.name}下` : `${upper.name}上${lower.name}下`,
    binary: binary6,
    upperTrigram: `${upper.name}${upper.symbol}(${upper.element})`,
    lowerTrigram: `${lower.name}${lower.symbol}(${lower.element})`,
    judgement: found ? `${found.guaCi}（大象：${found.xiangZhuan}）` : "順應時勢，明辨體用生克而後動。",
    plainAdvice: found ? `${found.plainMeaning} ${found.decisionAdvice}` : "保持清晰節奏，依體用強弱決定攻守。",
  };
}

function evaluateTiYong(tiEl: ElementName, yongEl: ElementName): {
  relation: MeihuaResult["tiYongRelation"];
  tendency: MeihuaResult["tendency"];
  score: number;
  plainVerdict: string;
  actionTip: string;
} {
  if (EL_PRODUCES[yongEl] === tiEl) {
    return {
      relation: "用生體（外境助我・大吉）",
      tendency: "大吉順遂",
      score: 90,
      plainVerdict: `用卦【${yongEl}】生體卦【${tiEl}】——這是梅花易數最省力的上吉格局！代表外部環境、貴人或對方條件主動向你靠攏，事半功倍、易得意外收穫。`,
      actionTip: "順勢主動推進或點頭簽約，把握當前順風窗口，無需過度猶豫。",
    };
  }
  if (tiEl === yongEl) {
    return {
      relation: "體用比和（同頻共振・吉）",
      tendency: "大吉順遂",
      score: 82,
      plainVerdict: `體卦與用卦同屬【${tiEl}】行比和——雙方立場與節奏高度對頻，溝通阻力低、合作順利、進展如期落地。`,
      actionTip: "照既定規劃穩步執行，善用團隊共識放大成果。",
    };
  }
  if (EL_CONTROLS[tiEl] === yongEl) {
    return {
      relation: "體克用（我方主導・進取可成）",
      tendency: "主動可成",
      score: 74,
      plainVerdict: `體卦【${tiEl}】克用卦【${yongEl}】——主動權完全掌握在你手上！雖然需要花點心力去主導推進，但只要出手果斷、條款談明，終能順利拿下。`,
      actionTip: "由你主導議程、報價與時間表，別被動等待對方回應。",
    };
  }
  if (EL_PRODUCES[tiEl] === yongEl) {
    return {
      relation: "體生用（我方付出・慎防耗損）",
      tendency: "耗神須控",
      score: 54,
      plainVerdict: `體卦【${tiEl}】生用卦【${yongEl}】——代表這件事需要你先投入較多時間、情緒或資源去成就外部，短期回報偏慢，須防單方面過度付出。`,
      actionTip: "務必先談清楚回報機制、階段里程碑或訂金比例，避免無底洞投入。",
    };
  }
  return {
    relation: "用克體（外境施壓・宜守待時）",
    tendency: "阻力宜守",
    score: 40,
    plainVerdict: `用卦【${yongEl}】克體卦【${tiEl}】——外部環境或對手條件對你形成明顯壓力與制約，硬碰硬容易吃虧或遇突發卡關。`,
    actionTip: "先降速防守、保護現金流與退路，待變卦能量轉化或調整方案後再出手。",
  };
}

export function castMeihua(input: {
  question: string;
  method: "time" | "numbers" | "text";
  num1?: number;
  num2?: number;
  num3?: number;
}): MeihuaResult {
  const cleanQ = input.question.trim() || "此事接下來一個月的真實走向與最佳應對？";
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const castTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  let upperNum: number;
  let lowerNum: number;
  let movingLine: number; // 1..6 (bottom to top)
  let methodLabel: string;

  if (input.method === "numbers") {
    const n1 = Math.max(1, Math.floor(input.num1 || 7));
    const n2 = Math.max(1, Math.floor(input.num2 || 3));
    const n3 = Math.max(1, Math.floor(input.num3 || n1 + n2 + now.getHours()));
    upperNum = mod1ToN(n1, 8);
    lowerNum = mod1ToN(n2, 8);
    movingLine = mod1ToN(n3, 6);
    methodLabel = `報數起卦（上數 ${n1}・下數 ${n2}・動數 ${n3}）`;
  } else if (input.method === "text") {
    const chars = Array.from(cleanQ.replace(/\s+/g, ""));
    const half = Math.max(1, Math.floor(chars.length / 2));
    const leftSum = chars.slice(0, half).reduce((s, c) => s + (c.charCodeAt(0) % 23) + 1, 0);
    const rightSum = chars.slice(half).reduce((s, c) => s + (c.charCodeAt(0) % 23) + 1, 0) || leftSum + 3;
    upperNum = mod1ToN(leftSum, 8);
    lowerNum = mod1ToN(rightSum, 8);
    movingLine = mod1ToN(leftSum + rightSum, 6);
    methodLabel = `測字心念起卦（前韻 ${leftSum}・後韻 ${rightSum}）`;
  } else {
    // Classic Time Cast: YearBranch(1..12) + Month + Day -> Upper; + HourBranch(1..12) -> Lower & Moving Line
    const yearBranch = ((now.getFullYear() - 4) % 12) + 1;
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const hourBranch = (Math.floor(((now.getHours() + 1) % 24) / 2) % 12) + 1;
    upperNum = mod1ToN(yearBranch + month + day, 8);
    lowerNum = mod1ToN(yearBranch + month + day + hourBranch, 8);
    movingLine = mod1ToN(yearBranch + month + day + hourBranch, 6);
    methodLabel = `時間起卦（年支${yearBranch}・${month}月${day}日・時辰${hourBranch}）`;
  }

  const upperTri = XIANTIAN_TRIGRAMS[upperNum];
  const lowerTri = XIANTIAN_TRIGRAMS[lowerNum];
  const baseBinary = `${lowerTri.binary}${upperTri.binary}`; // 6 bits bottom-to-top (index 0..5)

  // 互卦 (Mutual Hexagram): lines 2-3-4 (idx 1,2,3) = lower mutual; lines 3-4-5 (idx 2,3,4) = upper mutual
  const mutualBinary = `${baseBinary.slice(1, 4)}${baseBinary.slice(2, 5)}`;

  // 變卦 (Changed Hexagram): flip movingLine (1-indexed -> idx = movingLine - 1)
  const bits = baseBinary.split("");
  bits[movingLine - 1] = bits[movingLine - 1] === "1" ? "0" : "1";
  const changedBinary = bits.join("");

  // 體用判定：動爻在下卦(1-3) -> 上卦為體、下卦為用；動爻在上卦(4-6) -> 下卦為體、上卦為用
  const tiIsUpper = movingLine <= 3;
  const tiTri = tiIsUpper ? upperTri : lowerTri;
  const yongTri = tiIsUpper ? lowerTri : upperTri;

  // Changed Yong Trigram for ending trend note
  const changedYongBin = tiIsUpper ? changedBinary.slice(0, 3) : changedBinary.slice(3, 6);
  const changedYongTri = BIN_TO_TRIGRAM.get(changedYongBin) || yongTri;

  const baseEval = evaluateTiYong(tiTri.element, yongTri.element);
  const endEval = evaluateTiYong(tiTri.element, changedYongTri.element);

  return {
    question: cleanQ,
    methodLabel,
    castTime,
    movingLine,
    tiTrigram: `${tiTri.name}${tiTri.symbol}（${tiTri.element}・${tiIsUpper ? "上卦為體" : "下卦為體"}）`,
    yongTrigram: `${yongTri.name}${yongTri.symbol}（${yongTri.element}・${tiIsUpper ? "下卦為用" : "上卦為用"}）`,
    tiElement: tiTri.element,
    yongElement: yongTri.element,
    tiImage: tiTri.image,
    yongImage: yongTri.image,
    tiYongRelation: baseEval.relation,
    tendency: baseEval.tendency,
    score: baseEval.score,
    baseHex: lookupHex(baseBinary),
    mutualHex: lookupHex(mutualBinary),
    changedHex: lookupHex(changedBinary),
    plainVerdict: `${baseEval.plainVerdict} 演變至終局變卦時，外境轉為【${changedYongTri.name}${changedYongTri.symbol}（${changedYongTri.element}）】，形成「${endEval.relation.split("（")[0]}」收尾。`,
    actionTip: baseEval.actionTip,
  };
}

/**
 * 《周易》錯卦・綜卦・互卦四維變換引擎 (I-Ching 4-View Hexagram Transformation Engine)
 *
 * Inspired by live verified GitHub open-source I-Ching projects:
 * - kentang2017/ichingshifa (★318)
 * - muyen/meihua-yishu (★220)
 * - jianxinss/iching-64-motion (★189)
 * - muyen/decoding-iching
 *
 * Given any 6-line binary string (bottom-to-top: line1..line6, "1"=陽, "0"=陰):
 * - 本卦 (Original): b[0..5]
 * - 互卦 (Nuclear):  lower = b[1..3], upper = b[2..4] -> reveals hidden internal process
 * - 錯卦 (Opposite): flip every bit 0↔1 -> reveals complementary/opposite perspective
 * - 綜卦 (Inverted): reverse b[5..0] -> reveals flipped situation / role reversal
 */

import { ICHING_64_DB } from "@/lib/data/iching64Hexagrams";

export interface HexagramTransformView {
  role: "本卦" | "互卦" | "錯卦" | "綜卦";
  roleTag: string;
  binary: string;
  name: string;
  kingWen: number;
  upperTrigram: string;
  lowerTrigram: string;
  plainMeaning: string;
  decisionAdvice: string;
  perspectiveTip: string;
}

const TRIGRAM_NAMES: Record<string, string> = {
  "111": "乾☰",
  "011": "兌☱",
  "101": "離☲",
  "001": "震☳",
  "110": "巽☴",
  "010": "坎☵",
  "100": "艮☶",
  "000": "坤☷",
};

// Complete 64 binary (bottom-to-top, matching liuyaoEngine.ts JINGFANG_TABLE) -> Hexagram name
const BINARY_TO_HEX_NAME: Record<string, string> = {
  "111111": "乾為天", "011111": "天風姤", "001111": "天山遯", "000111": "天地否",
  "000011": "風地觀", "000001": "山地剝", "000101": "火地晉", "111101": "火天大有",
  "010010": "坎為水", "110010": "水澤節", "100010": "水雷屯", "101010": "水火既濟",
  "101110": "澤火革", "101100": "雷火豐", "101000": "地火明夷", "010000": "地水師",
  "001001": "艮為山", "101001": "山火賁", "111001": "山天大畜", "110001": "山澤損",
  "110101": "火澤睽", "110111": "天澤履", "110011": "風澤中孚", "001011": "風山漸",
  "100100": "震為雷", "000100": "雷地豫", "010100": "雷水解", "011100": "雷風恆",
  "011000": "地風升", "011010": "水風井", "011110": "澤風大過", "100110": "澤雷隨",
  "011011": "巽為風", "111011": "風天小畜", "101011": "風火家人", "100011": "風雷益",
  "100111": "天雷無妄", "100101": "火雷噬嗑", "100001": "山雷頤", "011001": "山風蠱",
  "101101": "離為火", "001101": "火山旅", "011101": "火風鼎", "010101": "火水未濟",
  "010001": "山水蒙", "010011": "風水渙", "010111": "天水訟", "101111": "天火同人",
  "000000": "坤為地", "100000": "地雷復", "110000": "地澤臨", "111000": "地天泰",
  "111100": "雷天大壯", "111110": "澤天夬", "111010": "水天需", "000010": "水地比",
  "110110": "兌為澤", "010110": "澤水困", "000110": "澤地萃", "001110": "澤山咸",
  "001010": "水山蹇", "001000": "地山謙", "001100": "雷山小過", "110100": "雷澤歸妹",
};

// Note: liuyaoEngine uses bottom-to-top trigram keys where:
// 乾=111, 兌=110, 離=101, 震=100, 巽=011, 坎=010, 艮=001, 坤=000
const LIUYAO_TRIGRAM_LABELS: Record<string, string> = {
  "111": "乾☰",
  "110": "兌☱",
  "101": "離☲",
  "100": "震☳",
  "011": "巽☴",
  "010": "坎☵",
  "001": "艮☶",
  "000": "坤☷",
};

function resolveHexagramMeta(binary: string) {
  const name = BINARY_TO_HEX_NAME[binary] || "乾為天";
  const entry = ICHING_64_DB[name];
  const lowerBin = binary.slice(0, 3);
  const upperBin = binary.slice(3, 6);
  return {
    name,
    kingWen: entry?.kingWen || 1,
    lowerTrigram: LIUYAO_TRIGRAM_LABELS[lowerBin] || TRIGRAM_NAMES[lowerBin] || "乾☰",
    upperTrigram: LIUYAO_TRIGRAM_LABELS[upperBin] || TRIGRAM_NAMES[upperBin] || "乾☰",
    plainMeaning: entry?.plainMeaning || "卦氣流轉，觀象察勢而動。",
    decisionAdvice: entry?.decisionAdvice || "先守核心底線，再循序推進。",
  };
}

/**
 * Compute authentic 《周易》本卦 × 互卦 × 錯卦 × 綜卦 4-view structural analysis
 * from a bottom-to-top 6-bit binary string (e.g., "111000" = 地天泰).
 */
export function computeIChingFourTransforms(baseBinary: string): HexagramTransformView[] {
  const b = baseBinary.length === 6 ? baseBinary : "111111";

  // 互卦: lines 2,3,4 (idx 1,2,3) as lower; lines 3,4,5 (idx 2,3,4) as upper
  const nuclearBin = b.slice(1, 4) + b.slice(2, 5);
  // 錯卦: flip every yin/yang line
  const oppositeBin = b
    .split("")
    .map((ch) => (ch === "1" ? "0" : "1"))
    .join("");
  // 綜卦: invert top-to-bottom
  const invertedBin = b.split("").reverse().join("");

  const specs: Array<{
    role: HexagramTransformView["role"];
    roleTag: string;
    binary: string;
    perspectiveTip: string;
  }> = [
    {
      role: "本卦",
      roleTag: "當下現狀",
      binary: b,
      perspectiveTip: "此時此刻你手中握有的真實籌碼與主要格局。",
    },
    {
      role: "互卦",
      roleTag: "中段暗線",
      binary: nuclearBin,
      perspectiveTip: "由二三四爻與三四五爻互成，揭示事情推進到中段時真正起作用的隱藏關鍵。",
    },
    {
      role: "錯卦",
      roleTag: "反向視角",
      binary: oppositeBin,
      perspectiveTip: "六爻陰陽全反，代表事件背後的互補面、盲區或與你立場相反的視角。",
    },
    {
      role: "綜卦",
      roleTag: "局勢翻轉",
      binary: invertedBin,
      perspectiveTip: "整卦上下倒置，代表換個角色（從對手／客戶角度看）或局勢反轉後的樣貌。",
    },
  ];

  return specs.map((sp) => {
    const meta = resolveHexagramMeta(sp.binary);
    return {
      role: sp.role,
      roleTag: sp.roleTag,
      binary: sp.binary,
      name: meta.name,
      kingWen: meta.kingWen,
      upperTrigram: meta.upperTrigram,
      lowerTrigram: meta.lowerTrigram,
      plainMeaning: meta.plainMeaning,
      decisionAdvice: meta.decisionAdvice,
      perspectiveTip: sp.perspectiveTip,
    };
  });
}

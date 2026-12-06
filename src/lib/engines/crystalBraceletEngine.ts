/**
 * East × West Five-Elements × Liber 777 Crystal Bracelet Atelier Engine (v1.0)
 *
 * Bridges Chinese BaZi Five Elements (木火土金水喜用補缺) with Liber 777 Kabbalah Sephiroth gemstones
 * & Nordic Elder Futhark silver talisman charms, including real-world wrist circumference & bead-diameter
 * sizing calculations and 1200×1200 boutique specification card export.
 */

import type { ElementName } from "../types";
import { WUXING_BLESSING_RUNES, RUNE_BY_ID } from "./bindruneEngine";

export type BraceletPattern = "crown" | "alternating" | "gradient" | "minimal";
export type SpacerMetal = "gold_18k" | "silver_925" | "obsidian_ring";

export interface CrystalDef {
  id: string;
  nameZh: string;
  nameEn: string;
  wuxing: ElementName;
  /** Glossy 3D spherical SVG radialGradient stops */
  highlightHex: string;
  midHex: string;
  deepHex: string;
  /** Classical Liber 777 / Planetary resonance */
  kabbalahLink: string;
  blessing: string;
  wearTip: string;
}

export const CRYSTAL_CATALOG_15: CrystalDef[] = [
  // ── 補木 (Wood) ──
  {
    id: "green_phantom",
    nameZh: "綠幽靈水晶",
    nameEn: "Green Phantom Quartz",
    wuxing: "木",
    highlightHex: "#86efac",
    midHex: "#15803d",
    deepHex: "#052e16",
    kabbalahLink: "第 7 質點 Netzach（金星翠綠）",
    blessing: "事業正財、貴人提攜、拓展人脈生機",
    wearTip: "公認最強「事業補木招正財」主石，建議戴左手納氣。",
  },
  {
    id: "peridot",
    nameZh: "橄欖石",
    nameEn: "Peridot",
    wuxing: "木",
    highlightHex: "#ecfccb",
    midHex: "#65a30d",
    deepHex: "#365314",
    kabbalahLink: "Liber 777 路徑 20 隱者（Col XL）",
    blessing: "生發活力、化解沉悶、吸引正向好運",
    wearTip: "清透嫩綠極適合與火行太陽石搭配「木火通明」配色。",
  },
  {
    id: "green_aventurine",
    nameZh: "綠東菱玉",
    nameEn: "Green Aventurine",
    wuxing: "木",
    highlightHex: "#a7f3d0",
    midHex: "#059669",
    deepHex: "#064e3b",
    kabbalahLink: "第 7 質點心輪安撫共鳴",
    blessing: "舒緩壓力、心輪療癒、提升機運直覺",
    wearTip: "質地溫潤平價，適合作為日常舒心補木底珠。",
  },

  // ── 補火 (Fire) ──
  {
    id: "sunstone",
    nameZh: "金太陽石",
    nameEn: "Golden Sunstone",
    wuxing: "火",
    highlightHex: "#fed7aa",
    midHex: "#ea580c",
    deepHex: "#7c2d12",
    kabbalahLink: "第 6 質點 Tiphareth（太陽核心）",
    blessing: "自信光芒、驅散低潮、增強曝光與行動力",
    wearTip: "內含赤鐵礦閃片，陽光下耀眼，補火首選主石。",
  },
  {
    id: "carnelian",
    nameZh: "南紅瑪瑙",
    nameEn: "Red Carnelian",
    wuxing: "火",
    highlightHex: "#fecaca",
    midHex: "#dc2626",
    deepHex: "#7f1d1d",
    kabbalahLink: "第 5 質點 Geburah（火星果敢）",
    blessing: "執行魄力、提振元氣、破除拖延猶豫",
    wearTip: "傳統東方喜慶補火之石，與綠幽靈共構經典木火生輝。",
  },
  {
    id: "amethyst",
    nameZh: "薰衣草紫水晶",
    nameEn: "Amethyst",
    wuxing: "火",
    highlightHex: "#e9d5ff",
    midHex: "#7e22ce",
    deepHex: "#3b0764",
    kabbalahLink: "Liber 777 Chesed & 徑 21 命運之輪（Col XL）",
    blessing: "貴人智慧、溫潤補火、靜心防小人",
    wearTip: "紫為火之雅色，適合想補火但不想太躁動的溫和氣質款。",
  },

  // ── 補土 (Earth) ──
  {
    id: "citrine",
    nameZh: "天然黃水晶",
    nameEn: "Natural Citrine",
    wuxing: "土",
    highlightHex: "#fef9c3",
    midHex: "#eab308",
    deepHex: "#854d0e",
    kabbalahLink: "第 6 質點 Tiphareth 黃金色階",
    blessing: "聚財守庫、副業偏財、穩固事業底氣",
    wearTip: "經典招財補土主石，與白水晶隔珠搭配最顯高級感。",
  },
  {
    id: "tigers_eye",
    nameZh: "金虎眼石",
    nameEn: "Golden Tiger's Eye",
    wuxing: "土",
    highlightHex: "#fde68a",
    midHex: "#b45309",
    deepHex: "#451a03",
    kabbalahLink: "第 10 質點 Malkuth 大地威儀",
    blessing: "沉穩決斷、堅守原則、提升職場話語權",
    wearTip: "貓眼絲光質感沉穩，男女皆宜的事業穩重款。",
  },
  {
    id: "smoky_quartz",
    nameZh: "茶水晶",
    nameEn: "Smoky Quartz",
    wuxing: "土",
    highlightHex: "#d6d3d1",
    midHex: "#78716c",
    deepHex: "#292524",
    kabbalahLink: "第 10 質點 Malkuth 落地之根",
    blessing: "接地定心、化解焦慮、化理想為實績",
    wearTip: "極簡低調大地色，適合思慮過多、需要踏實落地者。",
  },

  // ── 補金 (Metal) ──
  {
    id: "rutilated_quartz",
    nameZh: "金髮晶",
    nameEn: "Golden Rutilated Quartz",
    wuxing: "金",
    highlightHex: "#fef3c7",
    midHex: "#d97706",
    deepHex: "#78350f",
    kabbalahLink: "太陽 × 金行領袖能量",
    blessing: "領袖氣場、果決拍板、強效招財磁場",
    wearTip: "能量極強的「晶中之王」，搭配 18K 金隔珠質感滿分。",
  },
  {
    id: "rock_crystal",
    nameZh: "白水晶",
    nameEn: "Clear Rock Crystal",
    wuxing: "金",
    highlightHex: "#ffffff",
    midHex: "#e2e8f0",
    deepHex: "#94a3b8",
    kabbalahLink: "Liber 777 Kether & Malkuth（Col XL）",
    blessing: "淨化磁場、放大主石能量、清明專注",
    wearTip: "萬用五行調和石，可中和強烈色塊並放大手串整體共振。",
  },
  {
    id: "moonstone",
    nameZh: "藍光月光石",
    nameEn: "Blue Sheen Moonstone",
    wuxing: "金",
    highlightHex: "#f0f9ff",
    midHex: "#bae6fd",
    deepHex: "#64748b",
    kabbalahLink: "Liber 777 Yesod & 徑 13 女祭司（Col XL）",
    blessing: "柔和人緣、情感療癒、激發靈感直覺",
    wearTip: "溫潤柔和的補金水橋樑，特別適合增進感情與溫柔溝通。",
  },

  // ── 補水 (Water) ──
  {
    id: "aquamarine",
    nameZh: "海藍寶",
    nameEn: "Aquamarine",
    wuxing: "水",
    highlightHex: "#e0f2fe",
    midHex: "#38bdf8",
    deepHex: "#0369a1",
    kabbalahLink: "Liber 777 路徑 23 倒吊人（Col XL）",
    blessing: "清晰表達、談判順暢、冷靜舒緩情緒",
    wearTip: "喉輪補水首選，適合常需溝通、簡報、創作與客服者。",
  },
  {
    id: "lapis_lazuli",
    nameZh: "青金石",
    nameEn: "Lapis Lazuli",
    wuxing: "水",
    highlightHex: "#93c5fd",
    midHex: "#1d4ed8",
    deepHex: "#172554",
    kabbalahLink: "Liber 777 Chesed & 徑 21 命運之輪（Col XL）",
    blessing: "高階洞察、明辨是非、開拓長遠格局",
    wearTip: "深邃皇家藍點綴黃鐵礦金星，與 18K 金隔珠最為絕配。",
  },
  {
    id: "obsidian",
    nameZh: "金曜黑曜石",
    nameEn: "Gold Sheen Obsidian",
    wuxing: "水",
    highlightHex: "#71717a",
    midHex: "#27272a",
    deepHex: "#09090b",
    kabbalahLink: "Da'at 深淵守護結界石",
    blessing: "強力避煞、排解負能量、穩住氣場邊界",
    wearTip: "傳統建議戴右手排濁護身；搭配補木／補火石則可戴左手平衡。",
  },
];

export const CRYSTAL_BY_ID: Record<string, CrystalDef> = Object.fromEntries(
  CRYSTAL_CATALOG_15.map((c) => [c.id, c]),
);

/** Calculate real-world crystal bead count from wrist circumference (cm) & bead diameter (mm) */
export function computeBraceletBeadCount(wristCm: number, beadMm: number): number {
  // Standard jewelry formula: inner circumference = (wristCm * 10) + 14mm comfort slack
  const targetMm = wristCm * 10 + 14;
  return Math.max(12, Math.min(28, Math.round(targetMm / beadMm)));
}

/**
 * Generate a balanced crystal bead array from target BaZi Five Elements + selected pattern
 */
export function generateBraceletBeads(params: {
  targetElements: ElementName[];
  beadCount: number;
  pattern: BraceletPattern;
}): {
  beads: string[];
  recommendedCharmRuneId: string;
  formulaSummary: string;
} {
  const els: ElementName[] =
    params.targetElements.length > 0 ? params.targetElements.slice(0, 3) : ["火", "木"];
  const count = Math.max(12, Math.min(28, params.beadCount));

  const primaryPool = CRYSTAL_CATALOG_15.filter((c) => c.wuxing === els[0]);
  const secondaryPool =
    els.length >= 2
      ? CRYSTAL_CATALOG_15.filter((c) => c.wuxing === els[1])
      : primaryPool;
  const tertiaryPool =
    els.length >= 3
      ? CRYSTAL_CATALOG_15.filter((c) => c.wuxing === els[2])
      : CRYSTAL_CATALOG_15.filter((c) => c.id === "rock_crystal");

  const c1 = primaryPool[0]?.id || "sunstone";
  const c1Alt = primaryPool[1]?.id || c1;
  const c2 = secondaryPool[0]?.id || "green_phantom";
  const c2Alt = secondaryPool[1]?.id || c2;
  const c3 = tertiaryPool[0]?.id || "rock_crystal";

  const beads: string[] = [];
  if (params.pattern === "crown") {
    // Symmetrical boutique "Focal Crown" design: Top focal cluster of primary + secondary, rest harmonizing base
    for (let i = 0; i < count; i++) {
      if (i === 0) beads.push(c1);
      else if (i === 1 || i === count - 1) beads.push(c2);
      else if (i === 2 || i === count - 2) beads.push(c1Alt);
      else if (i === Math.floor(count / 2)) beads.push(c3);
      else if (i % 3 === 0) beads.push(c2Alt);
      else beads.push(i % 2 === 0 ? c1 : c2);
    }
  } else if (params.pattern === "alternating") {
    for (let i = 0; i < count; i++) {
      beads.push(i % 2 === 0 ? c1 : c2);
    }
  } else if (params.pattern === "gradient") {
    const seq = [c1, c1Alt, c2, c2Alt, c3];
    for (let i = 0; i < count; i++) {
      const mirrorIdx = i <= count / 2 ? i : count - i;
      const bucket = Math.min(seq.length - 1, Math.floor((mirrorIdx / (count / 2)) * seq.length));
      beads.push(seq[bucket]);
    }
  } else {
    // Minimalist single focal accent + clean harmonizing crystal
    for (let i = 0; i < count; i++) {
      if (i === 0) beads.push(c1);
      else if (i === 1 || i === count - 1) beads.push(c2);
      else beads.push(els.length >= 2 ? c2 : "rock_crystal");
    }
  }

  const charmRuneId = WUXING_BLESSING_RUNES[els[0]]?.[0] || "kenaz";
  const charmRune = RUNE_BY_ID[charmRuneId];
  const countsMap: Record<string, number> = {};
  for (const b of beads) countsMap[b] = (countsMap[b] || 0) + 1;

  const recipeParts = Object.entries(countsMap)
    .sort((a, b) => b[1] - a[1])
    .map(([id, cnt]) => `${CRYSTAL_BY_ID[id]?.nameZh || id} ×${cnt}`);

  const formulaSummary = `專補五行【${els.join(" ＋ ")}】配方：${recipeParts.join("、")}，搭配北歐祝福吊墜 ${charmRune?.glyph || "ᚲ"} ${charmRune?.nameEn || "Kenaz"}。`;

  return {
    beads,
    recommendedCharmRuneId: charmRuneId,
    formulaSummary,
  };
}

function escXml(s: string): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Generate a standalone 1200×1200 Boutique Crystal Bracelet Spec Card SVG
 * (Ready to export as PNG & hand directly to a crystal shop or DIY artisan!)
 */
export function buildBraceletSpecCardSvg(options: {
  beads: string[];
  wristCm: number;
  beadMm: number;
  spacerMetal: SpacerMetal;
  charmRuneId: string | null;
  targetElements: ElementName[];
  userName?: string;
}): string {
  const { beads, wristCm, beadMm, spacerMetal, charmRuneId, targetElements, userName } = options;
  const cx = 600;
  const cy = 460;
  const ringR = 248;
  const count = Math.max(beads.length, 1);
  const beadR = Math.min(44, Math.max(22, (Math.PI * ringR) / count - 4));

  const spacerHex =
    spacerMetal === "gold_18k"
      ? "#eab308"
      : spacerMetal === "silver_925"
      ? "#cbd5e1"
      : "#3f3f46";

  const uniqueCrystals = Array.from(new Set(beads))
    .map((id) => CRYSTAL_BY_ID[id])
    .filter(Boolean);

  const defs = uniqueCrystals
    .map(
      (c) => `<radialGradient id="bead-${c.id}" cx="33%" cy="28%" r="68%">
      <stop offset="0%" stop-color="${c.highlightHex}" />
      <stop offset="48%" stop-color="${c.midHex}" />
      <stop offset="100%" stop-color="${c.deepHex}" />
    </radialGradient>`,
    )
    .join("\n  ");

  const beadNodes = beads
    .map((id, idx) => {
      const angle = (idx * 2 * Math.PI) / count - Math.PI / 2;
      const bx = cx + Math.cos(angle) * ringR;
      const by = cy + Math.sin(angle) * ringR;
      const spacerAngle = ((idx + 0.5) * 2 * Math.PI) / count - Math.PI / 2;
      const sx = cx + Math.cos(spacerAngle) * ringR;
      const sy = cy + Math.sin(spacerAngle) * ringR;
      const showSpacer = idx === 0 || idx === count - 1 || idx === Math.floor(count / 2);

      return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${beadR.toFixed(1)}" fill="url(#bead-${id})" stroke="rgba(255,255,255,0.28)" stroke-width="1.5" />
      <ellipse cx="${(bx - beadR * 0.28).toFixed(1)}" cy="${(by - beadR * 0.3).toFixed(1)}" rx="${(beadR * 0.24).toFixed(1)}" ry="${(beadR * 0.14).toFixed(1)}" fill="#ffffff" opacity="0.52" transform="rotate(-28 ${(bx - beadR * 0.28).toFixed(1)} ${(by - beadR * 0.3).toFixed(1)})" />
      ${showSpacer ? `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7.5" fill="${spacerHex}" stroke="#fff" stroke-width="1" />` : ""}`;
    })
    .join("\n  ");

  const charmRune = charmRuneId ? RUNE_BY_ID[charmRuneId] : null;
  const charmSvg = charmRune
    ? `<g transform="translate(${cx}, ${(cy + ringR + beadR + 36).toFixed(1)})">
        <line x1="0" y1="-34" x2="0" y2="-16" stroke="${spacerHex}" stroke-width="3" />
        <circle cx="0" cy="0" r="24" fill="#18181f" stroke="${spacerHex}" stroke-width="3" />
        <text x="0" y="9" text-anchor="middle" font-size="28" font-weight="800" fill="${spacerHex}">${charmRune.glyph}</text>
      </g>`
    : "";

  const countsMap: Record<string, number> = {};
  for (const b of beads) countsMap[b] = (countsMap[b] || 0) + 1;
  const recipeLines = Object.entries(countsMap)
    .sort((a, b) => b[1] - a[1])
    .map(([id, cnt]) => {
      const c = CRYSTAL_BY_ID[id];
      return `${c.nameZh}（補${c.wuxing}）× ${cnt} 顆`;
    })
    .join("  ｜  ");

  const heading = userName
    ? `${userName}・專屬五行能量水晶手串訂製卡`
    : "中西合璧・五行能量水晶手串訂製卡";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200">
  <defs>
    ${defs}
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#12101e" />
      <stop offset="100%" stop-color="#1d172b" />
    </linearGradient>
  </defs>
  <rect width="1200" height="1200" rx="48" fill="url(#cardBg)" />
  <rect x="34" y="34" width="1132" height="1132" rx="36" fill="none" stroke="#d4a650" stroke-opacity="0.35" stroke-width="2" />
  <text x="600" y="102" text-anchor="middle" font-size="36" font-weight="800" fill="#fef08a">${escXml(heading)}</text>
  <text x="600" y="144" text-anchor="middle" font-size="22" fill="#cbd5e1">八字喜補五行：${escXml(targetElements.join(" ＋ "))}  ·  淨手圍 ${wristCm} cm  ·  珠徑 ${beadMm} mm（共 ${count} 顆）</text>

  <!-- Elastic Cord Halo -->
  <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="4" />
  ${beadNodes}
  ${charmSvg}

  <!-- Center Emblem -->
  <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="26" font-weight="800" fill="#fde68a">補${escXml(targetElements.join("・"))}</text>
  <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="18" fill="#94a3b8">${count} BEADS · ${beadMm}MM</text>

  <!-- Bottom Recipe Card -->
  <rect x="80" y="885" width="1040" height="220" rx="24" fill="rgba(255,255,255,0.06)" stroke="rgba(212,166,80,0.35)" stroke-width="1.5" />
  <text x="600" y="942" text-anchor="middle" font-size="24" font-weight="700" fill="#fef08a">配珠清單（可直接出示給水晶店或手作師傅）</text>
  <text x="600" y="998" text-anchor="middle" font-size="22" font-weight="600" fill="#f8fafc">${escXml(recipeLines)}</text>
  <text x="600" y="1056" text-anchor="middle" font-size="19" fill="#a7f3d0">${charmRune ? `附北歐祝福銀飾吊墜：${charmRune.glyph} ${charmRune.nameEn} ${charmRune.nameZh}` : "純粹晶石圓珠排列（無金屬吊墜）"} · 建議左手納氣佩戴</text>
</svg>`;
}

"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import type { HDCenterKey, HumanDesignResult } from "@/lib/types";
import { HD_CHANNELS_DB, HD_GATES_DB } from "@/lib/data/astroAndHumanDesignDB";
import { analyzeHumanDesignStructure } from "@/lib/data/humanDesignBridgingDB";
import { lookupGeneKey } from "@/lib/data/geneKeys64DB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { MotionStaggerGrid, MotionStaggerItem } from "@/components/common/MotionPrimitives";
import { Activity, Box, Compass, Fingerprint, Layers, Orbit, Sparkles, Zap } from "lucide-react";

const HumanDesign3DCanvas = dynamic(
  () => import("@/components/panels/HumanDesign3DCanvas").then((m) => m.HumanDesign3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] sm:h-[510px] rounded-2xl border border-[var(--accent-gold)]/40 bg-[#15100b] flex flex-col items-center justify-center gap-2 text-xs text-[#e5cfa0]">
        <Orbit className="w-6 h-6 animate-spin text-[#f0c75e]" />
        <span>正在初始化 3D 人類圖能量星陣...</span>
      </div>
    ),
  }
);

interface CenterMeta {
  key: HDCenterKey;
  name: string;
  short: string;
  en: string;
  shape: "tri-up" | "tri-down" | "square" | "diamond" | "tri-right" | "tri-left";
  x: number;
  y: number;
  definedColor: string;
  definedText: string;
  undefinedText: string;
}

const CENTERS_META: CenterMeta[] = [
  {
    key: "head",
    name: "頭腦中心",
    short: "頭腦",
    en: "Head",
    shape: "tri-up",
    x: 180,
    y: 52,
    definedColor: "#d9a94e",
    definedText: "擁有穩定固定的思考與提問方式，不易被外界雜訊牽著鼻子走。",
    undefinedText: "靈感接收器！擅長感知大家在關心什麼，但須提醒自己「不必解決別人的煩惱」。",
  },
  {
    key: "ajna",
    name: "邏輯中心",
    short: "邏輯",
    en: "Ajna",
    shape: "tri-down",
    x: 180,
    y: 126,
    definedColor: "#2e9e78",
    definedText: "思考框架明確一致，分析問題有獨到固定模型，值得信賴。",
    undefinedText: "思維極具彈性與開放度，能從多種角度看世界，不須強迫自己事事確定。",
  },
  {
    key: "throat",
    name: "喉嚨中心",
    short: "喉嚨",
    en: "Throat",
    shape: "square",
    x: 180,
    y: 206,
    definedColor: "#b8742a",
    definedText: "擁有穩定且具個人辨識度的表達、發聲與將想法顯化為行動的能量。",
    undefinedText: "表達風格會隨對象自動調頻，等被關注或邀請時開口，話語分量最有影響力。",
  },
  {
    key: "g",
    name: "G 中心（自我方向）",
    short: "G中心",
    en: "G Center",
    shape: "diamond",
    x: 180,
    y: 294,
    definedColor: "#dfb259",
    definedText: "內建人生羅盤，對自己「是誰、要去哪裡」有清晰穩定的方向感。",
    undefinedText: "對環境與同行者極度敏感！「選對地方與選對圈子」對你比努力更關鍵。",
  },
  {
    key: "heart",
    name: "意志力中心",
    short: "意志",
    en: "Heart / Ego",
    shape: "tri-up",
    x: 244,
    y: 324,
    definedColor: "#c8463e",
    definedText: "天生自帶承諾兌現力、商業價值感與競爭動力，說到做到。",
    undefinedText: "切記「永遠不需要向任何人證明自己的價值」！別因為想證明自己而亂下過度承諾。",
  },
  {
    key: "spleen",
    name: "直覺中心",
    short: "直覺",
    en: "Spleen",
    shape: "tri-right",
    x: 68,
    y: 378,
    definedColor: "#6372a8",
    definedText: "擁有極強的當下生存直覺與風險雷達，瞬間閃過的警訊往往最準。",
    undefinedText: "能敏銳察覺他人的不安全感，但有時容易對不適合的人事物過度留戀，該放手要果斷。",
  },
  {
    key: "solarPlexus",
    name: "情緒中心",
    short: "情緒",
    en: "Solar Plexus",
    shape: "tri-left",
    x: 292,
    y: 378,
    definedColor: "#cf8330",
    definedText: "自帶高低起伏的情緒波浪與豐沛感染力，重大決定務必等情緒沉澱清明再拍板。",
    undefinedText: "你是超級同理心雷達，容易吸收別人的焦慮或興奮——做決定前先獨處釐清這是不是自己的情緒。",
  },
  {
    key: "sacral",
    name: "薦骨中心",
    short: "薦骨",
    en: "Sacral",
    shape: "square",
    x: 180,
    y: 390,
    definedColor: "#bd3c34",
    definedText: "永動機般的生命續航引擎！投入真正熱愛的事會越做越有勁，靠身體直覺回應做選擇。",
    undefinedText: "你不適合拼長工時苦幹，而是靠策略、洞察與槓桿借力——每天記得在精疲力竭前主動收工休息。",
  },
  {
    key: "root",
    name: "根部中心",
    short: "根部",
    en: "Root",
    shape: "square",
    x: 180,
    y: 468,
    definedColor: "#935a2a",
    definedText: "擁有穩定的腎上腺素推進節奏，抗壓性高且能按自己步調化解截止壓力。",
    undefinedText: "容易被外界的「趕快、來不及了」催促感帶著跑——提醒自己慢下來，別在急迫感下倉促做決定。",
  },
];

const CENTER_POS: Record<HDCenterKey, { x: number; y: number }> = Object.fromEntries(
  CENTERS_META.map((c) => [c.key, { x: c.x, y: c.y }])
) as Record<HDCenterKey, { x: number; y: number }>;

interface ChannelTrackDef {
  id: string;
  gateA: number;
  gateB: number;
  centerA: HDCenterKey;
  centerB: HDCenterKey;
  offset: number;
}

/**
 * All 36 Canonical Human Design Channels with parallel track offsets so multiple channels
 * between the same pair of centers render cleanly side-by-side (Jovian / BodyGraph standard).
 */
const CHANNEL_TRACKS: ChannelTrackDef[] = [
  // Head <-> Ajna
  { id: "64-47", gateA: 64, gateB: 47, centerA: "head", centerB: "ajna", offset: -12 },
  { id: "61-24", gateA: 61, gateB: 24, centerA: "head", centerB: "ajna", offset: 0 },
  { id: "63-4", gateA: 63, gateB: 4, centerA: "head", centerB: "ajna", offset: 12 },
  // Ajna <-> Throat
  { id: "17-62", gateA: 17, gateB: 62, centerA: "ajna", centerB: "throat", offset: -12 },
  { id: "43-23", gateA: 43, gateB: 23, centerA: "ajna", centerB: "throat", offset: 0 },
  { id: "11-56", gateA: 11, gateB: 56, centerA: "ajna", centerB: "throat", offset: 12 },
  // Throat <-> G
  { id: "31-7", gateA: 31, gateB: 7, centerA: "throat", centerB: "g", offset: -12 },
  { id: "8-1", gateA: 8, gateB: 1, centerA: "throat", centerB: "g", offset: 0 },
  { id: "33-13", gateA: 33, gateB: 13, centerA: "throat", centerB: "g", offset: 12 },
  { id: "20-10", gateA: 20, gateB: 10, centerA: "throat", centerB: "g", offset: -20 },
  // Throat <-> Heart / Spleen / Solar Plexus / Sacral
  { id: "45-21", gateA: 45, gateB: 21, centerA: "throat", centerB: "heart", offset: 0 },
  { id: "16-48", gateA: 16, gateB: 48, centerA: "throat", centerB: "spleen", offset: -5 },
  { id: "20-57", gateA: 20, gateB: 57, centerA: "throat", centerB: "spleen", offset: 5 },
  { id: "35-36", gateA: 35, gateB: 36, centerA: "throat", centerB: "solarPlexus", offset: -5 },
  { id: "12-22", gateA: 12, gateB: 22, centerA: "throat", centerB: "solarPlexus", offset: 5 },
  { id: "20-34", gateA: 20, gateB: 34, centerA: "throat", centerB: "sacral", offset: -26 },
  // G <-> Heart / Spleen / Sacral
  { id: "25-51", gateA: 25, gateB: 51, centerA: "g", centerB: "heart", offset: 0 },
  { id: "10-57", gateA: 10, gateB: 57, centerA: "g", centerB: "spleen", offset: 0 },
  { id: "15-5", gateA: 15, gateB: 5, centerA: "g", centerB: "sacral", offset: -11 },
  { id: "2-14", gateA: 2, gateB: 14, centerA: "g", centerB: "sacral", offset: 0 },
  { id: "46-29", gateA: 46, gateB: 29, centerA: "g", centerB: "sacral", offset: 11 },
  { id: "10-34", gateA: 10, gateB: 34, centerA: "g", centerB: "sacral", offset: -19 },
  // Heart <-> Spleen / Solar Plexus
  { id: "26-44", gateA: 26, gateB: 44, centerA: "heart", centerB: "spleen", offset: 0 },
  { id: "40-37", gateA: 40, gateB: 37, centerA: "heart", centerB: "solarPlexus", offset: 0 },
  // Spleen <-> Sacral & Sacral <-> Solar Plexus
  { id: "50-27", gateA: 50, gateB: 27, centerA: "spleen", centerB: "sacral", offset: -5 },
  { id: "57-34", gateA: 57, gateB: 34, centerA: "spleen", centerB: "sacral", offset: 5 },
  { id: "59-6", gateA: 59, gateB: 6, centerA: "sacral", centerB: "solarPlexus", offset: 0 },
  // Sacral <-> Root
  { id: "42-53", gateA: 42, gateB: 53, centerA: "sacral", centerB: "root", offset: -12 },
  { id: "3-60", gateA: 3, gateB: 60, centerA: "sacral", centerB: "root", offset: 0 },
  { id: "9-52", gateA: 9, gateB: 52, centerA: "sacral", centerB: "root", offset: 12 },
  // Spleen <-> Root
  { id: "32-54", gateA: 32, gateB: 54, centerA: "spleen", centerB: "root", offset: -9 },
  { id: "28-38", gateA: 28, gateB: 38, centerA: "spleen", centerB: "root", offset: 0 },
  { id: "18-58", gateA: 18, gateB: 58, centerA: "spleen", centerB: "root", offset: 9 },
  // Solar Plexus <-> Root
  { id: "49-19", gateA: 49, gateB: 19, centerA: "solarPlexus", centerB: "root", offset: -9 },
  { id: "55-39", gateA: 55, gateB: 39, centerA: "solarPlexus", centerB: "root", offset: 0 },
  { id: "30-41", gateA: 30, gateB: 41, centerA: "solarPlexus", centerB: "root", offset: 9 },
];

function canonicalChannelId(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function HumanDesignPanel({ hd }: { hd: HumanDesignResult }) {
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [selectedCenter, setSelectedCenter] = useState<HDCenterKey>(
    hd.definedCenters[0] || "sacral"
  );
  const [selectedGate, setSelectedGate] = useState<number>(hd.personality[0]?.gate || 1);
  const [focusedChannelId, setFocusedChannelId] = useState<string | null>(null);

  const hdStructure = useMemo(() => analyzeHumanDesignStructure(hd), [hd]);
  const bridgingChannelIds = useMemo(
    () =>
      hdStructure.bridgingGates.map((bg) => {
        const [g1, g2] = bg.channelId.split("-").map(Number);
        return canonicalChannelId(g1, g2);
      }),
    [hdStructure.bridgingGates]
  );
  const bridgingChannelSet = useMemo(() => new Set(bridgingChannelIds), [bridgingChannelIds]);

  const definedSet = useMemo(() => new Set(hd.definedCenters), [hd.definedCenters]);
  const designGateSet = useMemo(() => new Set(hd.design.map((a) => a.gate)), [hd.design]);
  const persGateSet = useMemo(() => new Set(hd.personality.map((a) => a.gate)), [hd.personality]);

  const channelMetaMap = useMemo(() => {
    const m = new Map<string, (typeof HD_CHANNELS_DB)[number]>();
    for (const c of HD_CHANNELS_DB) {
      const [g1, g2] = c.id.split("-").map(Number);
      m.set(canonicalChannelId(g1, g2), c);
    }
    return m;
  }, []);

  const focusedCenter = CENTERS_META.find((c) => c.key === selectedCenter) || CENTERS_META[0];
  const isFocusedDefined = definedSet.has(focusedCenter.key);

  // Active gates inside the currently focused center
  const activeGatesInCenter = useMemo(() => {
    const allActive = new Set([...designGateSet, ...persGateSet]);
    return [...allActive]
      .filter((g) => HD_GATES_DB[g]?.center === selectedCenter)
      .sort((a, b) => a - b);
  }, [designGateSet, persGateSet, selectedCenter]);

  const getGateMode = (g: number): "none" | "design" | "pers" | "both" => {
    const d = designGateSet.has(g);
    const p = persGateSet.has(g);
    if (d && p) return "both";
    if (d) return "design";
    if (p) return "pers";
    return "none";
  };

  const renderHalfSegment = (
    key: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    mode: "none" | "design" | "pers" | "both",
    isComplete: boolean,
    isEmphasized: boolean
  ) => {
    if (mode === "none") return null;
    const width = isComplete ? (isEmphasized ? 5.6 : 4.2) : 2.8;
    const redColor = "#b83227";
    const inkColor = "var(--text-main)";

    if (mode === "both") {
      return (
        <g key={key}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={redColor}
            strokeWidth={width}
            strokeLinecap="round"
          />
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={inkColor}
            strokeWidth={width}
            strokeDasharray="4 4"
            strokeLinecap="butt"
          />
        </g>
      );
    }

    return (
      <line
        key={key}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={mode === "design" ? redColor : inkColor}
        strokeWidth={width}
        strokeOpacity={isComplete ? 0.94 : 0.72}
        strokeLinecap="round"
      />
    );
  };

  const renderShape = (c: CenterMeta) => {
    const isDef = definedSet.has(c.key);
    const isSel = selectedCenter === c.key;
    const fill = isDef ? c.definedColor : "var(--bg-card)";
    const stroke = isSel
      ? "var(--accent-cinnabar)"
      : isDef
      ? "var(--text-main)"
      : "var(--border-strong)";
    const sw = isSel ? 2.8 : isDef ? 1.5 : 1.3;

    let shapeEl: React.ReactNode;
    let haloEl: React.ReactNode = null;

    if (c.shape === "tri-up") {
      const pts = `${c.x},${c.y - 25} ${c.x - 27},${c.y + 21} ${c.x + 27},${c.y + 21}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.94 : 1} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
      if (isSel) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      else if (isDef) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
    } else if (c.shape === "tri-down") {
      const pts = `${c.x - 27},${c.y - 21} ${c.x + 27},${c.y - 21} ${c.x},${c.y + 25}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.94 : 1} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
      if (isSel) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      else if (isDef) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
    } else if (c.shape === "diamond") {
      const pts = `${c.x},${c.y - 28} ${c.x + 28},${c.y} ${c.x},${c.y + 28} ${c.x - 28},${c.y}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.94 : 1} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
      if (isSel) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      else if (isDef) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
    } else if (c.shape === "tri-right") {
      const pts = `${c.x - 22},${c.y - 26} ${c.x + 25},${c.y} ${c.x - 22},${c.y + 26}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.94 : 1} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
      if (isSel) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      else if (isDef) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
    } else if (c.shape === "tri-left") {
      const pts = `${c.x + 22},${c.y - 26} ${c.x - 25},${c.y} ${c.x + 22},${c.y + 26}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.94 : 1} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
      if (isSel) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      else if (isDef) haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
    } else {
      shapeEl = (
        <rect
          x={c.x - 23}
          y={c.y - 21}
          width={46}
          height={42}
          rx={7}
          fill={fill}
          fillOpacity={isDef ? 0.94 : 1}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
      if (isSel) {
        haloEl = (
          <rect
            x={c.x - 28}
            y={c.y - 26}
            width={56}
            height={52}
            rx={10}
            fill={c.definedColor}
            className="hd-center-halo"
          />
        );
      } else if (isDef) {
        haloEl = (
          <rect
            x={c.x - 26}
            y={c.y - 24}
            width={52}
            height={48}
            rx={9}
            fill={c.definedColor}
            className="hd-defined-breathe"
          />
        );
      }
    }

    return (
      <g
        key={c.key}
        className="cursor-pointer"
        onClick={() => {
          setSelectedCenter(c.key);
          setFocusedChannelId(null);
        }}
      >
        <circle cx={c.x} cy={c.y} r={32} fill="transparent" />
        {haloEl}
        {shapeEl}
        <text
          x={c.x}
          y={c.y + 4}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="bold"
          fill={isDef ? "#18130d" : "var(--text-main)"}
        >
          {c.short}
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="雙色解剖級「人類圖（Human Design BodyGraph）」互動說明書"
        summary="人體圖已實裝官方 36 條平行通道與紅／黑雙色標記：紅線＝出生前 88° 潛意識設計、墨線＝出生當下意識個性、紅黑斑馬紋＝意識與潛意識雙重接通！"
        details={[
          "僅亮半段的線條稱為「懸掛閘門（Hanging Gate）」——代表該潛力會透過對的人或流日過境接通產生火花；雙端接通並帶流動金光者為你的「穩定天賦通道」。",
          "點擊九大能量中心可檢視有色／空白指南與該中心所有啟動閘門；點擊下方「已接通天賦通道」可即時在人體圖上高亮能量迴路。",
          "紅黑雙側 26 顆行星閘門皆可點擊，即時展開對應《周易》六十四卦、高頻天賦與低頻提醒。",
        ]}
      />

      {/* Core Human Design Archetype Strip */}
      <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Fingerprint className="w-5 h-5 tone-cinnabar" />
            人類圖原廠能量藍圖 · Human Design
          </h3>
          <span className="text-[11px] px-2.5 py-1 rounded-full glass-pill font-semibold">
            302.25° 官方輪盤 · 64 閘門 × 36 通道
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
          <div className="surface-elevated rounded-xl p-3 space-y-0.5 card-interactive animate-scroll-reveal stagger-1">
            <div className="text-[10px] text-[var(--text-muted)]">能量類型 Type</div>
            <div className="text-base font-serif-editorial font-extrabold tone-cinnabar">{hd.type}</div>
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              {hd.typeEn} · {hd.definition}
            </div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5 card-interactive animate-scroll-reveal stagger-2">
            <div className="text-[10px] text-[var(--text-muted)]">人生策略 Strategy</div>
            <div className="text-sm font-extrabold">{hd.strategy}</div>
            <div className="text-[11px] tone-jade font-semibold">滿足訊號：{hd.signature}</div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5 card-interactive animate-scroll-reveal stagger-3">
            <div className="text-[10px] text-[var(--text-muted)]">內在權威 Authority</div>
            <div className="text-sm font-extrabold tone-indigo">{hd.authority}</div>
            <div className="text-[11px] tone-cinnabar font-semibold">非我警示：{hd.notSelf}</div>
          </div>
          <div className="surface-elevated rounded-xl p-3 space-y-0.5 card-interactive animate-scroll-reveal stagger-4">
            <div className="text-[10px] text-[var(--text-muted)]">人生角色 Profile</div>
            <div className="text-base font-serif-editorial font-extrabold tone-gold">
              {hd.profile} {hd.profileName}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              已定義 {hd.definedCenters.length}/9 中心 · {hd.channels.length} 條通道
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="surface-elevated rounded-xl p-3.5 leading-relaxed border-l-3 border-[var(--accent-gold)]">
            <strong className="tone-gold">你的類型白話指南：</strong>
            {hd.typePlainGuide}
          </div>
          <div className="surface-elevated rounded-xl p-3.5 leading-relaxed border-l-3 border-[var(--accent-cyan)]">
            <strong className="tone-indigo">最佳決策權威用法：</strong>
            {hd.authorityExplain}
          </div>
        </div>
      </div>

      {/* Main Interactive BodyGraph + Center & Channel Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Dual-Mode Interactive 3D Holographic Star-Field ⇄ 2D Living SVG BodyGraph */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col items-center space-y-3">
          {/* 3D ⇄ 2D Mode Switcher */}
          <div className="w-full flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex p-0.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                  viewMode === "3d" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                3D 能量星陣
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                  viewMode === "2d" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                2D 解剖詳圖
              </button>
            </div>
            <span className="tag-metric text-[10px]">
              {hd.definedCenters.length}/9 中心 · {hd.channels.length} 通道
            </span>
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "3d" ? (
              <motion.div
                key="hd-stage-3d"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <HumanDesign3DCanvas
                  hd={hd}
                  selectedCenter={selectedCenter}
                  focusedChannelId={focusedChannelId}
                  bridgingChannelIds={bridgingChannelIds}
                  onSelectCenter={(key) => {
                    setSelectedCenter(key);
                    setFocusedChannelId(null);
                  }}
                  onFallbackTo2D={() => setViewMode("2d")}
                />
              </motion.div>
            ) : (
              <motion.div
                key="hd-stage-2d"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="w-full flex justify-center"
              >
                <svg
                  viewBox="0 0 360 520"
                  className="w-full max-w-[344px] h-auto select-none"
                  role="img"
                  aria-label="人類圖九大能量中心與36通道雙色解剖圖"
                >
                  <defs>
                    <radialGradient id="hdAuraGrad" cx="50%" cy="46%" r="52%">
                      <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.16" />
                      <stop offset="65%" stopColor="var(--accent-cinnabar)" stopOpacity="0.04" />
                      <stop offset="100%" stopColor="var(--bg-card)" stopOpacity="0" />
                    </radialGradient>
                    <filter id="hdPhotonGlow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Ambient Aura Field + Slow Rotating Sacred Energy Ring */}
                  <ellipse cx="180" cy="260" rx="164" ry="244" fill="url(#hdAuraGrad)" />
                  <ellipse
                    cx="180"
                    cy="260"
                    rx="156"
                    ry="236"
                    fill="none"
                    stroke="var(--accent-gold)"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                    strokeDasharray="3 8"
                    className="hd-aura-orbit"
                  />

                  {/* Graceful Classical Human Head-Neck-Shoulders-Torso Silhouette */}
                  <path
                    d="M 180 14
                       C 220 14, 242 46, 238 92
                       C 235 124, 218 150, 212 168
                       C 248 182, 312 204, 330 256
                       C 346 302, 344 410, 326 498
                       L 34 498
                       C 16 410, 14 302, 30 256
                       C 48 204, 112 182, 148 168
                       C 142 150, 125 124, 122 92
                       C 118 46, 140 14, 180 14 Z"
                    fill="var(--bg-card-elevated)"
                    fillOpacity="0.38"
                    stroke="var(--accent-gold)"
                    strokeOpacity="0.34"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />

                  {/* All 36 Canonical Parallel Channels (Base Track + Red/Black + Bridging Pulse + Flowing Photon Orbs) */}
                  {CHANNEL_TRACKS.map((tr, trIdx) => {
                    const pa = CENTER_POS[tr.centerA];
                    const pb = CENTER_POS[tr.centerB];
                    const dx = pb.x - pa.x;
                    const dy = pb.y - pa.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const nx = (-dy / len) * tr.offset;
                    const ny = (dx / len) * tr.offset;

                    const x1 = pa.x + nx;
                    const y1 = pa.y + ny;
                    const x2 = pb.x + nx;
                    const y2 = pb.y + ny;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;

                    const modeA = getGateMode(tr.gateA);
                    const modeB = getGateMode(tr.gateB);
                    const isComplete = modeA !== "none" && modeB !== "none";
                    const canonId = canonicalChannelId(tr.gateA, tr.gateB);
                    const isFocusedChan = focusedChannelId === canonId;
                    const isBridgingChan = bridgingChannelSet.has(canonId);
                    const touchesSelectedCenter =
                      tr.centerA === selectedCenter || tr.centerB === selectedCenter;
                    const isEmphasized = isFocusedChan || (isComplete && touchesSelectedCenter);

                    return (
                      <g key={tr.id}>
                        {/* Subtle Unactivated Background Channel Track */}
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="var(--border-subtle)"
                          strokeWidth={2.2}
                          strokeOpacity={0.55}
                          strokeLinecap="round"
                        />

                        {/* Focused Channel Outer Golden Highlight */}
                        {(isComplete || isBridgingChan) && isFocusedChan && (
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={isBridgingChan ? "#3b82f6" : "var(--accent-gold)"}
                            strokeWidth={9.5}
                            strokeOpacity={0.34}
                            strokeLinecap="round"
                          />
                        )}

                        {/* Split-Definition Bridging Gate Indigo Pulse */}
                        {isBridgingChan && !isComplete && (
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="#3b82f6"
                            strokeWidth={isFocusedChan ? 4.2 : 2.6}
                            strokeLinecap="round"
                            className="hd-bridging-pulse"
                          />
                        )}

                        {/* Gate A & Gate B Half-Segments */}
                        {renderHalfSegment(`${tr.id}-a`, x1, y1, mx, my, modeA, isComplete, isEmphasized)}
                        {renderHalfSegment(`${tr.id}-b`, mx, my, x2, y2, modeB, isComplete, isEmphasized)}

                        {/* Living Golden Life-Force Pulse + Gliding Photon Orb along Complete Connected Channels */}
                        {isComplete && (
                          <>
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="#f6e0a8"
                              strokeWidth={1.7}
                              strokeOpacity={0.88}
                              strokeLinecap="round"
                              className="hd-channel-flow"
                            />
                            <circle
                              r={isFocusedChan ? 3.8 : 2.7}
                              fill="#fff6d4"
                              filter="url(#hdPhotonGlow)"
                            >
                              <animateMotion
                                dur={`${2.4 + (trIdx % 4) * 0.45}s`}
                                repeatCount="indefinite"
                                path={`M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`}
                              />
                            </circle>
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* 9 Interactive Energy Centers */}
                  {CENTERS_META.map((c) => renderShape(c))}
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Dual-Color & Bridging Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10.5px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-1 rounded-full bg-[#b83227] inline-block" />
              紅線・潛意識設計
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-1 rounded-full bg-[var(--text-main)] inline-block" />
              墨線・意識個性
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#d9a94e] inline-block" />
              有色＝穩定定義
            </span>
            {bridgingChannelIds.length > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-3 h-1 rounded-full bg-[#3b82f6] inline-block" />
                藍光＝橋接通道
              </span>
            )}
          </div>

          {/* Mobile 9-Center Quick-Tap Rail */}
          <div className="flex lg:hidden items-center gap-1.5 w-full overflow-x-auto pt-1 pb-0.5 no-scrollbar snap-x">
            {CENTERS_META.map((c) => {
              const isDef = definedSet.has(c.key);
              const isSel = selectedCenter === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => {
                    setSelectedCenter(c.key);
                    setFocusedChannelId(null);
                  }}
                  className={`snap-start shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1 active:scale-95 ${
                    isSel
                      ? "btn-imperial border-transparent"
                      : "surface-elevated border-[var(--border-subtle)] text-[var(--text-main)]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{
                      backgroundColor: isDef ? c.definedColor : "transparent",
                      border: `1.5px solid ${isSel ? "#fdf8ee" : isDef ? c.definedColor : "var(--text-muted)"}`,
                    }}
                  />
                  <span>{c.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Center Detail + Active Gates in Center + Profile + Interactive Channels */}
        <div className="lg:col-span-7 space-y-4">
          {/* Selected Center Plain Explainer + Active Gates in this Center */}
          <div
            key={focusedCenter.key}
            className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/55 space-y-3 animate-scroll-reveal"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm inline-block shrink-0"
                  style={{
                    backgroundColor: isFocusedDefined ? focusedCenter.definedColor : "transparent",
                    border: `2px solid ${focusedCenter.definedColor}`,
                  }}
                />
                {focusedCenter.name}（{focusedCenter.en}）
              </div>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  isFocusedDefined ? "pill-gold" : "pill-indigo"
                }`}
              >
                {isFocusedDefined ? "● 有色（穩定定義）" : "○ 空白（開放智慧）"}
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed">
              {isFocusedDefined ? focusedCenter.definedText : focusedCenter.undefinedText}
            </p>

            {/* Active Gates inside this Center */}
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                本中心已啟動閘門（點擊查看對應易經卦與天賦）：
              </div>
              {activeGatesInCenter.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {activeGatesInCenter.map((g) => {
                    const mode = getGateMode(g);
                    const isSelG = selectedGate === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGate(g)}
                        className={`text-[11px] px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer flex items-center gap-1 border active:scale-95 ${
                          isSelG
                            ? "btn-imperial border-transparent"
                            : mode === "design"
                            ? "pill-cinnabar"
                            : mode === "both"
                            ? "pill-gold"
                            : "surface-elevated border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="font-mono">{g}</span>
                        <span>{HD_GATES_DB[g]?.theme.slice(0, 4)}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-[11px] text-[var(--text-muted)]">
                  本中心無固定啟動閘門（完全開放吸收中心，對外界環境高度敏銳）。
                </span>
              )}
            </div>
          </div>

          {/* Connected Channels (Clickable to highlight on BodyGraph + Circuit Tag!) */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                <Activity className="w-4 h-4 tone-cinnabar" />
                你已接通的天賦通道（共 {hd.channels.length} 條）
              </h4>
              <span className="text-[11px] text-[var(--text-muted)]">點擊通道即時在人體圖上發光高亮</span>
            </div>

            {hd.channels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hd.channels.map((ch) => {
                  const canon = canonicalChannelId(ch.gates[0], ch.gates[1]);
                  const dbMeta = channelMetaMap.get(canon);
                  const isFocus = focusedChannelId === canon;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setFocusedChannelId(isFocus ? null : canon);
                        setSelectedCenter(ch.centers[0]);
                      }}
                      className={`text-left rounded-xl p-3 text-xs space-y-1.5 transition-all cursor-pointer border active:scale-[0.99] ${
                        isFocus
                          ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                          : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-editorial font-bold text-sm tone-cinnabar flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 tone-gold shrink-0" />
                          {ch.name}
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded surface-card font-bold">
                          {ch.id}
                        </span>
                      </div>
                      {dbMeta && (
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <span className="px-1.5 py-0.2 rounded pill-indigo font-bold">
                            {dbMeta.circuit}
                          </span>
                          <span className="text-[var(--text-muted)]">{dbMeta.centers}</span>
                        </div>
                      )}
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{ch.theme}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                無固定接通通道（反映者格局），你的天賦會隨流日行星過境而多元流動。
              </p>
            )}
          </div>

          {/* Profile & Incarnation Cross */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <Compass className="w-4 h-4 tone-gold" />
              人生角色 {hd.profile}（{hd.profileName}）與輪迴交叉
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed">{hd.profileExplain}</p>
            <div className="text-xs surface-elevated rounded-xl px-3.5 py-2.5 text-[var(--text-muted)]">
              <strong className="tone-gold">輪迴交叉：</strong>
              {hd.incarnationCross}
              <div className="text-[10.5px] mt-0.5 opacity-80 font-mono">
                設計紅星天文時刻（太陽精準退行 88°）：{hd.designDateUtc}
              </div>
            </div>

            {/* Split-Definition Structure & Deterministic Bridging Gates Calculator (Clickable to highlight on 3D/2D BodyGraph!) */}
            {(() => {
              const hdStruct = hdStructure;
              return (
                <div className="pt-2 space-y-2.5 border-t border-[var(--border-subtle)] text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-serif-editorial font-bold tone-cinnabar flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 tone-gold" />
                      定義結構精算：{hdStruct.definition}
                      {hdStruct.islandCount >= 2 ? `（${hdStruct.islandCount} 座能量島嶼）` : ""}
                    </div>
                    <span className="tag-metric">
                      {hdStruct.bridgingGates.length > 0
                        ? `檢出 ${hdStruct.bridgingGates.length} 個橋接閘門・點擊高亮`
                        : hdStruct.definition === "單一定義"
                        ? "自給自足單一迴路"
                        : "環境能量鏡像"}
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                    {hdStruct.definitionPlainGuide}
                  </p>
                  {hdStruct.bridgingGates.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {hdStruct.bridgingGates.map((bg) => {
                        const [g1, g2] = bg.channelId.split("-").map(Number);
                        const canon = canonicalChannelId(g1, g2);
                        const isFocus = focusedChannelId === canon;
                        return (
                          <button
                            key={`bridge-${bg.gate}-${bg.channelId}`}
                            type="button"
                            onClick={() => {
                              setFocusedChannelId(isFocus ? null : canon);
                              setSelectedGate(bg.gate);
                            }}
                            className={`editorial-callout callout-indigo text-left space-y-1 cursor-pointer transition-all active:scale-[0.99] ${
                              isFocus ? "ring-2 ring-[#3b82f6]/55 shadow-sm" : "hover:border-[var(--border-strong)]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <span className="font-bold tone-indigo">
                                ⚡ 橋接閘門 {bg.gate}（{bg.iching}）
                              </span>
                              <span className="tag-slip pill-gold font-mono text-[10px]">
                                接通 {bg.channelId} {bg.channelName}
                              </span>
                            </div>
                            <p className="text-[11px] leading-relaxed text-[var(--text-main)]/92">
                              {bg.whyAttracted}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Gene Keys 64 Frequency Spectrum for the 4 Core Incarnation Cross Gates */}
            {(() => {
              const coreGates = [
                { role: "意識太陽（人生志業）", act: hd.personality[0], pill: "pill-gold" },
                { role: "意識地球（紮根平衡）", act: hd.personality[1], pill: "pill-indigo" },
                { role: "設計太陽（潛意識光芒）", act: hd.design[0], pill: "pill-cinnabar" },
                { role: "設計地球（身心底盤）", act: hd.design[1], pill: "pill-jade" },
              ]
                .map((x) => ({
                  ...x,
                  gk: x.act ? lookupGeneKey(x.act.gate) : null,
                }))
                .filter((x) => x.act && x.gk);
              if (coreGates.length === 0) return null;
              return (
                <div className="pt-2 space-y-2 border-t border-[var(--border-subtle)]">
                  <div className="text-xs font-serif-editorial font-bold tone-indigo flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 tone-gold" />
                    輪迴交叉四軸 × 基因天命（Gene Keys 64 閘門：陰影 → 天賦 → 悉地）
                  </div>
                  <MotionStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {coreGates.map(({ role, act, gk, pill }) => (
                      <MotionStaggerItem key={role}>
                        <div className="surface-elevated card-interactive rounded-xl p-3 border border-[var(--border-subtle)] space-y-1.5 text-xs h-full">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${pill}`}>
                              {role}
                            </span>
                            <span className="font-mono text-[10.5px] font-bold text-[var(--text-muted)]">
                              閘門 {act!.gate}.{act!.line} · {gk!.hexagramZh}卦
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1 font-serif-editorial font-bold text-xs tracking-wide">
                            <span className="tone-cinnabar">{gk!.shadowZh.split("（")[0]}</span>
                            <span className="opacity-50">→</span>
                            <span className="tone-jade">{gk!.giftZh.split("（")[0]}</span>
                            <span className="opacity-50">→</span>
                            <span className="tone-gold">{gk!.siddhiZh.split("（")[0]}</span>
                          </div>
                          <p className="text-[11.5px] text-[var(--text-muted)] leading-[1.72]">
                            {gk!.upgradePractice}
                          </p>
                        </div>
                      </MotionStaggerItem>
                    ))}
                  </MotionStaggerGrid>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Design (Red) vs Personality (Black) 13-Planet Gate.Line Columns + Live Gate Inspector */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 tone-gold" />
            雙側 26 星閘門明細（紅星＝潛意識設計 ｜ 黑星＝意識個性）
          </h4>
          <span className="text-[11px] text-[var(--text-muted)]">點擊任一閘門查看對應易經卦與高低頻解說</span>
        </div>

        {HD_GATES_DB[selectedGate] && (
          <div
            key={`gate-${selectedGate}`}
            className="surface-elevated rounded-xl p-3.5 border border-[var(--accent-gold)]/50 space-y-1.5 text-xs animate-scroll-reveal"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-serif-editorial text-sm tone-cinnabar">
                第 {selectedGate} 號閘門 · {HD_GATES_DB[selectedGate].theme}
              </strong>
              <span className="text-[11px] px-2 py-0.5 rounded-full pill-gold font-bold">
                對應周易：《{HD_GATES_DB[selectedGate].iching}》
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg px-2.5 py-1.5 pill-jade">
                <strong>✦ 高頻天賦：</strong>
                {HD_GATES_DB[selectedGate].gift}
              </div>
              <div className="rounded-lg px-2.5 py-1.5 pill-cinnabar">
                <strong>▸ 低頻提醒：</strong>
                {HD_GATES_DB[selectedGate].shadow}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold tone-cinnabar">設計 Design（紅 · 出生前 88°）</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
              {hd.design.map((a) => {
                const isSel = selectedGate === a.gate;
                return (
                  <button
                    key={`d-${a.planet}`}
                    type="button"
                    onClick={() => {
                      setSelectedGate(a.gate);
                      const c = HD_GATES_DB[a.gate]?.center;
                      if (c) setSelectedCenter(c);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between cursor-pointer border transition-all active:scale-95 ${
                      isSel
                        ? "bg-[var(--accent-cinnabar-bg)] border-[var(--accent-cinnabar)]"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="text-[var(--text-muted)]">
                      {a.symbol} {a.planet}
                    </span>
                    <span className="font-mono font-bold tone-cinnabar">
                      {a.gate}.{a.line}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold tone-gold">個性 Personality（黑 · 出生當下）</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
              {hd.personality.map((a) => {
                const isSel = selectedGate === a.gate;
                return (
                  <button
                    key={`p-${a.planet}`}
                    type="button"
                    onClick={() => {
                      setSelectedGate(a.gate);
                      const c = HD_GATES_DB[a.gate]?.center;
                      if (c) setSelectedCenter(c);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between cursor-pointer border transition-all active:scale-95 ${
                      isSel
                        ? "bg-[var(--accent-gold-bg)] border-[var(--accent-gold)]"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="text-[var(--text-muted)]">
                      {a.symbol} {a.planet}
                    </span>
                    <span className="font-mono font-bold tone-gold">
                      {a.gate}.{a.line}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

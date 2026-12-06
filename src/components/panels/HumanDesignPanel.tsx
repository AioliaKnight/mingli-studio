"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { HDCenterKey, HumanDesignResult } from "@/lib/types";
import { HD_CHANNELS_DB, HD_GATES_DB } from "@/lib/data/astroAndHumanDesignDB";
import { analyzeHumanDesignStructure } from "@/lib/data/humanDesignBridgingDB";
import { lookupGeneKey } from "@/lib/data/geneKeys64DB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { MotionStaggerGrid, MotionStaggerItem } from "@/components/common/MotionPrimitives";
import { Activity, Compass, Fingerprint, Layers, Pause, Play, Sparkles, X, Zap } from "lucide-react";

type HDLayerFilter = "all" | "design" | "pers" | "complete";

interface CenterMeta {
  key: HDCenterKey;
  name: string;
  short: string;
  en: string;
  shape: "tri-up" | "tri-down" | "square" | "diamond" | "tri-right" | "tri-left";
  x: number;
  y: number;
  definedColor: string;
  definedLight: string;
  definedDeep: string;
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
    definedLight: "#f4d98c",
    definedDeep: "#b9842c",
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
    definedLight: "#5ed0a7",
    definedDeep: "#1e7a5b",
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
    definedLight: "#df9e54",
    definedDeep: "#8d5218",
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
    definedLight: "#fae198",
    definedDeep: "#be8a2b",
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
    definedLight: "#eb786e",
    definedDeep: "#992822",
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
    definedLight: "#8e9fd4",
    definedDeep: "#435184",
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
    definedLight: "#f0b063",
    definedDeep: "#a15e18",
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
    definedLight: "#e56a60",
    definedDeep: "#8f221b",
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
    definedLight: "#c1844e",
    definedDeep: "#6c3e18",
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
  const [layerFilter, setLayerFilter] = useState<HDLayerFilter>("all");
  const [isAnimPlaying, setIsAnimPlaying] = useState<boolean>(true);
  const [selectedCenter, setSelectedCenter] = useState<HDCenterKey>(
    hd.definedCenters[0] || "sacral"
  );
  const [selectedGate, setSelectedGate] = useState<number>(hd.personality[0]?.gate || 1);
  const [focusedChannelId, setFocusedChannelId] = useState<string | null>(null);
  const [hoveredChannelId, setHoveredChannelId] = useState<string | null>(null);
  const [hoveredCenter, setHoveredCenter] = useState<HDCenterKey | null>(null);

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

  // Active gate count per center for quick visual telemetry
  const centerGateCountMap = useMemo(() => {
    const allActive = new Set([...designGateSet, ...persGateSet]);
    const counts: Record<string, number> = {};
    for (const g of allActive) {
      const c = HD_GATES_DB[g]?.center;
      if (c) counts[c] = (counts[c] || 0) + 1;
    }
    return counts;
  }, [designGateSet, persGateSet]);

  const getFilteredGateMode = (
    g: number,
    isComplete: boolean
  ): "none" | "design" | "pers" | "both" => {
    const raw = getGateMode(g);
    if (raw === "none") return "none";
    if (layerFilter === "complete") return isComplete ? raw : "none";
    if (layerFilter === "design") return raw === "design" || raw === "both" ? "design" : "none";
    if (layerFilter === "pers") return raw === "pers" || raw === "both" ? "pers" : "none";
    return raw;
  };

  const renderHalfSegment = (
    key: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    mode: "none" | "design" | "pers" | "both",
    isComplete: boolean,
    isEmphasized: boolean,
    isDimmed: boolean
  ) => {
    if (mode === "none") return null;
    const width = isComplete ? (isEmphasized ? 6 : 4.4) : isEmphasized ? 3.8 : 2.9;
    const redColor = "url(#hdRedStroke)";
    const inkColor = "var(--text-main)";
    const op = isDimmed ? 0.24 : isComplete ? 0.96 : 0.78;

    if (mode === "both") {
      return (
        <g key={key} style={{ opacity: op, transition: "opacity 240ms ease" }}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#c13428"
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
            strokeDasharray="4.5 4.5"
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
        strokeOpacity={op}
        strokeLinecap="round"
        style={{ transition: "stroke-opacity 240ms ease, stroke-width 220ms ease" }}
      />
    );
  };

  const renderShape = (c: CenterMeta) => {
    const isDef = definedSet.has(c.key);
    const isSel = selectedCenter === c.key;
    const isHov = hoveredCenter === c.key;
    const fill = isDef ? `url(#hdGrad-${c.key})` : "var(--bg-card)";
    const stroke = isSel
      ? "var(--accent-cinnabar)"
      : isHov
      ? "var(--accent-gold)"
      : isDef
      ? "rgba(28, 20, 12, 0.72)"
      : "var(--border-strong)";
    const sw = isSel ? 2.6 : isHov ? 2.1 : isDef ? 1.45 : 1.3;

    let shapeEl: React.ReactNode;
    let innerFacetEl: React.ReactNode = null;
    let haloEl: React.ReactNode = null;
    let rippleEl: React.ReactNode = null;

    if (c.shape === "tri-up") {
      const pts = `${c.x},${c.y - 25} ${c.x - 27},${c.y + 21} ${c.x + 27},${c.y + 21}`;
      const innerPts = `${c.x},${c.y - 19} ${c.x - 21},${c.y + 17} ${c.x + 21},${c.y + 17}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.98 : 0.94} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" filter={isDef ? "url(#hdCenterShadow)" : undefined} />;
      innerFacetEl = <polygon points={innerPts} fill="none" stroke={isDef ? "#fff6dc" : "var(--border-strong)"} strokeOpacity={isDef ? 0.36 : 0.25} strokeWidth="0.9" strokeDasharray={isDef ? undefined : "2 2"} />;
      if (isSel) {
        rippleEl = <polygon points={pts} fill="none" stroke={c.definedColor} strokeWidth="2.2" className="hd-center-ripple" />;
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      } else if (isDef) {
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
      }
    } else if (c.shape === "tri-down") {
      const pts = `${c.x - 27},${c.y - 21} ${c.x + 27},${c.y - 21} ${c.x},${c.y + 25}`;
      const innerPts = `${c.x - 21},${c.y - 17} ${c.x + 21},${c.y - 17} ${c.x},${c.y + 19}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.98 : 0.94} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" filter={isDef ? "url(#hdCenterShadow)" : undefined} />;
      innerFacetEl = <polygon points={innerPts} fill="none" stroke={isDef ? "#fff6dc" : "var(--border-strong)"} strokeOpacity={isDef ? 0.36 : 0.25} strokeWidth="0.9" strokeDasharray={isDef ? undefined : "2 2"} />;
      if (isSel) {
        rippleEl = <polygon points={pts} fill="none" stroke={c.definedColor} strokeWidth="2.2" className="hd-center-ripple" />;
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      } else if (isDef) {
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
      }
    } else if (c.shape === "diamond") {
      const pts = `${c.x},${c.y - 28} ${c.x + 28},${c.y} ${c.x},${c.y + 28} ${c.x - 28},${c.y}`;
      const innerPts = `${c.x},${c.y - 22} ${c.x + 22},${c.y} ${c.x},${c.y + 22} ${c.x - 22},${c.y}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.98 : 0.94} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" filter={isDef ? "url(#hdCenterShadow)" : undefined} />;
      innerFacetEl = <polygon points={innerPts} fill="none" stroke={isDef ? "#fff6dc" : "var(--border-strong)"} strokeOpacity={isDef ? 0.4 : 0.25} strokeWidth="0.9" strokeDasharray={isDef ? undefined : "2 2"} />;
      if (isSel) {
        rippleEl = <polygon points={pts} fill="none" stroke={c.definedColor} strokeWidth="2.2" className="hd-center-ripple" />;
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      } else if (isDef) {
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
      }
    } else if (c.shape === "tri-right") {
      const pts = `${c.x - 22},${c.y - 26} ${c.x + 25},${c.y} ${c.x - 22},${c.y + 26}`;
      const innerPts = `${c.x - 18},${c.y - 20} ${c.x + 19},${c.y} ${c.x - 18},${c.y + 20}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.98 : 0.94} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" filter={isDef ? "url(#hdCenterShadow)" : undefined} />;
      innerFacetEl = <polygon points={innerPts} fill="none" stroke={isDef ? "#fff6dc" : "var(--border-strong)"} strokeOpacity={isDef ? 0.36 : 0.25} strokeWidth="0.9" strokeDasharray={isDef ? undefined : "2 2"} />;
      if (isSel) {
        rippleEl = <polygon points={pts} fill="none" stroke={c.definedColor} strokeWidth="2.2" className="hd-center-ripple" />;
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      } else if (isDef) {
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
      }
    } else if (c.shape === "tri-left") {
      const pts = `${c.x + 22},${c.y - 26} ${c.x - 25},${c.y} ${c.x + 22},${c.y + 26}`;
      const innerPts = `${c.x + 18},${c.y - 20} ${c.x - 19},${c.y} ${c.x + 18},${c.y + 20}`;
      shapeEl = <polygon points={pts} fill={fill} fillOpacity={isDef ? 0.98 : 0.94} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" filter={isDef ? "url(#hdCenterShadow)" : undefined} />;
      innerFacetEl = <polygon points={innerPts} fill="none" stroke={isDef ? "#fff6dc" : "var(--border-strong)"} strokeOpacity={isDef ? 0.36 : 0.25} strokeWidth="0.9" strokeDasharray={isDef ? undefined : "2 2"} />;
      if (isSel) {
        rippleEl = <polygon points={pts} fill="none" stroke={c.definedColor} strokeWidth="2.2" className="hd-center-ripple" />;
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-center-halo" />;
      } else if (isDef) {
        haloEl = <polygon points={pts} fill={c.definedColor} className="hd-defined-breathe" />;
      }
    } else {
      shapeEl = (
        <rect
          x={c.x - 23}
          y={c.y - 21}
          width={46}
          height={42}
          rx={8}
          fill={fill}
          fillOpacity={isDef ? 0.98 : 0.94}
          stroke={stroke}
          strokeWidth={sw}
          filter={isDef ? "url(#hdCenterShadow)" : undefined}
        />
      );
      innerFacetEl = (
        <rect
          x={c.x - 19}
          y={c.y - 17}
          width={38}
          height={34}
          rx={5.5}
          fill="none"
          stroke={isDef ? "#fff6dc" : "var(--border-strong)"}
          strokeOpacity={isDef ? 0.36 : 0.25}
          strokeWidth="0.9"
          strokeDasharray={isDef ? undefined : "2 2"}
        />
      );
      if (isSel) {
        rippleEl = (
          <rect
            x={c.x - 24}
            y={c.y - 22}
            width={48}
            height={44}
            rx={9}
            fill="none"
            stroke={c.definedColor}
            strokeWidth="2.2"
            className="hd-center-ripple"
          />
        );
        haloEl = (
          <rect
            x={c.x - 28}
            y={c.y - 26}
            width={56}
            height={52}
            rx={11}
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
            rx={10}
            fill={c.definedColor}
            className="hd-defined-breathe"
          />
        );
      }
    }

    const activeCount = centerGateCountMap[c.key] || 0;
    const textOffsetY = c.shape === "tri-up" ? 8 : c.shape === "tri-down" ? -1 : 4;

    return (
      <g
        key={c.key}
        className="cursor-pointer hd-center-node"
        onMouseEnter={() => setHoveredCenter(c.key)}
        onMouseLeave={() => setHoveredCenter(null)}
        onClick={() => {
          setSelectedCenter(c.key);
          setFocusedChannelId(null);
        }}
      >
        <circle cx={c.x} cy={c.y} r={32} fill="transparent" />
        {rippleEl}
        {haloEl}
        {shapeEl}
        {innerFacetEl}
        <text
          x={c.x}
          y={c.y + textOffsetY}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          letterSpacing="0.02em"
          fill={isDef ? "#1b140d" : "var(--text-main)"}
          style={{ pointerEvents: "none" }}
        >
          {c.short}
        </text>
        {activeCount > 0 && (
          <circle
            cx={
              c.shape === "diamond"
                ? c.x
                : c.shape === "tri-left"
                ? c.x + 12
                : c.shape === "tri-right"
                ? c.x - 12
                : c.x + 15
            }
            cy={
              c.shape === "diamond"
                ? c.y - 15
                : c.shape === "tri-up"
                ? c.y + 13
                : c.shape === "tri-left" || c.shape === "tri-right"
                ? c.y - 11
                : c.y - 13
            }
            r={3}
            fill={isDef ? "#fff6dc" : "var(--accent-gold)"}
            stroke={isDef ? c.definedDeep : "var(--bg-card)"}
            strokeWidth="1"
            style={{ pointerEvents: "none" }}
          />
        )}
      </g>
    );
  };

  // Active telemetry label shown cleanly beneath the 2D BodyGraph
  const activeChannelInspectId = hoveredChannelId || focusedChannelId;
  const activeChannelInspectMeta = activeChannelInspectId
    ? channelMetaMap.get(activeChannelInspectId)
    : null;
  const hoveredCenterMeta = hoveredCenter
    ? CENTERS_META.find((c) => c.key === hoveredCenter) || null
    : null;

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
        {/* Left: Museum-Grade 2D Living Anatomical SVG BodyGraph */}
        <div
          className={`lg:col-span-5 surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col items-center space-y-3 ${
            !isAnimPlaying ? "hd-anim-paused" : ""
          }`}
        >
          {/* 2D Energy Layer Filter & Motion Control Toolbar */}
          <div className="w-full flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex p-0.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[10.5px]">
              {(
                [
                  ["all", "全部回路"],
                  ["design", "紅・潛意識"],
                  ["pers", "墨・意識"],
                  ["complete", "已接通"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLayerFilter(key)}
                  className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                    layerFilter === key
                      ? "btn-imperial shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsAnimPlaying((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[10.5px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer transition-all"
              title={isAnimPlaying ? "暫停能量流動畫" : "播放能量流動畫"}
            >
              {isAnimPlaying ? <Pause className="w-3 h-3 tone-gold" /> : <Play className="w-3 h-3 tone-jade" />}
              {isAnimPlaying ? "流動中" : "已暫停"}
            </button>
          </div>

          {/* Sacred Drafting Canvas Stage */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-2xl p-2 sm:p-2.5 surface-elevated/70 border border-[var(--accent-gold)]/28 flex justify-center relative overflow-hidden"
          >
            {/* Subtle Corner Drafting Hairlines */}
            <span className="pointer-events-none absolute top-2 left-2 w-3 h-3 border-t border-l border-[var(--accent-gold)]/45 rounded-tl-xs" />
            <span className="pointer-events-none absolute top-2 right-2 w-3 h-3 border-t border-r border-[var(--accent-gold)]/45 rounded-tr-xs" />
            <span className="pointer-events-none absolute bottom-2 left-2 w-3 h-3 border-b border-l border-[var(--accent-gold)]/45 rounded-bl-xs" />
            <span className="pointer-events-none absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[var(--accent-gold)]/45 rounded-br-xs" />

            <svg
              viewBox="0 0 360 520"
              className="w-full max-w-[352px] h-auto select-none"
              role="img"
              aria-label="人類圖九大能量中心與36通道雙色解剖圖"
            >
              <defs>
                <radialGradient id="hdAuraGrad" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.22" />
                  <stop offset="52%" stopColor="var(--accent-cinnabar)" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="var(--bg-card)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hdCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f5d580" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#f5d580" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="hdRedStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d44235" />
                  <stop offset="100%" stopColor="#9e241b" />
                </linearGradient>
                <linearGradient id="hdMeridianGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#b8742a" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#f0c75e" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#d9a94e" stopOpacity="0.18" />
                </linearGradient>
                {CENTERS_META.map((c) => (
                  <linearGradient key={`grad-${c.key}`} id={`hdGrad-${c.key}`} x1="15%" y1="10%" x2="88%" y2="92%">
                    <stop offset="0%" stopColor={c.definedLight} />
                    <stop offset="52%" stopColor={c.definedColor} />
                    <stop offset="100%" stopColor={c.definedDeep} />
                  </linearGradient>
                ))}
                <filter id="hdCenterShadow" x="-25%" y="-25%" width="150%" height="150%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#20150a" floodOpacity="0.24" />
                </filter>
                <filter id="hdPhotonGlow" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="2.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Ambient Aura Field + Dual Counter-Rotating Sacred Geometry Rings */}
              <ellipse cx="180" cy="260" rx="166" ry="246" fill="url(#hdAuraGrad)" />
              <circle cx="180" cy="294" r="92" fill="url(#hdCoreGlow)" />
              <ellipse
                cx="180"
                cy="260"
                rx="158"
                ry="238"
                fill="none"
                stroke="var(--accent-gold)"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="3 8"
                className="hd-aura-orbit"
              />
              <circle
                cx="180"
                cy="260"
                r="134"
                fill="none"
                stroke="var(--accent-gold)"
                strokeOpacity="0.14"
                strokeWidth="0.85"
                strokeDasharray="1.5 9"
                className="hd-aura-orbit-reverse"
              />

              {/* Subtle Vertical Central Meridian (Root → Head Qi Axis) */}
              <line
                x1="180"
                y1="476"
                x2="180"
                y2="44"
                stroke="url(#hdMeridianGrad)"
                strokeWidth="1.4"
                className="hd-meridian-glow"
              />

              {/* Classical Vitruvian Double-Line Silhouette */}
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
                fill="var(--bg-card)"
                fillOpacity="0.52"
                stroke="var(--accent-gold)"
                strokeOpacity="0.4"
                strokeWidth="1.25"
              />
              <path
                d="M 180 20
                   C 216 20, 236 50, 232 92
                   C 229 122, 213 147, 206 168
                   C 242 182, 305 204, 323 254
                   C 338 298, 336 404, 319 492
                   L 41 492
                   C 24 404, 22 298, 37 254
                   C 55 204, 118 182, 154 168
                   C 147 147, 131 122, 128 92
                   C 124 50, 144 20, 180 20 Z"
                fill="none"
                stroke="var(--accent-gold)"
                strokeOpacity="0.18"
                strokeWidth="0.8"
                strokeDasharray="3 5"
              />

              {/* All 36 Canonical Parallel Channels (Interactive Click/Hover + Layer Filter + Dual Photon Orbs) */}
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

                const rawModeA = getGateMode(tr.gateA);
                const rawModeB = getGateMode(tr.gateB);
                const isComplete = rawModeA !== "none" && rawModeB !== "none";
                const modeA = getFilteredGateMode(tr.gateA, isComplete);
                const modeB = getFilteredGateMode(tr.gateB, isComplete);
                const isHangingA = modeA !== "none" && modeB === "none" && !isComplete;
                const isHangingB = modeB !== "none" && modeA === "none" && !isComplete;
                const hasVisibleEnergy = modeA !== "none" || modeB !== "none";

                const canonId = canonicalChannelId(tr.gateA, tr.gateB);
                const isFocusedChan = focusedChannelId === canonId;
                const isHoveredChan = hoveredChannelId === canonId;
                const isActiveInspect = isFocusedChan || isHoveredChan;
                const isBridgingChan = bridgingChannelSet.has(canonId);
                const touchesSelectedCenter =
                  tr.centerA === selectedCenter || tr.centerB === selectedCenter;
                const isEmphasized = isActiveInspect || (isComplete && touchesSelectedCenter);
                const hasGlobalFocus = Boolean(focusedChannelId || hoveredChannelId);
                const isDimmed = hasGlobalFocus && !isActiveInspect;
                const isInteractive = isComplete || isBridgingChan || hasVisibleEnergy;

                const hasSelectedGateA = selectedGate === tr.gateA && rawModeA !== "none";
                const hasSelectedGateB = selectedGate === tr.gateB && rawModeB !== "none";
                const durSec = isActiveInspect
                  ? 1.55
                  : 2.45 + (trIdx % 4) * 0.42;

                return (
                  <g
                    key={tr.id}
                    className={isInteractive ? "cursor-pointer" : undefined}
                    onMouseEnter={() => {
                      if (isInteractive) setHoveredChannelId(canonId);
                    }}
                    onMouseLeave={() => {
                      if (isInteractive) setHoveredChannelId((prev) => (prev === canonId ? null : prev));
                    }}
                    onClick={() => {
                      if (!isInteractive) return;
                      setFocusedChannelId((prev) => (prev === canonId ? null : canonId));
                      setSelectedCenter(tr.centerA);
                      if (rawModeA !== "none") setSelectedGate(tr.gateA);
                      else if (rawModeB !== "none") setSelectedGate(tr.gateB);
                    }}
                  >
                    {/* Subtle Unactivated Background Channel Track */}
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="var(--border-subtle)"
                      strokeWidth={2.1}
                      strokeOpacity={isDimmed ? 0.25 : 0.56}
                      strokeLinecap="round"
                    />

                    {/* Outer Aura Ribbon for Focused / Hovered Channel */}
                    {(isComplete || isBridgingChan || hasVisibleEnergy) && isActiveInspect && (
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isBridgingChan && !isComplete ? "#3b82f6" : "var(--accent-gold)"}
                        strokeWidth={10.5}
                        strokeOpacity={0.34}
                        strokeLinecap="round"
                      />
                    )}

                    {/* Split-Definition Bridging Gate Indigo Resonance Arc */}
                    {isBridgingChan && !isComplete && layerFilter !== "complete" && (
                      <>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#3b82f6"
                          strokeWidth={isActiveInspect ? 4.4 : 2.8}
                          strokeOpacity={isDimmed ? 0.25 : 0.92}
                          strokeLinecap="round"
                          className="hd-bridging-pulse"
                        />
                        <polygon
                          points={`${mx},${my - 4} ${mx + 4},${my} ${mx},${my + 4} ${mx - 4},${my}`}
                          fill="#60a5fa"
                          stroke="#eff6ff"
                          strokeWidth="0.9"
                          opacity={isDimmed ? 0.25 : 0.95}
                        />
                      </>
                    )}

                    {/* Gate A & Gate B Half-Segments */}
                    {renderHalfSegment(`${tr.id}-a`, x1, y1, mx, my, modeA, isComplete, isEmphasized, isDimmed)}
                    {renderHalfSegment(`${tr.id}-b`, mx, my, x2, y2, modeB, isComplete, isEmphasized, isDimmed)}

                    {/* Hanging Gate Midpoint Terminal Node */}
                    {(isHangingA || isHangingB) && !isDimmed && (
                      <circle
                        cx={mx}
                        cy={my}
                        r={isActiveInspect ? 3.2 : 2.2}
                        fill={(isHangingA ? modeA : modeB) === "design" ? "#c83b2e" : "var(--text-main)"}
                        stroke="var(--bg-card)"
                        strokeWidth="1"
                      />
                    )}

                    {/* Selected Gate Beacon Ring right on its Segment */}
                    {hasSelectedGateA && (
                      <circle
                        cx={(x1 + mx) / 2}
                        cy={(y1 + my) / 2}
                        r={4.2}
                        fill="none"
                        stroke="#f0c75e"
                        strokeWidth="1.6"
                        className="hd-gate-beacon"
                      />
                    )}
                    {hasSelectedGateB && (
                      <circle
                        cx={(x2 + mx) / 2}
                        cy={(y2 + my) / 2}
                        r={4.2}
                        fill="none"
                        stroke="#f0c75e"
                        strokeWidth="1.6"
                        className="hd-gate-beacon"
                      />
                    )}

                    {/* Living Golden Life-Force Current + Dual Gliding Photon Orbs along Connected Channels */}
                    {isComplete && hasVisibleEnergy && !isDimmed && (
                      <>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#fae4a6"
                          strokeWidth={isActiveInspect ? 2.2 : 1.65}
                          strokeOpacity={isActiveInspect ? 0.96 : 0.84}
                          strokeLinecap="round"
                          className={isActiveInspect ? "hd-channel-flow-fast" : "hd-channel-flow"}
                        />
                        {isAnimPlaying && (
                          <>
                            <circle
                              r={isActiveInspect ? 3.9 : 2.7}
                              fill="#fff8dc"
                              filter="url(#hdPhotonGlow)"
                            >
                              <animateMotion
                                dur={`${durSec}s`}
                                repeatCount="indefinite"
                                path={`M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`}
                              />
                            </circle>
                            <circle
                              r={isActiveInspect ? 2.6 : 1.8}
                              fill="#f5cf6e"
                              opacity={0.85}
                              filter="url(#hdPhotonGlow)"
                            >
                              <animateMotion
                                dur={`${durSec}s`}
                                begin={`${(durSec / 2).toFixed(2)}s`}
                                repeatCount="indefinite"
                                path={`M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                              />
                            </circle>
                          </>
                        )}
                      </>
                    )}

                    {/* Wide Invisible Hit Target for Effortless Direct Click/Hover */}
                    {isInteractive && (
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="transparent"
                        strokeWidth={11}
                        strokeLinecap="round"
                      />
                    )}
                  </g>
                );
              })}

              {/* 9 Crystal-Cut Interactive Energy Centers */}
              {CENTERS_META.map((c) => renderShape(c))}
            </svg>
          </motion.div>

          {/* Interactive Live Telemetry Pill (Hovered/Focused Channel or Center Status) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={
                activeChannelInspectId
                  ? `chan-${activeChannelInspectId}`
                  : hoveredCenterMeta
                  ? `hov-${hoveredCenterMeta.key}`
                  : `sel-${focusedCenter.key}`
              }
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16 }}
              className="w-full rounded-xl px-3 py-2 surface-elevated border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px]"
            >
              {activeChannelInspectMeta ? (
                <>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Zap className="w-3.5 h-3.5 tone-gold shrink-0" />
                    <span className="font-bold tone-cinnabar truncate">
                      通道 {activeChannelInspectMeta.id} · {activeChannelInspectMeta.name}
                    </span>
                    <span className="hidden sm:inline text-[10px] px-1.5 py-0.2 rounded pill-indigo font-semibold shrink-0">
                      {activeChannelInspectMeta.circuit}
                    </span>
                  </div>
                  {focusedChannelId && (
                    <button
                      type="button"
                      onClick={() => setFocusedChannelId(null)}
                      className="inline-flex items-center gap-0.5 text-[10px] text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      清除
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Layers className="w-3.5 h-3.5 tone-indigo shrink-0" />
                    <span className="font-bold truncate">
                      {(hoveredCenterMeta || focusedCenter).name}
                    </span>
                    <span className="text-[10.5px] text-[var(--text-muted)] shrink-0">
                      · 已啟動 {centerGateCountMap[(hoveredCenterMeta || focusedCenter).key] || 0} 閘門
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                    {hd.definedCenters.length}/9 定義 · {hd.channels.length} 通道
                  </span>
                </>
              )}
            </motion.div>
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

            {/* Split-Definition Structure & Deterministic Bridging Gates Calculator (Clickable to highlight on 2D BodyGraph) */}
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

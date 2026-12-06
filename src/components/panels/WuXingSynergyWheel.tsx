"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BaziResult, ElementName, NameologyResult } from "@/lib/types";
import {
  analyzeWuXingTongGuan,
  WUXING_CAREER_LIFESTYLE_DB,
  WUXING_TCM_DB,
} from "@/lib/data/wuxingDeepDB";
import {
  ArrowRight,
  Briefcase,
  GitMerge,
  HeartPulse,
  Sparkles,
  Waves,
} from "lucide-react";

type WuXingSubTab = "synergy" | "tongguan" | "tcm" | "career";

const ELEMENTS_ORDER: ElementName[] = ["木", "火", "土", "金", "水"];

const EL_META: Record<
  ElementName,
  {
    color: string;
    bgPill: string;
    produces: ElementName;
    controls: ElementName;
    producedBy: ElementName;
    controlledBy: ElementName;
    organ: string;
    colorTip: string;
    dirTip: string;
    radicals: string;
  }
> = {
  木: {
    color: "#1b664f",
    bgPill: "pill-jade",
    produces: "火",
    controls: "土",
    producedBy: "水",
    controlledBy: "金",
    organ: "肝膽筋骨與情緒舒展",
    colorTip: "青綠、松石、原木色",
    dirTip: "正東、東南",
    radicals: "木、艹、竹、禾",
  },
  火: {
    color: "#a62c22",
    bgPill: "pill-cinnabar",
    produces: "土",
    controls: "金",
    producedBy: "木",
    controlledBy: "水",
    organ: "心血管、睡眠與精神活力",
    colorTip: "硃砂紅、暖橘、赤金色",
    dirTip: "正南",
    radicals: "日、火、光、心",
  },
  土: {
    color: "#8a4b16",
    bgPill: "pill-ochre",
    produces: "金",
    controls: "水",
    producedBy: "火",
    controlledBy: "木",
    organ: "脾胃消化與穩定代謝",
    colorTip: "米黃、赭石、大地棕",
    dirTip: "本地居中、西南、東北",
    radicals: "土、山、玉、宀",
  },
  金: {
    color: "#9a6c16",
    bgPill: "pill-gold",
    produces: "水",
    controls: "木",
    producedBy: "土",
    controlledBy: "火",
    organ: "呼吸系統與皮膚防禦",
    colorTip: "象牙白、月銀、古金色",
    dirTip: "正西、西北",
    radicals: "金、釒、玉、刂",
  },
  水: {
    color: "#254f7a",
    bgPill: "pill-indigo",
    produces: "木",
    controls: "火",
    producedBy: "金",
    controlledBy: "土",
    organ: "腎氣循環與深度修復",
    colorTip: "墨黑、靛藍、藏青色",
    dirTip: "正北",
    radicals: "水、氵、雨、子",
  },
};

export function WuXingSynergyWheel({
  bazi,
  nameology,
}: {
  bazi: BaziResult;
  nameology: NameologyResult;
}) {
  const xiYong = bazi.dayMaster.xiYong;
  const jiShen = bazi.dayMaster.jiShen;
  const [activeEl, setActiveEl] = useState<ElementName>(xiYong[0] || "木");
  const [subTab, setSubTab] = useState<WuXingSubTab>("synergy");

  const tongGuan = useMemo(() => analyzeWuXingTongGuan(bazi), [bazi]);
  const activeTcm = WUXING_TCM_DB[activeEl];
  const activeCareer = WUXING_CAREER_LIFESTYLE_DB[activeEl];

  // Compute Nameology injected energy per element (characters + 5 grids)
  const nameCharHits: Record<ElementName, string[]> = { 木: [], 火: [], 土: [], 金: [], 水: [] };
  const nameGridHits: Record<ElementName, string[]> = { 木: [], 火: [], 土: [], 金: [], 水: [] };

  for (const c of nameology.charBreakdown) {
    nameCharHits[c.element].push(c.char);
  }
  const gridPairs: [string, ElementName][] = [
    ["天格", nameology.fiveGrids.tianGe.element],
    ["人格", nameology.fiveGrids.renGe.element],
    ["地格", nameology.fiveGrids.diGe.element],
    ["外格", nameology.fiveGrids.waiGe.element],
    ["總格", nameology.fiveGrids.zongGe.element],
  ];
  for (const [gLbl, gEl] of gridPairs) {
    nameGridHits[gEl].push(gLbl);
  }

  const nameUnits: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const el of ELEMENTS_ORDER) {
    // Character radical meaning counts 2 units; each grid counts 1 unit
    nameUnits[el] = nameCharHits[el].length * 2 + nameGridHits[el].length;
  }
  const totalNameUnits = Object.values(nameUnits).reduce((a, b) => a + b, 0) || 1;

  // Combined adjusted percentage (75% Innate BaZi + 25% Acquired Nameology Resonance)
  const combinedPct: Record<ElementName, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const el of ELEMENTS_ORDER) {
    const bPct = bazi.elements[el].pct;
    const nPct = Math.round((nameUnits[el] / totalNameUnits) * 100);
    combinedPct[el] = Math.round(bPct * 0.75 + nPct * 0.25);
  }

  // Classify each element's Synergy status
  const getSynergyVerdict = (el: ElementName): { tag: string; pill: string; detail: string } => {
    const isXi = xiYong.includes(el);
    const isJi = jiShen.includes(el);
    const bPct = bazi.elements[el].pct;
    const units = nameUnits[el];
    const charList = nameCharHits[el];
    const gridList = nameGridHits[el];

    const sourceText =
      units > 0
        ? `姓名中由${charList.length ? `字義【${charList.join("、")}】` : ""}${charList.length && gridList.length ? "與" : ""}${gridList.length ? `數理【${gridList.join("、")}】` : ""}注入 ${units} 股能量`
        : `目前本名與五格尚未直接注入【${el}】能量`;

    if (isXi && units >= 2) {
      return {
        tag: "雪中送炭・精準補喜用",
        pill: "pill-jade",
        detail: `先天八字【${el}】佔比 ${bPct}%（屬核心喜用神），${sourceText}，成功把先天喜用磁場拉升至 ${combinedPct[el]}%，屬於極佳的後天加分配置！`,
      };
    }
    if (isXi && units === 0) {
      return {
        tag: "先天喜用・待補運缺口",
        pill: "pill-gold",
        detail: `先天八字最需要【${el}】調候與扶助（目前佔比 ${bPct}%），但${sourceText}。強烈建議透過字號、英文名意象、穿搭色系（${EL_META[el].colorTip}）或有利方位（${EL_META[el].dirTip}）主動補齊！`,
      };
    }
    if (isJi && units >= 3) {
      return {
        tag: "偏重忌神・宜用喜用調和",
        pill: "pill-cinnabar",
        detail: `先天八字【${el}】已佔 ${bPct}%（屬忌神方向），且${sourceText}，容易放大該五行過旺慣性。無須緊張改名，對外品牌稱呼與日常環境多引入【${EL_META[el].produces}／${xiYong[0]}】通關化解即可平衡。`,
      };
    }
    return {
      tag: isXi ? "微補喜用・尚可強化" : "氣場平和・穩定過渡",
      pill: "pill-indigo",
      detail: `先天八字【${el}】佔比 ${bPct}%，${sourceText}，融合後綜合比重為 ${combinedPct[el]}%，整體能量流轉平和無劇烈衝突。`,
    };
  };

  // Pentagon SVG Geometry (320 x 320)
  const size = 320;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const ringR = 108;

  const coords = ELEMENTS_ORDER.map((el, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return {
      el,
      x: cx + ringR * Math.cos(angle),
      y: cy + ringR * Math.sin(angle),
    };
  });
  const coordMap = Object.fromEntries(coords.map((c) => [c.el, c])) as Record<
    ElementName,
    { el: ElementName; x: number; y: number }
  >;

  const activeMeta = EL_META[activeEl];
  const activeVerdict = getSynergyVerdict(activeEl);

  // Quick Overall WuXing Synergy Diagnosis
  const boostedXi = xiYong.filter((el) => nameUnits[el] > 0);
  const missingXi = xiYong.filter((el) => nameUnits[el] === 0);

  return (
    <section className="antique-frame rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-serif-editorial text-lg sm:text-xl font-bold flex items-center gap-2">
            <Waves className="w-4 h-4 tone-cinnabar" />
            五行生克・通關病藥・內經養生總控台
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            點擊或滑過輪盤上任一五行圓印，即時切換「名命補益、通關橋樑、《黃帝內經》養生與現代產業開運」四大視角。
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span
            className={`px-2.5 py-1 rounded-full font-bold ${
              tongGuan.hasClash ? "pill-cinnabar" : "pill-indigo"
            }`}
          >
            五行流通 {tongGuan.flowScore}/100 · {tongGuan.flowLabel}
          </span>
          {tongGuan.hasClash && tongGuan.bridgeElement && (
            <button
              type="button"
              onClick={() => {
                setActiveEl(tongGuan.bridgeElement!);
                setSubTab("tongguan");
              }}
              className="px-2.5 py-1 rounded-full pill-jade font-bold cursor-pointer hover:opacity-90"
            >
              ✦ 通關用神：{tongGuan.bridgeElement}
            </button>
          )}
          {boostedXi.length > 0 && (
            <span className="px-2.5 py-1 rounded-full pill-jade font-bold">
              ✓ 姓名已補喜用：{boostedXi.join("、")}
            </span>
          )}
          {missingXi.length > 0 && (
            <span className="px-2.5 py-1 rounded-full pill-gold font-bold">
              ✦ 可再補強：{missingXi.join("、")}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
        {/* Left: Interactive Animated SVG WuXing Pentagram Wheel */}
        <div className="xl:col-span-5 surface-elevated rounded-2xl p-4 flex flex-col items-center justify-center space-y-2 border border-[var(--border-subtle)]">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[300px] h-auto select-none"
            role="img"
            aria-label="八字與姓名五行生克共鳴輪盤"
          >
            {/* Outer Reference Circle */}
            <circle
              cx={cx}
              cy={cy}
              r={ringR}
              fill="none"
              stroke="var(--border-strong)"
              strokeOpacity={0.35}
              strokeWidth={1}
              strokeDasharray="3 5"
            />

            {/* Inner Controlling Star (相克五芒星: 木->土->水->火->金->木) */}
            {ELEMENTS_ORDER.map((el) => {
              const from = coordMap[el];
              const to = coordMap[EL_META[el].controls];
              const isHighlighted = el === activeEl || EL_META[el].controls === activeEl;
              return (
                <line
                  key={`ctrl-${el}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? "var(--accent-cinnabar)" : "var(--border-strong)"}
                  strokeOpacity={isHighlighted ? 0.65 : 0.25}
                  strokeWidth={isHighlighted ? 1.8 : 1}
                  strokeDasharray="3 4"
                />
              );
            })}

            {/* Outer Generative Pentagon (Framer Motion Animated Path-Drawing + TongGuan Bridge Glow) */}
            {ELEMENTS_ORDER.map((el, idx) => {
              const from = coordMap[el];
              const nextEl = EL_META[el].produces;
              const to = coordMap[nextEl];
              const isBridgeEdge =
                tongGuan.hasClash &&
                tongGuan.clashPair &&
                tongGuan.bridgeElement &&
                ((el === tongGuan.clashPair[0] && nextEl === tongGuan.bridgeElement) ||
                  (el === tongGuan.bridgeElement && nextEl === tongGuan.clashPair[1]));
              const isHighlighted = el === activeEl || nextEl === activeEl || Boolean(isBridgeEdge);
              return (
                <motion.line
                  key={`gen-${el}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isBridgeEdge ? "#1b664f" : isHighlighted ? "#1b664f" : "var(--accent-gold)"}
                  strokeOpacity={isBridgeEdge ? 0.98 : isHighlighted ? 0.9 : 0.45}
                  strokeWidth={isBridgeEdge ? 3.2 : isHighlighted ? 2.6 : 1.6}
                  initial={{ pathLength: 0, opacity: 0.25 }}
                  animate={{ pathLength: 1, opacity: isBridgeEdge ? 0.98 : isHighlighted ? 0.9 : 0.45 }}
                  transition={{ duration: 0.75, delay: idx * 0.08, ease: "easeOut" }}
                  className="wuxing-flow-line"
                />
              );
            })}

            {/* Center Emblem */}
            <circle
              cx={cx}
              cy={cy}
              r={28}
              fill="var(--bg-card)"
              stroke="var(--border-strong)"
              strokeWidth={1.2}
            />
            <text
              x={cx}
              y={cy - 3}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="var(--accent-cinnabar)"
            >
              名命合參
            </text>
            <text
              x={cx}
              y={cy + 12}
              textAnchor="middle"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="bold"
              fill="var(--accent-gold)"
            >
              {nameology.baziMatchScore}分
            </text>

            {/* 5 Interactive Element Orbs */}
            {coords.map(({ el, x, y }) => {
              const meta = EL_META[el];
              const isSelected = el === activeEl;
              const isXi = xiYong.includes(el);
              const bPct = bazi.elements[el].pct;
              const units = nameUnits[el];
              const baseR = isSelected ? 27 : 23;

              return (
                <g
                  key={el}
                  className="cursor-pointer"
                  onClick={() => setActiveEl(el)}
                  onMouseEnter={() => setActiveEl(el)}
                >
                  {/* Enlarged Invisible Touch Target for Mobile Thumbs */}
                  <circle cx={x} cy={y} r={34} fill="transparent" />
                  {/* Animated Breathing Halo for XiYong Elements */}
                  {isXi && (
                    <circle
                      cx={x}
                      cy={y}
                      r={baseR + 7}
                      fill={meta.color}
                      className="wuxing-xi-halo"
                    />
                  )}
                  {/* Outer Name-Boost Ring */}
                  {units > 0 && (
                    <circle
                      cx={x}
                      cy={y}
                      r={baseR + 3.5}
                      fill="none"
                      stroke={meta.color}
                      strokeWidth={2}
                      strokeOpacity={0.75}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={baseR}
                    fill={isSelected ? meta.color : "var(--bg-card)"}
                    stroke={meta.color}
                    strokeWidth={isSelected ? 2.5 : 1.8}
                  />
                  <text
                    x={x}
                    y={y - 1}
                    textAnchor="middle"
                    fontSize={isSelected ? "16" : "14"}
                    fontWeight="bold"
                    fill={isSelected ? "#fcf8ef" : meta.color}
                  >
                    {el}
                  </text>
                  <text
                    x={x}
                    y={y + 13}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="bold"
                    fill={isSelected ? "#f6e7c8" : "var(--text-muted)"}
                  >
                    {bPct}%{units > 0 ? `+${units}` : ""}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Mobile 5-Element Quick-Tap Thumb Bar */}
          <div className="grid grid-cols-5 gap-1.5 w-full pt-1 sm:hidden">
            {ELEMENTS_ORDER.map((el) => {
              const isSel = el === activeEl;
              const isXi = xiYong.includes(el);
              return (
                <button
                  key={el}
                  type="button"
                  onClick={() => setActiveEl(el)}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer active:scale-95 flex flex-col items-center leading-tight ${
                    isSel
                      ? "btn-imperial border-transparent shadow-xs"
                      : "surface-card border-[var(--border-subtle)] text-[var(--text-main)]"
                  }`}
                >
                  <span>{el}</span>
                  <span className={`text-[9px] font-mono ${isSel ? "opacity-90" : isXi ? "tone-jade" : "text-[var(--text-muted)]"}`}>
                    {bazi.elements[el].pct}%{isXi ? "★" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[10.5px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-[#1b664f] inline-block" />
              外環順行相生
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-[#a62c22] inline-block" />
              內星相克制約
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-[#8c5a14] inline-block" />
              姓名能量環
            </span>
          </div>
        </div>

        {/* Right: 4-Tab Five-Elements Command Desk */}
        <div className="xl:col-span-7 space-y-3.5">
          {/* 4-Tab Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
            {(
              [
                ["synergy", "名命補益", Sparkles],
                ["tongguan", "通關病藥", GitMerge],
                ["tcm", "內經養生", HeartPulse],
                ["career", "產業開運", Briefcase],
              ] as const
            ).map(([k, lbl, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSubTab(k)}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  subTab === k
                    ? "btn-imperial shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lbl}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${subTab}-${activeEl}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              {/* SUB-TAB 1: BaZi × Nameology Synergy & Before/After Bars */}
              {subTab === "synergy" && (
                <>
                  <div className="surface-card rounded-2xl p-4 space-y-2.5 border border-[var(--border-strong)]/70">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg font-serif-editorial font-bold text-base ${activeMeta.bgPill}`}>
                          【{activeEl}】行解析
                        </span>
                        <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${activeVerdict.pill}`}>
                          {activeVerdict.tag}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                        <span>生我：{activeMeta.producedBy}</span>
                        <span>｜</span>
                        <span>我生：{activeMeta.produces}</span>
                        <span>｜</span>
                        <span>我克：{activeMeta.controls}</span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/93">
                      {activeVerdict.detail}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px]">
                      <div className="surface-elevated rounded-lg px-2.5 py-1.5">
                        <span className="text-[var(--text-muted)]">對應配色：</span>
                        <strong className="text-[var(--text-main)]">{activeMeta.colorTip}</strong>
                      </div>
                      <div className="surface-elevated rounded-lg px-2.5 py-1.5">
                        <span className="text-[var(--text-muted)]">對應部首：</span>
                        <strong className="tone-gold">{activeMeta.radicals}</strong>
                      </div>
                      <div className="surface-elevated rounded-lg px-2.5 py-1.5">
                        <span className="text-[var(--text-muted)]">養生關注：</span>
                        <strong className="text-[var(--text-main)]">{activeMeta.organ}</strong>
                      </div>
                    </div>
                  </div>

                  {/* 5-Element Before (BaZi) -> After (BaZi + Nameology) Comparison Bars */}
                  <div className="surface-elevated rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-serif-editorial font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 tone-gold" />
                        先天八字 → 融合姓名後・五行平衡對照
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)]">點擊任一行切換輪盤焦點</span>
                    </div>

                    <div className="space-y-2">
                      {ELEMENTS_ORDER.map((el, idx) => {
                        const bPct = bazi.elements[el].pct;
                        const cPct = combinedPct[el];
                        const delta = cPct - bPct;
                        const units = nameUnits[el];
                        const isXi = xiYong.includes(el);
                        const isSelected = el === activeEl;

                        return (
                          <button
                            key={el}
                            type="button"
                            onClick={() => setActiveEl(el)}
                            className={`w-full text-left rounded-xl px-3 py-2 transition-all cursor-pointer border ${
                              isSelected
                                ? "surface-card border-[var(--accent-gold)] shadow-sm"
                                : "border-transparent hover:bg-[var(--bg-card)]/60"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs mb-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold">{el}</span>
                                {isXi && <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-jade font-bold">喜用</span>}
                                {jiShen.includes(el) && (
                                  <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-cinnabar font-bold">忌神</span>
                                )}
                                <span className="text-[10.5px] text-[var(--text-muted)]">
                                  {units > 0
                                    ? `姓名注入 ${units} 股（${[...nameCharHits[el], ...nameGridHits[el]].slice(0, 3).join("·")}）`
                                    : "姓名未注入"}
                                </span>
                              </div>

                              <div className="font-mono text-[11px] flex items-center gap-1 shrink-0">
                                <span className="text-[var(--text-muted)]">{bPct}%</span>
                                <ArrowRight className="w-3 h-3 opacity-60" />
                                <strong className={delta > 0 && isXi ? "tone-jade" : "text-[var(--text-main)]"}>
                                  {cPct}%
                                </strong>
                                {delta !== 0 && (
                                  <span
                                    className={`text-[10px] font-bold ${
                                      delta > 0 ? (isXi ? "tone-jade" : "tone-ochre") : "text-[var(--text-muted)]"
                                    }`}
                                  >
                                    ({delta > 0 ? `+${delta}` : delta})
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="h-2 rounded-full bar-track overflow-hidden relative">
                              <div
                                className={`h-full rounded-full animate-bar-reveal stagger-${idx + 1}`}
                                style={{
                                  width: `${Math.max(4, cPct)}%`,
                                  backgroundColor: EL_META[el].color,
                                }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* SUB-TAB 2: TongGuan (通關) & One-Pot Balance Diagnosis */}
              {subTab === "tongguan" && (
                <div className="space-y-3 text-xs">
                  <div className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/45 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                        ✦ {tongGuan.headline}
                      </span>
                      {tongGuan.bridgeFormula && (
                        <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
                          {tongGuan.bridgeFormula}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] leading-relaxed surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-gold)]">
                      {tongGuan.soupPhilosophyNote}
                    </p>
                    <div className="space-y-1.5 pt-1">
                      <div className="font-bold tone-gold">三步實戰通關與補運方案：</div>
                      {tongGuan.remediationSteps.map((step, i) => (
                        <div key={i} className="surface-elevated rounded-xl px-3 py-2 text-[11.5px] leading-relaxed flex gap-2">
                          <span className="font-mono font-bold tone-cinnabar shrink-0">0{i + 1}</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Four Pillars NaYin Five Elements Ribbon */}
                  <div className="surface-elevated rounded-2xl p-3.5 space-y-2">
                    <div className="font-bold text-[11.5px] text-[var(--text-muted)]">四柱納音五行共振（年／月／日／時）</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {bazi.pillars.map((p) => (
                        <div key={p.label} className="surface-card rounded-xl p-2 text-center border border-[var(--border-subtle)]">
                          <div className="text-[10px] text-[var(--text-muted)]">{p.label} · {p.ganZhi}</div>
                          <div className="font-serif-editorial font-bold text-xs tone-gold mt-0.5">{p.naYin}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: 《黃帝內經》TCM Five-Organ & Meridian Wellness */}
              {subTab === "tcm" && (
                <div className="space-y-3 text-xs">
                  <div className="surface-card rounded-2xl p-4 border border-[var(--border-strong)]/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg font-serif-editorial font-bold text-sm ${activeMeta.bgPill}`}>
                          《黃帝內經》· 【{activeEl}】行藏象養生
                        </span>
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full surface-elevated font-mono font-bold">
                          本命佔比 {bazi.elements[activeEl].pct}%
                        </span>
                      </div>
                      <span className="text-[10.5px] tone-jade font-bold">
                        {bazi.elements[activeEl].pct >= 28
                          ? "偏旺須疏泄降壓"
                          : bazi.elements[activeEl].pct <= 12
                          ? "偏弱宜溫補固本"
                          : "平和重日常保養"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
                      <div className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                        <div className="text-[10px] text-[var(--text-muted)]">對應臟腑經絡</div>
                        <div className="font-bold text-[var(--text-main)]">{activeTcm.zangFu}</div>
                      </div>
                      <div className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                        <div className="text-[10px] text-[var(--text-muted)]">子午流注黃金養護時段</div>
                        <div className="font-bold tone-indigo">{activeTcm.meridianWindow}</div>
                      </div>
                      <div className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                        <div className="text-[10px] text-[var(--text-muted)]">五味 × 五音共振</div>
                        <div className="font-semibold">{activeTcm.taste}｜{activeTcm.tone}</div>
                      </div>
                      <div className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                        <div className="text-[10px] text-[var(--text-muted)]">五志情緒與以情勝情</div>
                        <div className="text-[11px] leading-snug">{activeTcm.emotionRemedy}</div>
                      </div>
                    </div>

                    <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-jade)] space-y-1">
                      <div className="font-bold tone-jade">
                        針對你目前【{activeEl}行 {bazi.elements[activeEl].pct}%】之體質提醒：
                      </div>
                      <p className="text-[11.5px] leading-relaxed">
                        {bazi.elements[activeEl].pct >= 28 ? activeTcm.excessWarning : activeTcm.deficitWarning}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        ▸ 日常微習慣：{activeTcm.dailyHabit}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] text-[var(--text-muted)] font-semibold">天然食養清單：</span>
                      {activeTcm.foods.map((f) => (
                        <span key={f} className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: Modern Career Tracks, Color Swatches & Environmental Remediation */}
              {subTab === "career" && (
                <div className="space-y-3 text-xs">
                  <div className="surface-card rounded-2xl p-4 border border-[var(--border-strong)]/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg font-serif-editorial font-bold text-sm ${activeMeta.bgPill}`}>
                          【{activeEl}】行現代產業 × 環境開運
                        </span>
                        {xiYong.includes(activeEl) && (
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-jade font-bold">
                            ★ 命中核心喜用賽道
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] text-[var(--text-muted)]">
                        {activeCareer.season} · 利方：{activeCareer.direction}
                      </span>
                    </div>

                    {/* Real Color Swatches + Materials */}
                    <div className="flex flex-wrap items-center justify-between gap-2 surface-elevated rounded-xl p-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10.5px] text-[var(--text-muted)] font-semibold">開運色票：</span>
                        {activeCareer.colors.map((c) => (
                          <span key={c.name} className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full surface-card border border-[var(--border-subtle)] text-[10.5px] font-semibold">
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: c.hex }}
                            />
                            {c.name}
                          </span>
                        ))}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-muted)]">
                        材質：<strong className="text-[var(--text-main)]">{activeCareer.materials}</strong>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="surface-elevated rounded-xl p-3 space-y-1.5">
                        <div className="font-bold tone-gold">適配現代產業賽道</div>
                        <div className="flex flex-wrap gap-1">
                          {activeCareer.industries.map((ind) => (
                            <span key={ind} className="text-[10.5px] px-2 py-0.5 rounded-lg surface-card border border-[var(--border-subtle)] font-medium">
                              {ind}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="surface-elevated rounded-xl p-3 space-y-1.5">
                        <div className="font-bold tone-indigo">核心職能與角色定位</div>
                        <div className="flex flex-wrap gap-1">
                          {activeCareer.workRoles.map((role) => (
                            <span key={role} className="text-[10.5px] px-2 py-0.5 rounded-lg pill-indigo font-semibold">
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="font-bold tone-jade">空間與日常微開運（即可落地）：</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {activeCareer.microRemedies.map((rem, idx) => (
                          <div key={idx} className="surface-elevated rounded-lg p-2 text-[11px] leading-snug">
                            ✦ {rem}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

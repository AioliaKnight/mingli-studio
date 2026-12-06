"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BaziResult, ElementName, NameGridDetail, NameologyResult } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PILLAR_LIFE_STAGE, TEN_GOD_PLAIN } from "@/lib/plainGuides";
import { analyzeWuXingTongGuan } from "@/lib/data/wuxingDeepDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { WuXingSynergyWheel } from "@/components/panels/WuXingSynergyWheel";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  HeartHandshake,
  LayoutGrid,
  Layers,
  ShieldAlert,
  Sparkles,
  Table2,
  Type,
} from "lucide-react";

type StudioTabKey = "natal" | "wuxing" | "nameology" | "classics_dayun";

const STUDIO_TABS: { key: StudioTabKey; label: string; sub: string; icon: "layers" | "flame" | "type" | "book" }[] = [
  { key: "natal", label: "原局詳盤・六面向", sub: "四柱藏干・調候神煞", icon: "layers" },
  { key: "wuxing", label: "五行通關・養生・產業", sub: "生克羅盤・內經開運", icon: "flame" },
  { key: "nameology", label: "五格姓名・補運選字", sub: "三才流向・康熙吉字", icon: "type" },
  { key: "classics_dayun", label: "道統檔案・九典・大運", sub: "太歲北斗・稱骨・十年運", icon: "book" },
];

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

const SIX_CLASH_PAIRS: [string, string][] = [
  ["子", "午"],
  ["丑", "未"],
  ["寅", "申"],
  ["卯", "酉"],
  ["辰", "戌"],
  ["巳", "亥"],
];

const SIX_COMBINE_PAIRS: [string, string, string][] = [
  ["子", "丑", "合土"],
  ["寅", "亥", "合木"],
  ["卯", "戌", "合火"],
  ["辰", "酉", "合金"],
  ["巳", "申", "合水"],
  ["午", "未", "合土"],
];

const SIX_HARM_PAIRS: [string, string][] = [
  ["子", "未"],
  ["丑", "午"],
  ["寅", "巳"],
  ["卯", "辰"],
  ["申", "亥"],
  ["酉", "戌"],
];

function detectPillarArcs(branches: string[]) {
  const arcs: { i: number; j: number; label: string; kind: "clash" | "combine" }[] = [];
  for (let i = 0; i < branches.length; i++) {
    for (let j = i + 1; j < branches.length; j++) {
      const a = branches[i];
      const b = branches[j];
      const clash = SIX_CLASH_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
      if (clash) {
        arcs.push({ i, j, label: `${a}${b}六沖`, kind: "clash" });
        continue;
      }
      const comb = SIX_COMBINE_PAIRS.find(([x, y]) => (a === x && b === y) || (a === y && b === x));
      if (comb) {
        arcs.push({ i, j, label: `${a}${b}${comb[2]}`, kind: "combine" });
        continue;
      }
      if ((a === "子" && b === "卯") || (a === "卯" && b === "子")) {
        arcs.push({ i, j, label: "子卯相刑", kind: "clash" });
        continue;
      }
      const harm = SIX_HARM_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
      if (harm) {
        arcs.push({ i, j, label: `${a}${b}六害`, kind: "clash" });
      }
    }
  }
  return arcs;
}

export function BaziPanel({
  bazi,
  nameology,
  targetYear,
  tier,
  onUpgradeClick,
}: {
  bazi: BaziResult;
  nameology: NameologyResult;
  targetYear?: number;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const { dayMaster, trueSolar } = bazi;
  const activeYear = targetYear || new Date().getFullYear();
  const [studioTab, setStudioTab] = useState<StudioTabKey>("natal");
  const [pillarViewMode, setPillarViewMode] = useState<"cards" | "classical">("cards");
  const [selectedTenGodKey, setSelectedTenGodKey] = useState<string>(
    () =>
      [...(bazi.tenGodDistribution || [])].sort((a, b) => b.pct - a.pct)[0]?.key || "guanSha"
  );
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(() => {
    const nowM = new Date().getMonth(); // 0..11 (Jan=0 -> 臘月=11, Feb=1 -> 正月=0)
    return (nowM + 11) % 12;
  });
  const [selectedGrid, setSelectedGrid] = useState<NameGridDetail["label"]>("人格");
  const [focusedPillarIdx, setFocusedPillarIdx] = useState<number>(2); // default 日柱
  const currentDaYunIdx = Math.max(
    0,
    bazi.daYun.findIndex((dy) => activeYear >= dy.startYear && activeYear <= dy.endYear)
  );
  const [selectedDaYunIdx, setSelectedDaYunIdx] = useState<number>(currentDaYunIdx);

  const tongGuan = useMemo(() => analyzeWuXingTongGuan(bazi), [bazi]);
  const activeBridgeEl: ElementName = tongGuan.bridgeElement || dayMaster.xiYong[0] || "木";
  const activeTenGodCluster =
    (bazi.tenGodDistribution || []).find((c) => c.key === selectedTenGodKey) ||
    bazi.tenGodDistribution?.[0];
  const activeMonthItem =
    bazi.annualTransit?.monthlyRhythm[selectedMonthIdx] || bazi.annualTransit?.monthlyRhythm[0];
  const detailedGrids = nameology.fiveGridsDetailed || [];
  const sanCaiNodes = useMemo(
    () =>
      (["天格", "人格", "地格"] as const)
        .map((lbl) => detailedGrids.find((g) => g.label === lbl))
        .filter((g): g is NameGridDetail => Boolean(g)),
    [detailedGrids]
  );
  const activeGridObj =
    detailedGrids.find((g) => g.label === selectedGrid) || detailedGrids[1] || detailedGrids[0];

  const pillarArcs = detectPillarArcs(bazi.pillars.map((p) => p.zhi));
  const focusedPillar = bazi.pillars[focusedPillarIdx] || bazi.pillars[2];
  const selectedDaYun = bazi.daYun[selectedDaYunIdx] || bazi.daYun[currentDaYunIdx] || bazi.daYun[0];
  const strengthScore = Math.min(100, Math.max(0, dayMaster.strengthScore));

  return (
    <div className="space-y-6">
      <InfoExplainer
        title="如何同頁合參「子平八字 × 五行通關 × 康熙五格姓名」？"
        summary="八字定先天格局（扶抑喜用 × 調候寒暖 × 通關橋樑），五行羅盤對應身體養生與現代產業，姓名五格檢驗後天三才與字義五行是否精準補益你的喜用神。"
        details={[
          "卷首雙核儀表板同步呈現四柱原局、通關藥引與姓名契合評分，全頁已統一扶抑、調候、通關與五格計分口徑，前後零矛盾。",
          "點擊下方四大分頁可無干擾深度切換：「原局詳盤・六面向」、「五行通關・養生・產業」、「五格姓名・補運選字」與「九典原典・八十年大運」。",
          "四柱互動條支援點選年／月／日／時任一柱查看地支藏干權重，並即時描繪原局地支合沖互動弧線。",
        ]}
      />

      {/* 1. Unified BaZi × Nameology Dual-Core Hero Banner */}
      <section className="antique-frame rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* Left Core: BaZi Natal Summary + True Solar Time */}
          <div className="xl:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-md seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
                    八字
                  </span>
                  <div>
                    <div className="text-[11px] font-bold tracking-wider tone-gold">
                      子平四柱原局 · 先天命造核心
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {bazi.lunarText}（生肖：{bazi.zodiac}）｜{bazi.jieQiContext}
                    </div>
                  </div>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full pill-cinnabar font-bold">
                  {dayMaster.patternName} · {dayMaster.strengthLabel} ({dayMaster.strengthScore}分)
                </span>
              </div>

              {/* Four Pillars Compact Classical Ribbon (Clickable + Live Branch Interaction Arcs) */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
                  {bazi.pillars.map((p, idx) => {
                    const isDay = p.label === "日柱";
                    const isFocused = idx === focusedPillarIdx;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setFocusedPillarIdx(idx)}
                        className={`rounded-xl py-2 sm:py-2.5 px-1 sm:px-2 border flex flex-col items-center justify-between gap-1 transition-all cursor-pointer active:scale-[0.98] ${
                          isFocused
                            ? "surface-elevated border-[var(--accent-cinnabar)] palace-active-glow"
                            : isDay
                            ? "surface-elevated border-[var(--accent-cinnabar)]/60"
                            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-center gap-0.5 leading-none">
                          <span>{p.label}</span>
                          {isDay && <span className="tone-cinnabar font-bold">★</span>}
                        </div>
                        <span
                          className={`text-[9.5px] sm:text-[10px] px-1.5 py-[1px] rounded font-bold leading-tight ${
                            isDay ? "pill-cinnabar" : "pill-gold"
                          }`}
                        >
                          {p.tenGod}
                        </span>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 my-0.5">
                          <span
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg font-serif-editorial text-base sm:text-xl font-bold inline-flex items-center justify-center leading-none ${EL_COLOR[p.ganElement]}`}
                          >
                            {p.gan}
                          </span>
                          <span
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg font-serif-editorial text-base sm:text-xl font-bold inline-flex items-center justify-center leading-none ${EL_COLOR[p.zhiElement]}`}
                          >
                            {p.zhi}
                          </span>
                        </div>
                        <div className="text-[9.5px] sm:text-[10px] text-[var(--text-muted)] font-medium leading-none truncate w-full">
                          {p.naYin}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live SVG Branch Clash / Combine Architectural Bracket Visualizer (Zero Label Overlap!) */}
                {pillarArcs.length > 0 && (() => {
                  const visibleArcs = pillarArcs.slice(0, 4);
                  const svgH = 14 + visibleArcs.length * 22;
                  return (
                    <div className="w-full px-1 pt-0.5">
                      <svg
                        viewBox={`0 0 400 ${svgH}`}
                        className="w-full h-auto max-h-28 select-none overflow-visible"
                        aria-label="四柱地支合沖互動連線圖"
                      >
                        {visibleArcs.map((arc, k) => {
                          const x1 = arc.i * 100 + 50;
                          const x2 = arc.j * 100 + 50;
                          const mx = (x1 + x2) / 2;
                          const laneY = 14 + k * 21;
                          const stroke = arc.kind === "clash" ? "#a62c22" : "#1b664f";
                          const r = 6;
                          const pathD = `M ${x1} 2 L ${x1} ${laneY - r} Q ${x1} ${laneY} ${x1 + r} ${laneY} L ${x2 - r} ${laneY} Q ${x2} ${laneY} ${x2} ${laneY - r} L ${x2} 2`;
                          return (
                            <g key={`${arc.i}-${arc.j}`}>
                              <motion.path
                                d={pathD}
                                fill="none"
                                stroke={stroke}
                                strokeWidth="1.4"
                                strokeOpacity="0.82"
                                strokeDasharray={arc.kind === "clash" ? "4 2.5" : undefined}
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.85 }}
                                transition={{ duration: 0.55, delay: 0.08 * k, ease: "easeOut" }}
                              />
                              <circle cx={x1} cy={2.5} r="2.2" fill={stroke} />
                              <circle cx={x2} cy={2.5} r="2.2" fill={stroke} />
                              <motion.g
                                initial={{ opacity: 0, scale: 0.88 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.3, delay: 0.2 + 0.08 * k }}
                              >
                                <rect
                                  x={mx - 31}
                                  y={laneY - 7.5}
                                  width={62}
                                  height={15}
                                  rx={7.5}
                                  fill="var(--bg-card)"
                                  stroke={stroke}
                                  strokeWidth="1"
                                />
                                <text
                                  x={mx}
                                  y={laneY + 3}
                                  textAnchor="middle"
                                  fontSize="8.8"
                                  fontWeight="bold"
                                  fill={stroke}
                                >
                                  {arc.label}
                                </text>
                              </motion.g>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  );
                })()}

                {/* Focused Pillar Instant Hidden-Stem Energy Strip */}
                {focusedPillar && (
                  <div
                    key={focusedPillar.label}
                    className="rounded-xl px-3 py-2 surface-elevated flex flex-wrap items-center justify-between gap-2 text-[11px] animate-scroll-reveal"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold tone-cinnabar">
                        聚焦【{focusedPillar.label}・{focusedPillar.ganZhi}】
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {PILLAR_LIFE_STAGE[focusedPillar.label]?.age} · 星運{focusedPillar.lifeStage}{focusedPillar.selfLifeStage ? ` / 自坐${focusedPillar.selfLifeStage}` : ""} · 旬空{focusedPillar.kongWang}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[10px] text-[var(--text-muted)]">藏干比例：</span>
                      {focusedPillar.hiddenStems.map((h, hIdx) => {
                        const pctLabel =
                          focusedPillar.hiddenStems.length === 1
                            ? "100%"
                            : focusedPillar.hiddenStems.length === 2
                            ? hIdx === 0
                              ? "70%"
                              : "30%"
                            : hIdx === 0
                            ? "60%"
                            : hIdx === 1
                            ? "28%"
                            : "12%";
                        return (
                          <span
                            key={`${h.gan}-${hIdx}`}
                            className="text-[10px] px-1.5 py-0.5 rounded surface-card font-semibold"
                          >
                            {h.gan}({h.tenGod}) <span className="font-mono tone-gold">{pctLabel}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Day Master Strength Balance Visual Meter */}
              <div className="rounded-xl px-3.5 py-2.5 surface-elevated space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[var(--text-main)]">
                    日主強弱平衡尺（{dayMaster.gan}{dayMaster.element}・{dayMaster.strengthLabel}）
                  </span>
                  <span className="font-mono font-extrabold tone-cinnabar">{strengthScore} / 100</span>
                </div>
                <div className="relative h-2.5 rounded-full overflow-hidden bg-gradient-to-r from-[#254f7a]/35 via-[#1b664f]/40 to-[#a62c22]/45 border border-[var(--border-subtle)]">
                  {/* Ideal Balance Center Zone (45-58) */}
                  <div className="absolute inset-y-0 left-[44%] right-[42%] bg-[#1b664f]/25 border-x border-[#1b664f]/40" />
                  {/* Live Marker Dot */}
                  <motion.div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--accent-cinnabar)] border-2 border-[#fdf8ee] shadow-sm"
                    initial={{ left: "50%" }}
                    animate={{ left: `${Math.min(96, Math.max(4, strengthScore))}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  />
                </div>
                <div className="flex justify-between text-[9.5px] text-[var(--text-muted)]">
                  <span>極弱（從勢）</span>
                  <span>身弱（喜生扶）</span>
                  <span className="tone-jade font-bold">中和</span>
                  <span>身旺（喜洩耗）</span>
                  <span>極旺</span>
                </div>
              </div>

              {/* Day Pillar 60-Jiazi Highlight */}
              {bazi.dayPillarHighlight && (
                <div className="rounded-xl px-3.5 py-2.5 surface-elevated border-l-4 border-[var(--accent-cinnabar)] text-xs leading-relaxed">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      日柱精批：{bazi.pillars[2].ganZhi}（{bazi.dayPillarHighlight.archetype}）
                    </strong>
                    {bazi.dayPillarHighlight.specialTags.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded pill-gold font-semibold">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-[var(--text-main)]/90">{bazi.dayPillarHighlight.classicalNote}</p>
                </div>
              )}
            </div>

            {/* XiYong / JiShen / TongGuan & True Solar Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[var(--text-muted)]">喜用：</span>
                {dayMaster.xiYong.map((el) => (
                  <span key={el} className={`px-2 py-0.5 rounded-md font-bold ${EL_COLOR[el]}`}>
                    {el}
                  </span>
                ))}
                <span className="text-[var(--text-muted)] ml-1">忌神：</span>
                {dayMaster.jiShen.map((el) => (
                  <span key={el} className="px-2 py-0.5 rounded-md surface-elevated opacity-85 font-semibold">
                    {el}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setStudioTab("wuxing")}
                  className="ml-1 px-2 py-0.5 rounded-md pill-gold font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity"
                  title="點擊切換至五行通關與養生羅盤"
                >
                  通關：{activeBridgeEl}
                </button>
              </div>
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 tone-gold" />
                真太陽時 <strong className="tone-gold font-mono">{trueSolar.trueSolarTime.slice(11)}</strong>（{trueSolar.totalOffsetMin >= 0 ? "+" : ""}{trueSolar.totalOffsetMin}m）
              </div>
            </div>
          </div>

          {/* Right Core: Nameology Instant Harmony Dashboard */}
          <div className="xl:col-span-5 surface-elevated rounded-2xl p-4 flex flex-col justify-between gap-3.5 border border-[var(--border-subtle)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-md seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
                    姓名
                  </span>
                  <div>
                    <div className="text-[11px] font-bold tracking-wider tone-indigo">
                      康熙五格姓名學 · 後天補益磁場
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {nameology.isCompoundSurname ? "複姓五格剖象" : "單姓五格剖象"} · 三才【{nameology.sanCai}】
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[var(--text-muted)]">名×命契合度</div>
                  <div className="text-xl font-mono font-extrabold tone-cinnabar leading-none">
                    {nameology.baziMatchScore}
                    <span className="text-[11px] font-normal opacity-75">/100</span>
                  </div>
                </div>
              </div>

              {/* Calligraphy Character Tiles */}
              <div className="flex items-center justify-center gap-2.5 py-1">
                {nameology.charBreakdown.map((c, idx) => (
                  <div
                    key={`${c.char}-${idx}`}
                    className="flex-1 max-w-[92px] surface-card rounded-xl p-2.5 text-center border border-[var(--border-strong)]/60"
                  >
                    <div className="font-serif-editorial text-2xl font-bold text-[var(--text-main)] leading-none">
                      {c.char}
                    </div>
                    <div className="text-[10px] font-mono text-[var(--text-muted)] mt-1.5">
                      {c.strokes} 畫
                    </div>
                    <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${EL_COLOR[c.element]}`}>
                      {c.element}
                    </span>
                  </div>
                ))}
              </div>

              {/* Harmony Meter */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[var(--text-muted)]">八字喜用補益指數</span>
                  {nameology.sanCaiFlow && (
                    <span className="px-2 py-0.5 rounded-full pill-jade text-[10px] font-bold">
                      三才：{nameology.sanCaiFlow.grade}
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bar-track overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${nameology.baziMatchScore}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{
                      backgroundColor:
                        nameology.baziMatchScore >= 80
                          ? "#1b664f"
                          : nameology.baziMatchScore >= 68
                          ? "#8c5a14"
                          : "#a62c22",
                    }}
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
                {nameology.baziMatchSummary}
              </p>
            </div>

            <div className="space-y-2">
              {nameology.zodiacHint && (
                <div className="text-[11px] px-3 py-2 rounded-lg pill-gold leading-relaxed">
                  <strong>生肖姓名參看：</strong>
                  {nameology.zodiacHint}
                </div>
              )}
              <button
                type="button"
                onClick={() => setStudioTab("nameology")}
                className="w-full text-xs py-2 px-3 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Type className="w-3.5 h-3.5 tone-indigo" />
                <span>展開五格三才詳解與補運選字</span>
                <ArrowRight className="w-3.5 h-3.5 tone-gold" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Master Studio 4-Tab Bar with Framer Motion Sliding Pill */}
      <nav
        aria-label="八字五行姓名總覽分頁"
        className="surface-card rounded-2xl p-1.5 border border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-1.5"
      >
        {STUDIO_TABS.map((t) => {
          const isActive = studioTab === t.key;
          const IconComp =
            t.icon === "layers"
              ? Layers
              : t.icon === "flame"
              ? Flame
              : t.icon === "type"
              ? Type
              : BookOpen;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setStudioTab(t.key)}
              className={`relative rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isActive ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="baziStudioTabIndicator"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[var(--bg-card-elevated)] border border-[var(--accent-cinnabar)]/65 shadow-sm ring-1 ring-[var(--accent-gold)]/25"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? "tone-cinnabar" : "opacity-75"}`} />
                <span className="min-w-0">
                  <span className="block font-serif-editorial text-xs sm:text-sm font-bold leading-tight truncate">
                    {t.label}
                  </span>
                  <span className="block text-[10px] opacity-75 truncate mt-0.5">{t.sub}</span>
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* 3. Animated 4-Tab Master Studio Content */}
      <AnimatePresence mode="wait">
        {studioTab === "natal" && (
          <motion.div
            key="tab-natal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="space-y-6"
          >
            {/* 3A. Detailed Four Pillars Grid + Classical Master Table Toggle */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
                    <Layers className="w-4 h-4 tone-cinnabar" />
                    四柱八字詳盤（藏干權重・星運自坐・柱內神煞）
                  </h3>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    經度修正 {trueSolar.longitudeOffsetMin >= 0 ? "+" : ""}{trueSolar.longitudeOffsetMin}m ｜ 天文均時差{" "}
                    {trueSolar.equationOfTimeMin >= 0 ? "+" : ""}{trueSolar.equationOfTimeMin}m ｜ {trueSolar.shichenName}
                    {bazi.startLuckInfo ? ` ｜ ${bazi.startLuckInfo.direction}` : ""}
                  </div>
                </div>
                <div className="inline-flex items-center p-1 rounded-xl surface-card border border-[var(--border-subtle)] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPillarViewMode("cards")}
                    className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                      pillarViewMode === "cards"
                        ? "pill-cinnabar shadow-sm"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <LayoutGrid className="w-3 h-3" />
                    精批卡片
                  </button>
                  <button
                    type="button"
                    onClick={() => setPillarViewMode("classical")}
                    className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                      pillarViewMode === "classical"
                        ? "pill-cinnabar shadow-sm"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Table2 className="w-3 h-3" />
                    古法排盤總表
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {pillarViewMode === "cards" ? (
                  <motion.div
                    key="view-cards"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
                  >
                    {bazi.pillars.map((p, idx) => {
                      const isDay = p.label === "日柱";
                      return (
                        <motion.div
                          key={p.label}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.28, delay: idx * 0.045 }}
                          className={`surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 card-interactive ${
                            isDay ? "border-[var(--accent-cinnabar)]/70 ring-1 ring-[var(--accent-cinnabar)]/20" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold">{p.label}</span>
                              <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">
                                {PILLAR_LIFE_STAGE[p.label]?.age}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-md font-bold ${
                                isDay ? "pill-cinnabar" : "pill-gold"
                              }`}
                            >
                              {p.tenGod}
                            </span>
                          </div>

                          <div className="text-[10px] text-[var(--text-muted)] leading-snug">
                            {PILLAR_LIFE_STAGE[p.label]?.represents}
                          </div>

                          <div className="flex items-center justify-center gap-2.5 py-1.5">
                            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.ganElement]}`}>
                              <span className="font-serif-editorial text-xl sm:text-2xl font-bold leading-none">{p.gan}</span>
                              <span className="text-[10px] mt-1 opacity-85">{p.ganElement}</span>
                            </div>
                            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.zhiElement]}`}>
                              <span className="font-serif-editorial text-xl sm:text-2xl font-bold leading-none">{p.zhi}</span>
                              <span className="text-[10px] mt-1 opacity-85">{p.zhiElement}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-[11px] border-t border-[var(--border-subtle)] pt-2.5">
                            <div className="space-y-1">
                              <span className="text-[10px] text-[var(--text-muted)]">地支藏干（本／中／餘氣）</span>
                              <div className="flex flex-wrap gap-1">
                                {p.hiddenStems.map((h) => (
                                  <span
                                    key={`${h.gan}-${h.tenGod}`}
                                    className="text-[10px] px-1.5 py-[1px] rounded surface-elevated font-medium inline-flex items-center gap-0.5"
                                  >
                                    <strong className="text-[var(--text-main)]">{h.gan}</strong>
                                    <span className="text-[var(--text-muted)]">({h.tenGod})</span>
                                    {h.weightPct && <span className="font-mono text-[9px] tone-gold">{h.weightPct}%</span>}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex justify-between gap-1">
                              <span className="text-[var(--text-muted)] shrink-0">星運・自坐</span>
                              <span className="text-right font-medium">
                                {p.lifeStage}
                                {p.selfLifeStage ? ` / 自坐${p.selfLifeStage}` : ""}
                              </span>
                            </div>
                            <div className="flex justify-between gap-1">
                              <span className="text-[var(--text-muted)] shrink-0">納音・旬空</span>
                              <span className="text-right font-mono text-[10.5px]">
                                {p.naYin}・{p.kongWang}
                              </span>
                            </div>
                            {p.pillarShenSha && p.pillarShenSha.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {p.pillarShenSha.slice(0, 3).map((ss) => (
                                  <span key={ss} className="text-[9.5px] px-1.5 py-0.5 rounded pill-gold font-semibold">
                                    {ss}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="pt-1.5 border-t border-[var(--border-subtle)]/60 text-[10.5px] text-[var(--text-muted)] leading-snug">
                              <strong className="tone-gold">{p.tenGod}白話：</strong>
                              {TEN_GOD_PLAIN[p.tenGod] || "主導此階段互動能量"}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="view-classical"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="surface-card rounded-2xl p-3 sm:p-4 overflow-x-auto border border-[var(--border-strong)]/60"
                  >
                    <table className="w-full min-w-[660px] text-center border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                          <th className="py-2 px-2 text-left font-bold w-20">排盤項目</th>
                          {bazi.pillars.map((p) => (
                            <th
                              key={p.label}
                              className={`py-2 px-2 font-serif-editorial font-bold ${
                                p.label === "日柱" ? "tone-cinnabar bg-[var(--accent-cinnabar)]/5 rounded-t-lg" : "text-[var(--text-main)]"
                              }`}
                            >
                              {p.label}{p.label === "日柱" ? " ★" : ""}
                            </th>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <th key={ep.label} className="py-2 px-2 font-serif-editorial font-bold tone-gold">
                              {ep.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]/60">
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">主星十神</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${p.label === "日柱" ? "pill-cinnabar" : "pill-gold"}`}>
                                {p.tenGod}
                              </span>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[10.5px] text-[var(--text-muted)]">三垣</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2.5 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">天干</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2.5 px-2">
                              <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg font-serif-editorial text-xl font-bold ${EL_COLOR[p.ganElement]}`}>
                                {p.gan}
                              </span>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2.5 px-2 font-serif-editorial text-lg font-bold text-[var(--text-main)]">
                              {ep.ganZhi[0]}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2.5 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">地支</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2.5 px-2">
                              <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg font-serif-editorial text-xl font-bold ${EL_COLOR[p.zhiElement]}`}>
                                {p.zhi}
                              </span>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2.5 px-2 font-serif-editorial text-lg font-bold text-[var(--text-main)]">
                              {ep.ganZhi[1]}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">藏干副星</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-1.5 align-top">
                              <div className="flex flex-col gap-0.5 items-center">
                                {p.hiddenStems.map((h) => (
                                  <span key={`${h.gan}-${h.tenGod}`} className="text-[10.5px] leading-tight">
                                    <strong>{h.gan}</strong>
                                    <span className="text-[var(--text-muted)] ml-0.5">{h.tenGod}</span>
                                  </span>
                                ))}
                              </div>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[10px] text-[var(--text-muted)]">—</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">星運 / 自坐</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-2 text-[11px] font-medium">
                              {p.lifeStage} <span className="text-[var(--text-muted)]">/ {p.selfLifeStage || "—"}</span>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[10px] text-[var(--text-muted)]">歸宿</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">納音</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-2 text-[11px]">{p.naYin}</td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[11px] tone-gold">{ep.naYin}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">旬空</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-2 font-mono text-[11px] text-[var(--text-muted)]">{p.kongWang}</td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[10px] text-[var(--text-muted)]">—</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-2 px-2 text-left text-[11px] font-semibold text-[var(--text-muted)]">柱內神煞</td>
                          {bazi.pillars.map((p) => (
                            <td key={p.label} className="py-2 px-1.5 align-top">
                              <div className="flex flex-wrap justify-center gap-1">
                                {(p.pillarShenSha && p.pillarShenSha.length > 0 ? p.pillarShenSha : ["—"]).map((ss) => (
                                  <span
                                    key={ss}
                                    className={
                                      ss === "—"
                                        ? "text-[10px] text-[var(--text-muted)]"
                                        : "text-[9.5px] px-1.5 py-0.5 rounded pill-gold font-semibold"
                                    }
                                  >
                                    {ss}
                                  </span>
                                ))}
                              </div>
                            </td>
                          ))}
                          {(bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息").map((ep) => (
                            <td key={ep.label} className="py-2 px-2 text-[10px] text-[var(--text-muted)]">—</td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Three-Yuan Extra Pillars (胎元・胎息・命宮・身宮) + MangPai Work Mechanics */}
              {(bazi.threePillarsExtra || bazi.mangPaiWork) && (
                <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 border border-[var(--border-subtle)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 tone-gold" />
                      三垣歸宿（胎元・胎息・命宮・身宮）× 盲派做功機制
                    </div>
                    {bazi.mangPaiWork && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                        {bazi.mangPaiWork.primaryType}
                      </span>
                    )}
                  </div>

                  {bazi.threePillarsExtra && bazi.threePillarsExtra.length > 0 && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {bazi.threePillarsExtra.map((ep) => (
                        <div key={ep.label} className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]/70">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-bold tone-gold">{ep.label}</span>
                            <span className="text-[10px] text-[var(--text-muted)]">{ep.naYin}</span>
                          </div>
                          <div className="font-serif-editorial text-lg font-bold text-[var(--text-main)] leading-tight">
                            {ep.ganZhi}
                          </div>
                          <p className="text-[10.5px] text-[var(--text-muted)] leading-snug">{ep.role}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {bazi.mangPaiWork && (
                    <div className="rounded-xl px-3.5 py-2.5 surface-elevated text-xs leading-relaxed space-y-1.5 border-l-4 border-[var(--accent-cinnabar)]">
                      <p className="text-[var(--text-main)]/92">
                        <strong className="tone-cinnabar">盲派做功判讀：</strong>
                        {bazi.mangPaiWork.mechanism}
                      </p>
                      {bazi.mangPaiWork.chuanAlerts.length > 0 && (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          <strong className="tone-gold">盲派六穿留意：</strong>
                          {bazi.mangPaiWork.chuanAlerts.join("；")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* 3B. Unified 扶抑 × 調候 × 通關合參總綱 + 干支合沖與核心神煞 */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                      <Flame className="w-4 h-4 tone-cinnabar" />
                      扶抑 × 調候 × 通關合參總綱
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {dayMaster.deLing ? "得令" : "失令"} · 得地 {dayMaster.deDiCount} 柱 · 得勢 {dayMaster.deShiCount} 透
                    </span>
                  </div>

                  {/* Three-Pillar Unified Prescription Chips */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="surface-elevated rounded-xl p-2.5 space-y-1">
                      <div className="text-[10px] text-[var(--text-muted)] font-semibold">扶抑喜用</div>
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {dayMaster.xiYong.map((el) => (
                          <span key={el} className={`text-xs px-2 py-0.5 rounded font-bold ${EL_COLOR[el]}`}>
                            {el}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="surface-elevated rounded-xl p-2.5 space-y-1">
                      <div className="text-[10px] text-[var(--text-muted)] font-semibold">通關藥引</div>
                      <div className="flex items-center justify-center">
                        <span className={`text-xs px-2.5 py-0.5 rounded font-bold ${EL_COLOR[activeBridgeEl]}`}>
                          {activeBridgeEl}
                        </span>
                      </div>
                    </div>
                    <div className="surface-elevated rounded-xl p-2.5 space-y-1">
                      <div className="text-[10px] text-[var(--text-muted)] font-semibold">原局忌神</div>
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {dayMaster.jiShen.map((el) => (
                          <span key={el} className="text-xs px-2 py-0.5 rounded surface-card font-semibold opacity-85">
                            {el}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Reconciled QiongTong BaoJian TiaoHou */}
                  <div className="text-xs p-3.5 rounded-xl surface-elevated border-l-4 border-[var(--accent-gold)] leading-relaxed">
                    <strong className="tone-gold">《窮通寶典》寒暖調候與扶抑合參：</strong>
                    {dayMaster.tiaoHou}
                  </div>

                  {/* TongGuan Summary Preview */}
                  <div className="text-xs p-3 rounded-xl surface-elevated leading-relaxed text-[var(--text-main)]/90">
                    <strong className="tone-jade">五行通關診斷（{tongGuan.flowLabel}）：</strong>
                    {tongGuan.headline}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStudioTab("wuxing")}
                  className="w-full text-xs py-2.5 px-3 rounded-xl surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 tone-cinnabar" />
                  <span>進入「五行通關・養生・產業」完整互動羅盤</span>
                  <ArrowRight className="w-3.5 h-3.5 tone-gold" />
                </button>
              </div>

              <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
                <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                  <Compass className="w-4 h-4 tone-gold" />
                  干支合沖刑害與核心神煞詳解
                </h3>

                {/* Branch Interactions */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">四柱天干五合・地支三會三合六合・六沖三刑六害</div>
                  <div className="flex flex-wrap gap-1.5">
                    {bazi.branchInteractions && bazi.branchInteractions.length > 0 ? (
                      bazi.branchInteractions.map((inter) => (
                        <span
                          key={inter}
                          className={`text-xs px-2.5 py-1 rounded-lg font-bold ${
                            inter.includes("沖") || inter.includes("刑") || inter.includes("害")
                              ? "pill-cinnabar"
                              : "pill-jade"
                          }`}
                        >
                          {inter}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs px-2.5 py-1 rounded-lg surface-elevated text-[var(--text-muted)]">
                        四柱干支平和穩健，無劇烈沖刑相害
                      </span>
                    )}
                  </div>
                </div>

                {/* ShenSha */}
                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 tone-gold" />
                    原局核心神煞一覽（點擊神煞名稱查看典籍釋義）
                  </div>
                  <div className="space-y-1.5">
                    {bazi.shenSha.length > 0 ? (
                      bazi.shenSha.map((s) => (
                        <div
                          key={`${s.name}-${s.pillar}`}
                          className="text-xs px-3 py-1.5 rounded-lg surface-elevated flex items-center justify-between gap-2"
                        >
                          <span className="shrink-0">
                            <TermExplain term={s.name} className="font-bold tone-gold" />
                            <span className="ml-1 text-[var(--text-muted)]">({s.pillar})</span>
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)] text-right">{s.meaning}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">命局清純，以正格十神論斷為主</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* 3B.5 Interactive Five Ten-God Cluster Distribution (比劫・食傷・財星・官殺・印星) */}
            {bazi.tenGodDistribution && bazi.tenGodDistribution.length > 0 && (
              <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 tone-cinnabar" />
                      五類十神心性能量分佈（點擊切換深度心性與職涯槓桿）
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      以四柱透干與地支本中餘氣藏干加權計算，量化你的自我、才華、變現、掌權與貴人驅動力。
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div className="lg:col-span-7 space-y-2">
                    {bazi.tenGodDistribution.map((cluster, idx) => {
                      const isSel = activeTenGodCluster?.key === cluster.key;
                      return (
                        <button
                          key={cluster.key}
                          type="button"
                          onClick={() => setSelectedTenGodKey(cluster.key)}
                          className={`w-full text-left rounded-xl px-3 py-2 border transition-all cursor-pointer ${
                            isSel
                              ? "surface-elevated border-[var(--accent-cinnabar)]/70 shadow-sm"
                              : "surface-elevated/50 border-transparent hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold flex items-center gap-1.5">
                              <span>{cluster.label}</span>
                              <span
                                className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold ${
                                  cluster.status === "旺相主導"
                                    ? "pill-cinnabar"
                                    : cluster.status === "中和適度"
                                    ? "pill-jade"
                                    : "surface-card text-[var(--text-muted)]"
                                }`}
                              >
                                {cluster.status}
                              </span>
                            </span>
                            <span className="font-mono font-extrabold tone-gold">{cluster.pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bar-track overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(5, cluster.pct)}%` }}
                              transition={{ duration: 0.55, delay: idx * 0.05 }}
                              style={{
                                backgroundColor:
                                  cluster.status === "旺相主導"
                                    ? "#a62c22"
                                    : cluster.status === "中和適度"
                                    ? "#1b664f"
                                    : "#8c5a14",
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-5">
                    <AnimatePresence mode="wait">
                      {activeTenGodCluster && (
                        <motion.div
                          key={activeTenGodCluster.key}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18 }}
                          className="surface-elevated rounded-xl p-4 space-y-2.5 border-l-4 border-[var(--accent-cinnabar)] text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                              {activeTenGodCluster.label}
                            </span>
                            <span className="font-mono font-bold pill-gold px-2 py-0.5 rounded-md">
                              能量 {activeTenGodCluster.pct}%
                            </span>
                          </div>
                          <p className="leading-relaxed text-[var(--text-main)]/92">
                            {activeTenGodCluster.trait}
                          </p>
                          <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-jade leading-relaxed">
                            <strong>適配職涯與場景：</strong>
                            {activeTenGodCluster.careerCue}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </section>
            )}

            {/* 3C. BaZi Six-Facet Deep Commentary Grid */}
            {bazi.facetCommentaries && bazi.facetCommentaries.length > 0 && (
              <section className="space-y-3.5">
                <div>
                  <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 tone-cinnabar" />
                    八字原局・六大人生面向深度評析
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    依據你的四柱十神、六十甲子日柱、月令透干格局與五行強弱，逐一剖析六大生活面向。
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {bazi.facetCommentaries.map((f, idx) => (
                    <motion.article
                      key={f.key}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.045 }}
                      className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 card-interactive"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-serif-editorial font-bold text-base">{f.title}</h4>
                          <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded-md pill-gold">
                            {f.score} 分
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bar-track overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, Math.max(15, f.score))}%` }}
                            transition={{ duration: 0.6, delay: 0.1 + idx * 0.04 }}
                            style={{
                              backgroundColor: f.score >= 82 ? "#1b664f" : f.score >= 70 ? "#8c5a14" : "#a62c22",
                            }}
                          />
                        </div>
                        <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                          {f.badge}
                        </span>
                        <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/92">
                          {f.analysis}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2.5 border-t border-[var(--border-subtle)]">
                        <div className="text-xs px-3 py-2 rounded-lg pill-jade leading-relaxed font-medium">
                          <strong>▸ 實戰建議：</strong>
                          {f.advice}
                        </div>
                        <div className="text-[10.5px] text-[var(--text-muted)]">依據：{f.basis}</div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}
          </motion.div>
        )}

        {studioTab === "wuxing" && (
          <motion.div
            key="tab-wuxing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <WuXingSynergyWheel bazi={bazi} nameology={nameology} />
          </motion.div>
        )}

        {studioTab === "nameology" && (
          <motion.div
            key="tab-nameology"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
                    <Type className="w-4 h-4 tone-indigo" />
                    康熙五格姓名學深度剖析 × 八字補運選字（{nameology.analyzedName}）
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    拆解天、人、地、外、總五格 81 數理吉凶、三才生克流向與姓名對事業／財富／感情的後天影響。
                  </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full pill-gold font-bold">
                  契合度 {nameology.baziMatchScore}/100 · 三才【{nameology.sanCai}】
                </span>
              </div>

              {/* Animated Visual SanCai Flow Diagram (天格 → 人格 → 地格) */}
              {nameology.sanCaiFlow && (
                <div className="surface-elevated rounded-xl p-4 space-y-3.5 border-l-4 border-[var(--accent-gold)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold tone-gold flex items-center gap-1.5 flex-wrap">
                      <span>三才生克流向圖譜：</span>
                      <span className="font-serif-editorial text-sm text-[var(--text-main)]">
                        {nameology.sanCaiFlow.relation}
                      </span>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
                      {nameology.sanCaiFlow.grade}
                    </span>
                  </div>

                  {sanCaiNodes.length === 3 && (
                    <div className="flex items-center justify-between gap-1.5 sm:gap-3 py-1">
                      {sanCaiNodes.map((node, i) => (
                        <React.Fragment key={node.label}>
                          <motion.button
                            type="button"
                            onClick={() => setSelectedGrid(node.label)}
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.25, delay: i * 0.08 }}
                            className={`flex-1 rounded-xl px-2.5 py-2.5 text-center border transition-all cursor-pointer ${
                              selectedGrid === node.label
                                ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                                : "surface-card border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                            }`}
                          >
                            <div className="text-[10px] text-[var(--text-muted)] font-bold">{node.label}</div>
                            <div className="flex items-center justify-center gap-1.5 mt-1">
                              <span className="font-mono font-extrabold text-base sm:text-lg leading-none">
                                {node.num}
                              </span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${EL_COLOR[node.element]}`}>
                                {node.element}
                              </span>
                            </div>
                            <div className="text-[9.5px] text-[var(--text-muted)] mt-1 truncate">
                              {node.baziFit}
                            </div>
                          </motion.button>
                          {i < 2 && (
                            <motion.div
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: 0.12 + i * 0.08 }}
                              className="shrink-0 flex flex-col items-center tone-gold"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </motion.div>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                    {nameology.sanCaiFlow.explanation}
                  </p>
                </div>
              )}

              {/* Interactive 5-Grid Cards + Animated Selected Grid Detail */}
              {detailedGrids.length > 0 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
                    {detailedGrids.map((g) => {
                      const active = g.label === selectedGrid;
                      const fitClass =
                        g.baziFit === "喜用加分"
                          ? "pill-jade"
                          : g.baziFit === "偏忌宜調"
                          ? "pill-cinnabar"
                          : "surface-card text-[var(--text-muted)]";
                      return (
                        <button
                          key={g.label}
                          type="button"
                          onClick={() => setSelectedGrid(g.label)}
                          className={`relative rounded-xl py-2 px-1 sm:p-3 text-center transition-all cursor-pointer border active:scale-95 ${
                            active
                              ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                              : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <div className="text-[10px] sm:text-[11px] font-bold text-[var(--text-muted)]">
                            {g.label}
                          </div>
                          <div className="text-base sm:text-xl font-mono font-extrabold text-[var(--text-main)] mt-0.5 leading-none">
                            {g.num}
                          </div>
                          <div className="flex items-center justify-center gap-0.5 sm:gap-1 mt-1.5 flex-wrap">
                            <span className={`text-[9.5px] sm:text-[10px] px-1.5 py-0.2 sm:py-0.5 rounded font-bold ${EL_COLOR[g.element]}`}>
                              {g.element}
                            </span>
                            <span className={`hidden sm:inline text-[9.5px] px-1.5 py-0.5 rounded font-bold ${fitClass}`}>
                              {g.baziFit}
                            </span>
                          </div>
                          <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] mt-1 truncate">
                            {g.luck.split("（")[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    {activeGridObj && (
                      <motion.div
                        key={activeGridObj.label}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="surface-elevated rounded-xl p-4 space-y-1.5 text-xs border border-[var(--border-subtle)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-serif-editorial font-bold text-sm">
                            {activeGridObj.label}（{activeGridObj.num} 數・五行屬{activeGridObj.element}）—{" "}
                            <span className="tone-gold">{activeGridObj.domain}</span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full pill-gold font-bold text-[11px]">
                            81 數理：{activeGridObj.luck}
                          </span>
                        </div>
                        <p className="leading-relaxed text-[var(--text-main)]/92">{activeGridObj.commentary}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Nameology 4-Facet Commentary Cards */}
              {nameology.facets && nameology.facets.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {nameology.facets.map((nf, idx) => (
                    <motion.div
                      key={nf.facet}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      className="surface-elevated rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                          <HeartHandshake className="w-3.5 h-3.5 tone-cinnabar" />
                          姓名對【{nf.facet}】之影響
                        </span>
                        <span className="text-xs font-mono font-bold tone-gold">{nf.score} 分</span>
                      </div>
                      <div className="h-1 rounded-full bar-track overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(15, nf.score))}%` }}
                          transition={{ duration: 0.55, delay: 0.08 * idx }}
                          style={{
                            backgroundColor: nf.score >= 82 ? "#1b664f" : nf.score >= 70 ? "#8c5a14" : "#a62c22",
                          }}
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-main)]/92">{nf.verdict}</p>
                      <div className="text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)] flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                        <span>{nf.tip}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Recommended Radicals & Auspicious Characters for XiYong */}
              {nameology.recommendedRadicals && nameology.recommendedRadicals.length > 0 && (
                <div className="rounded-xl p-4 surface-elevated space-y-3 border border-[var(--border-strong)]/60">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs font-bold tone-cinnabar flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      專屬補運命名／藝名／品牌字號推薦（對齊八字喜用：{dayMaster.xiYong.join("、")}）
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">可用於英文名意象、自媒體稱呼或公司字號</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {nameology.recommendedRadicals.map((rec) => (
                      <div key={rec.element} className="surface-card rounded-xl p-3 space-y-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded font-bold ${EL_COLOR[rec.element]}`}>
                            補【{rec.element}】喜用
                          </span>
                          <span className="text-[var(--text-muted)]">推薦部首：{rec.radicals}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-[var(--text-muted)]">康熙吉字參考：</span>
                          {rec.sampleChars.map((ch) => (
                            <span
                              key={ch}
                              className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md surface-elevated border border-[var(--border-subtle)]"
                            >
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed flex items-start gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
                    <span>{nameology.namingAdvice}</span>
                  </p>
                </div>
              )}
            </section>
          </motion.div>
        )}

        {studioTab === "classics_dayun" && (
          <motion.div
            key="tab-classics-dayun"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="space-y-6"
          >
            {/* Daoist Metaphysics Canonical Dossier (太歲・北斗本命・袁天罡稱骨・下元九運・道曆星宿) */}
            {bazi.daoistProfile && (
              <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4 border border-[var(--border-strong)]/60">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div>
                    <h3 className="font-serif-editorial text-base sm:text-lg font-bold flex items-center gap-2">
                      <Compass className="w-4 h-4 tone-cinnabar" />
                      道教命理正統檔案（太歲星君・北斗本命・袁天罡稱骨・下元九運）
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {bazi.daoistProfile.taoFullDate}
                    </p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full pill-gold font-bold">
                    {bazi.daoistProfile.taoCalendarYear} · {bazi.daoistProfile.natalXiu.name}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* 1. TaiSui General & FanTaiSui Detection */}
                  <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                        六十甲子太歲星君 × {bazi.daoistProfile.taiSui.targetYear} 歲運檢測
                      </span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          bazi.daoistProfile.taiSui.status === "犯太歲宜慎"
                            ? "pill-cinnabar"
                            : bazi.daoistProfile.taiSui.status === "微動留意"
                            ? "pill-gold"
                            : "pill-jade"
                        }`}
                      >
                        {bazi.daoistProfile.taiSui.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="surface-card rounded-lg p-2.5">
                        <div className="text-[10px] text-[var(--text-muted)]">本命太歲（{bazi.daoistProfile.taiSui.birthYearGanZhi}）</div>
                        <div className="font-serif-editorial font-bold text-sm mt-0.5">
                          {bazi.daoistProfile.taiSui.benMingGeneral}
                        </div>
                      </div>
                      <div className="surface-card rounded-lg p-2.5">
                        <div className="text-[10px] text-[var(--text-muted)]">
                          {bazi.daoistProfile.taiSui.targetYear} 值年太歲（{bazi.daoistProfile.taiSui.targetYearGanZhi}）
                        </div>
                        <div className="font-serif-editorial font-bold text-sm mt-0.5">
                          {bazi.daoistProfile.taiSui.zhiNianGeneral}
                        </div>
                      </div>
                    </div>
                    {bazi.daoistProfile.taiSui.fanTaiSuiTypes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {bazi.daoistProfile.taiSui.fanTaiSuiTypes.map((ft) => (
                          <span key={ft} className="text-[10.5px] px-2 py-0.5 rounded pill-cinnabar font-bold">
                            {ft}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                      {bazi.daoistProfile.taiSui.guidance}
                    </p>
                  </div>

                  {/* 2. BeiDou Seven-Star BenMingXing */}
                  <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-serif-editorial font-bold text-sm tone-indigo">
                        《北斗本命延生真經》本命星君
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                        {bazi.daoistProfile.beiDouStar.palaceName}
                      </span>
                    </div>
                    <div className="surface-card rounded-lg p-3 space-y-1">
                      <div className="font-serif-editorial font-bold text-base text-[var(--text-main)]">
                        {bazi.daoistProfile.beiDouStar.canonicalTitle}
                      </div>
                      <div className="text-[11px] font-semibold tone-gold">
                        星君氣場：{bazi.daoistProfile.beiDouStar.archetype}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                      <strong className="tone-jade">道家修心心法：</strong>
                      {bazi.daoistProfile.beiDouStar.cultivationTip}
                    </p>
                  </div>

                  {/* 3. Yuan TianGang Bone-Weight Divination */}
                  <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-serif-editorial font-bold text-sm tone-gold">
                        唐・袁天罡《稱骨算命歌》
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-extrabold px-2.5 py-0.5 rounded-full pill-cinnabar">
                          骨重 {bazi.daoistProfile.boneWeight.label}
                        </span>
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-bold">
                          {bazi.daoistProfile.boneWeight.tier}
                        </span>
                      </div>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] font-mono">
                      四柱骨重拆解：{bazi.daoistProfile.boneWeight.breakdown}
                    </div>
                    <blockquote className="surface-card rounded-lg px-3 py-2 font-serif-editorial text-xs sm:text-[13px] leading-relaxed text-[var(--text-main)] border-l-2 border-[var(--accent-gold)]">
                      「{bazi.daoistProfile.boneWeight.poem}」
                    </blockquote>
                    <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                      <strong className="tone-jade">現代轉譯：</strong>
                      {bazi.daoistProfile.boneWeight.modernNote}
                    </p>
                  </div>

                  {/* 4. SanYuan JiuYun (Li-Fire Epoch) + 28 Xiu & PengZu Taboo */}
                  <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                        {bazi.daoistProfile.jiuYun.epochName}（{bazi.daoistProfile.jiuYun.span}）
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
                        {bazi.daoistProfile.jiuYun.fitLevel}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                      {bazi.daoistProfile.jiuYun.summary}
                    </p>
                    <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-gold leading-relaxed">
                      <strong>時代行動建議：</strong>
                      {bazi.daoistProfile.jiuYun.actionTip}
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1 text-[11px] text-[var(--text-muted)]">
                      <div>
                        <strong className="text-[var(--text-main)]">本命二十八星宿：</strong>
                        {bazi.daoistProfile.natalXiu.fourSymbol}・{bazi.daoistProfile.natalXiu.name}（{bazi.daoistProfile.natalXiu.luck}）｜建除：{bazi.daoistProfile.natalZhiXing}
                      </div>
                      <div>
                        <strong className="text-[var(--text-main)]">先天吉神方位：</strong>
                        喜神【{bazi.daoistProfile.natalDirections.xi}】・財神【{bazi.daoistProfile.natalDirections.cai}】・福神【{bazi.daoistProfile.natalDirections.fu}】
                      </div>
                      <div>
                        <strong className="text-[var(--text-main)]">彭祖百忌參看：</strong>
                        {bazi.daoistProfile.pengZuTaboo}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Classical Books Traceable Citations (Commercial Pro Gate) */}
            <PaywallGate
              tier={tier}
              feature="bazi_classical_citations"
              title="解鎖《子平真詮》《窮通寶典》《滴天髓》《三命通會》九典原局溯源"
              description="將傳統八字經典原文逐條對照你的四柱與六十甲子日柱，給出可驗證的格局、調候與用神深度論斷。"
              bullets={[
                "《子平真詮》月令透干取格法則與成敗條件",
                "《窮通寶典》十干四季專屬調候指南與實務補運法",
                "《滴天髓》《三命通會》十干原文與六十甲子日柱精批",
              ]}
              onUpgradeClick={onUpgradeClick}
            >
              <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4 tone-gold" />
                    九典八字原典溯源論斷
                  </h3>
                  <span className="text-xs text-[var(--text-muted)]">每條斷語皆附原典摘錄與原局排盤依據</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {bazi.citations.map((c) => (
                    <div key={c.book + c.topic} className="surface-elevated rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold px-2 py-0.5 rounded pill-gold">
                          {c.book}
                        </span>
                        <span className="text-xs font-semibold">{c.topic}</span>
                      </div>
                      <p className="text-xs italic text-[var(--text-muted)] leading-relaxed">{c.excerpt}</p>
                      <p className="text-sm leading-relaxed">{c.interpretation}</p>
                      {c.plainTranslation && (
                        <div className="text-xs px-3 py-2 rounded-lg pill-jade leading-relaxed">
                          <strong>白話直譯：</strong>
                          {c.plainTranslation}
                        </div>
                      )}
                      <div className="text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)]">
                        溯源依據：{c.basis}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </PaywallGate>

            {/* Annual LiuNian Transit + Interactive 12-Month Rhythm (五虎遁月法) */}
            {bazi.annualTransit && (
              <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                  <div>
                    <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                      <CalendarRange className="w-4 h-4 tone-cinnabar" />
                      {bazi.annualTransit.year}【{bazi.annualTransit.ganZhi}】流年全景詳批 × 十二流月節律圖
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      天干【{bazi.annualTransit.ganTenGod}】・地支【{bazi.annualTransit.zhiTenGod}】・納音【{bazi.annualTransit.naYin}】
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        bazi.annualTransit.favorability === "喜用順風"
                          ? "pill-jade"
                          : bazi.annualTransit.favorability === "忌神考驗"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {bazi.annualTransit.favorability}
                    </span>
                    <span className="font-mono font-extrabold text-sm tone-cinnabar">
                      {bazi.annualTransit.score} 分
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 text-xs">
                  <div className="lg:col-span-7 surface-elevated rounded-xl p-3.5 space-y-2 border-l-4 border-[var(--accent-gold)]">
                    <p className="leading-relaxed text-[var(--text-main)]/92 font-medium">
                      {bazi.annualTransit.summary}
                    </p>
                    <p className="leading-relaxed text-[var(--text-main)]/88">
                      <strong className="tone-gold">大運×流年連動：</strong>
                      {bazi.annualTransit.daYunResonance}
                    </p>
                    {bazi.annualTransit.natalInteractions.length > 0 && (
                      <div className="pt-1.5 border-t border-[var(--border-subtle)] space-y-1">
                        <div className="text-[11px] font-bold text-[var(--text-muted)]">流年引動原局四柱：</div>
                        {bazi.annualTransit.natalInteractions.slice(0, 4).map((ni) => (
                          <div key={ni} className="text-[11px] text-[var(--text-main)]/90 flex items-start gap-1.5">
                            <span className="tone-cinnabar font-bold">•</span>
                            <span>{ni}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
                    <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                      <div className="text-[11px] font-bold tone-jade">年度順風進攻窗口</div>
                      <p className="leading-relaxed text-[var(--text-main)]/90">{bazi.annualTransit.opportunities}</p>
                    </div>
                    <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                      <div className="text-[11px] font-bold tone-cinnabar">年度風控留意節點</div>
                      <p className="leading-relaxed text-[var(--text-main)]/90">{bazi.annualTransit.risks}</p>
                    </div>
                  </div>
                </div>

                {/* Interactive 12-Month LiuYue Energy Bar Chart */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-bold text-[var(--text-main)]">
                      {bazi.annualTransit.year} 年十二流月能量起伏（五虎遁月法・點擊月份查看戰略）
                    </span>
                    <span className="hidden sm:inline">松石＝旺運進攻 ｜ 金＝平穩推進 ｜ 硃砂＝宜守控險</span>
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-end pt-2">
                    {bazi.annualTransit.monthlyRhythm.map((m, idx) => {
                      const isSel = idx === selectedMonthIdx;
                      const barColor =
                        m.favorability === "旺運"
                          ? "#1b664f"
                          : m.favorability === "宜守"
                          ? "#a62c22"
                          : "#b07d24";
                      const barH = Math.max(20, Math.round(((m.score - 35) / 65) * 62));
                      return (
                        <button
                          key={m.monthNum}
                          type="button"
                          onClick={() => setSelectedMonthIdx(idx)}
                          className={`flex flex-col items-center gap-1 rounded-xl py-1.5 px-1 border transition-all cursor-pointer ${
                            isSel
                              ? "surface-elevated border-[var(--accent-cinnabar)] shadow-sm"
                              : "border-transparent hover:surface-elevated"
                          }`}
                        >
                          <span className="text-[9.5px] font-mono font-bold text-[var(--text-muted)]">
                            {m.score}
                          </span>
                          <div className="w-full h-16 flex items-end justify-center">
                            <motion.div
                              initial={{ height: 6 }}
                              animate={{ height: `${barH}px` }}
                              transition={{ duration: 0.45, delay: idx * 0.025 }}
                              className="w-4 sm:w-5 rounded-t-md"
                              style={{ backgroundColor: barColor, opacity: isSel ? 1 : 0.72 }}
                            />
                          </div>
                          <span className="font-serif-editorial text-[11px] font-bold leading-none">
                            {m.ganZhi}
                          </span>
                          <span className="text-[9.5px] text-[var(--text-muted)] leading-none">
                            {m.monthName}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    {activeMonthItem && (
                      <motion.div
                        key={`month-${activeMonthItem.monthNum}`}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="surface-elevated rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs border border-[var(--border-subtle)]"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                            {activeMonthItem.monthName}・{activeMonthItem.ganZhi}（{activeMonthItem.solarApprox}）
                          </span>
                          <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${EL_COLOR[activeMonthItem.element]}`}>
                            {activeMonthItem.ganTenGod} · 地支{activeMonthItem.element}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-main)]/92 w-full sm:w-auto">
                          {activeMonthItem.tip}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            )}

            {/* DaYun 10-Year Timeline (Interactive Decade Spotlight + Exact Start-Luck Metadata) */}
            <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 tone-gold" />
                    八步十年大運走勢（點擊任一大運查看該十年戰略）
                  </h3>
                  {bazi.startLuckInfo && (
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {bazi.startLuckInfo.direction} ｜ {bazi.startLuckInfo.startAgeText}（公曆 {bazi.startLuckInfo.startSolarDate} 交運）｜ {bazi.startLuckInfo.paipanRule}
                    </div>
                  )}
                </div>
                <span className="text-[11px] sm:text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                  <span className="sm:hidden">← 左右滑動點擊十年大運 →</span>
                  <span className="hidden sm:inline-flex items-center gap-1">
                    松石「<TermExplain term="喜用神" label="喜用" className="tone-jade font-bold" />」宜擴張進攻，硃砂「<TermExplain term="忌神" label="忌神" className="tone-cinnabar font-bold" />」重風控守成
                  </span>
                </span>
              </div>

              <AnimatePresence mode="wait">
                {selectedDaYun && (
                  <motion.div
                    key={`dy-spot-${selectedDaYun.index}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="surface-elevated rounded-xl p-3.5 border-l-4 border-[var(--accent-gold)] space-y-1 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-serif-editorial font-bold text-sm flex items-center gap-2">
                        <span className="tone-cinnabar">
                          {selectedDaYun.ganZhi}大運（{selectedDaYun.startAge}–{selectedDaYun.endAge} 歲｜{selectedDaYun.startYear}–{selectedDaYun.endYear}）
                        </span>
                        {activeYear >= selectedDaYun.startYear && activeYear <= selectedDaYun.endYear && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded seal-stamp font-sans font-bold">現行大運</span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          selectedDaYun.favorability === "喜用"
                            ? "pill-jade"
                            : selectedDaYun.favorability === "忌神"
                            ? "pill-cinnabar"
                            : "pill-gold"
                        }`}
                      >
                        {selectedDaYun.favorability}大運 · 天干{selectedDaYun.ganTenGod} · 地支{selectedDaYun.element}
                      </span>
                    </div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">
                      {selectedDaYun.summary}
                      {selectedDaYun.favorability === "喜用"
                        ? " 此十年外部順風阻力小，非常適合放大籌碼、升級事業賽道與建立代表作。"
                        : selectedDaYun.favorability === "忌神"
                        ? " 此十年外在環境考驗偏多，最佳勝率心法是「降槓桿、穩現金流、深耕核心硬實力」。"
                        : " 此十年屬於穩健過渡與蓄力調整期，宜按部就班累積信用與長線複利。"}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex overflow-x-auto pb-1.5 gap-2.5 snap-x no-scrollbar sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:pb-0">
                {bazi.daYun.map((dy, idx) => {
                  const isCurrent = activeYear >= dy.startYear && activeYear <= dy.endYear;
                  const isSel = idx === selectedDaYunIdx;
                  return (
                    <button
                      key={dy.index}
                      type="button"
                      onClick={() => setSelectedDaYunIdx(idx)}
                      className={`text-left snap-start shrink-0 w-[166px] sm:w-auto surface-elevated rounded-xl p-3 space-y-1.5 border transition-all cursor-pointer active:scale-[0.98] ${
                        isSel
                          ? "antique-frame border-[var(--accent-cinnabar)] palace-active-glow"
                          : isCurrent
                          ? "border-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)]/25"
                          : "border-transparent hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-serif-editorial text-lg font-bold">{dy.ganZhi}</span>
                          {isCurrent && (
                            <span className="text-[9.5px] px-1.5 py-0.5 rounded seal-stamp font-bold">現行</span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            dy.favorability === "喜用"
                              ? "pill-jade"
                              : dy.favorability === "忌神"
                              ? "pill-cinnabar"
                              : "surface-card text-[var(--text-muted)]"
                          }`}
                        >
                          {dy.favorability}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {dy.startAge}–{dy.endAge} 歲（{dy.startYear}–{dy.endYear}）
                      </div>
                      <div className="text-xs font-semibold tone-gold">
                        {dy.ganTenGod} · 地支{dy.element}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-snug">{dy.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

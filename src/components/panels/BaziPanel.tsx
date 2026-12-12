"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import type { BaziResult, ElementName, NameologyResult, PillarDetail } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PILLAR_LIFE_STAGE, TEN_GOD_PLAIN } from "@/lib/plainGuides";
import { analyzeWuXingTongGuan } from "@/lib/data/wuxingDeepDB";
import { auditQiongtongAndDitiansui } from "@/lib/data/baziQiongtongDitiansuiDB";
import { lookupSanmingRishi } from "@/lib/data/sanmingRishi120DB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { TermExplain } from "@/components/common/TermExplain";
const WuXingSynergyWheel = dynamic(
  () => import("@/components/panels/WuXingSynergyWheel").then((m) => m.WuXingSynergyWheel),
  { ssr: false }
);
const BaziNameologyTab = dynamic(
  () => import("@/components/panels/BaziNameologyTab").then((m) => m.BaziNameologyTab),
  { ssr: false }
);
const BaziDaoistLuckTab = dynamic(
  () => import("@/components/panels/BaziDaoistLuckTab").then((m) => m.BaziDaoistLuckTab),
  { ssr: false }
);
const BaziShenShaExplorer = dynamic(
  () => import("@/components/panels/bazi/BaziShenShaExplorer").then((m) => m.BaziShenShaExplorer),
  { ssr: false }
);
import { lookupBaziShenShaCanon } from "@/lib/data/baziShenShaCanonDB";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Flame,
  LayoutGrid,
  Layers,
  Scale,
  Sparkles,
  Table2,
  Type,
} from "lucide-react";

type StudioTabKey = "natal" | "wuxing" | "nameology" | "classics_dayun";

const STUDIO_TABS: {
  key: StudioTabKey;
  label: string;
  sub: string;
  icon: "layers" | "flame" | "type" | "book";
}[] = [
  { key: "natal", label: "原局詳盤・六面向", sub: "古法總表・柱內神煞・十神", icon: "layers" },
  { key: "wuxing", label: "五行通關・養生・產業", sub: "生克羅盤・內經開運", icon: "flame" },
  { key: "nameology", label: "五格姓名・補運選字", sub: "三才流向・康熙吉字", icon: "type" },
  { key: "classics_dayun", label: "道統檔案・九典・大運", sub: "太歲北斗・流月・十年運", icon: "book" },
];

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

function getShenShaToneClass(name: string): string {
  const canon = lookupBaziShenShaCanon(name);
  if (canon) {
    if (canon.category === "煞星磨練") return "pill-cinnabar";
    if (canon.category === "中性動能") return "pill-indigo";
    return "pill-jade";
  }
  return "pill-jade";
}

function getShenShaDotColor(name: string): string {
  const canon = lookupBaziShenShaCanon(name);
  if (canon?.category === "煞星磨練") return "bg-[#a62c22]";
  if (canon?.category === "中性動能") return "bg-[#254f7a]";
  return "bg-[#1b664f]";
}

function getShenShaSortRank(name: string): number {
  const canon = lookupBaziShenShaCanon(name);
  if (canon?.category === "吉神") return 0;
  if (canon?.category === "中性動能") return 1;
  return 2;
}

function getPillarShenShaList(p: PillarDetail, bazi: BaziResult): string[] {
  const fromGlobal = (bazi.shenSha || [])
    .filter((s) => s.pillar === p.label)
    .map((s) => s.name);
  const fromPillar = Array.isArray(p.pillarShenSha) ? p.pillarShenSha : [];
  const merged = Array.from(new Set([...fromPillar, ...fromGlobal]));
  return merged.sort((a, b) => getShenShaSortRank(a) - getShenShaSortRank(b));
}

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
  const [pillarViewMode, setPillarViewMode] = useState<"classical" | "cards">("classical");
  const [expandAllPillarShenSha, setExpandAllPillarShenSha] = useState<boolean>(false);
  const [focusedPillarIdx, setFocusedPillarIdx] = useState<number>(2); // default 日柱
  const [selectedTenGodKey, setSelectedTenGodKey] = useState<string>(
    () =>
      [...(bazi.tenGodDistribution || [])].sort((a, b) => b.pct - a.pct)[0]?.key || "guanSha"
  );
  const [classicalBookTab, setClassicalBookTab] = useState<"qiongtong" | "sanming" | "ditiansui">("qiongtong");

  const tongGuan = useMemo(() => analyzeWuXingTongGuan(bazi), [bazi]);
  const activeBridgeEl: ElementName = tongGuan.bridgeElement || dayMaster.xiYong[0] || "木";
  const pillarArcs = detectPillarArcs(bazi.pillars.map((p) => p.zhi));
  const focusedPillar = bazi.pillars[focusedPillarIdx] || bazi.pillars[2];
  const focusedPillarShenSha = getPillarShenShaList(focusedPillar, bazi);
  const activeTenGodCluster =
    (bazi.tenGodDistribution || []).find((c) => c.key === selectedTenGodKey) ||
    bazi.tenGodDistribution?.[0];
  const strengthScore = Math.min(100, Math.max(0, dayMaster.strengthScore));
  const sanYuanCols = (bazi.threePillarsExtra || []).filter((e) => e.label !== "胎息");

  return (
    <div className="space-y-6">
      <InfoExplainer
        title="如何同頁合參「子平八字 × 五行通關 × 康熙五格姓名」？"
        summary="八字定先天格局（扶抑喜用 × 調候寒暖 × 通關橋樑 × 柱內神煞），五行羅盤對應身體養生與現代產業，姓名五格檢驗後天三才與字義五行是否精準補益你的喜用神。"
        details={[
          "卷首雙核儀表板同步呈現四柱原局、各柱核心神煞、通關藥引與姓名契合評分，全頁已統一扶抑、調候、通關與五格計分口徑，前後零矛盾。",
          "第一分頁預設展示「古法專業排盤總表（含四柱 × 胎命身三垣 × 柱內神煞）」，可一鍵切換為「精批卡片」檢視逐柱白話詳解。",
          "點擊柱內任一神煞徽章即可展開原典白話釋義（松石＝吉神護佑、青藍＝動能魅力、硃砂＝張力提醒）。",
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
                <span className="tag-verdict pill-cinnabar font-mono">
                  {dayMaster.patternName} · {dayMaster.strengthLabel} ({dayMaster.strengthScore}分)
                </span>
              </div>

              {/* Four Pillars Compact Classical Ribbon (Clickable + Per-Pillar ShenSha Chips + Architectural Arcs) */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
                  {bazi.pillars.map((p, idx) => {
                    const isDay = p.label === "日柱";
                    const isFocused = idx === focusedPillarIdx;
                    const pStars = getPillarShenShaList(p, bazi);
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
                        {/* Direct Per-Pillar ShenSha Preview Tags inside Hero Four Pillars */}
                        <div className="flex flex-wrap items-center justify-center gap-0.5 pt-0.5 w-full">
                          {pStars.length > 0 ? (
                            pStars.slice(0, 2).map((ss) => (
                              <span
                                key={ss}
                                className={`text-[8.5px] sm:text-[9px] px-1 py-[0.5px] rounded font-bold leading-tight truncate max-w-full ${getShenShaToneClass(ss)}`}
                              >
                                {ss.replace("貴人", "")}
                              </span>
                            ))
                          ) : (
                            <span className="text-[8.5px] text-[var(--text-muted)]/75">清純</span>
                          )}
                          {pStars.length > 2 && (
                            <span className="text-[8.5px] font-mono tone-gold font-bold">
                              +{pStars.length - 2}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live SVG Branch Clash / Combine Architectural Bracket Visualizer (Zero Overlap!) */}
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

                {/* Focused Pillar Instant Hidden-Stem & Per-Pillar ShenSha Strip */}
                {focusedPillar && (
                  <div
                    key={focusedPillar.label}
                    className="rounded-xl px-3 py-2.5 surface-elevated space-y-1.5 text-[11px] border border-[var(--border-subtle)]/80"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold tone-cinnabar">
                          聚焦【{focusedPillar.label}・{focusedPillar.ganZhi}】
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {PILLAR_LIFE_STAGE[focusedPillar.label]?.age} · 星運{focusedPillar.lifeStage}
                          {focusedPillar.selfLifeStage ? ` / 自坐${focusedPillar.selfLifeStage}` : ""} · 旬空
                          {focusedPillar.kongWang}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[10px] text-[var(--text-muted)]">藏干：</span>
                        {focusedPillar.hiddenStems.map((h, hIdx) => {
                          const pctLabel = h.weightPct
                            ? `${h.weightPct}%`
                            : focusedPillar.hiddenStems.length === 1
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
                    <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-[var(--border-subtle)]/60">
                      <span className="text-[10px] font-bold tone-gold shrink-0">
                        本柱神煞（{focusedPillarShenSha.length}）：
                      </span>
                      {focusedPillarShenSha.length > 0 ? (
                        <>
                          {(expandAllPillarShenSha
                            ? focusedPillarShenSha
                            : focusedPillarShenSha.slice(0, 4)
                          ).map((ss) => (
                            <span
                              key={ss}
                              className={`tag-slip whitespace-nowrap text-[10px] font-bold ${getShenShaToneClass(ss)}`}
                            >
                              <TermExplain term={ss} label={ss} className="font-bold" />
                            </span>
                          ))}
                          {focusedPillarShenSha.length > 4 && (
                            <button
                              type="button"
                              onClick={() => setExpandAllPillarShenSha((v) => !v)}
                              className="text-[10px] px-2 py-0.5 rounded-full surface-card border border-[var(--border-strong)]/70 font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer whitespace-nowrap"
                            >
                              {expandAllPillarShenSha
                                ? "收合"
                                : `+${focusedPillarShenSha.length - 4} 顆`}
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          此柱清純無雜煞，以正格十神為主
                        </span>
                      )}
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
                  <div className="absolute inset-y-0 left-[44%] right-[42%] bg-[#1b664f]/25 border-x border-[#1b664f]/40" />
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
                <div className="editorial-callout callout-cinnabar text-[12.5px] leading-[1.8]">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      日柱精批：{bazi.pillars[2].ganZhi}（{bazi.dayPillarHighlight.archetype}）
                    </strong>
                    {bazi.dayPillarHighlight.specialTags.map((t) => (
                      <span key={t} className="tag-slip pill-gold text-[10px] font-semibold">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-[var(--text-main)]/92">{bazi.dayPillarHighlight.classicalNote}</p>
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
                {bazi.daoistProfile?.boneWeight && (
                  <button
                    type="button"
                    onClick={() => {
                      setStudioTab("natal");
                      setTimeout(() => {
                        document.getElementById("bazi-bone-weight")?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }, 80);
                    }}
                    className="px-2 py-0.5 rounded-md pill-cinnabar font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity"
                    title="點擊查看八字稱骨重量精算詳解"
                  >
                    <Scale className="w-3 h-3" />
                    骨重：{bazi.daoistProfile.boneWeight.label}
                  </button>
                )}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 tone-gold" />
                真太陽時 <strong className="tone-gold font-mono">{trueSolar.trueSolarTime.slice(11)}</strong>（
                {trueSolar.totalOffsetMin >= 0 ? "+" : ""}
                {trueSolar.totalOffsetMin}m）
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
                  <span className="font-semibold text-[var(--text-muted)]">姓名 × 八字綜合契合度</span>
                  {nameology.sanCaiFlow && (
                    <span
                      className={`tag-verdict text-[10.5px] py-0.5 px-2 ${
                        nameology.sanCaiFlow.grade === "上吉連生"
                          ? "pill-jade"
                          : nameology.sanCaiFlow.grade === "磨練相克"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      三才：{nameology.sanCaiFlow.classicalLuck ? `${nameology.sanCaiFlow.classicalLuck}・` : ""}
                      {nameology.sanCaiFlow.grade}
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

              <p className="text-[13px] leading-[1.85] text-[var(--text-main)]/93">
                {nameology.baziMatchSummary}
              </p>
            </div>

            <div className="space-y-2.5">
              {nameology.zodiacHint && (
                <div className="editorial-callout callout-gold text-[12px] leading-[1.78] text-[var(--text-main)]/92">
                  <strong className="tone-gold">✦ 生肖姓名參看：</strong>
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
            {/* 3A. Master Classical Four-Pillar Table (Default) ↔ Detailed Cards Toggle */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
                    <Layers className="w-4 h-4 tone-cinnabar" />
                    四柱八字詳盤（藏干權重・星運自坐・柱內神煞）
                  </h3>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    經度修正 {trueSolar.longitudeOffsetMin >= 0 ? "+" : ""}
                    {trueSolar.longitudeOffsetMin}m ｜ 天文均時差{" "}
                    {trueSolar.equationOfTimeMin >= 0 ? "+" : ""}
                    {trueSolar.equationOfTimeMin}m ｜ {trueSolar.shichenName}
                    {bazi.startLuckInfo ? ` ｜ ${bazi.startLuckInfo.direction}` : ""}
                  </div>
                </div>
                <div className="inline-flex items-center p-1 rounded-xl surface-card border border-[var(--border-subtle)] text-[11px]">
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
                </div>
              </div>

              <AnimatePresence mode="wait">
                {pillarViewMode === "classical" ? (
                  <motion.div
                    key="view-classical"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="antique-frame rounded-2xl p-3 sm:p-4 space-y-3"
                  >
                    {/* Crisp Sub-Toolbar: Mobile Scroll Hint + ShenSha Expand/Collapse All */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 flex-wrap text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#1b664f]" />
                          吉神護佑
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#254f7a]" />
                          動能魅力
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#a62c22]" />
                          張力提醒
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {bazi.pillars.some((p) => getPillarShenShaList(p, bazi).length > 3) && (
                          <button
                            type="button"
                            onClick={() => setExpandAllPillarShenSha((v) => !v)}
                            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all border ${
                              expandAllPillarShenSha
                                ? "pill-gold border-current"
                                : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                            }`}
                          >
                            {expandAllPillarShenSha ? "精簡顯示神煞（每柱 3 顆）" : "展開全部柱內神煞"}
                          </button>
                        )}
                        <a
                          href="#bazi-shensha-encyclopedia"
                          className="px-2.5 py-1 rounded-lg surface-elevated border border-[var(--border-subtle)] text-[10.5px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                        >
                          40 神煞辨證 ↓
                        </a>
                      </div>
                    </div>

                    {/* Fixed-Layout Zero-Warp Classical Four-Pillar Table */}
                    <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] surface-card">
                      <table className="w-full min-w-[740px] table-fixed text-center border-collapse text-xs">
                        <colgroup>
                          <col className="w-[86px]" />
                          {bazi.pillars.map((p) => (
                            <col key={`col-${p.label}`} className="w-[15.2%]" />
                          ))}
                          {sanYuanCols.map((ep) => (
                            <col key={`col-${ep.label}`} className="w-[10.2%]" />
                          ))}
                        </colgroup>
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]/70 text-[11px] text-[var(--text-muted)]">
                            <th className="py-2.5 px-2.5 text-left font-bold sticky left-0 z-10 bg-[var(--bg-card-elevated)] border-r border-[var(--border-subtle)]/70">
                              排盤項目
                            </th>
                            {bazi.pillars.map((p) => {
                              const isDay = p.label === "日柱";
                              return (
                                <th
                                  key={p.label}
                                  className={`py-2.5 px-1.5 font-serif-editorial ${
                                    isDay
                                      ? "bg-[var(--accent-cinnabar)]/8 border-x border-[var(--accent-cinnabar)]/25"
                                      : ""
                                  }`}
                                >
                                  <div
                                    className={`font-extrabold text-xs ${
                                      isDay ? "tone-cinnabar" : "text-[var(--text-main)]"
                                    }`}
                                  >
                                    {p.label}
                                    {isDay ? " ★" : ""}
                                  </div>
                                  <div className="text-[9.5px] font-sans font-normal text-[var(--text-muted)] mt-0.5">
                                    {PILLAR_LIFE_STAGE[p.label]?.age || ""}
                                  </div>
                                </th>
                              );
                            })}
                            {sanYuanCols.map((ep, sIdx) => (
                              <th
                                key={ep.label}
                                className={`py-2.5 px-1 font-serif-editorial ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                <div className="font-bold text-xs tone-gold">{ep.label}</div>
                                <div className="text-[9.5px] font-sans font-normal text-[var(--text-muted)] mt-0.5">
                                  三垣
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]/65">
                          <tr>
                            <td className="py-2 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              主星十神
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2 px-1.5 ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                <span
                                  className={`inline-block whitespace-nowrap px-2 py-0.5 rounded-md font-bold text-[11px] ${
                                    p.label === "日柱" ? "pill-cinnabar" : "pill-gold"
                                  }`}
                                >
                                  {p.tenGod}
                                </span>
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2 px-1 text-[10px] text-[var(--text-muted)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                先後天
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              天干
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2.5 px-1.5 ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                <div className="inline-flex flex-col items-center gap-0.5">
                                  <span
                                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-serif-editorial text-xl font-extrabold shadow-xs ${EL_COLOR[p.ganElement]}`}
                                  >
                                    {p.gan}
                                  </span>
                                  <span className="text-[9.5px] font-medium text-[var(--text-muted)]">
                                    {p.ganElement}
                                  </span>
                                </div>
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2.5 px-1 font-serif-editorial text-lg font-bold text-[var(--text-main)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                {ep.ganZhi[0]}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2.5 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              地支
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2.5 px-1.5 ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                <div className="inline-flex flex-col items-center gap-0.5">
                                  <span
                                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-serif-editorial text-xl font-extrabold shadow-xs ${EL_COLOR[p.zhiElement]}`}
                                  >
                                    {p.zhi}
                                  </span>
                                  <span className="text-[9.5px] font-medium text-[var(--text-muted)]">
                                    {p.zhiElement}
                                  </span>
                                </div>
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2.5 px-1 font-serif-editorial text-lg font-bold text-[var(--text-main)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                {ep.ganZhi[1]}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70 align-top">
                              藏干副星
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2 px-1.5 align-top ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                <div className="flex flex-col gap-1 items-center">
                                  {p.hiddenStems.map((h) => (
                                    <span
                                      key={`${h.gan}-${h.tenGod}`}
                                      className="text-[10.5px] leading-tight whitespace-nowrap"
                                    >
                                      <strong className="text-[var(--text-main)]">{h.gan}</strong>
                                      <span className="text-[var(--text-muted)] ml-0.5">{h.tenGod}</span>
                                      {h.weightPct && (
                                        <span className="font-mono text-[9px] tone-gold ml-0.5">{h.weightPct}%</span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2 px-1 text-[10px] text-[var(--text-muted)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                —
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              星運 / 自坐
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2 px-1 text-[11px] font-medium whitespace-nowrap ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                {p.lifeStage}
                                <span className="text-[var(--text-muted)]"> / {p.selfLifeStage || "—"}</span>
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2 px-1 text-[10px] text-[var(--text-muted)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                歸宿
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              納音
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2 px-1 text-[11px] whitespace-nowrap ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                {p.naYin}
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2 px-1 text-[10.5px] tone-gold whitespace-nowrap ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                {ep.naYin}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 px-2.5 text-left text-[11px] font-semibold text-[var(--text-muted)] sticky left-0 z-10 bg-[var(--bg-card)] border-r border-[var(--border-subtle)]/70">
                              旬空
                            </td>
                            {bazi.pillars.map((p) => (
                              <td
                                key={p.label}
                                className={`py-2 px-1 font-mono text-[11px] text-[var(--text-muted)] ${
                                  p.label === "日柱"
                                    ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                    : ""
                                }`}
                              >
                                {p.kongWang}
                              </td>
                            ))}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-2 px-1 text-[10px] text-[var(--text-muted)] ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                —
                              </td>
                            ))}
                          </tr>
                          {/* Redesigned Zero-Warp Per-Pillar ShenSha Row: Clean Vertical Stack + Smart Collapse */}
                          <tr className="bg-[var(--bg-card-elevated)]/45">
                            <td className="py-3 px-2.5 text-left text-[11px] font-bold tone-cinnabar align-top sticky left-0 z-10 bg-[var(--bg-card-elevated)] border-r border-[var(--border-subtle)]/70">
                              <div>柱內神煞</div>
                              <div className="text-[9.5px] font-normal text-[var(--text-muted)] mt-0.5">
                                點擊看原典
                              </div>
                            </td>
                            {bazi.pillars.map((p) => {
                              const pStars = getPillarShenShaList(p, bazi);
                              const visibleStars = expandAllPillarShenSha ? pStars : pStars.slice(0, 3);
                              const hiddenCount = Math.max(0, pStars.length - visibleStars.length);
                              return (
                                <td
                                  key={p.label}
                                  className={`py-2.5 px-1.5 align-top ${
                                    p.label === "日柱"
                                      ? "bg-[var(--accent-cinnabar)]/5 border-x border-[var(--accent-cinnabar)]/20"
                                      : ""
                                  }`}
                                >
                                  <div className="flex flex-col items-center gap-1">
                                    {visibleStars.length > 0 ? (
                                      <>
                                        {visibleStars.map((ss) => (
                                          <span
                                            key={ss}
                                            className={`w-full max-w-[96px] inline-flex items-center justify-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-bold whitespace-nowrap truncate border border-transparent ${getShenShaToneClass(ss)}`}
                                          >
                                            <span
                                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${getShenShaDotColor(ss)}`}
                                            />
                                            <TermExplain term={ss} label={ss} className="font-bold truncate" />
                                          </span>
                                        ))}
                                        {hiddenCount > 0 && (
                                          <button
                                            type="button"
                                            onClick={() => setExpandAllPillarShenSha(true)}
                                            className="w-full max-w-[96px] py-0.5 rounded-md text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] surface-card border border-dashed border-[var(--border-strong)]/80 hover:border-[var(--accent-gold)] cursor-pointer transition-colors whitespace-nowrap"
                                          >
                                            +{hiddenCount} 顆展開 ▾
                                          </button>
                                        )}
                                      </>
                                    ) : (
                                      <span className="text-[10px] text-[var(--text-muted)] py-1">清純無雜</span>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                            {sanYuanCols.map((ep, sIdx) => (
                              <td
                                key={ep.label}
                                className={`py-3 px-1 text-[10px] text-[var(--text-muted)] align-top whitespace-nowrap ${
                                  sIdx === 0 ? "border-l border-[var(--border-strong)]/70" : ""
                                }`}
                              >
                                參看四柱
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[var(--text-muted)]">
                      <span>每柱預設依「吉神 → 動能 → 警醒」優先顯示核心 3 顆，確保盤面嚴謹對齊不跑版。</span>
                      <span>點選任一神煞可看白話詳解，或展開全部檢視。</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="view-cards"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch"
                  >
                    {bazi.pillars.map((p, idx) => {
                      const isDay = p.label === "日柱";
                      const pStars = getPillarShenShaList(p, bazi);
                      const visibleCardStars = expandAllPillarShenSha ? pStars : pStars.slice(0, 4);
                      const hiddenCardCount = Math.max(0, pStars.length - visibleCardStars.length);
                      return (
                        <motion.div
                          key={p.label}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.28, delay: idx * 0.045 }}
                          className={`surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 h-full card-interactive relative overflow-hidden ${
                            isDay ? "border-[var(--accent-cinnabar)]/70 ring-1 ring-[var(--accent-cinnabar)]/20" : ""
                          }`}
                        >
                          {isDay && (
                            <span className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[var(--accent-cinnabar)] via-[var(--accent-gold)] to-[var(--accent-cinnabar)]" />
                          )}
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-1">
                              <div>
                                <span className={`text-xs font-extrabold ${isDay ? "tone-cinnabar" : ""}`}>
                                  {p.label}
                                  {isDay ? " ★" : ""}
                                </span>
                                <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">
                                  {PILLAR_LIFE_STAGE[p.label]?.age}
                                </span>
                              </div>
                              <span
                                className={`text-[11px] px-2 py-0.5 rounded-md font-bold whitespace-nowrap ${
                                  isDay ? "pill-cinnabar" : "pill-gold"
                                }`}
                              >
                                {p.tenGod}
                              </span>
                            </div>

                            <div className="text-[10px] text-[var(--text-muted)] leading-snug">
                              {PILLAR_LIFE_STAGE[p.label]?.represents}
                            </div>

                            <div className="flex items-center justify-center gap-2.5 py-1">
                              <div
                                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center shadow-xs ${EL_COLOR[p.ganElement]}`}
                              >
                                <span className="font-serif-editorial text-xl sm:text-2xl font-bold leading-none">
                                  {p.gan}
                                </span>
                                <span className="text-[10px] mt-1 opacity-85">{p.ganElement}</span>
                              </div>
                              <div
                                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center shadow-xs ${EL_COLOR[p.zhiElement]}`}
                              >
                                <span className="font-serif-editorial text-xl sm:text-2xl font-bold leading-none">
                                  {p.zhi}
                                </span>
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
                                      className="text-[10px] px-1.5 py-[1px] rounded surface-elevated font-medium inline-flex items-center gap-0.5 whitespace-nowrap"
                                    >
                                      <strong className="text-[var(--text-main)]">{h.gan}</strong>
                                      <span className="text-[var(--text-muted)]">({h.tenGod})</span>
                                      {h.weightPct && (
                                        <span className="font-mono text-[9px] tone-gold">{h.weightPct}%</span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div className="flex justify-between gap-1">
                                <span className="text-[var(--text-muted)] shrink-0">星運・自坐</span>
                                <span className="text-right font-medium whitespace-nowrap">
                                  {p.lifeStage}
                                  {p.selfLifeStage ? ` / 自坐${p.selfLifeStage}` : ""}
                                </span>
                              </div>
                              <div className="flex justify-between gap-1">
                                <span className="text-[var(--text-muted)] shrink-0">納音・旬空</span>
                                <span className="text-right font-mono text-[10.5px] whitespace-nowrap">
                                  {p.naYin}・{p.kongWang}
                                </span>
                              </div>
                            </div>

                            {/* Equal-Rhythm Per-Pillar ShenSha Tray (2-col clean grid + smart expand) */}
                            <div className="rounded-xl p-2.5 surface-elevated border border-[var(--border-subtle)]/80 space-y-1.5">
                              <div className="text-[10px] font-bold tone-cinnabar flex items-center justify-between">
                                <span>柱內神煞</span>
                                <span className="font-mono text-[9.5px] font-normal text-[var(--text-muted)]">
                                  共 {pStars.length} 顆
                                </span>
                              </div>
                              {visibleCardStars.length > 0 ? (
                                <div className="space-y-1.5">
                                  <div className="grid grid-cols-2 gap-1">
                                    {visibleCardStars.map((ss) => (
                                      <span
                                        key={ss}
                                        className={`inline-flex items-center justify-center gap-1 text-[9.5px] px-1.5 py-0.5 rounded-md font-bold whitespace-nowrap truncate ${getShenShaToneClass(ss)}`}
                                      >
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getShenShaDotColor(ss)}`} />
                                        <TermExplain term={ss} label={ss} className="font-bold truncate" />
                                      </span>
                                    ))}
                                  </div>
                                  {hiddenCardCount > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => setExpandAllPillarShenSha(true)}
                                      className="w-full py-0.5 rounded-md text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] surface-card border border-dashed border-[var(--border-strong)]/80 hover:border-[var(--accent-gold)] cursor-pointer transition-colors"
                                    >
                                      展開其餘 +{hiddenCardCount} 顆神煞 ▾
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[10px] text-[var(--text-muted)] block">
                                  清純無雜煞，以正格十神論斷
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[var(--border-subtle)]/60 text-[10.5px] text-[var(--text-muted)] leading-snug">
                            <strong className="tone-gold">{p.tenGod}白話：</strong>
                            {TEN_GOD_PLAIN[p.tenGod] || "主導此階段互動能量"}
                          </div>
                        </motion.div>
                      );
                    })}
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
                        <div
                          key={ep.label}
                          className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]/70"
                        >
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

            {/* 3B.0 Month Commander (人元司令分野) × Pattern Integrity & Classical Combinations */}
            {(bazi.monthCommander || bazi.patternAudit || (bazi.classicalCombos && bazi.classicalCombos.length > 0)) && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Left: Month Commander + Day Pillar NaYin Essence */}
                <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 border border-[var(--border-subtle)]">
                  {bazi.monthCommander && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                          <Compass className="w-4 h-4 tone-gold" />
                          《淵海子平》人元司令分野
                        </h3>
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-bold">
                          {bazi.monthCommander.jieName}後第 {bazi.monthCommander.daysAfterJie} 日
                        </span>
                      </div>
                      <div className="surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]/80">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[var(--text-main)]">
                            當令用事人元：
                            <span className={`ml-1 px-2 py-0.5 rounded font-bold ${EL_COLOR[bazi.monthCommander.commanderElement]}`}>
                              {bazi.monthCommander.commanderStem}{bazi.monthCommander.commanderElement}（{bazi.monthCommander.commanderTenGod}）
                            </span>
                          </span>
                          <span className="text-[10.5px] text-[var(--text-muted)] font-semibold">
                            {bazi.monthCommander.commanderRole}司權
                          </span>
                        </div>
                        <div className="text-[10.5px] font-mono text-[var(--text-muted)]">
                          {bazi.monthCommander.monthBranch}月分野：{bazi.monthCommander.scheduleSummary}
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                          {bazi.monthCommander.note}
                        </p>
                      </div>
                    </div>
                  )}

                  {bazi.dayNaYinDetail && (
                    <div className="surface-elevated rounded-xl p-3 space-y-1 border-l-4 border-[var(--accent-gold)] text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-gold">
                          日柱納音精義：{bazi.dayNaYinDetail.name}
                        </strong>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${EL_COLOR[bazi.dayNaYinDetail.element]}`}>
                          {bazi.dayNaYinDetail.imagery}
                        </span>
                      </div>
                      <p className="text-[var(--text-main)]/90 leading-relaxed">{bazi.dayNaYinDetail.trait}</p>
                    </div>
                  )}
                </div>

                {/* Right: Pattern Integrity Audit + Classical Ten-God Combinations */}
                <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 border border-[var(--border-subtle)]">
                  {bazi.patternAudit && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                          <BookOpen className="w-4 h-4 tone-cinnabar" />
                          《子平真詮》格局成敗與相神救應（{bazi.patternAudit.patternName}）
                        </h3>
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                            bazi.patternAudit.grade === "清純成格"
                              ? "pill-jade"
                              : bazi.patternAudit.grade === "成格帶救"
                              ? "pill-gold"
                              : "pill-cinnabar"
                          }`}
                        >
                          {bazi.patternAudit.grade}
                        </span>
                      </div>
                      <div className="surface-elevated rounded-xl p-3 space-y-1.5 text-xs">
                        <div className="text-[11px] text-[var(--text-muted)] italic">
                          {bazi.patternAudit.classicalQuote}
                        </div>
                        <p className="leading-relaxed text-[var(--text-main)]/92">
                          <strong className="tone-gold">核心相神【{bazi.patternAudit.xiangShen}】：</strong>
                          {bazi.patternAudit.verdict}
                        </p>
                        <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-jade font-medium">
                          ▸ 破局／成格建議：{bazi.patternAudit.actionGuide}
                        </div>
                      </div>
                    </div>
                  )}

                  {bazi.classicalCombos && bazi.classicalCombos.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 tone-gold" />
                        原局檢出經典十神與氣象組合（共 {bazi.classicalCombos.length} 項）
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {bazi.classicalCombos.map((cb) => (
                          <div key={cb.name} className="surface-elevated rounded-xl p-3 space-y-1 text-xs border border-[var(--border-subtle)]/70">
                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <span className="font-serif-editorial font-bold text-[13px] text-[var(--text-main)]">
                                {cb.name}
                              </span>
                              <span
                                className={`text-[9.5px] px-1.5 py-0.5 rounded font-bold ${
                                  cb.polarity === "上吉格局"
                                    ? "pill-jade"
                                    : cb.polarity === "雙面張力"
                                    ? "pill-gold"
                                    : "pill-cinnabar"
                                }`}
                              >
                                {cb.polarity}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-main)]/90 leading-relaxed">{cb.modernInsight}</p>
                            <div className="text-[10.5px] text-[var(--text-muted)]">實戰：{cb.remedy}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 3B. Unified 扶抑 × 調候 × 通關合參總綱 + 干支合沖與核心神煞全覽 */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                      <Flame className="w-4 h-4 tone-cinnabar" />
                      扶抑 × 調候 × 通關合參總綱
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {dayMaster.deLing ? "得令" : "失令"} · 得地 {dayMaster.deDiCount} 柱 · 得勢{" "}
                      {dayMaster.deShiCount} 透
                    </span>
                  </div>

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

                  <div className="text-xs p-3.5 rounded-xl surface-elevated border-l-4 border-[var(--accent-gold)] leading-relaxed">
                    <strong className="tone-gold">《窮通寶典》寒暖調候與扶抑合參：</strong>
                    {dayMaster.tiaoHou}
                  </div>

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
                  干支合沖刑害與原局神煞全覽
                </h3>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    四柱天干五合・地支三會三合六合・六沖三刑六害
                  </div>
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

                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 tone-gold" />
                      四柱神煞速覽（共 {bazi.shenSha.length} 條）
                    </span>
                    <span className="text-[10px]">下方展開 40 神煞原典辨證</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {bazi.pillars.map((p) => {
                      const pList = getPillarShenShaList(p, bazi);
                      return (
                        <div
                          key={`quick-ss-${p.label}`}
                          className="rounded-xl p-2.5 surface-elevated border border-[var(--border-subtle)]/80 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <strong className="tone-cinnabar">{p.label}（{p.ganZhi}）</strong>
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">{pList.length} 顆</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {pList.length > 0 ? (
                              pList.map((ss) => (
                                <span
                                  key={`${p.label}-${ss}`}
                                  className={`tag-slip text-[10px] font-bold ${getShenShaToneClass(ss)}`}
                                >
                                  <TermExplain term={ss} label={ss} className="font-bold" />
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-[var(--text-muted)]">清純無雜</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 3B-2. Interactive 40-Star BaZi ShenSha Encyclopedia & Dialectical Canon Decoder */}
            <div id="bazi-shensha-encyclopedia" className="scroll-mt-20">
              <BaziShenShaExplorer
                shenSha={bazi.shenSha}
                xiYong={dayMaster.xiYong}
                jiShen={dayMaster.jiShen}
              />
            </div>

            {/* 3C. Interactive Five Ten-God Cluster Distribution */}
            {bazi.tenGodDistribution && bazi.tenGodDistribution.length > 0 && (
              <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
                <div>
                  <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                    <Sparkles className="w-4 h-4 tone-cinnabar" />
                    五類十神心性能量分佈（點擊切換深度心性與職涯槓桿）
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    以四柱透干與地支本中餘氣藏干加權計算，量化你的自我、才華、變現、掌權與貴人驅動力。
                  </p>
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

            {/* 3C.2 Dedicated Spouse Palace × ZhengYuan Windows + Ten-God Monetization Blueprint */}
            {(bazi.spousePalaceInsight || bazi.wealthMonetization) && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {bazi.spousePalaceInsight && (
                  <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                        <Sparkles className="w-4 h-4 tone-cinnabar" />
                        日支夫妻宮【{bazi.spousePalaceInsight.branch}】伴侶氣質 × 未來良緣窗口
                      </h3>
                      <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                        {bazi.spousePalaceInsight.archetype}
                      </span>
                    </div>
                    <div className="surface-elevated rounded-xl p-3 space-y-1.5 text-xs">
                      <p className="text-[var(--text-main)]/92">
                        <strong className="tone-gold">外顯氣質：</strong>
                        {bazi.spousePalaceInsight.appearanceVibe}
                      </p>
                      <p className="text-[var(--text-main)]/92">
                        <strong className="tone-gold">內在性格：</strong>
                        {bazi.spousePalaceInsight.temperament}
                      </p>
                      <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-jade font-medium">
                        ▸ 相處密碼：{bazi.spousePalaceInsight.harmonyKey}
                      </div>
                    </div>
                    {bazi.spousePalaceInsight.windows.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--text-muted)]">
                          未來 6 年紅鸞／天喜／夫妻宮合動良緣年份：
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {bazi.spousePalaceInsight.windows.map((w) => (
                            <div key={w.year} className="surface-elevated rounded-xl p-2.5 text-[11px] space-y-1 border border-[var(--border-subtle)]/70">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-serif-editorial font-bold text-xs text-[var(--text-main)]">
                                  {w.year}（{w.ganZhi}）
                                </span>
                                <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold ${w.strength === "強良緣窗口" ? "pill-cinnabar" : "pill-gold"}`}>
                                  {w.strength}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-[var(--text-muted)] leading-snug">
                                {w.reasons.join("；")}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {bazi.wealthMonetization && (
                  <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 border border-[var(--border-subtle)]">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                          <Flame className="w-4 h-4 tone-gold" />
                          十神生財賽道與專屬變現模型
                        </h3>
                        <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                          主導十神：{bazi.wealthMonetization.primaryTenGod}
                        </span>
                      </div>
                      <div className="surface-elevated rounded-xl p-3.5 space-y-2 border-l-4 border-[var(--accent-gold)] text-xs">
                        <div className="font-serif-editorial font-bold text-sm tone-cinnabar">
                          {bazi.wealthMonetization.modeTitle}
                        </div>
                        <p className="text-[var(--text-main)]/92 leading-relaxed">
                          <strong className="tone-jade">核心變現槓桿：</strong>
                          {bazi.wealthMonetization.coreLeverage}
                        </p>
                        <p className="text-[var(--text-main)]/90 leading-relaxed">
                          <strong className="tone-cinnabar">財務避坑提醒：</strong>
                          {bazi.wealthMonetization.pitfall}
                        </p>
                      </div>
                    </div>
                    <div className="surface-elevated rounded-xl p-3 text-xs leading-relaxed text-[var(--text-main)]/90 border border-[var(--border-subtle)]/70">
                      <strong className="tone-gold">身強／身弱致富心法：</strong>
                      {bazi.wealthMonetization.strengthNote}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 3D. BaZi Six-Facet Deep Commentary Grid */}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                        {(f.pros || f.cons) && (
                          <div className="space-y-1.5 pt-1 text-xs leading-relaxed">
                            {f.pros && (
                              <div className="surface-elevated rounded-lg px-3 py-2 border-l-3 border-[#1b664f]">
                                <span className="font-bold tone-jade mr-1.5">【好】優勢明牌：</span>
                                <span className="text-[var(--text-main)]/92">{f.pros}</span>
                              </div>
                            )}
                            {f.cons && (
                              <div className="surface-elevated rounded-lg px-3 py-2 border-l-3 border-[#a62c22]">
                                <span className="font-bold tone-cinnabar mr-1.5">【壞】結構硬傷：</span>
                                <span className="text-[var(--text-main)]/92">{f.cons}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 pt-2.5 border-t border-[var(--border-subtle)]">
                        {f.verdict && (
                          <div className="antique-frame rounded-lg px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--text-main)]">
                            <strong className="tone-cinnabar mr-1">▸ 結論：</strong>
                            {f.verdict.replace(/^直斷：/, "")}
                          </div>
                        )}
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

            {/* Classical Books 3-Tab Interactive Reader: 《窮通寶鑑》120 調候 × 《三命通會》120 論日時 × 《滴天髓》十干真義 */}
            {(() => {
              const allStemsAndHidden = bazi.pillars.flatMap((p) => [
                p.gan,
                ...(p.hiddenStems || []).map((h) => h.gan),
              ]);
              const qtAudit = auditQiongtongAndDitiansui({
                dayMaster: bazi.dayMaster.gan,
                monthBranch: bazi.pillars[1]?.zhi || "寅",
                allStemsAndHidden,
              });
              const smEntry = lookupSanmingRishi(
                bazi.dayMaster.gan,
                bazi.pillars[3]?.zhi || "午",
              );
              if (!qtAudit) return null;
              return (
                <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif-editorial text-base sm:text-lg font-bold flex items-center gap-2">
                        <BookOpen className="w-4 h-4 tone-gold shrink-0" />
                        八字三大經典原典核帳（窮通寶鑑 × 三命通會 × 滴天髓）
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        切換三大古籍視角，一次檢驗原局氣候調候（月令）、晚運歸宿格局（時柱）與日主本質性情。
                      </p>
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full pill-gold font-bold shrink-0">
                      {classicalBookTab === "sanming" && smEntry ? smEntry.tier : qtAudit.grade}
                    </span>
                  </div>

                  {/* Compact 3-Book Switcher with Spring Sliding Pill */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
                    {(
                      [
                        ["qiongtong", "《窮通寶鑑》120調候"],
                        ["sanming", "《三命通會》120論日時"],
                        ["ditiansui", "《滴天髓》十干真義"],
                      ] as const
                    ).map(([k, lbl]) => {
                      const active = classicalBookTab === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setClassicalBookTab(k)}
                          className={`relative py-2 px-2.5 rounded-lg font-bold cursor-pointer transition-colors truncate ${
                            active
                              ? "text-[var(--btn-primary-text)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="bazi-classic-book-pill"
                              transition={{ type: "spring", stiffness: 400, damping: 32 }}
                              className="absolute inset-0 rounded-lg btn-imperial shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{lbl}</span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`bazi-book-${classicalBookTab}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                  {classicalBookTab === "qiongtong" && (
                    <div className="surface-card rounded-xl p-4 sm:p-5 border border-[var(--accent-gold)]/35 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-serif-editorial font-extrabold tone-cinnabar tracking-wide">
                          《窮通寶鑑（欄江網）》· {qtAudit.entry.dayMaster}{qtAudit.ditiansui.element}日主生於{qtAudit.entry.monthBranch}月（{qtAudit.entry.season}令）
                        </span>
                        <div className="flex items-center gap-1 text-[10.5px]">
                          <span className="text-[var(--text-muted)]">優先調候：</span>
                          {qtAudit.entry.priorityStems.map((st) => {
                            const hasIt = qtAudit.presentStems.includes(st);
                            return (
                              <span
                                key={st}
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  hasIt ? "pill-jade" : "pill-cinnabar opacity-85"
                                }`}
                                title={hasIt ? "原局已透或藏干具備" : "原局欠缺，宜由大運／流年／後天補足"}
                              >
                                {st}{hasIt ? " ✓" : " 缺"}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <blockquote className="text-xs sm:text-sm px-4 py-3 rounded-xl surface-elevated border-l-3 border-[var(--accent-gold)] text-[var(--text-main)]">
                        「{qtAudit.entry.classicalQuote}」
                      </blockquote>
                      <p className="text-xs sm:text-[13.5px] leading-[1.82] text-[var(--text-main)]/92">
                        <strong className="tone-gold">▸ 實盤核帳：</strong>
                        {qtAudit.verdict}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
                        <div className="surface-elevated rounded-xl p-3">
                          <span className="font-bold tone-jade">氣候病藥：</span>
                          {qtAudit.entry.climateDiagnosis}
                        </div>
                        <div className="surface-elevated rounded-xl p-3">
                          <span className="font-bold tone-cinnabar">破候忌諱：</span>
                          {qtAudit.entry.tabooNote}
                        </div>
                      </div>
                    </div>
                  )}

                  {classicalBookTab === "sanming" && smEntry && (
                    <div className="surface-card rounded-xl p-4 sm:p-5 border border-[var(--accent-gold)]/35 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-serif-editorial font-extrabold tone-cinnabar tracking-wide">
                          明・萬民英《三命通會》· {smEntry.dayStem}日{smEntry.hourBranch}時「{smEntry.classicalPattern}」
                        </span>
                        <span
                          className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
                            smEntry.tier === "上吉成格"
                              ? "pill-jade"
                              : smEntry.tier === "中吉穩健"
                              ? "pill-gold"
                              : smEntry.tier === "先難後成"
                              ? "pill-indigo"
                              : "pill-cinnabar"
                          }`}
                        >
                          {smEntry.tier}
                        </span>
                      </div>
                      <blockquote className="text-xs sm:text-sm px-4 py-3 rounded-xl surface-elevated border-l-3 border-[var(--accent-cinnabar)] text-[var(--text-main)]">
                        「{smEntry.classicalQuote}」
                      </blockquote>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="surface-elevated rounded-xl p-3 space-y-1">
                          <div className="font-bold tone-gold">▸ 晚運歸宿與事業底盤</div>
                          <p className="leading-[1.8] text-[var(--text-main)]/92">{smEntry.lateLifeSummary}</p>
                        </div>
                        <div className="surface-elevated rounded-xl p-3 space-y-1">
                          <div className="font-bold tone-jade">▸ 現代長線佈局建議</div>
                          <p className="leading-[1.8] text-[var(--text-main)]/92">{smEntry.modernAction}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {classicalBookTab === "ditiansui" && (
                    <div className="surface-card rounded-xl p-4 sm:p-5 border border-[var(--accent-indigo)]/35 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-serif-editorial font-extrabold tone-indigo tracking-wide">
                          {qtAudit.ditiansui.sourceBook} · {qtAudit.ditiansui.stem}{qtAudit.ditiansui.element}日主「{qtAudit.ditiansui.title}」
                        </span>
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full surface-elevated font-semibold text-[var(--text-muted)]">
                          {qtAudit.ditiansui.yinYang}{qtAudit.ditiansui.element}
                        </span>
                      </div>
                      <blockquote className="text-xs sm:text-sm px-4 py-3 rounded-xl surface-elevated border-l-3 border-[var(--accent-indigo)] text-[var(--text-main)]">
                        「{qtAudit.ditiansui.originalVerse}」
                      </blockquote>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="surface-elevated rounded-xl p-3 space-y-1">
                          <div className="font-bold tone-indigo">▸ 性情本質</div>
                          <p className="leading-[1.8] text-[var(--text-main)]/92">{qtAudit.ditiansui.modernTrait}</p>
                        </div>
                        <div className="surface-elevated rounded-xl p-3 space-y-1">
                          <div className="font-bold tone-jade">▸ 事業天賦</div>
                          <p className="leading-[1.8] text-[var(--text-main)]/92">{qtAudit.ditiansui.careerTalent}</p>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)] leading-relaxed">
                        <strong>古法心訣：</strong>
                        {qtAudit.ditiansui.keyPrinciple}
                      </p>
                    </div>
                  )}
                    </motion.div>
                  </AnimatePresence>
                </section>
              );
            })()}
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
            <BaziNameologyTab bazi={bazi} nameology={nameology} />
          </motion.div>
        )}

        {studioTab === "classics_dayun" && (
          <motion.div
            key="tab-classics-dayun"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <BaziDaoistLuckTab
              bazi={bazi}
              activeYear={activeYear}
              tier={tier}
              onUpgradeClick={onUpgradeClick}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

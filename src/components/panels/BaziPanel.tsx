"use client";

import React, { useState } from "react";
import type { BaziResult, ElementName, NameGridDetail, NameologyResult } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PILLAR_LIFE_STAGE, TEN_GOD_PLAIN } from "@/lib/plainGuides";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { WuXingSynergyWheel } from "@/components/panels/WuXingSynergyWheel";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  HeartHandshake,
  Layers,
  ShieldAlert,
  Sparkles,
  Type,
} from "lucide-react";

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

const EL_BAR: Record<ElementName, string> = {
  木: "bg-[#1b664f]",
  火: "bg-[#a62c22]",
  土: "bg-[#8a4b16]",
  金: "bg-[#b07d24]",
  水: "bg-[#254f7a]",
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
  const [selectedGrid, setSelectedGrid] = useState<NameGridDetail["label"]>("人格");
  const [focusedPillarIdx, setFocusedPillarIdx] = useState<number>(2); // default 日柱
  const currentDaYunIdx = Math.max(
    0,
    bazi.daYun.findIndex((dy) => activeYear >= dy.startYear && activeYear <= dy.endYear)
  );
  const [selectedDaYunIdx, setSelectedDaYunIdx] = useState<number>(currentDaYunIdx);

  const detailedGrids = nameology.fiveGridsDetailed || [];
  const activeGridObj =
    detailedGrids.find((g) => g.label === selectedGrid) || detailedGrids[1] || detailedGrids[0];

  const pillarArcs = detectPillarArcs(bazi.pillars.map((p) => p.zhi));
  const focusedPillar = bazi.pillars[focusedPillarIdx] || bazi.pillars[2];
  const selectedDaYun = bazi.daYun[selectedDaYunIdx] || bazi.daYun[currentDaYunIdx] || bazi.daYun[0];
  const strengthScore = Math.min(100, Math.max(0, dayMaster.strengthScore));

  return (
    <div className="space-y-6">
      <InfoExplainer
        title="如何同頁合參「子平八字命盤 × 康熙五格姓名學」？"
        summary="八字是你的「先天原廠配置（喜用神決定你缺什麼能量）」，姓名學則是天天被呼喚的「後天磁場補益（檢驗三才五格與字義五行是否正好補到你的喜用神）」。"
        details={[
          "第一眼先看卷首雙核卡：左邊確認你的日主強弱、月令格局與喜用神；右邊立即對照你的姓名康熙畫數、三才流向與八字契合評分。",
          "四柱八字中「日柱（天干為日主、地支為夫妻宮）」是全盤座標中心，本頁已以硃砂框特別標記，並整合《三命通會》六十甲子專屬日柱精批。",
          "往下可完整閱讀「八字六大面向全景評論」、「五格逐格詳解」、「姓名四大面向評析」以及針對你喜用神精選的「補運部首與開運好字範例」。",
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

                {/* Live SVG Branch Clash / Combine Arc Visualizer beneath Four Pillars */}
                {pillarArcs.length > 0 && (
                  <div className="w-full px-1">
                    <svg
                      viewBox={`0 0 400 ${24 + Math.min(3, pillarArcs.length) * 16}`}
                      className="w-full h-auto max-h-16 select-none overflow-visible"
                      aria-label="四柱地支合沖互動弧線"
                    >
                      {pillarArcs.slice(0, 3).map((arc, k) => {
                        const x1 = arc.i * 100 + 50;
                        const x2 = arc.j * 100 + 50;
                        const mx = (x1 + x2) / 2;
                        const ctrlY = 22 + k * 24;
                        const pillY = 9 + k * 15;
                        const stroke = arc.kind === "clash" ? "#a62c22" : "#1b664f";
                        return (
                          <g key={`${arc.i}-${arc.j}`}>
                            <path
                              d={`M ${x1} 3 Q ${mx} ${ctrlY} ${x2} 3`}
                              fill="none"
                              stroke={stroke}
                              strokeWidth="1.5"
                              strokeOpacity="0.8"
                              className={arc.kind === "clash" ? "sanfang-line" : undefined}
                            />
                            <circle cx={x1} cy={3} r="2.5" fill={stroke} />
                            <circle cx={x2} cy={3} r="2.5" fill={stroke} />
                            <rect
                              x={mx - 28}
                              y={pillY}
                              width={56}
                              height={13.5}
                              rx={6.5}
                              fill="var(--bg-card)"
                              stroke={stroke}
                              strokeWidth="0.9"
                            />
                            <text
                              x={mx}
                              y={pillY + 9.5}
                              textAnchor="middle"
                              fontSize="8.5"
                              fontWeight="bold"
                              fill={stroke}
                            >
                              {arc.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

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
                        {PILLAR_LIFE_STAGE[focusedPillar.label]?.age} · 長生{focusedPillar.lifeStage} · 旬空{focusedPillar.kongWang}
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
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--accent-cinnabar)] border-2 border-[#fdf8ee] shadow-sm transition-all duration-700"
                    style={{ left: `${Math.min(96, Math.max(4, strengthScore))}%` }}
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

            {/* XiYong / JiShen & True Solar Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">
              <div className="flex flex-wrap items-center gap-2">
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
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${nameology.baziMatchScore}%`,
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

            {nameology.zodiacHint && (
              <div className="text-[11px] px-3 py-2 rounded-lg pill-gold leading-relaxed">
                <strong>🐾 生肖姓名參看：</strong>
                {nameology.zodiacHint}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Detailed Four Pillars Grid + True Solar Metrics */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Layers className="w-4 h-4 tone-cinnabar" />
            四柱八字詳盤（年・月・日・時藏干納音與長生）
          </h3>
          <div className="text-[11px] text-[var(--text-muted)]">
            經度修正 {trueSolar.longitudeOffsetMin >= 0 ? "+" : ""}{trueSolar.longitudeOffsetMin}m ｜ 天文均時差{" "}
            {trueSolar.equationOfTimeMin >= 0 ? "+" : ""}{trueSolar.equationOfTimeMin}m ｜ {trueSolar.shichenName}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {bazi.pillars.map((p, idx) => {
            const isDay = p.label === "日柱";
            return (
              <div
                key={p.label}
                className={`surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 card-interactive animate-scroll-reveal stagger-${idx + 1} ${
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
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-[var(--text-muted)] shrink-0">地支藏干</span>
                    <div className="flex flex-wrap sm:justify-end gap-1">
                      {p.hiddenStems.map((h) => (
                        <span
                          key={`${h.gan}-${h.tenGod}`}
                          className="text-[10px] px-1.5 py-[1px] rounded surface-elevated font-medium"
                        >
                          {h.gan}
                          <span className="text-[var(--text-muted)]">({h.tenGod})</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between gap-1">
                    <span className="text-[var(--text-muted)] shrink-0">納音・長生</span>
                    <span className="text-right">
                      {p.naYin}・{p.lifeStage}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">旬空</span>
                    <span className="font-mono">{p.kongWang}</span>
                  </div>
                  <div className="pt-1.5 border-t border-[var(--border-subtle)]/60 text-[10.5px] text-[var(--text-muted)] leading-snug">
                    <strong className="tone-gold">{p.tenGod}白話：</strong>
                    {TEN_GOD_PLAIN[p.tenGod] || "主導此階段互動能量"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Section Jump Ribbon for Zero-Friction Navigation */}
      <nav
        aria-label="八字五行姓名章節導覽"
        className="surface-card rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs border border-[var(--border-subtle)]"
      >
        {(
          [
            ["#bazi-wuxing-center", "五行通關・養生・產業"],
            ["#bazi-six-facets", "八字六大面向"],
            ["#bazi-nameology", "康熙五格姓名"],
            ["#bazi-classics-dayun", "九典原典與大運"],
          ] as const
        ).map(([href, lbl]) => (
          <a
            key={href}
            href={href}
            className="px-3 py-1.5 rounded-xl surface-elevated hover:border-[var(--accent-gold)] border border-transparent font-bold whitespace-nowrap transition-all shrink-0 text-[var(--text-main)]"
          >
            {lbl}
          </a>
        ))}
      </nav>

      {/* 2.5 Interactive Animated BaZi × Nameology WuXing Synergy Wheel */}
      <div id="bazi-wuxing-center" className="scroll-mt-20">
        <WuXingSynergyWheel bazi={bazi} nameology={nameology} />
      </div>

      {/* 3. Five Elements Weighted Distribution + Branch Interactions & ShenSha */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <Flame className="w-4 h-4 tone-cinnabar" />
              五行能量精算（月令 × 藏干分層加權）
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">
              {dayMaster.deLing ? "得令" : "失令"} · 得地 {dayMaster.deDiCount} 柱 · 得勢 {dayMaster.deShiCount} 透
            </span>
          </div>

          <div className="space-y-2.5">
            {(["木", "火", "土", "金", "水"] as ElementName[]).map((el) => {
              const stat = bazi.elements[el];
              const isXi = dayMaster.xiYong.includes(el);
              const isJi = dayMaster.jiShen.includes(el);
              return (
                <div key={el} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold flex items-center gap-1.5">
                      <span>{el}</span>
                      {isXi && <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-jade font-bold">喜用</span>}
                      {isJi && <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-cinnabar font-bold">忌神</span>}
                      <span className="text-[var(--text-muted)] font-normal">
                        （{stat.count} 字｜權重 {stat.weight}）
                      </span>
                    </span>
                    <span className="font-mono font-bold">{stat.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bar-track overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${EL_BAR[el]}`}
                      style={{ width: `${Math.max(4, stat.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-xs p-3 rounded-xl surface-elevated leading-relaxed">
            <strong className="tone-gold">《窮通寶典》調候建議：</strong>
            {dayMaster.tiaoHou}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
            <Compass className="w-4 h-4 tone-gold" />
            地支合沖結構與核心神煞詳解
          </h3>

          {/* Branch Interactions */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-muted)]">四柱地支三合・六合・六沖檢測</div>
            <div className="flex flex-wrap gap-1.5">
              {bazi.branchInteractions && bazi.branchInteractions.length > 0 ? (
                bazi.branchInteractions.map((inter) => (
                  <span
                    key={inter}
                    className={`text-xs px-2.5 py-1 rounded-lg font-bold ${
                      inter.includes("沖") ? "pill-cinnabar" : "pill-jade"
                    }`}
                  >
                    {inter}
                  </span>
                ))
              ) : (
                <span className="text-xs px-2.5 py-1 rounded-lg surface-elevated text-[var(--text-muted)]">
                  四柱地支平和穩健，無劇烈六沖相害
                </span>
              )}
            </div>
          </div>

          {/* ShenSha */}
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 tone-gold" />
              原局核心神煞一覽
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

      {/* 4. BaZi Six-Facet Deep Commentary Grid (性格 / 事業 / 財富 / 感情 / 養生 / 大運) */}
      {bazi.facetCommentaries && bazi.facetCommentaries.length > 0 && (
        <section id="bazi-six-facets" className="space-y-3.5 scroll-mt-20">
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
              <article
                key={f.key}
                className={`surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 card-interactive animate-scroll-reveal stagger-${idx + 1}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-serif-editorial font-bold text-base">{f.title}</h4>
                    <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded-md pill-gold">
                      {f.score} 分
                    </span>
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
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. Deep Nameology × BaZi Comprehensive Section (五格逐格詳解 + 三才流向 + 四面向評語 + 補運選字) */}
      <section id="bazi-nameology" className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 scroll-mt-20">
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

        {/* SanCai Flow Diagram */}
        {nameology.sanCaiFlow && (
          <div className="surface-elevated rounded-xl p-4 space-y-2 border-l-4 border-[var(--accent-gold)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold tone-gold flex items-center gap-1.5 flex-wrap">
                <span>三才生克流向：</span>
                <span className="font-serif-editorial text-sm text-[var(--text-main)]">
                  {nameology.sanCaiFlow.relation}
                </span>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
                {nameology.sanCaiFlow.grade}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
              {nameology.sanCaiFlow.explanation}
            </p>
          </div>
        )}

        {/* Interactive 5-Grid Cards + Selected Grid Deep Commentary (5-in-a-row on Mobile too, zero orphan gap!) */}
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
                    className={`rounded-xl py-2 px-1 sm:p-3 text-center transition-all cursor-pointer border active:scale-95 ${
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

            {activeGridObj && (
              <div className="surface-elevated rounded-xl p-4 space-y-1.5 text-xs">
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
              </div>
            )}
          </div>
        )}

        {/* Nameology 4-Facet Commentary Cards */}
        {nameology.facets && nameology.facets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {nameology.facets.map((nf) => (
              <div key={nf.facet} className="surface-elevated rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 tone-cinnabar" />
                    姓名對【{nf.facet}】之影響
                  </span>
                  <span className="text-xs font-mono font-bold tone-gold">{nf.score} 分</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-main)]/92">{nf.verdict}</p>
                <div className="text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)] flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                  <span>{nf.tip}</span>
                </div>
              </div>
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

      {/* 6. Classical Books Traceable Citations (Commercial Pro Gate) */}
      <div id="bazi-classics-dayun" className="scroll-mt-20" />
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

      {/* 7. DaYun 10-Year Timeline (Interactive Decade Spotlight + Mobile Horizontal Snap Rail) */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 tone-gold" />
            八步十年大運走勢（點擊任一大運查看該十年戰略）
          </h3>
          <span className="text-[11px] sm:text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
            <span className="sm:hidden">← 左右滑動點擊十年大運 →</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              松石「<TermExplain term="喜用神" label="喜用" className="tone-jade font-bold" />」宜擴張進攻，硃砂「<TermExplain term="忌神" label="忌神" className="tone-cinnabar font-bold" />」重風控守成
            </span>
          </span>
        </div>

        {/* Interactive Selected Decade Spotlight Strip */}
        {selectedDaYun && (
          <div
            key={`dy-spot-${selectedDaYun.index}`}
            className="surface-elevated rounded-xl p-3.5 border-l-4 border-[var(--accent-gold)] space-y-1 text-xs animate-scroll-reveal"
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
          </div>
        )}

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
    </div>
  );
}

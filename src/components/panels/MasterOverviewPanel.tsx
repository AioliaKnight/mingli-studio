"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RadarAxisItem, UnifiedAnalysisResponse } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import type { TabKey } from "@/components/layout/MobileBottomNav";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { AppDialog } from "@/components/common/AppDialog";
import { AnimatedNumber, MotionCard } from "@/components/common/MotionPrimitives";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarRange,
  Check,
  Compass,
  Copy,
  Crown,
  Fingerprint,
  Layers,
  MessageSquareText,
  Orbit,
  Printer,
  Scale,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  UserCheck,
  Wand2,
} from "lucide-react";

/**
 * Interactive Recharts 6-Dimension Energy Radar Chart with Animated Hover Tooltips & Clickable Axis Pills
 */
function SixDimRadarChart({
  axes,
  selectedKey,
  onSelect,
}: {
  axes: RadarAxisItem[];
  selectedKey: RadarAxisItem["key"];
  onSelect: (key: RadarAxisItem["key"]) => void;
}) {
  const chartData = axes.map((ax) => ({
    key: ax.key,
    subject: ax.shortLabel,
    fullLabel: ax.label,
    score: ax.score,
    tag: ax.tag,
  }));

  return (
    <div className="space-y-2">
      <div className="w-full h-[238px]" role="img" aria-label="六維盤勢能量互動雷達圖">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="74%" data={chartData}>
            <PolarGrid stroke="var(--border-strong)" strokeOpacity={0.5} />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: "var(--text-main)", fontSize: 11.5, fontWeight: 700 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as (typeof chartData)[number];
                return (
                  <div className="surface-card rounded-xl px-3 py-2 border border-[var(--border-strong)] shadow-lg text-xs">
                    <div className="font-serif-editorial font-bold">{row.fullLabel}</div>
                    <div className="font-mono font-extrabold tone-cinnabar mt-0.5">
                      {row.score} 分 · {row.tag}
                    </div>
                  </div>
                );
              }}
            />
            <Radar
              name="能量評分"
              dataKey="score"
              stroke="var(--accent-cinnabar)"
              strokeWidth={2.2}
              fill="var(--accent-cinnabar)"
              fillOpacity={0.22}
              animationDuration={680}
              dot={{ r: 3.5, fill: "var(--accent-gold)", stroke: "var(--bg-card)", strokeWidth: 1.5 }}
              activeDot={{ r: 5.5, fill: "var(--accent-cinnabar)", stroke: "var(--bg-card)", strokeWidth: 2 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Tactile Axis Selector Pills */}
      <div className="grid grid-cols-3 gap-1.5">
        {axes.map((ax) => {
          const active = ax.key === selectedKey;
          return (
            <button
              key={ax.key}
              type="button"
              onClick={() => onSelect(ax.key)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center justify-between gap-1 cursor-pointer transition-all active:scale-95 ${
                active
                  ? "btn-imperial shadow-xs"
                  : "surface-card border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <span className="truncate">{ax.shortLabel}</span>
              <span className="font-mono">{ax.score}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MasterOverviewPanel({
  data,
  userName,
  tier,
  onNavigate,
  onOpenRunes,
  onOpenConsult,
  onUpgradeClick,
}: {
  data: UnifiedAnalysisResponse;
  userName: string;
  tier: PlanTier;
  onNavigate: (tab: TabKey) => void;
  onOpenRunes?: () => void;
  onOpenConsult: () => void;
  onUpgradeClick: () => void;
}) {
  const syn = data.masterSynthesis;
  const [selectedAxisKey, setSelectedAxisKey] = useState<RadarAxisItem["key"]>("timing");
  const [proTab, setProTab] = useState<"roadmap" | "quarters" | "wealth" | "protocol">("roadmap");
  const [copied, setCopied] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number | null>(null);
  const [showCompareChart, setShowCompareChart] = useState(false);

  const activeAxis =
    syn.radarAxes.find((a) => a.key === selectedAxisKey) || syn.radarAxes[0];
  const activeChapter = activeChapterIdx !== null ? syn.chapters[activeChapterIdx] : null;

  const eastWestChartData = data.crossVerification.dimensions.map((dim) => ({
    name: dim.dimension,
    fullName: `${dim.dimension}（${dim.eastWestStatus ?? dim.signalType}）`,
    東方五脈: dim.eastAvg ?? dim.weightedScore ?? dim.confidence,
    西方五脈: dim.westAvg ?? dim.weightedScore ?? dim.confidence,
  }));

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(syn.plainTextBrief);
      setCopied(true);
      toast.success("已複製完整十脈命造總論至剪貼簿");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("複製失敗，請手動選取內容");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const phasePillClass =
    syn.currentPhaseTag === "順風擴張期"
      ? "pill-jade"
      : syn.currentPhaseTag === "結構突破期"
      ? "pill-gold"
      : syn.currentPhaseTag === "穩健築底期"
      ? "pill-indigo"
      : "pill-cinnabar";

  return (
    <div className="space-y-6">
      {/* 1. Grand Classical Scroll Hero: Overall Chart Verdict + 6D Radar */}
      <section className="antique-frame rounded-2xl p-5 sm:p-7 space-y-5">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-7 h-7 rounded-md seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
              總論
            </span>
            <div>
              <div className="text-[11px] font-semibold tracking-widest text-[var(--text-muted)]">
                十脈合參 · 整體盤勢批示（{data.meta.targetYear} 流年卷）
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                命造：<strong className="text-[var(--text-main)]">{userName}</strong> ｜ {syn.currentDaYunBrief}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={onOpenConsult}
              className="text-xs px-3 py-1.5 rounded-lg btn-imperial font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              一對一問事
            </button>
            <button
              type="button"
              onClick={() => onNavigate("personal")}
              className="text-xs px-3 py-1.5 rounded-lg pill-jade font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              個人剖析・12月流月
            </button>
            <button
              type="button"
              onClick={handleCopyReport}
              className="text-xs px-3 py-1.5 rounded-lg surface-elevated hover:border-[var(--border-strong)] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 tone-jade" /> : <Copy className="w-3.5 h-3.5 tone-gold" />}
              {copied ? "已複製" : "複製總論"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="text-xs px-3 py-1.5 rounded-lg pill-gold font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>

        {/* Hero 2-Column Core */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          {/* Left: Archetype + Poetic Couplet + Phase Verdict */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                {syn.overallGrade}
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${phasePillClass}`}>
                當前盤勢：{syn.currentPhaseTag}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full pill-gold font-mono font-bold">
                全盤綜合氣場 <AnimatedNumber value={syn.overallScore} /> / 100
              </span>
            </div>

            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold tracking-wide leading-snug text-[var(--text-main)]">
              {syn.archetypeTitle}
            </h2>

            {/* Classical Poetic Couplet Callout */}
            <div className="rounded-xl px-4 py-3 surface-elevated border-l-4 border-[var(--accent-cinnabar)] space-y-1">
              <div className="text-[10.5px] tracking-[0.2em] tone-cinnabar font-bold">
                典籍判詞・命格詩批
              </div>
              <p className="font-serif-editorial text-base sm:text-lg font-bold tracking-[0.12em] text-[var(--text-main)]">
                {syn.poeticCouplet[0]}，{syn.poeticCouplet[1]}。
              </p>
            </div>

            <p className="text-sm sm:text-[15px] leading-[1.85] text-[var(--text-main)]/92">
              {syn.currentPhaseSummary}
            </p>

            {/* Quick-Jump 4 Core System Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate("bazi")}
                className="surface-elevated rounded-xl p-2.5 text-left hover:border-[var(--accent-gold)] card-interactive cursor-pointer group"
              >
                <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
                  <span>子平八字</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="font-serif-editorial text-sm font-bold tone-gold truncate mt-0.5">
                  {data.bazi.dayMaster.gan}{data.bazi.dayMaster.element}・{data.bazi.dayMaster.strengthLabel}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("ziwei")}
                className="surface-elevated rounded-xl p-2.5 text-left hover:border-[var(--accent-cinnabar)] card-interactive cursor-pointer group"
              >
                <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
                  <span>紫微斗數</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="font-serif-editorial text-sm font-bold tone-cinnabar truncate mt-0.5">
                  {data.ziwei.patternBadges[0]}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("natal")}
                className="surface-elevated rounded-xl p-2.5 text-left hover:border-[var(--accent-cyan)] card-interactive cursor-pointer group"
              >
                <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
                  <span>西洋星盤</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="font-serif-editorial text-xs sm:text-[13px] font-bold tone-indigo truncate mt-0.5">
                  ☉{data.natalChart.sunSign.slice(0, 2)}·☽{data.natalChart.moonSign.slice(0, 2)}·↑{data.natalChart.ascendantSign.slice(0, 2)}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("humandesign")}
                className="surface-elevated rounded-xl p-2.5 text-left hover:border-[var(--accent-jade)] card-interactive cursor-pointer group"
              >
                <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
                  <span>人類圖</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="font-serif-editorial text-sm font-bold tone-jade truncate mt-0.5">
                  {data.humanDesign.type} {data.humanDesign.profile}
                </div>
              </button>
            </div>
          </div>

          {/* Right: 6-Dimension Energy Radar + Interactive Axis Detail */}
          <div className="xl:col-span-5 surface-elevated rounded-2xl p-4 space-y-3 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-editorial font-bold text-sm tracking-wider">
                  六維盤勢能量雷達
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  點選任一頂點查看該維度跨體系依據
                </p>
              </div>
              <span className="text-xs font-mono font-bold pill-gold px-2 py-0.5 rounded-md">
                共振 <AnimatedNumber value={data.crossVerification.overallResonanceScore} suffix="%" />
              </span>
            </div>

            <SixDimRadarChart
              axes={syn.radarAxes}
              selectedKey={selectedAxisKey}
              onSelect={setSelectedAxisKey}
            />

            {/* Active Axis Detail Box */}
            <div className="surface-card rounded-xl p-3 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm font-serif-editorial">
                  {activeAxis.label}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeAxis.score >= 80
                        ? "pill-jade"
                        : activeAxis.score >= 65
                        ? "pill-gold"
                        : "pill-cinnabar"
                    }`}
                  >
                    {activeAxis.tag}
                  </span>
                  <span className="font-mono font-extrabold tone-cinnabar">
                    {activeAxis.score} 分
                  </span>
                </div>
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed">{activeAxis.reason}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. East-West 10-System Live Resonance Strip + Interactive Recharts Comparison Modal */}
      <section className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 card-interactive">
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold tone-gold flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              <TermExplain term="十脈共振" label="東西十脈交叉驗證即時共振" className="font-bold tone-gold" />
            </span>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-jade font-bold">
              強共識 {data.crossVerification.strongSignalsCount}/{data.crossVerification.dimensions.length} 維
            </span>
            {data.crossVerification.eastWestSyncScore !== undefined && (
              <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-mono font-bold">
                東西同頻 {data.crossVerification.eastWestSyncScore}%
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] flex-wrap">
            <span>
              東方五脈（八字・紫微・姓名・奇門・風水）<strong className="font-mono tone-cinnabar ml-1">{data.crossVerification.eastAvgScore ?? data.crossVerification.overallResonanceScore}</strong>
            </span>
            <span>×</span>
            <span>
              西方全球五脈（星盤歲運・人類圖・塔羅・印度月宿・靈數盧恩）<strong className="font-mono tone-indigo ml-1">{data.crossVerification.westAvgScore ?? data.crossVerification.overallResonanceScore}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCompareChart(true)}
            className="px-3.5 py-2 rounded-xl surface-elevated hover:border-[var(--border-strong)] text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <BarChart3 className="w-3.5 h-3.5 tone-gold" />
            東西對比圖
          </button>
          <button
            type="button"
            onClick={() => onNavigate("cross")}
            className="px-4 py-2 rounded-xl btn-imperial text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
          >
            6×10 熱力矩陣
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Notices if Lunar converted or unknown time */}
      {(data.meta.calendarConvertedFrom || data.meta.unknownTimeNotice) && (
        <div className="surface-elevated rounded-xl p-3.5 text-xs space-y-1 border border-[var(--border-strong)]">
          {data.meta.calendarConvertedFrom && (
            <div>
              📅 <strong className="tone-gold">農曆自動換算：</strong>
              {data.meta.calendarConvertedFrom}
            </div>
          )}
          {data.meta.unknownTimeNotice && (
            <div className="tone-ochre font-semibold">⚠️ {data.meta.unknownTimeNotice}</div>
          )}
        </div>
      )}

      {/* 2. Four-Chapter Master Editorial Cards (Clean Preview -> Modal Full Reader!) */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-lg sm:text-xl font-bold tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 tone-cinnabar" />
              大師四章・核心批示總覽
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              以極簡摘要速覽東西十脈結論，點擊任一章節即開啟沉浸式閱讀彈窗。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {syn.chapters.map((ch, idx) => (
            <MotionCard key={ch.numeral} delay={idx * 0.05}>
              <button
                type="button"
                onClick={() => setActiveChapterIdx(idx)}
                className="w-full h-full text-left surface-card rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between card-interactive cursor-pointer group border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg seal-stamp flex items-center justify-center font-serif-editorial text-sm font-bold shrink-0">
                        {ch.numeral}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10.5px] text-[var(--text-muted)] font-semibold truncate">
                          {ch.subtitle}
                        </div>
                        <h4 className="font-serif-editorial text-base font-bold text-[var(--text-main)] truncate">
                          {ch.title}
                        </h4>
                      </div>
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full surface-elevated font-semibold tone-gold shrink-0 inline-flex items-center gap-1 group-hover:bg-[var(--accent-gold-bg)]">
                      <BookOpen className="w-3 h-3" />
                      全文
                    </span>
                  </div>

                  <p className="text-xs font-bold tone-cinnabar leading-relaxed line-clamp-2">
                    {ch.headline}
                  </p>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                    {ch.keyTakeaway}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]/70">
                  {ch.sources.slice(0, 3).map((src) => (
                    <span
                      key={src}
                      className="text-[10px] px-2 py-0.5 rounded-md pill-gold font-medium"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              </button>
            </MotionCard>
          ))}
        </div>
      </section>

      {/* 3. SWOT Strategic Matrix: Core Strengths vs Risk Guardrails */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-editorial font-bold text-base flex items-center gap-2 tone-jade">
              <Swords className="w-4 h-4" />
              三大天賦王牌（進攻放大項）
            </h3>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-jade font-bold">
              高勝率長板
            </span>
          </div>
          <div className="space-y-2.5">
            {syn.coreStrengths.map((st, idx) => (
              <div key={idx} className="surface-elevated rounded-xl p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[var(--text-main)]">
                    {idx + 1}. {st.title}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded pill-jade shrink-0 font-semibold">
                    {st.source}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{st.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-editorial font-bold text-base flex items-center gap-2 tone-cinnabar">
              <ShieldAlert className="w-4 h-4" />
              三大盲區避雷（防守停損線）
            </h3>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-cinnabar font-bold">
              反證風險警示
            </span>
          </div>
          <div className="space-y-2.5">
            {syn.riskGuardrails.map((rk, idx) => (
              <div key={idx} className="surface-elevated rounded-xl p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[var(--text-main)]">
                    {idx + 1}. {rk.title}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded pill-cinnabar shrink-0 font-semibold">
                    {rk.source}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{rk.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Annual Four-Domain Strategic Playbook */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-base sm:text-lg font-bold tracking-wider">
              {data.meta.targetYear} 年度四大領域・實戰行動清單
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              將命盤論斷轉化為具體的「宜做 / 忌做」決策準則。
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-lg pill-gold font-semibold">
            喜用：{syn.luckyElementsGuide.xiYong.join("、")} ｜ 忌神：{syn.luckyElementsGuide.jiShen.join("、")}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {syn.actionPlaybook.map((item) => (
            <div
              key={item.domain}
              className="surface-elevated rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="font-serif-editorial font-bold text-sm pb-2 border-b border-[var(--border-subtle)] flex items-center justify-between">
                  <span>{item.domain}</span>
                  <span className="text-[10px] font-sans tone-gold font-semibold">行動綱領</span>
                </div>
                <div className="text-xs leading-relaxed">
                  <span className="inline-block px-1.5 py-0.5 rounded pill-jade font-bold mr-1.5 text-[10px]">
                    宜
                  </span>
                  {item.doAction}
                </div>
                <div className="text-xs leading-relaxed text-[var(--text-muted)]">
                  <span className="inline-block px-1.5 py-0.5 rounded pill-cinnabar font-bold mr-1.5 text-[10px]">
                    忌
                  </span>
                  {item.avoidAction}
                </div>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] font-serif-editorial text-xs font-bold tone-gold">
                「{item.mantra}」
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4B. Pro/Master Exclusive Strategic Dossier (3-Year Roadmap + 4-Season Calendar + Wealth Matrix + Decision Protocol) */}
      {syn.proStrategicDossier && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
                <Crown className="w-4 h-4 tone-gold" />
                尊榮全卷・未來三年戰略藍圖 × 四季攻守曆 × 財官矩陣
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                結合未來三年大運流年 K 線、四季五行強弱、財官攻防破口與重大決策四步協議。
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
              Pro / Master 專享深析
            </span>
          </div>

          <PaywallGate
            tier={tier}
            feature="pro_strategic_dossier"
            title="解鎖「未來三年戰略藍圖 × 四季攻守曆 × 財官攻防矩陣」"
            description="把命盤轉化為未來 36 個月可執行的攻守計畫：精準鎖定黃金進攻季、防堵忌神漏財破口並建立個人決策標準作業。"
            bullets={[
              `未來三年演進（${data.meta.targetYear}–${data.meta.targetYear + 2}）：逐年攻守定位、K 線動能與倉位焦點`,
              "四季五行攻守曆：依個人喜用忌神精算 Q1–Q4 最佳簽約／啟動季與風控季",
              "財官四象限矩陣＋四步決策協議：主財源引擎、漏財破口、倍增槓桿與奇門利方",
            ]}
            onUpgradeClick={onUpgradeClick}
          >
            <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
              {/* Sub-tab Switcher (Clean & Scannable — Zero Wall of Text!) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-[var(--border-subtle)]">
                {(
                  [
                    ["roadmap", "未來三年藍圖", TrendingUp],
                    ["quarters", "四季攻守曆", CalendarRange],
                    ["wealth", "財官攻防矩陣", Target],
                    ["protocol", "重大決策協議", Scale],
                  ] as const
                ).map(([k, lbl, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setProTab(k)}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      proTab === k
                        ? "btn-imperial shadow-xs"
                        : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {lbl}
                  </button>
                ))}
              </div>

              {proTab === "roadmap" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 animate-tab-enter">
                  {syn.proStrategicDossier.threeYearRoadmap.map((yr) => (
                    <div
                      key={yr.year}
                      className="surface-elevated rounded-xl p-4 space-y-2 border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-editorial font-extrabold text-base">
                          {yr.year} · {yr.ganZhi}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            yr.posture === "積極擴張"
                              ? "pill-jade"
                              : yr.posture === "精準突破"
                              ? "pill-gold"
                              : yr.posture === "築底佈局"
                              ? "pill-indigo"
                              : "pill-cinnabar"
                          }`}
                        >
                          {yr.posture}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>大運：{yr.daYun}</span>
                        <span className="font-mono font-bold tone-gold">K線 {yr.kClose}</span>
                      </div>
                      <div className="h-1.5 rounded-full bar-track overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-jade)] animate-bar-reveal"
                          style={{ width: `${yr.kClose}%` }}
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-main)]/92 pt-0.5">
                        {yr.actionFocus}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {proTab === "quarters" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-tab-enter">
                  {syn.proStrategicDossier.quarterlyCalendar.map((q) => (
                    <div
                      key={q.quarter}
                      className="surface-elevated rounded-xl p-3.5 space-y-2 border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif-editorial font-bold text-sm">{q.quarter}</span>
                        <span className="font-mono text-xs font-extrabold tone-gold">{q.score}分</span>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[10.5px]">
                        <span className="text-[var(--text-muted)]">{q.months}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            q.rating === "黃金進攻季"
                              ? "pill-jade"
                              : q.rating === "穩步累積季"
                              ? "pill-gold"
                              : q.rating === "彈性調整季"
                              ? "pill-indigo"
                              : "pill-cinnabar"
                          }`}
                        >
                          {q.rating}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
                        <strong className="tone-jade">宜：</strong>
                        {q.bestFor}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                        <strong className="tone-cinnabar">避：</strong>
                        {q.avoid}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {proTab === "wealth" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs animate-tab-enter">
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-jade)]">
                    <div className="font-bold tone-jade">① 主財源變現引擎</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">
                      {syn.proStrategicDossier.wealthRiskMatrix.incomeEngine}
                    </p>
                  </div>
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-gold)]">
                    <div className="font-bold tone-gold">② 最高勝率倍增槓桿</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">
                      {syn.proStrategicDossier.wealthRiskMatrix.leveragePoint}
                    </p>
                  </div>
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-cinnabar)]">
                    <div className="font-bold tone-cinnabar">③ 潛在漏財與盲點破口</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">
                      {syn.proStrategicDossier.wealthRiskMatrix.leakageRisk}
                    </p>
                  </div>
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-cyan)]">
                    <div className="font-bold tone-indigo">④ 忌神與高壓防禦底線</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">
                      {syn.proStrategicDossier.wealthRiskMatrix.defenseFloor}
                    </p>
                  </div>
                </div>
              )}

              {proTab === "protocol" && (
                <div className="space-y-3 animate-tab-enter">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {syn.proStrategicDossier.decisionProtocol.map((p) => (
                      <div
                        key={p.step}
                        className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                            {p.step}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                            {p.system}
                          </span>
                        </div>
                        <p className="leading-relaxed text-[var(--text-main)]/92">{p.rule}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl p-3 surface-card border border-[var(--border-strong)]/60 text-xs leading-relaxed">
                    <strong className="tone-gold">✦ 七脈分歧調停心法：</strong>
                    {syn.proStrategicDossier.divergenceArbitration}
                  </div>
                </div>
              )}
            </div>
          </PaywallGate>
        </section>
      )}

      {/* 5. Personalized Lucky Elements + Daily XiaoLiuRen Quick Ribbon */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs">
          <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5 tone-gold">
            <Compass className="w-4 h-4" />
            個人五行開運與決策心法
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] flex-wrap">
            <TermExplain term="喜用神" className="tone-jade font-bold" />
            <span>：{syn.luckyElementsGuide.xiYong.join("、")}</span>
            <span>·</span>
            <TermExplain term="忌神" className="tone-cinnabar font-bold" />
            <span>：{syn.luckyElementsGuide.jiShen.join("、")}</span>
            <span>·</span>
            <TermExplain term="內在權威" className="tone-indigo font-bold" />
            <span>：{data.humanDesign.authority.split("（")[0]}</span>
          </div>
          <div>
            <strong className="tone-jade">開運色系：</strong>
            {syn.luckyElementsGuide.colors}
          </div>
          <div>
            <strong className="tone-indigo">有利方位：</strong>
            {syn.luckyElementsGuide.directions}
          </div>
          <div>
            <strong className="tone-gold">決策節奏：</strong>
            {syn.luckyElementsGuide.rhythmTip}
          </div>
          {(data.numerology || data.fengShui || data.vedicNakshatra || data.birthRune) && (
            <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-2">
              {data.numerology && (
                <div className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                  <div className="text-[10px] text-[var(--text-muted)]">畢達哥拉斯生命靈數</div>
                  <div className="font-bold tone-gold truncate">
                    {data.numerology.lifePathNumber} 號 · {data.numerology.lifePathTitle.split("（")[0]}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                    流年數 {data.numerology.personalYearNumber}（{data.numerology.personalYearTheme}）
                  </div>
                </div>
              )}
              {data.fengShui && (
                <button
                  type="button"
                  onClick={() => onNavigate("tools")}
                  className="text-left surface-elevated rounded-xl p-2.5 space-y-0.5 hover:border-[var(--border-strong)] border border-transparent cursor-pointer transition-colors"
                >
                  <div className="text-[10px] text-[var(--text-muted)]">八宅命卦 × 九宮飛星</div>
                  <div className="font-bold tone-cinnabar truncate">
                    {data.fengShui.kuaName}（{data.fengShui.lifeGroup}）
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                    旺方：{data.fengShui.annualHighlights.topProsperityDir.split("（")[0]} → 羅盤
                  </div>
                </button>
              )}
              {data.vedicNakshatra && (
                <button
                  type="button"
                  onClick={() => onNavigate("natal")}
                  className="text-left surface-elevated rounded-xl p-2.5 space-y-0.5 hover:border-[var(--border-strong)] border border-transparent cursor-pointer transition-colors"
                >
                  <div className="text-[10px] text-[var(--text-muted)]">印度占星 27 月宿</div>
                  <div className="font-bold tone-indigo truncate">
                    {data.vedicNakshatra.nameZh} · 第{data.vedicNakshatra.pada}區
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                    主星 {data.vedicNakshatra.ruler.split(" ")[0]} → 星盤
                  </div>
                </button>
              )}
              {data.birthRune && (
                <button
                  type="button"
                  onClick={() => (onOpenRunes ? onOpenRunes() : onNavigate("tarot"))}
                  className="text-left surface-elevated rounded-xl p-2.5 space-y-0.5 hover:border-[var(--border-strong)] border border-transparent cursor-pointer transition-colors"
                >
                  <div className="text-[10px] text-[var(--text-muted)]">北歐本命盧恩</div>
                  <div className="font-bold tone-jade truncate">
                    {data.birthRune.rune.glyph} {data.birthRune.rune.nameZh.split("（")[0]}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                    {data.birthRune.rune.nameEn} → 抽盧恩石
                  </div>
                </button>
              )}
            </div>
          )}
          {data.natalTarot && (
            <div className="pt-1.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
              <span>
                <strong className="tone-cinnabar">本命塔羅靈魂牌：</strong>
                {data.natalTarot.soulCard.roman}. {data.natalTarot.soulCard.name}（流年牌：{data.natalTarot.yearCard.roman}. {data.natalTarot.yearCard.name}）
              </span>
              <button
                type="button"
                onClick={() => onNavigate("tarot")}
                className="text-[11px] font-bold tone-cinnabar hover:underline cursor-pointer no-print"
              >
                前往偉特塔羅抽牌 →
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 antique-frame rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold tone-indigo">
                今日小六壬速占 · {data.dailyFortune.lunarDateText}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full pill-cinnabar font-extrabold">
                {data.dailyFortune.palace} · {data.dailyFortune.luckLevel}（{data.dailyFortune.score}分）
              </span>
            </div>
            <p className="text-xs leading-relaxed">{data.dailyFortune.meaning}</p>
            <p className="text-xs tone-gold font-semibold">
              💡 {data.dailyFortune.dailyActionTip}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)] no-print">
            <button
              type="button"
              onClick={() => onNavigate("kline")}
              className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
            >
              <Layers className="w-3 h-3 tone-gold" />
              45年運勢K線
            </button>
            <button
              type="button"
              onClick={() => onNavigate("tools")}
              className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
            >
              <Orbit className="w-3 h-3 tone-indigo" />
              雙人合盤 / 7日擇吉
            </button>
            <button
              type="button"
              onClick={() => onNavigate("tarot")}
              className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
            >
              <Wand2 className="w-3 h-3 tone-cinnabar" />
              偉特塔羅抽牌
            </button>
            <button
              type="button"
              onClick={() => onNavigate("liuyao")}
              className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
            >
              <Fingerprint className="w-3 h-3 tone-jade" />
              京房六爻起卦
            </button>
          </div>
        </div>
      </section>
      {/* Immersive Radix Reader Modal for Master 4 Chapters */}
      <AppDialog
        open={activeChapter !== null}
        onOpenChange={(o) => {
          if (!o) setActiveChapterIdx(null);
        }}
        title={activeChapter ? `${activeChapter.numeral} · ${activeChapter.title}` : "大師章節批示"}
        description={activeChapter?.subtitle}
        icon={<BookOpen className="w-4 h-4" />}
        maxWidthClass="sm:max-w-xl"
      >
        {activeChapter && (
          <div className="p-5 space-y-4 text-sm leading-relaxed">
            <div className="text-xs sm:text-sm font-bold tone-cinnabar bg-[var(--accent-cinnabar-bg)] px-4 py-3 rounded-xl leading-relaxed">
              {activeChapter.headline}
            </div>
            <p className="text-[14.5px] leading-[1.9] text-[var(--text-main)]/94">
              {activeChapter.body}
            </p>
            <div className="rounded-xl p-3.5 surface-elevated text-xs sm:text-[13px] leading-relaxed border-l-3 border-[var(--accent-gold)]">
              <strong className="tone-gold">▸ 核心批註：</strong>
              {activeChapter.keyTakeaway}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeChapter.sources.map((src) => (
                <span key={src} className="text-[10.5px] px-2.5 py-0.5 rounded-md pill-gold font-medium">
                  {src}
                </span>
              ))}
            </div>
          </div>
        )}
      </AppDialog>

      {/* Interactive Recharts East-vs-West 10-System Comparison Modal */}
      <AppDialog
        open={showCompareChart}
        onOpenChange={setShowCompareChart}
        title="東西十脈・六維共振對比圖"
        description={`東方五脈均分 ${data.crossVerification.eastAvgScore ?? "--"} × 西方全球五脈均分 ${data.crossVerification.westAvgScore ?? "--"} · 同頻率 ${data.crossVerification.eastWestSyncScore ?? "--"}%`}
        icon={<BarChart3 className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
      >
        <div className="p-5 space-y-4">
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eastWestChartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="name" tick={{ fill: "var(--text-main)", fontSize: 12, fontWeight: 600 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof eastWestChartData)[number];
                    return (
                      <div className="surface-card rounded-xl px-3 py-2 border border-[var(--border-strong)] shadow-lg text-xs space-y-1">
                        <div className="font-serif-editorial font-bold">{row.fullName}</div>
                        <div className="tone-cinnabar font-mono font-bold">東方五脈：{row.東方五脈} 分</div>
                        <div className="tone-indigo font-mono font-bold">西方五脈：{row.西方五脈} 分</div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="東方五脈" fill="#9e2a22" radius={[6, 6, 0, 0]} animationDuration={650} />
                <Bar dataKey="西方五脈" fill="#3a5c8f" radius={[6, 6, 0, 0]} animationDuration={750} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#9e2a22]" />
              東方五脈（八字・紫微・姓名・奇門・風水）
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#3a5c8f]" />
              西方全球五脈（星盤・人類圖・塔羅・月宿・盧恩）
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
            <span>柱狀越接近代表東西十脈結論高度一致，差距大處請優先採小步試錯。</span>
            <button
              type="button"
              onClick={() => {
                setShowCompareChart(false);
                onNavigate("cross");
              }}
              className="px-3 py-1.5 rounded-lg btn-imperial font-bold shrink-0 cursor-pointer"
            >
              前往 6×10 矩陣
            </button>
          </div>
        </div>
      </AppDialog>
    </div>
  );
}

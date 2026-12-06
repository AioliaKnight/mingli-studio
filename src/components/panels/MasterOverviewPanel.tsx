"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import type { ElementName, RadarAxisItem, UnifiedAnalysisResponse } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import type { TabKey } from "@/components/layout/MobileBottomNav";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { AppDialog } from "@/components/common/AppDialog";
import { MonthlyDetailModalBody } from "@/components/common/MonthlyDetailModalBody";
import { AnimatedNumber } from "@/components/common/MotionPrimitives";
import { auditQiongtongAndDitiansui } from "@/lib/data/baziQiongtongDitiansuiDB";
import { lookupSanmingRishi } from "@/lib/data/sanmingRishi120DB";
import { matchZiWeiClassicalVerses } from "@/lib/data/ziweiClassicsCanonDB";
import { analyzeAstroClassics } from "@/lib/data/astroClassicsCanonDB";
import { calculateVimshottariTimeline } from "@/lib/data/vedicDasha9DB";
import { lookupGeneKey } from "@/lib/data/geneKeys64DB";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Crown,
  Fingerprint,
  Flame,
  Layers,
  MessageSquareText,
  Orbit,
  Printer,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  UserCheck,
  Wand2,
} from "lucide-react";

type OverviewTabKey = "annual" | "chapters" | "strategy" | "playbook";

const OVERVIEW_TABS: { key: OverviewTabKey; label: string; sub: string; icon: string }[] = [
  { key: "annual", label: "流年全景・12月脈動", sub: "十脈年度定調・旺守月份", icon: "flame" },
  { key: "chapters", label: "四章深批・攻防牌面", sub: "原典白話全文・王牌避雷", icon: "book" },
  { key: "strategy", label: "三年藍圖・四季財官", sub: "36個月演進・決策協議", icon: "crown" },
  { key: "playbook", label: "實戰清單・開運對比", sub: "四域宜忌・東西十脈圖", icon: "compass" },
];

const EL_SWATCH: Record<ElementName, { hex: string; pill: string; label: string }> = {
  木: { hex: "#1b664f", pill: "pill-jade", label: "青綠松石" },
  火: { hex: "#a62c22", pill: "pill-cinnabar", label: "硃砂暖紅" },
  土: { hex: "#8a4b16", pill: "pill-ochre", label: "赭石大地" },
  金: { hex: "#9a6c16", pill: "pill-gold", label: "古金月銀" },
  水: { hex: "#254f7a", pill: "pill-indigo", label: "靛藍玄石" },
};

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
      <div className="w-full h-[228px]" role="img" aria-label="六維盤勢能量互動雷達圖">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="74%" data={chartData}>
            <PolarGrid stroke="var(--border-strong)" strokeOpacity={0.5} />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: "var(--text-main)", fontSize: 11.5, fontWeight: 700 }}
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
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
              animationDuration={620}
              dot={{ r: 3.5, fill: "var(--accent-gold)", stroke: "var(--bg-card)", strokeWidth: 1.5 }}
              activeDot={{ r: 5.5, fill: "var(--accent-cinnabar)", stroke: "var(--bg-card)", strokeWidth: 2 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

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
  const ap = syn.annualPanorama;
  const [overviewTab, setOverviewTab] = useState<OverviewTabKey>("annual");
  const [selectedAxisKey, setSelectedAxisKey] = useState<RadarAxisItem["key"]>("timing");
  const [modalChapterIdx, setModalChapterIdx] = useState<number | null>(null);
  const [modalMonthIdx, setModalMonthIdx] = useState<number | null>(null);
  const [classicDossierOpen, setClassicDossierOpen] = useState(false);
  const [strategySubTab, setStrategySubTab] = useState<"roadmap" | "quarters" | "wealth" | "protocol">("roadmap");
  const [copied, setCopied] = useState(false);

  const activeAxis =
    syn.radarAxes.find((a) => a.key === selectedAxisKey) || syn.radarAxes[0];
  const modalChapter = modalChapterIdx !== null ? syn.chapters[modalChapterIdx] || null : null;
  const monthlyRhythm = data.bazi.annualTransit?.monthlyRhythm || [];
  const modalMonth = modalMonthIdx !== null ? monthlyRhythm[modalMonthIdx] || null : null;

  const eastWestChartData = useMemo(
    () =>
      data.crossVerification.dimensions.map((dim) => ({
        name: dim.dimension,
        fullName: `${dim.dimension}（${dim.eastWestStatus ?? dim.signalType}）`,
        東方五脈: dim.eastAvg ?? dim.weightedScore ?? dim.confidence,
        西方五脈: dim.westAvg ?? dim.weightedScore ?? dim.confidence,
      })),
    [data.crossVerification.dimensions]
  );

  const tenSystemCards = useMemo(() => {
    const summaryMap = new Map(
      (data.crossVerification.systemSummaries || []).map((s) => [s.systemKey, s])
    );
    return [
      {
        key: "bazi",
        camp: "東",
        label: "子平八字",
        value: `${data.bazi.dayMaster.gan}${data.bazi.dayMaster.element}・${data.bazi.dayMaster.patternName}`,
        score: summaryMap.get("bazi")?.avgScore ?? syn.overallScore,
        tab: "bazi" as TabKey,
      },
      {
        key: "ziwei",
        camp: "東",
        label: "紫微斗數",
        value: data.ziwei.patternBadges[0] || data.ziwei.fiveElementsClass,
        score: summaryMap.get("ziwei")?.avgScore ?? 72,
        tab: "ziwei" as TabKey,
      },
      {
        key: "nameology",
        camp: "東",
        label: "康熙姓名",
        value: `三才 ${data.nameology.sanCaiFlow?.classicalLuck || "平"}・${data.nameology.baziMatchScore}分`,
        score: data.nameology.baziMatchScore,
        tab: "bazi" as TabKey,
      },
      {
        key: "qimen",
        camp: "東",
        label: "奇門遁甲",
        value: `${data.qimen.zhiShiDoor.split("（")[0]}・利${data.qimen.auspiciousDirection.split("（")[0]}`,
        score: summaryMap.get("qimen")?.avgScore ?? 74,
        tab: "tools" as TabKey,
      },
      {
        key: "fengshui",
        camp: "東",
        label: "飛星八宅",
        value: data.fengShui
          ? `${data.fengShui.kuaName}・旺${data.fengShui.annualHighlights.topProsperityDir.split("（")[0]}`
          : "羅盤待啟",
        score: summaryMap.get("fengShui")?.avgScore ?? 75,
        tab: "tools" as TabKey,
      },
      {
        key: "natal",
        camp: "西",
        label: "西洋星盤",
        value: `☉${data.natalChart.sunSign.slice(0, 2)}·☽${data.natalChart.moonSign.slice(0, 2)}·↑${data.natalChart.ascendantSign.slice(0, 2)}`,
        score: summaryMap.get("natalChart")?.avgScore ?? 74,
        tab: "natal" as TabKey,
      },
      {
        key: "hd",
        camp: "西",
        label: "人類圖",
        value: `${data.humanDesign.type} ${data.humanDesign.profile}`,
        score: summaryMap.get("humanDesign")?.avgScore ?? 76,
        tab: "humandesign" as TabKey,
      },
      {
        key: "tarot",
        camp: "西",
        label: "本命塔羅",
        value: `${data.natalTarot.yearCard.roman}.${data.natalTarot.yearCard.name}`,
        score: summaryMap.get("natalTarot")?.avgScore ?? 72,
        tab: "tarot" as TabKey,
      },
      {
        key: "vedic",
        camp: "西",
        label: "印度月宿",
        value: data.vedicNakshatra ? `${data.vedicNakshatra.nameZh}·P${data.vedicNakshatra.pada}` : "27月宿",
        score: summaryMap.get("vedicNakshatra")?.avgScore ?? 73,
        tab: "natal" as TabKey,
      },
      {
        key: "rune",
        camp: "西",
        label: "靈數盧恩",
        value: data.birthRune
          ? `${data.birthRune.rune.glyph} ${data.birthRune.rune.nameZh.split("（")[0]}`
          : `靈數 ${data.numerology?.lifePathNumber ?? "--"}`,
        score: summaryMap.get("numerologyRunes")?.avgScore ?? 74,
        tab: "tarot" as TabKey,
        isRune: true,
      },
    ];
  }, [data, syn.overallScore]);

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

  const phasePillClass =
    syn.currentPhaseTag === "順風擴張期"
      ? "pill-jade"
      : syn.currentPhaseTag === "結構突破期"
      ? "pill-gold"
      : syn.currentPhaseTag === "穩健築底期"
      ? "pill-indigo"
      : "pill-cinnabar";

  const audit = data.crossVerification.consistencyAudit;

  return (
    <div className="space-y-6">
      {/* 1. Grand Imperial Command Hero: Dual-Core Verdict + 6D Radar + 10-System Quick Dock */}
      <section className="antique-frame rounded-2xl p-5 sm:p-6 space-y-5">
        {/* Top Utility & Zero-Conflict Audit Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-8 h-8 rounded-lg seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
              總論
            </span>
            <div>
              <div className="text-[11px] font-bold tracking-widest text-[var(--text-muted)] flex items-center gap-2 flex-wrap">
                <span>
                  十脈合參 · 整體盤勢批示（{data.meta.targetYear} {ap?.ganZhi || ""} 流年卷）
                </span>
                {audit && (
                  <button
                    type="button"
                    onClick={() => onNavigate("cross")}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full pill-jade text-[10px] font-bold cursor-pointer hover:opacity-90"
                    title="檢視跨體系演算法一致性核驗報告"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    {audit.passedCount}/{audit.totalChecks} {audit.status}
                  </button>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                命造：<strong className="text-[var(--text-main)]">{userName}</strong> ｜ {syn.currentDaYunBrief}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 no-print">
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
              個人剖析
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
              onClick={() => window.print()}
              className="text-xs px-2.5 py-1.5 rounded-lg pill-gold font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>

        {/* Hero 2-Column Core */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* Left: Archetype + Poetic Couplet + Live Annual Pulse */}
          <div className="xl:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                  {syn.overallGrade}
                </span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${phasePillClass}`}>
                  {data.meta.targetYear} 盤勢：{syn.currentPhaseTag}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full pill-gold font-mono font-bold">
                  全盤綜合 <AnimatedNumber value={syn.overallScore} />/100
                </span>
                {ap && (
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${
                      ap.annualScore >= 76
                        ? "pill-jade"
                        : ap.annualScore >= 60
                        ? "pill-gold"
                        : "pill-cinnabar"
                    }`}
                  >
                    流年 {ap.ganZhi} · {ap.annualScore}分
                  </span>
                )}
              </div>

              <h2 className="font-serif-editorial text-2xl sm:text-[28px] font-bold tracking-wide leading-snug text-[var(--text-main)]">
                {syn.archetypeTitle}
              </h2>

              {/* Classical Poetic Couplet */}
              <div className="rounded-xl px-4 py-3 surface-elevated border-l-4 border-[var(--accent-cinnabar)] space-y-1">
                <div className="text-[10.5px] tracking-[0.2em] tone-cinnabar font-bold flex items-center justify-between gap-2">
                  <span>典籍判詞 · 命格詩批</span>
                  {ap && <span className="tracking-normal font-sans text-[11px] tone-gold">{ap.ganTenGod} × {ap.zhiTenGod}</span>}
                </div>
                <p className="font-serif-editorial text-base sm:text-lg font-bold tracking-[0.12em] text-[var(--text-main)]">
                  {syn.poeticCouplet[0]}，{syn.poeticCouplet[1]}。
                </p>
              </div>

              <p className="text-sm sm:text-[14.5px] leading-[1.85] text-[var(--text-main)]/92">
                {syn.currentPhaseSummary}
              </p>
            </div>

            {/* East-West 10-System Live Consensus Ribbon */}
            <div className="rounded-xl p-3.5 surface-elevated border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold tone-gold flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5" />
                    <TermExplain term="十脈共振" label="東西十脈即時共識" className="font-bold tone-gold" />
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
                <button
                  type="button"
                  onClick={() => onNavigate("cross")}
                  className="text-[11px] font-bold tone-cinnabar inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                >
                  檢視 6×10 矩陣
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              {/* Dual East vs West Progress Split */}
              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="surface-card rounded-lg px-2.5 py-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">東方五脈均分</span>
                    <span className="font-mono font-extrabold tone-cinnabar">
                      {data.crossVerification.eastAvgScore ?? data.crossVerification.overallResonanceScore}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bar-track overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#9e2a22]"
                      style={{
                        width: `${data.crossVerification.eastAvgScore ?? data.crossVerification.overallResonanceScore}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="surface-card rounded-lg px-2.5 py-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-muted)]">西方全球五脈均分</span>
                    <span className="font-mono font-extrabold tone-indigo">
                      {data.crossVerification.westAvgScore ?? data.crossVerification.overallResonanceScore}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bar-track overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3a5c8f]"
                      style={{
                        width: `${data.crossVerification.westAvgScore ?? data.crossVerification.overallResonanceScore}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 6-Dimension Energy Radar + Interactive Axis Detail */}
          <div className="xl:col-span-5 surface-elevated rounded-2xl p-4 flex flex-col justify-between gap-2.5 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-editorial font-bold text-sm tracking-wider">
                  六維盤勢能量雷達
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  與十脈加權驗證 100% 同步・點選看詳解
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

            <div className="surface-card rounded-xl p-3 space-y-1 text-xs border border-[var(--border-subtle)]/70">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm font-serif-editorial">{activeAxis.label}</span>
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
                  <span className="font-mono font-extrabold tone-cinnabar">{activeAxis.score} 分</span>
                </div>
              </div>
              <p className="text-[var(--text-muted)] leading-relaxed">{activeAxis.reason}</p>
            </div>
          </div>
        </div>

        {/* 10-System Interactive Panorama Dock (East 5 × West 5) */}
        <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span className="font-bold tracking-wider">十脈全息快覽矩陣（點擊任一體系直達專頁詳盤）</span>
            <span className="hidden sm:inline">東方五脈（硃砂標）× 西方全球五脈（靛藍標）</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {tenSystemCards.map((sys) => (
              <button
                key={sys.key}
                type="button"
                onClick={() => (sys.isRune && onOpenRunes ? onOpenRunes() : onNavigate(sys.tab))}
                className="surface-elevated card-interactive rounded-xl px-3 py-2.5 text-left border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] cursor-pointer group active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="flex items-center gap-1 font-bold text-[var(--text-muted)]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        sys.camp === "東" ? "bg-[#a62c22]" : "bg-[#254f7a]"
                      }`}
                    />
                    {sys.label}
                  </span>
                  <span className="font-mono font-bold tone-gold">{sys.score}</span>
                </div>
                <div className="font-serif-editorial text-xs font-bold text-[var(--text-main)] truncate mt-0.5 group-hover:tone-cinnabar">
                  {sys.value}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Classical Books Cross-Canon Synthesis Strip (Directly pulls from 5 Classical DBs!) */}
        {(() => {
          const allStems = data.bazi.pillars.flatMap((p) => [
            p.gan,
            ...(p.hiddenStems || []).map((h) => h.gan),
          ]);
          const qt = auditQiongtongAndDitiansui({
            dayMaster: data.bazi.dayMaster.gan,
            monthBranch: data.bazi.pillars[1]?.zhi || "寅",
            allStemsAndHidden: allStems,
          });
          const zw = matchZiWeiClassicalVerses(data.ziwei.palaces);
          const astroC = analyzeAstroClassics({
            planets: data.natalChart.planets,
            ascendantSign: data.natalChart.ascendantSign,
            ascendantDegree: data.natalChart.ascendantDegree,
          });
          const sunGate = data.humanDesign.personality[0]?.gate;
          const gk = typeof sunGate === "number" ? lookupGeneKey(sunGate) : null;

          return (
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] flex-wrap gap-1.5">
                <span className="font-bold tracking-wider flex items-center gap-1.5 tone-gold">
                  <BookOpen className="w-3.5 h-3.5" />
                  古典典籍原典跨脈核帳（點擊直達專頁或彈窗全覽）
                </span>
                <button
                  type="button"
                  onClick={() => setClassicDossierOpen(true)}
                  className="px-2.5 py-1 rounded-lg pill-gold border border-[var(--accent-gold)]/60 text-[10.5px] font-bold cursor-pointer hover:opacity-90 inline-flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" />
                  彈窗全覽七大古籍批註
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {qt && (
                  <button
                    type="button"
                    onClick={() => onNavigate("bazi")}
                    className="surface-card card-interactive rounded-xl p-3 text-left border border-[var(--border-subtle)] cursor-pointer space-y-1"
                  >
                    <div className="text-[10.5px] font-bold tone-cinnabar flex items-center justify-between gap-1">
                      <span>《窮通寶鑑》×《滴天髓》</span>
                      <span className="px-1.5 py-0.5 rounded pill-gold text-[9.5px]">{qt.grade.split("・")[0]}</span>
                    </div>
                    <div className="text-[13px] font-serif-editorial font-bold text-[var(--text-main)] truncate">
                      {qt.entry.dayMaster}生{qt.entry.monthBranch}月 · 調候「{qt.entry.priorityStems.join("、")}」
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 leading-relaxed">
                      {qt.ditiansui.title} · {qt.entry.climateDiagnosis}
                    </div>
                  </button>
                )}

                {zw.matched[0] && (
                  <button
                    type="button"
                    onClick={() => onNavigate("ziwei")}
                    className="surface-card card-interactive rounded-xl p-3 text-left border border-[var(--border-subtle)] cursor-pointer space-y-1"
                  >
                    <div className="text-[10.5px] font-bold tone-gold flex items-center justify-between gap-1">
                      <span>《紫微全書・骨髓賦》</span>
                      <span className="px-1.5 py-0.5 rounded pill-jade text-[9.5px]">命中 {zw.matched.length} 條</span>
                    </div>
                    <div className="text-[13px] font-serif-editorial font-bold text-[var(--text-main)] truncate">
                      {zw.matched[0].name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 leading-relaxed">
                      「{zw.matched[0].originalVerse}」
                    </div>
                  </button>
                )}

                {astroC.sunDecan && (
                  <button
                    type="button"
                    onClick={() => onNavigate("natal")}
                    className="surface-card card-interactive rounded-xl p-3 text-left border border-[var(--border-subtle)] cursor-pointer space-y-1"
                  >
                    <div className="text-[10.5px] font-bold tone-indigo flex items-center justify-between gap-1">
                      <span>古典 36 旬度 × 恆星</span>
                      {astroC.fixedStarHits[0] && (
                        <span className="px-1.5 py-0.5 rounded pill-indigo text-[9.5px]">
                          ☌ {astroC.fixedStarHits[0].star.nameEn}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] font-serif-editorial font-bold text-[var(--text-main)] truncate">
                      {astroC.sunDecan.signZh}第{astroC.sunDecan.decanNum}旬 · {astroC.sunDecan.titleZh}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 leading-relaxed">
                      塔羅共振：{astroC.sunDecan.tarotCardZh}
                    </div>
                  </button>
                )}

                {gk && (
                  <button
                    type="button"
                    onClick={() => onNavigate("humandesign")}
                    className="surface-card card-interactive rounded-xl p-3 text-left border border-[var(--border-subtle)] cursor-pointer space-y-1"
                  >
                    <div className="text-[10.5px] font-bold tone-jade flex items-center justify-between gap-1">
                      <span>基因天命 64 閘門</span>
                      <span className="px-1.5 py-0.5 rounded pill-jade text-[9.5px]">閘門 {gk.gate} · {gk.hexagramZh}卦</span>
                    </div>
                    <div className="text-[13px] font-serif-editorial font-bold text-[var(--text-main)] truncate">
                      {gk.shadowZh.split("（")[0]} → {gk.giftZh.split("（")[0]} → {gk.siddhiZh.split("（")[0]}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1 leading-relaxed">
                      {gk.upgradePractice}
                    </div>
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </section>

      {/* 1B. Candid & Balanced Executive Verdict (好壞明講・客觀直斷) */}
      {syn.honestVerdict && (
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4 border border-[var(--border-strong)]/65">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold shrink-0">
                直斷
              </span>
              <div>
                <h3 className="font-serif-editorial text-base sm:text-lg font-bold leading-tight">
                  十脈客觀總斷・好壞明講
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  不報喜不報憂，直接攤開這張命盤真正的贏面、真實硬傷與最終結論
                </p>
              </div>
            </div>
            <span className="text-xs px-3 py-1 rounded-full pill-gold font-bold">
              {syn.honestVerdict.stanceLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 text-xs sm:text-[13px]">
            <div className="surface-elevated rounded-xl p-4 border-l-4 border-[#1b664f] space-y-1.5">
              <div className="font-serif-editorial font-bold text-sm tone-jade flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                明牌優勢（真正好在哪裡）
              </div>
              <p className="leading-[1.8] text-[var(--text-main)]/93">
                {syn.honestVerdict.brightSide}
              </p>
            </div>

            <div className="surface-elevated rounded-xl p-4 border-l-4 border-[#a62c22] space-y-1.5">
              <div className="font-serif-editorial font-bold text-sm tone-cinnabar flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                結構硬傷（必須正視的短板與代價）
              </div>
              <p className="leading-[1.8] text-[var(--text-main)]/93">
                {syn.honestVerdict.hardTruth}
              </p>
            </div>
          </div>

          <div className="antique-frame rounded-xl px-4 py-3 text-xs sm:text-[13.5px] leading-[1.8] font-medium text-[var(--text-main)]">
            <strong className="font-serif-editorial font-extrabold tone-cinnabar mr-1.5">
              ▸ 最終定論：
            </strong>
            {syn.honestVerdict.decisiveConclusion.replace(/^最終總斷：/, "")}
          </div>
        </section>
      )}

      {/* Lunar / Unknown-Time Notices */}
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

      {/* 2. Overview 4-Tab Master Command Bar with Framer Motion Sliding Pill */}
      <nav
        aria-label="全盤總論四大視角切換"
        className="surface-card rounded-2xl p-1.5 border border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-1.5"
      >
        {OVERVIEW_TABS.map((t) => {
          const isActive = overviewTab === t.key;
          const IconComp =
            t.icon === "flame"
              ? Flame
              : t.icon === "book"
              ? BookOpen
              : t.icon === "crown"
              ? Crown
              : Compass;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setOverviewTab(t.key)}
              className={`relative rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isActive ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="overview-studio-tab"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-xl surface-elevated border border-[var(--accent-cinnabar)]/70 shadow-sm"
                />
              )}
              <div className="relative z-10 flex items-center gap-2">
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? "tone-cinnabar" : "opacity-65"}`} />
                <div className="min-w-0">
                  <div className="font-serif-editorial text-xs sm:text-sm font-bold truncate">{t.label}</div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate hidden sm:block">{t.sub}</div>
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* 3. Animated 4-Tab Content Stage */}
      <AnimatePresence mode="wait">
        {/* TAB 1: Annual 10-System Panorama & Interactive 12-Month Pulse */}
        {overviewTab === "annual" && (
          <motion.div
            key="ov-annual"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {ap && (
              <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold tracking-wider tone-cinnabar flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" />
                      十脈專屬流年司令台 · 八字太歲 × 紫微四化 × 歲運靈數飛星合參
                    </div>
                    <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-[var(--text-main)]">
                      {ap.annualThemeTitle}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-2.5 py-1 rounded-full pill-gold font-bold">
                      納音：{ap.naYin}
                    </span>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-mono font-bold ${
                        ap.annualScore >= 76
                          ? "pill-jade"
                          : ap.annualScore >= 60
                          ? "pill-gold"
                          : "pill-cinnabar"
                      }`}
                    >
                      流年評分 {ap.annualScore} / 100
                    </span>
                  </div>
                </div>

                {/* Annual Verdict Highlight */}
                <div className="surface-elevated rounded-xl p-4 border-l-4 border-[var(--accent-gold)] text-xs sm:text-[13.5px] leading-[1.85] text-[var(--text-main)]/94">
                  {ap.annualVerdict}
                </div>

                {/* 6-System Target-Year Synchronized Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-[var(--text-muted)]">道教太歲星君</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          ap.taiSuiTypes.length > 0 ? "pill-cinnabar" : "pill-jade"
                        }`}
                      >
                        {ap.taiSuiStatus}
                      </span>
                    </div>
                    <div className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      {ap.taiSuiGeneral}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {ap.taiSuiTypes.length > 0
                        ? `引動：${ap.taiSuiTypes.join("・")}`
                        : "今年無犯太歲刑沖，氣場安穩"}
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-[var(--text-muted)]">紫微流年命宮</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                          ap.ziweiPressureScore >= 65 ? "pill-cinnabar" : "pill-jade"
                        }`}
                      >
                        壓力 {ap.ziweiPressureScore}/100
                      </span>
                    </div>
                    <div className="font-serif-editorial font-bold text-sm tone-gold">
                      流年走入【{ap.ziweiYearlyPalace}】
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {ap.ziweiYearlyMutagens.length > 0
                        ? ap.ziweiYearlyMutagens.slice(0, 2).join(" ｜ ")
                        : "四化平穩過渡"}
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-[var(--text-muted)]">希臘歲運 × 流年靈數</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                        {ap.personalYearNumber ? `靈數 ${ap.personalYearNumber} 號` : "歲運主軸"}
                      </span>
                    </div>
                    <div className="font-serif-editorial font-bold text-sm tone-indigo">
                      {ap.profectionHouse
                        ? `第 ${ap.profectionHouse} 宮・主星 ${ap.profectionTimeLord}`
                        : ap.personalYearTheme || "年度週期推進"}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {ap.personalYearTheme ? `${ap.personalYearTheme} · ` : ""}
                      {ap.tarotYearCard ? `塔羅：${ap.tarotYearCard}` : ap.profectionTheme || ""}
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)] sm:col-span-2 lg:col-span-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tone-gold">
                        九宮飛星流年空間佈局：{ap.flyingStarCenter}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {ap.topProsperityDir && (
                          <span className="px-2 py-0.5 rounded-full pill-jade font-bold">
                            當旺方：{ap.topProsperityDir.split("（")[0]}
                          </span>
                        )}
                        {ap.topWealthDir && (
                          <span className="px-2 py-0.5 rounded-full pill-gold font-bold">
                            財位：{ap.topWealthDir.split("（")[0]}
                          </span>
                        )}
                        {ap.avoidFiveYellowDir && (
                          <span className="px-2 py-0.5 rounded-full pill-cinnabar font-bold">
                            避五黃：{ap.avoidFiveYellowDir.split("（")[0]}
                          </span>
                        )}
                      </div>
                    </div>
                    {ap.natalTriggers.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[var(--border-subtle)]/70">
                        <span className="text-[10.5px] font-bold text-[var(--text-muted)]">原局流年互動：</span>
                        {ap.natalTriggers.slice(0, 3).map((tr, i) => (
                          <span
                            key={i}
                            className="text-[10.5px] px-2 py-0.5 rounded-md surface-card border border-[var(--border-subtle)] text-[var(--text-main)]"
                          >
                            {tr}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Interactive Recharts 12-Month Rhythm Chart (Click any month bar for unique Ten-God strategy!) */}
                {monthlyRhythm.length === 12 && (
                  <div className="surface-elevated rounded-2xl p-4 space-y-3 border border-[var(--border-subtle)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                          <CalendarRange className="w-4 h-4 tone-cinnabar" />
                          {ap.year} 年五虎遁月・十二流月能量脈動（點擊任一月份柱狀看當月專屬打法）
                        </h4>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          松石綠＝旺運衝刺（≥78）、古金色＝穩步積累、硃砂紅＝宜守控險（≤58），與八字及個人剖析 100% 同源
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate("bazi")}
                        className="text-[11px] font-bold tone-jade hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        前往八字流月詳盤 <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="w-full h-[180px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={monthlyRhythm.map((m, idx) => ({
                            idx,
                            name: m.monthName,
                            ganZhi: m.ganZhi,
                            tenGod: m.ganTenGod,
                            score: m.score,
                            fav: m.favorability,
                          }))}
                          margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: "var(--text-main)", fontSize: 10.5, fontWeight: 600 }}
                          />
                          <YAxis domain={[35, 100]} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const r = payload[0].payload;
                              return (
                                <div className="surface-card rounded-xl px-3 py-2 border border-[var(--border-strong)] shadow-lg text-xs">
                                  <div className="font-serif-editorial font-bold">
                                    {r.name} · {r.ganZhi}（{r.tenGod}）
                                  </div>
                                  <div className="font-mono font-extrabold tone-cinnabar mt-0.5">
                                    {r.score} 分 · {r.fav}
                                  </div>
                                </div>
                              );
                            }}
                          />
                          <Bar
                            dataKey="score"
                            radius={[6, 6, 0, 0]}
                            onClick={(_barData, index) => {
                              if (typeof index === "number") setModalMonthIdx(index);
                            }}
                            className="cursor-pointer"
                          >
                            {monthlyRhythm.map((m, idx) => {
                              const fill =
                                m.score >= 78 ? "#1b664f" : m.score <= 58 ? "#a62c22" : "#9a6c16";
                              return (
                                <Cell
                                  key={m.monthName}
                                  fill={fill}
                                  fillOpacity={idx === modalMonthIdx ? 1 : 0.82}
                                  stroke={idx === modalMonthIdx ? "var(--text-main)" : "none"}
                                  strokeWidth={idx === modalMonthIdx ? 1.5 : 0}
                                />
                              );
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Peak Windows vs Caution Windows */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="surface-elevated rounded-xl p-4 space-y-2 border-l-4 border-[#1b664f]">
                    <div className="font-serif-editorial font-bold text-sm tone-jade flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {ap.year} 三大黃金衝刺月（高勝率出手窗）
                    </div>
                    <div className="space-y-1.5">
                      {ap.peakMonths.map((pm) => (
                        <div key={pm.monthName} className="surface-card rounded-lg px-3 py-2 space-y-0.5">
                          <div className="flex items-center justify-between font-bold">
                            <span>
                              {pm.monthName} · {pm.ganZhi}（{pm.ganTenGod}）
                            </span>
                            <span className="font-mono tone-jade">{pm.score} 分</span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{pm.tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-4 space-y-2 border-l-4 border-[#a62c22]">
                    <div className="font-serif-editorial font-bold text-sm tone-cinnabar flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      {ap.year} 須守成控險月（嚴防衝動與波動）
                    </div>
                    <div className="space-y-1.5">
                      {ap.cautionMonths.map((cm) => (
                        <div key={cm.monthName} className="surface-card rounded-lg px-3 py-2 space-y-0.5">
                          <div className="flex items-center justify-between font-bold">
                            <span>
                              {cm.monthName} · {cm.ganZhi}（{cm.ganTenGod}）
                            </span>
                            <span className="font-mono tone-cinnabar">{cm.score} 分</span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{cm.tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Daily XiaoLiuRen Pulse + Instant Divination Shortcuts */}
            <section className="antique-frame rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold tone-indigo">
                    今日小六壬微觀速占 · {data.dailyFortune.lunarDateText}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-extrabold ${
                      data.dailyFortune.score >= 80
                        ? "pill-jade"
                        : data.dailyFortune.score >= 60
                        ? "pill-gold"
                        : "pill-cinnabar"
                    }`}
                  >
                    {data.dailyFortune.palace} · {data.dailyFortune.luckLevel}（{data.dailyFortune.score}分）
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
                  {data.dailyFortune.meaning} <strong className="tone-gold">{data.dailyFortune.dailyActionTip}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                <button
                  type="button"
                  onClick={() => onNavigate("kline")}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
                >
                  <Layers className="w-3 h-3 tone-gold" />
                  45年運勢K線
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("tools")}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
                >
                  <Orbit className="w-3 h-3 tone-indigo" />
                  合盤 / 7日擇吉
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("tarot")}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3 tone-cinnabar" />
                  偉特塔羅
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("liuyao")}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg surface-elevated font-semibold hover:border-[var(--border-strong)] cursor-pointer flex items-center gap-1"
                >
                  <Fingerprint className="w-3 h-3 tone-jade" />
                  六爻梅花
                </button>
              </div>
            </section>
          </motion.div>
        )}

        {/* TAB 2: Four Master Chapters Split Reader + SWOT Strategic Matrix */}
        {overviewTab === "chapters" && (
          <motion.div
            key="ov-chapters"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Clean 2×2 Master Chapter Cards -> Instant Editorial Reader Popup! */}
            <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 tone-cinnabar" />
                    大師四章 · 十脈合參完整批示
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    點擊任一章節即以沉浸式彈出視窗閱讀全文（支援視窗內直接切換上一章／下一章，免上下滑動）。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {syn.chapters.map((ch, idx) => (
                  <button
                    key={ch.numeral}
                    type="button"
                    onClick={() => setModalChapterIdx(idx)}
                    className="w-full text-left surface-elevated rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between cursor-pointer border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:shadow-sm transition-all active:scale-[0.99] group"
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
                            <h4 className="font-serif-editorial text-base font-bold text-[var(--text-main)] truncate group-hover:tone-cinnabar">
                              {ch.title}
                            </h4>
                          </div>
                        </div>
                        <span className="text-[10.5px] px-2.5 py-1 rounded-full surface-card border border-[var(--border-subtle)] font-bold tone-gold shrink-0 inline-flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          詳解 ↗
                        </span>
                      </div>
                      <p className="text-xs font-bold tone-cinnabar leading-relaxed line-clamp-2">
                        {ch.headline}
                      </p>
                      {(ch.brightSide || ch.hardTruth) && (
                        <div className="space-y-1 text-[11px] leading-relaxed">
                          {ch.brightSide && (
                            <div className="flex items-start gap-1.5 text-[var(--text-main)]/90 line-clamp-1">
                              <span className="px-1.5 py-0.2 rounded pill-jade font-bold text-[10px] shrink-0">好</span>
                              <span className="truncate">{ch.brightSide}</span>
                            </div>
                          )}
                          {ch.hardTruth && (
                            <div className="flex items-start gap-1.5 text-[var(--text-muted)] line-clamp-1">
                              <span className="px-1.5 py-0.2 rounded pill-cinnabar font-bold text-[10px] shrink-0">壞</span>
                              <span className="truncate">{ch.hardTruth}</span>
                            </div>
                          )}
                        </div>
                      )}
                      <p className="text-xs text-[var(--text-main)]/88 font-medium leading-relaxed line-clamp-2">
                        {ch.keyTakeaway}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]/70">
                      {ch.sources.slice(0, 4).map((src) => (
                        <span
                          key={src}
                          className="text-[10px] px-2 py-0.5 rounded-md pill-gold font-medium"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* SWOT Strategic Matrix: Core Strengths vs Risk Guardrails */}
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
          </motion.div>
        )}

        {/* TAB 3: 3-Year Unique Strategic Roadmap + Monthly-Synced 4-Season Calendar + Wealth Matrix */}
        {overviewTab === "strategy" && syn.proStrategicDossier && (
          <motion.div
            key="ov-strategy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <PaywallGate
              tier={tier}
              feature="pro_strategic_dossier"
              title="解鎖「未來三年獨立戰略藍圖 × 流月同步四季攻守曆 × 財官矩陣」"
              description="逐年精算干支十神、靈數流年、希臘歲運與九宮飛星，把未來 36 個月拆解為零重複的具體攻守節奏。"
              bullets={[
                `未來三年演進（${data.meta.targetYear}–${data.meta.targetYear + 2}）：逐年獨立干支十神、太歲沖合、靈數與歲運攻守`,
                `${data.meta.targetYear} 四季攻守曆：100% 同步十二流月五虎遁月均分，精準鎖定最強月與風控月`,
                "財官四象限攻防矩陣＋重大決策四步協議＋十脈分歧調停心法",
              ]}
              onUpgradeClick={onUpgradeClick}
            >
              <div className="antique-frame rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                  <div>
                    <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
                      <Crown className="w-4 h-4 tone-gold" />
                      尊榮全卷・未來三年戰略藍圖 × 四季攻守曆 × 財官矩陣
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      每一年度均依專屬干支十神、原局沖合、靈數、希臘歲運與九宮飛星獨立推演。
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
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
                        onClick={() => setStrategySubTab(k)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          strategySubTab === k
                            ? "btn-imperial shadow-xs"
                            : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                {strategySubTab === "roadmap" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {syn.proStrategicDossier.threeYearRoadmap.map((yr) => (
                      <div
                        key={yr.year}
                        className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)] flex flex-col justify-between"
                      >
                        <div className="space-y-2.5">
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
                            <span className="font-mono font-bold tone-gold">指數 {yr.kClose}</span>
                          </div>
                          <div className="h-1.5 rounded-full bar-track overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${yr.kClose}%`,
                                backgroundColor:
                                  yr.kClose >= 74 ? "#1b664f" : yr.kClose >= 58 ? "#9a6c16" : "#a62c22",
                              }}
                            />
                          </div>
                          {yr.annualSignals && yr.annualSignals.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {yr.annualSignals.map((sig) => (
                                <span
                                  key={sig}
                                  className="text-[10px] px-1.5 py-0.5 rounded surface-card border border-[var(--border-subtle)] font-semibold text-[var(--text-muted)]"
                                >
                                  {sig}
                                </span>
                              ))}
                            </div>
                          )}
                          <p className="text-xs leading-relaxed text-[var(--text-main)]/94">
                            {yr.actionFocus}
                          </p>
                        </div>
                        {yr.riskWatch && (
                          <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] leading-relaxed">
                            {yr.riskWatch}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {strategySubTab === "quarters" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                        {q.monthGanZhis && q.monthGanZhis.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {q.monthGanZhis.map((mgz) => (
                              <span
                                key={mgz}
                                className="text-[9.5px] px-1.5 py-0.5 rounded surface-card font-mono text-[var(--text-muted)]"
                              >
                                {mgz}
                              </span>
                            ))}
                          </div>
                        )}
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

                {strategySubTab === "wealth" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-4 border-[#1b664f]">
                      <div className="font-bold tone-jade">① 主財源變現引擎</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">
                        {syn.proStrategicDossier.wealthRiskMatrix.incomeEngine}
                      </p>
                    </div>
                    <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-4 border-[#9a6c16]">
                      <div className="font-bold tone-gold">② 最高勝率倍增槓桿</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">
                        {syn.proStrategicDossier.wealthRiskMatrix.leveragePoint}
                      </p>
                    </div>
                    <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-4 border-[#a62c22]">
                      <div className="font-bold tone-cinnabar">③ 潛在漏財與盲點破口</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">
                        {syn.proStrategicDossier.wealthRiskMatrix.leakageRisk}
                      </p>
                    </div>
                    <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-4 border-[#254f7a]">
                      <div className="font-bold tone-indigo">④ 忌神與高壓防禦底線</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">
                        {syn.proStrategicDossier.wealthRiskMatrix.defenseFloor}
                      </p>
                    </div>
                  </div>
                )}

                {strategySubTab === "protocol" && (
                  <div className="space-y-3">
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
                    <div className="rounded-xl p-3.5 surface-card border border-[var(--border-strong)]/60 text-xs leading-relaxed">
                      <strong className="tone-gold">✦ 十脈分歧調停心法：</strong>
                      {syn.proStrategicDossier.divergenceArbitration}
                    </div>
                  </div>
                )}
              </div>
            </PaywallGate>
          </motion.div>
        )}

        {/* TAB 4: Year-Specific 4-Domain Action Playbook + Lucky Blueprint + Inline East-vs-West Bar Chart */}
        {overviewTab === "playbook" && (
          <motion.div
            key="ov-playbook"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Annual Four-Domain Strategic Playbook */}
            <section className="surface-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-editorial text-base sm:text-lg font-bold tracking-wider">
                    {data.meta.targetYear}（{ap?.ganZhi || ""}）四大領域・專屬實戰行動清單
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    結合今年流年十神、旺守月份與原廠設定，轉化為直接可執行的「宜 / 忌」準則。
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-lg pill-gold font-semibold">
                  喜用：{syn.luckyElementsGuide.xiYong.join("、")} ｜ 忌神：{syn.luckyElementsGuide.jiShen.join("、")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {syn.actionPlaybook.map((item) => (
                  <div
                    key={item.domain}
                    className="surface-elevated rounded-xl p-4 flex flex-col justify-between gap-3 border border-[var(--border-subtle)]"
                  >
                    <div className="space-y-2.5">
                      <div className="font-serif-editorial font-bold text-sm pb-2 border-b border-[var(--border-subtle)] flex items-center justify-between">
                        <span>{item.domain}</span>
                        <span className="text-[10px] font-sans px-2 py-0.5 rounded-full pill-gold font-semibold">
                          {data.meta.targetYear} 實戰綱領
                        </span>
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
                      {item.weeklyHabit && (
                        <div className="surface-card rounded-lg px-3 py-2 text-[11.5px] leading-relaxed border border-[var(--border-subtle)]">
                          <strong className="tone-jade">▸ 每週微習慣：</strong>
                          {item.weeklyHabit}
                        </div>
                      )}
                      {item.decisionTrigger && (
                        <div className="surface-card rounded-lg px-3 py-2 text-[11.5px] leading-relaxed border border-[var(--border-subtle)]">
                          <strong className="tone-gold">▸ 觸發訊號線：</strong>
                          {item.decisionTrigger}
                        </div>
                      )}
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)] font-serif-editorial text-xs font-bold tone-gold">
                      「{item.mantra}」
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Lucky Elements Visual Swatch + Inline East-vs-West 6D Comparison Chart */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 surface-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="font-serif-editorial font-bold text-base flex items-center gap-1.5 tone-gold">
                  <Compass className="w-4 h-4" />
                  個人五行開運色票與決策心法
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {syn.luckyElementsGuide.xiYong.map((el) => (
                    <span
                      key={el}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold ${EL_SWATCH[el].pill}`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/60"
                        style={{ backgroundColor: EL_SWATCH[el].hex }}
                      />
                      補【{el}】· {EL_SWATCH[el].label}
                    </span>
                  ))}
                  <span className="text-[11px] text-[var(--text-muted)]">
                    忌神：{syn.luckyElementsGuide.jiShen.join("、")}
                  </span>
                </div>
                <div className="space-y-1.5 leading-relaxed">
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
                </div>
                {data.natalTarot && (
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
                    <span>
                      <strong className="tone-cinnabar">本命靈魂牌：</strong>
                      {data.natalTarot.soulCard.roman}. {data.natalTarot.soulCard.name}（流年：{data.natalTarot.yearCard.roman}. {data.natalTarot.yearCard.name}）
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate("tarot")}
                      className="text-[11px] font-bold tone-cinnabar hover:underline cursor-pointer"
                    >
                      塔羅抽牌 →
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 surface-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="font-serif-editorial font-bold text-base flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 tone-cinnabar" />
                    東西十脈・六維共振對比圖
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("cross")}
                    className="text-[11px] px-2.5 py-1 rounded-lg btn-imperial font-bold cursor-pointer"
                  >
                    6×10 熱力矩陣 →
                  </button>
                </div>
                <div className="w-full h-[215px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={eastWestChartData} margin={{ top: 6, right: 8, left: -20, bottom: 2 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                      <XAxis dataKey="name" tick={{ fill: "var(--text-main)", fontSize: 11, fontWeight: 600 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const row = payload[0].payload as (typeof eastWestChartData)[number];
                          return (
                            <div className="surface-card rounded-xl px-3 py-2 border border-[var(--border-strong)] shadow-lg text-xs space-y-0.5">
                              <div className="font-serif-editorial font-bold">{row.fullName}</div>
                              <div className="tone-cinnabar font-mono font-bold">東方五脈：{row.東方五脈} 分</div>
                              <div className="tone-indigo font-mono font-bold">西方五脈：{row.西方五脈} 分</div>
                            </div>
                          );
                        }}
                      />
                      <Bar dataKey="東方五脈" fill="#9e2a22" radius={[5, 5, 0, 0]} animationDuration={600} />
                      <Bar dataKey="西方五脈" fill="#3a5c8f" radius={[5, 5, 0, 0]} animationDuration={680} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4 text-[10.5px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#9e2a22]" />
                    東方五脈（八字・紫微・姓名・奇門・風水）
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#3a5c8f]" />
                    西方五脈（星盤・人類圖・塔羅・月宿・盧恩）
                  </span>
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 1: Overview 12-Month Bar Detail Popup (Prev/Next Navigation) */}
      <AppDialog
        open={modalMonth !== null}
        onOpenChange={(o) => {
          if (!o) setModalMonthIdx(null);
        }}
        title={
          modalMonth
            ? `${ap?.year || data.meta.targetYear} 年 ${modalMonth.monthName} · ${modalMonth.ganZhi}（${modalMonth.ganTenGod}）`
            : "流月能量詳解"
        }
        description={
          modalMonth ? `${modalMonth.solarApprox} · 地支屬${modalMonth.element} · ${modalMonth.favorability}` : undefined
        }
        icon={<CalendarRange className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
        footer={
          modalMonthIdx !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setModalMonthIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + monthlyRhythm.length) % monthlyRhythm.length
                  )
                }
                className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一月
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {modalMonthIdx + 1} / {monthlyRhythm.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setModalMonthIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % monthlyRhythm.length
                  )
                }
                className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一月
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        }
      >
        {modalMonth && (
          <MonthlyDetailModalBody
            item={{
              ganZhi: modalMonth.ganZhi,
              ganTenGod: modalMonth.ganTenGod,
              zhiTenGod: modalMonth.zhiTenGod,
              element: modalMonth.element,
              score: modalMonth.score,
              levelLabel: modalMonth.favorability,
              levelTone:
                modalMonth.favorability === "旺運"
                  ? "jade"
                  : modalMonth.favorability === "宜守"
                  ? "cinnabar"
                  : "gold",
              subHeader: `節氣區間：${modalMonth.solarApprox}`,
              structureTag: modalMonth.structureTag,
              shenShaTags: modalMonth.shenShaTags,
              natalTriggers: modalMonth.natalTriggers,
              monthlyFlyingStar: modalMonth.monthlyFlyingStar,
              personalMonthNum: modalMonth.personalMonthNum,
              domainScores: modalMonth.domainScores,
              doActions: modalMonth.doActions,
              avoidActions: modalMonth.avoidActions,
              luckyElementTip: modalMonth.luckyElementTip,
              tip: modalMonth.tip,
            }}
          />
        )}
      </AppDialog>

      {/* Modal 2: Master 4-Chapter Full Editorial Reader Popup (Prev/Next Navigation) */}
      <AppDialog
        open={modalChapter !== null}
        onOpenChange={(o) => {
          if (!o) setModalChapterIdx(null);
        }}
        title={modalChapter ? `第${modalChapter.numeral}章 · ${modalChapter.title}` : "大師章節批示"}
        description={modalChapter?.subtitle}
        icon={<BookOpen className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
        footer={
          modalChapterIdx !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setModalChapterIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + syn.chapters.length) % syn.chapters.length
                  )
                }
                className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一章
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                第 {modalChapterIdx + 1} 章 / 共 {syn.chapters.length} 章
              </span>
              <button
                type="button"
                onClick={() =>
                  setModalChapterIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % syn.chapters.length
                  )
                }
                className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一章
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        }
      >
        {modalChapter && (
          <div className="p-5 space-y-4">
            <div className="text-xs sm:text-sm font-bold tone-cinnabar bg-[var(--accent-cinnabar-bg)] px-4 py-3 rounded-xl leading-relaxed">
              {modalChapter.headline}
            </div>
            <p className="text-sm sm:text-[15px] leading-[1.95] text-[var(--text-main)]/94">
              {modalChapter.body}
            </p>
            {(modalChapter.brightSide || modalChapter.hardTruth) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                {modalChapter.brightSide && (
                  <div className="surface-elevated rounded-xl p-3 border-l-4 border-[#1b664f] space-y-1">
                    <div className="font-bold tone-jade">✦ 優勢明牌（好）</div>
                    <p className="text-[var(--text-main)]/92">{modalChapter.brightSide}</p>
                  </div>
                )}
                {modalChapter.hardTruth && (
                  <div className="surface-elevated rounded-xl p-3 border-l-4 border-[#a62c22] space-y-1">
                    <div className="font-bold tone-cinnabar">⚠ 結構硬傷（壞）</div>
                    <p className="text-[var(--text-main)]/92">{modalChapter.hardTruth}</p>
                  </div>
                )}
              </div>
            )}
            <div className="rounded-xl p-3.5 surface-elevated text-xs sm:text-[13px] leading-relaxed border-l-4 border-[var(--accent-gold)]">
              <strong className="tone-gold">▸ 核心結論：</strong>
              {modalChapter.keyTakeaway}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {modalChapter.sources.map((src) => (
                <span key={src} className="text-[10.5px] px-2.5 py-0.5 rounded-md pill-gold font-medium">
                  {src}
                </span>
              ))}
            </div>
          </div>
        )}
      </AppDialog>

      {/* Modal 3: Seven Classical Books Cross-Canon Dossier Popup (Zero-scroll luxury reader!) */}
      <AppDialog
        open={classicDossierOpen}
        onOpenChange={setClassicDossierOpen}
        title={`${userName} · 東西七大古典典籍實盤核帳總覽`}
        description="橫跨《窮通寶鑑》《三命通會》《滴天髓》《紫微全書》《Picatrix 旬度恆星》《吠陀 BPHS 120年大運》與《基因天命 64 閘門》"
        icon={<BookOpen className="w-4 h-4" />}
        maxWidthClass="sm:max-w-3xl"
      >
        {(() => {
          const allStems = data.bazi.pillars.flatMap((p) => [
            p.gan,
            ...(p.hiddenStems || []).map((h) => h.gan),
          ]);
          const qt = auditQiongtongAndDitiansui({
            dayMaster: data.bazi.dayMaster.gan,
            monthBranch: data.bazi.pillars[1]?.zhi || "寅",
            allStemsAndHidden: allStems,
          });
          const sm = lookupSanmingRishi(
            data.bazi.dayMaster.gan,
            data.bazi.pillars[3]?.zhi || "午",
          );
          const zw = matchZiWeiClassicalVerses(data.ziwei.palaces);
          const astroC = analyzeAstroClassics({
            planets: data.natalChart.planets,
            ascendantSign: data.natalChart.ascendantSign,
            ascendantDegree: data.natalChart.ascendantDegree,
          });
          const targetYr = new Date().getFullYear();
          const dasha = data.vedicNakshatra
            ? calculateVimshottariTimeline({
                siderealMoonDeg: data.vedicNakshatra.siderealMoonDeg,
                birthYear: targetYr - (data.annualProfection?.age ?? 30),
                targetYear: targetYr,
              })
            : null;
          const sunGate = data.humanDesign.personality[0]?.gate;
          const gk = typeof sunGate === "number" ? lookupGeneKey(sunGate) : null;

          return (
            <div className="p-4 sm:p-5 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {qt && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--accent-gold)]/30">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-editorial font-extrabold tone-cinnabar">
                        1. 《窮通寶鑑》120 調候 · {qt.entry.dayMaster}生{qt.entry.monthBranch}月
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">{qt.grade.split("・")[0]}</span>
                    </div>
                    <p className="italic text-[var(--text-main)]">「{qt.entry.classicalQuote}」</p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{qt.verdict}</p>
                  </div>
                )}

                {sm && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-editorial font-extrabold tone-gold">
                        2. 《三命通會》論日時 · {sm.classicalPattern}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-jade font-bold">{sm.tier}</span>
                    </div>
                    <p className="italic text-[var(--text-main)]">「{sm.classicalQuote}」</p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{sm.lateLifeSummary}</p>
                  </div>
                )}

                {qt && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                    <span className="font-serif-editorial font-extrabold tone-indigo block">
                      3. 《滴天髓・天干》· {qt.ditiansui.stem}{qt.ditiansui.element}「{qt.ditiansui.title}」
                    </span>
                    <p className="italic text-[var(--text-main)]">「{qt.ditiansui.originalVerse}」</p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{qt.ditiansui.careerTalent}</p>
                  </div>
                )}

                {zw.matched[0] && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-editorial font-extrabold tone-cinnabar">
                        4. 《紫微全書・骨髓賦》· {zw.matched[0].name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">共命中 {zw.matched.length} 條</span>
                    </div>
                    <p className="italic text-[var(--text-main)]">「{zw.matched[0].originalVerse}」</p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{zw.matched[0].modernAdvice}</p>
                  </div>
                )}

                {astroC.sunDecan && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                    <span className="font-serif-editorial font-extrabold tone-indigo block">
                      5. 古典 36 旬度 × 《Picatrix》恆星 · {astroC.sunDecan.signZh}第{astroC.sunDecan.decanNum}旬
                    </span>
                    <p className="text-[var(--text-main)] font-semibold">
                      {astroC.sunDecan.titleZh}（塔羅共振：{astroC.sunDecan.tarotCardZh}）
                      {astroC.fixedStarHits[0]
                        ? ` ｜ 恆星合相：${astroC.fixedStarHits[0].planetName} ☌ ${astroC.fixedStarHits[0].star.nameZh}`
                        : ""}
                    </p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{astroC.sunDecan.modernTrait}</p>
                  </div>
                )}

                {dasha && (
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
                    <span className="font-serif-editorial font-extrabold tone-jade block">
                      6. 印度吠陀《BPHS》120 年大運 · {dasha.currentMahadasha.planet.nameZh}大運
                    </span>
                    <p className="text-[var(--text-main)] font-semibold">
                      當下行運：{dasha.currentMahadasha.startAge}–{dasha.currentMahadasha.endAge} 歲（小運：{dasha.currentAntardashaPlanet.nameZh}）
                    </p>
                    <p className="text-[var(--text-muted)] leading-relaxed">{dasha.currentMahadasha.planet.careerWealth}</p>
                  </div>
                )}
              </div>

              {gk && (
                <div className="surface-card rounded-xl p-3.5 border border-[var(--accent-jade)]/40 space-y-1">
                  <div className="font-serif-editorial font-extrabold tone-jade">
                    7. 人類圖 × 基因天命（第 {gk.gate} 閘門 · {gk.hexagramZh}卦）：{gk.shadowZh.split("（")[0]} → {gk.giftZh.split("（")[0]} → {gk.siddhiZh.split("（")[0]}
                  </div>
                  <p className="text-[var(--text-muted)] leading-relaxed">{gk.upgradePractice}</p>
                </div>
              )}
            </div>
          );
        })()}
      </AppDialog>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import type {
  AuspiciousDayItem,
  BirthInput,
  CompatibilityResult,
  CrossSystemKey,
  CrossSystemVote,
  CrossVerificationItem,
  FengShuiAnnualPalace,
  UnifiedAnalysisResponse,
} from "@/lib/types";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { AppDialog } from "@/components/common/AppDialog";
import { FengShuiLuopan } from "@/components/panels/FengShuiLuopan";
import { QimenStudioPanel } from "@/components/panels/QimenStudioPanel";
import { AlertTriangle, Calendar, CheckCircle2, Compass, Download, Grid3X3, HeartHandshake, Scale, Sparkles } from "lucide-react";

function ResonanceDualRingGauge({
  resonance,
  eastWestSync,
}: {
  resonance: number;
  eastWestSync: number;
}) {
  const outerR = 46;
  const innerR = 34;
  const outerC = 2 * Math.PI * outerR;
  const innerC = 2 * Math.PI * innerR;
  const outerOff = outerC * (1 - Math.max(0, Math.min(100, resonance)) / 100);
  const innerOff = innerC * (1 - Math.max(0, Math.min(100, eastWestSync)) / 100);

  return (
    <div className="relative w-[124px] h-[124px] shrink-0 mx-auto">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90 select-none" role="img" aria-label="十脈雙環共振羅盤">
        {/* Outer Track */}
        <circle cx="60" cy="60" r={outerR} fill="none" stroke="var(--bg-track)" strokeWidth="7" />
        {/* Inner Track */}
        <circle cx="60" cy="60" r={innerR} fill="none" stroke="var(--bg-track)" strokeWidth="5.5" />
        {/* Outer Animated Arc: Overall Resonance */}
        <circle
          cx="60"
          cy="60"
          r={outerR}
          fill="none"
          stroke="var(--accent-gold)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={outerC}
          strokeDashoffset={outerOff}
          className="animate-gauge-draw"
        />
        {/* Inner Animated Arc: East-West Sync */}
        <circle
          cx="60"
          cy="60"
          r={innerR}
          fill="none"
          stroke="var(--accent-jade)"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={innerC}
          strokeDashoffset={innerOff}
          className="animate-gauge-draw"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <div className="text-[9.5px] text-[var(--text-muted)] font-semibold">綜合共振</div>
        <div className="text-xl font-mono font-extrabold tone-gold leading-none mt-0.5">
          {resonance}
        </div>
        <div className="text-[9px] tone-jade font-mono font-bold mt-0.5">
          同頻 {eastWestSync}%
        </div>
      </div>
    </div>
  );
}

function DimensionCard({ item }: { item: CrossVerificationItem }) {
  const wScore = item.weightedScore ?? item.confidence;
  const agree = item.agreementRate ?? item.confidence;
  const ewClass =
    item.eastWestStatus === "東西同頻"
      ? "pill-jade"
      : item.eastWestStatus === "東西分歧"
      ? "pill-cinnabar"
      : "pill-indigo";

  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3 card-interactive">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h4 className="font-serif-editorial font-bold text-base">{item.dimension}</h4>
          {item.eastWestStatus && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${ewClass}`}>
              {item.eastWestStatus}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
              item.signalType === "強共識信號"
                ? "pill-jade"
                : item.signalType === "矛盾信號"
                ? "pill-cinnabar"
                : "pill-ochre"
            }`}
          >
            {item.signalType}
          </span>
          <span className="text-xs font-mono font-extrabold tone-gold">{item.confidence}%</span>
        </div>
      </div>

      {/* Weighted Score & East vs West Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>
            十脈加權均分 <strong className="font-mono text-[var(--text-main)]">{wScore}</strong> · 共識一致率{" "}
            <strong className="font-mono tone-jade">{agree}%</strong>
          </span>
          {item.eastAvg !== undefined && item.westAvg !== undefined && (
            <span className="font-mono text-[10.5px]">
              東 {item.eastAvg} / 西 {item.westAvg}
            </span>
          )}
        </div>
        <div className="h-2 rounded-full bar-track overflow-hidden">
          <div
            className="h-full rounded-full animate-bar-reveal"
            style={{
              width: `${wScore}%`,
              background:
                item.signalType === "強共識信號"
                  ? "linear-gradient(90deg, var(--accent-jade), var(--accent-gold))"
                  : item.signalType === "矛盾信號"
                  ? "linear-gradient(90deg, var(--accent-cinnabar), var(--accent-ochre))"
                  : "linear-gradient(90deg, var(--accent-gold), var(--accent-cyan))",
            }}
          />
        </div>
      </div>

      <p className="text-sm leading-relaxed">{item.consensusVerdict}</p>

      <div className="text-[11px] px-3 py-2 rounded-lg pill-ochre leading-relaxed flex items-start gap-1.5">
        <Scale className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <strong>{item.counterEvidence}</strong>
      </div>

      {/* Per-System Polarity Votes / Evidences */}
      <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
        {(item.votes && item.votes.length > 0 ? item.votes : null)
          ? item.votes!.map((v, idx) => (
              <div key={`${v.systemKey}-${idx}`} className="surface-elevated rounded-lg px-3 py-2 text-xs flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[var(--accent-gold)]">{v.system}</span>
                    <span className="text-[9.5px] px-1.5 py-0.2 rounded surface-card text-[var(--text-muted)] font-mono">
                      權重 {v.weight}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${
                        v.polarity === "利好"
                          ? "pill-jade"
                          : v.polarity === "警示"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {v.polarity} {v.score}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">{v.basis}</span>
                  </div>
                </div>
                <span className="opacity-92 leading-relaxed">{v.finding}</span>
              </div>
            ))
          : item.evidences.map((ev, idx) => (
              <div key={idx} className="surface-elevated rounded-lg px-3 py-2 text-xs flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--accent-gold)]">{ev.system}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{ev.basis}</span>
                </div>
                <span className="opacity-90">{ev.finding}</span>
              </div>
            ))}
      </div>
    </div>
  );
}

const MATRIX_SYSTEMS: { key: CrossSystemKey; short: string; camp: "東" | "西" }[] = [
  { key: "bazi", short: "八字", camp: "東" },
  { key: "ziwei", short: "紫微", camp: "東" },
  { key: "nameology", short: "姓名", camp: "東" },
  { key: "qimen", short: "奇門", camp: "東" },
  { key: "fengShui", short: "風水", camp: "東" },
  { key: "natalChart", short: "星盤", camp: "西" },
  { key: "humanDesign", short: "人類圖", camp: "西" },
  { key: "natalTarot", short: "塔羅", camp: "西" },
  { key: "vedicNakshatra", short: "月宿", camp: "西" },
  { key: "numerologyRunes", short: "靈數盧恩", camp: "西" },
];

export function CrossVerificationPanel({
  data,
  tier,
  onUpgradeClick,
}: {
  data: UnifiedAnalysisResponse;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const cv = data.crossVerification;
  const canExport = hasFeatureAccess(tier, "json_export");
  const [signalFilter, setSignalFilter] = useState<"all" | "strong" | "divergent">("all");
  const [selectedCell, setSelectedCell] = useState<{
    dimension: string;
    vote: CrossSystemVote;
  } | null>(null);

  const downloadFullJson = () => {
    if (!canExport) {
      onUpgradeClick();
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-cross-verification-${data.meta.targetYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredDims = cv.dimensions.filter((d) => {
    if (signalFilter === "strong") return d.signalType === "強共識信號";
    if (signalFilter === "divergent") return d.signalType === "矛盾信號";
    return true;
  });

  const freeDimensions = filteredDims.slice(0, 3);
  const proDimensions = filteredDims.slice(3);
  const eastAvg = cv.eastAvgScore ?? cv.overallResonanceScore;
  const westAvg = cv.westAvgScore ?? cv.overallResonanceScore;
  const syncScore = cv.eastWestSyncScore ?? cv.overallResonanceScore;

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="東西十脈加權交叉驗證與分歧權衡如何運作？"
        summary="單一命理斷語只是假設；本站讓【東方五脈（八字・紫微・姓名・奇門・玄空風水）× 西方全球五脈（星盤希臘歲運・人類圖・塔羅・印度27月宿・靈數北歐盧恩）】在六大人生維度獨立投票，並依出生時辰精準度動態調權與客觀分歧權衡。"
        details={[
          "若勾選「不確定出生時辰」，系統會自動調降對時辰敏感的紫微／奇門權重，並拉高八字三柱、星盤日月、人類圖與靈魂牌比重，同步標示排盤精準係數。",
          "「強共識信號（松石綠）」代表超過 60% 加權票數方向一致且分歧度低；「矛盾信號（硃砂紅）」則代表不同體系同時存在 >= 25% 利好與 >= 25% 警示，誠實揭露機會與風險並存。",
          "點擊下方「6 × 10 投票熱力矩陣」任一格，即可即時查看該體系在該維度的精準判語與典籍依據。",
        ]}
      />

      {/* Lunar Conversion or Unknown Time Helpful Notices */}
      {(data.meta.calendarConvertedFrom || data.meta.unknownTimeNotice) && (
        <div className="surface-elevated rounded-xl p-3 text-xs space-y-1 border border-[var(--border-strong)]">
          {data.meta.calendarConvertedFrom && (
            <div className="flex items-start gap-1.5">
              <Calendar className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
              <span>
                <strong className="tone-gold">農曆自動換算：</strong>
                {data.meta.calendarConvertedFrom}
              </span>
            </div>
          )}
          {data.meta.unknownTimeNotice && (
            <div className="tone-ochre font-semibold flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{data.meta.unknownTimeNotice}</span>
            </div>
          )}
        </div>
      )}

      {/* Executive Resonance Compass + East vs West Balance */}
      <div className="antique-frame rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-3 flex flex-col items-center justify-center gap-2">
            <ResonanceDualRingGauge resonance={cv.overallResonanceScore} eastWestSync={syncScore} />
            {cv.precisionIndex !== undefined && (
              <span className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${cv.precisionIndex >= 90 ? "pill-jade" : "pill-ochre"}`}>
                排盤精準係數 {cv.precisionIndex}%
              </span>
            )}
            {cv.consistencyAudit && (
              <span className="text-[10px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                一致性檢核 {cv.consistencyAudit.passedCount}/{cv.consistencyAudit.totalChecks} {cv.consistencyAudit.status}
              </span>
            )}
          </div>

          <div className="lg:col-span-9 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-bold tone-gold flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  東西十脈加權交叉驗證總覽（{data.meta.targetYear} 流年・六維全景）
                </div>
                <p className="text-sm leading-relaxed">{cv.executiveSummary}</p>
              </div>
              <button
                type="button"
                onClick={downloadFullJson}
                className="text-xs px-3.5 py-2 rounded-xl pill-gold font-bold flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                {canExport ? "匯出全體系 JSON" : "Pro 匯出 JSON"}
              </button>
            </div>

            {/* East vs West Comparison Bar */}
            <div className="surface-elevated rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold flex-wrap gap-1">
                <span className="tone-cinnabar">東方五脈均分（八字・紫微・姓名・奇門・風水）：{eastAvg}</span>
                <span className="tone-indigo">西方全球五脈均分（星盤・人類圖・塔羅・月宿・靈數盧恩）：{westAvg}</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden flex bar-track">
                <div
                  className="h-full bg-gradient-to-r from-[#a62c22] to-[#c99a49] animate-bar-reveal"
                  style={{ width: `${Math.round((eastAvg / Math.max(1, eastAvg + westAvg)) * 100)}%` }}
                />
                <div className="h-full bg-gradient-to-r from-[#254f7a] to-[#1b664f] flex-1" />
              </div>
              {cv.precisionNote && (
                <div className="text-[11px] text-[var(--text-muted)]">{cv.precisionNote}</div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="surface-elevated rounded-xl p-2.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">強共識維度</div>
                <div className="text-lg sm:text-xl font-mono font-extrabold tone-jade mt-0.5">
                  {cv.strongSignalsCount} / {cv.dimensions.length}
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-2.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">東西同步率</div>
                <div className="text-lg sm:text-xl font-mono font-extrabold tone-gold mt-0.5">
                  {syncScore}%
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-2.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">矛盾分歧維度</div>
                <div className="text-lg sm:text-xl font-mono font-extrabold tone-cinnabar mt-0.5">
                  {cv.divergentSignalsCount} 項
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7-System Compact Summary Strip */}
        {cv.systemSummaries && cv.systemSummaries.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="text-[11px] font-bold text-[var(--text-muted)]">
              東西十脈獨立推演權重與綜合評分一覽（東方五脈 × 西方及跨文化五脈）
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {cv.systemSummaries.map((sys) => (
                <div
                  key={sys.systemKey}
                  className="surface-elevated rounded-xl p-2.5 space-y-1 border border-[var(--border-subtle)] min-w-0"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={`font-bold ${sys.camp === "東方" ? "tone-cinnabar" : "tone-indigo"}`}>
                      {sys.camp} · {sys.weightPct}%
                    </span>
                    <span className="font-mono font-extrabold tone-gold">{sys.avgScore}</span>
                  </div>
                  <div className="font-serif-editorial font-bold text-xs truncate">{sys.name}</div>
                  <span
                    className={`inline-block text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${
                      sys.tone === "偏吉順勢"
                        ? "pill-jade"
                        : sys.tone === "須防張力"
                        ? "pill-cinnabar"
                        : "pill-gold"
                    }`}
                  >
                    {sys.tone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Cross-System Zero-Conflict Consistency Audit Strip */}
        {cv.consistencyAudit && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
              <span className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 tone-jade" />
                全站跨體系演算法零衝突檢核（{cv.consistencyAudit.passedCount}/{cv.consistencyAudit.totalChecks} {cv.consistencyAudit.status}）
              </span>
              <span className="text-[10.5px] text-[var(--text-muted)]">
                即時自動驗證八字・五行・姓名・紫微・星盤與流月單一口徑
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {cv.consistencyAudit.checks.map((chk) => (
                <div
                  key={chk.key}
                  className="surface-elevated rounded-xl px-3 py-2 text-[11px] space-y-0.5 border border-[var(--border-subtle)]/70"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-bold text-[var(--text-main)] truncate">{chk.label}</span>
                    <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold shrink-0 ${chk.passed ? "pill-jade" : "pill-cinnabar"}`}>
                      {chk.passed ? "通過" : "已校準"}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[var(--text-muted)] leading-snug">{chk.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* v8.0 Smart Arbitration Executive Dashboard */}
      {cv.smartArbitration && (
        <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-serif-editorial font-extrabold text-sm sm:text-base flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 tone-cinnabar" />
              十脈分歧權衡與年度行動姿態
            </div>
            <span
              className={`text-xs px-3 py-1 rounded-full font-extrabold ${
                cv.smartArbitration.overallActionPosture === "積極擴張進攻"
                  ? "pill-jade"
                  : cv.smartArbitration.overallActionPosture === "防禦控險蓄勢"
                  ? "pill-cinnabar"
                  : "pill-gold"
              }`}
            >
              建議姿態：{cv.smartArbitration.overallActionPosture}
            </span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl px-3.5 py-2.5 text-[var(--text-main)]/95">
            {cv.smartArbitration.postureReason}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-jade)] space-y-1">
              <div className="font-bold tone-jade">
                ✦ 全盤最強共識主戰場：{cv.smartArbitration.topSynergyDimension}
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/90">
                {cv.smartArbitration.topSynergySummary}
              </p>
            </div>
            <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-cinnabar)] space-y-1">
              <div className="font-bold tone-cinnabar flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                全盤最須防範盲點維度：{cv.smartArbitration.topBlindSpotDimension}
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/90">
                {cv.smartArbitration.topBlindSpotSummary}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
            <span>動態權重狀態：{cv.smartArbitration.adaptiveWeightSummary}</span>
            <span className="font-semibold tone-gold">
              ▸ 實戰用法：優先壓注「最強共識」維度，在「盲點維度」預先設定書面停損與覆核機制
            </span>
          </div>
        </section>
      )}

      {/* Interactive 6 x 10 Cross-System Voting Heatmap Matrix */}
      <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 tone-gold" />
              六維 × 十脈投票共振熱力矩陣（點擊任一格查溯源）
            </h4>
            <p className="text-[11px] text-[var(--text-muted)]">
              綠格＝利好（≥68）／金格＝中性（53–67）／紅格＝警示（≤52）／橫槓＝此維度不重複採計
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSignalFilter("all")}
              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${signalFilter === "all" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"}`}
            >
              全部 ({cv.dimensions.length})
            </button>
            <button
              type="button"
              onClick={() => setSignalFilter("strong")}
              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${signalFilter === "strong" ? "pill-jade" : "surface-elevated text-[var(--text-muted)]"}`}
            >
              強共識 ({cv.strongSignalsCount})
            </button>
            <button
              type="button"
              onClick={() => setSignalFilter("divergent")}
              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${signalFilter === "divergent" ? "pill-cinnabar" : "surface-elevated text-[var(--text-muted)]"}`}
            >
              矛盾 ({cv.divergentSignalsCount})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 px-1 pb-1">
          <table className="w-full min-w-[540px] border-separate border-spacing-1 text-center text-xs">
            <thead>
              <tr>
                <th className="text-left px-2 py-1.5 text-[11px] text-[var(--text-muted)] font-bold">維度</th>
                {MATRIX_SYSTEMS.map((ms) => (
                  <th key={ms.key} className="px-1.5 py-1.5 text-[11px] font-bold">
                    <span className={ms.camp === "東" ? "tone-cinnabar" : "tone-indigo"}>{ms.short}</span>
                  </th>
                ))}
                <th className="px-2 py-1.5 text-[11px] font-bold tone-gold">加權總分</th>
              </tr>
            </thead>
            <tbody>
              {cv.dimensions.map((dim) => (
                <tr key={`mx-${dim.dimension}`}>
                  <td className="text-left px-2 py-1.5 font-serif-editorial font-bold text-xs whitespace-nowrap">
                    {dim.dimension}
                  </td>
                  {MATRIX_SYSTEMS.map((ms) => {
                    const vote = dim.votes?.find((v) => v.systemKey === ms.key);
                    const isSel =
                      selectedCell?.dimension === dim.dimension &&
                      selectedCell?.vote.systemKey === ms.key;
                    if (!vote) {
                      return (
                        <td key={ms.key} className="px-1 py-1.5 rounded-lg surface-elevated/40 text-[10px] text-[var(--text-muted)]/50">
                          —
                        </td>
                      );
                    }
                    const cellCls =
                      vote.polarity === "利好"
                        ? "pill-jade"
                        : vote.polarity === "警示"
                        ? "pill-cinnabar"
                        : "pill-gold";
                    return (
                      <td key={ms.key} className="p-0">
                        <button
                          type="button"
                          onClick={() => setSelectedCell({ dimension: dim.dimension, vote })}
                          className={`w-full py-1.5 px-1 rounded-lg font-mono font-bold text-[11px] cursor-pointer transition-transform active:scale-95 ${cellCls} ${
                            isSel ? "ring-2 ring-[var(--accent-cinnabar)] scale-[1.03]" : "hover:opacity-90"
                          }`}
                          title={`${dim.dimension} · ${vote.system}：${vote.finding}`}
                        >
                          {vote.score}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 rounded-lg surface-elevated font-mono font-extrabold text-xs tone-gold">
                    {dim.weightedScore ?? dim.confidence}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6×10 Heatmap Matrix Cell Detail Popup Modal (Zero Scroll!) */}
      <AppDialog
        open={selectedCell !== null}
        onOpenChange={(o) => {
          if (!o) setSelectedCell(null);
        }}
        title={
          selectedCell
            ? `${selectedCell.dimension} × ${selectedCell.vote.system}`
            : "十脈交叉驗證單格詳解"
        }
        description={
          selectedCell
            ? `${selectedCell.vote.camp}陣營 · 權重 ${selectedCell.vote.weight}% · 依據：${selectedCell.vote.basis}`
            : undefined
        }
        icon={<Scale className="w-4 h-4" />}
        maxWidthClass="sm:max-w-lg"
      >
        {selectedCell && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 surface-elevated rounded-2xl p-4 border border-[var(--border-subtle)]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      selectedCell.vote.polarity === "利好"
                        ? "pill-jade"
                        : selectedCell.vote.polarity === "警示"
                        ? "pill-cinnabar"
                        : "pill-gold"
                    }`}
                  >
                    {selectedCell.vote.polarity}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                    {selectedCell.vote.camp}五脈 · 配權 {selectedCell.vote.weight}%
                  </span>
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  判準依據：{selectedCell.vote.basis}
                </div>
              </div>
              <div className="text-center surface-card rounded-xl px-4 py-2 shrink-0 border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">體系評分</div>
                <div className="text-2xl font-mono font-extrabold tone-cinnabar leading-none mt-0.5">
                  {selectedCell.vote.score}
                </div>
              </div>
            </div>

            <div className="surface-elevated rounded-xl p-4 border-l-4 border-[var(--accent-gold)] space-y-1.5">
              <div className="text-xs font-bold tone-gold">此體系在【{selectedCell.dimension}】維度之獨立判語</div>
              <p className="text-sm leading-[1.85] text-[var(--text-main)]/94">{selectedCell.vote.finding}</p>
            </div>
          </div>
        )}
      </AppDialog>

      {/* Free Preview: First 3 Core Dimensions */}
      {filteredDims.length === 0 ? (
        <div className="surface-card rounded-2xl p-6 text-center text-sm text-[var(--text-muted)]">
          目前篩選條件下無對應維度（代表該類別信號為 0 項），請切換回「全部」檢視完整六維解析。
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {freeDimensions.map((item) => (
              <DimensionCard key={item.dimension} item={item} />
            ))}
          </div>

          {proDimensions.length > 0 && (
            <PaywallGate
              tier={tier}
              feature="cross_full_dimensions"
              title="解鎖其餘深度維度「十脈完整加權溯源」"
              description="上方 6 × 10 共振熱力矩陣與前三大維度已開放免費檢視，升級 Pro 即可展開剩餘維度的完整典籍反證與行動建議。"
              bullets={[
                "壓力健康：《窮通寶典》× 紫微流年壓力 × 星盤相位負荷 × 人類圖非我警示",
                "流年轉折：運勢 K 線 × 紫微四化 × 塔羅年度牌 × 奇門值使四維共判",
                "天賦決策：八字格局 × 紫微命宮 × 星盤三巨頭 × 人類圖權威 × 靈魂牌",
              ]}
              onUpgradeClick={onUpgradeClick}
            >
              <div className="space-y-4">
                {data.masterSynthesis.proStrategicDossier?.divergenceArbitration && (
                  <div className="antique-frame rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-1">
                    <div className="font-serif-editorial font-bold tone-cinnabar flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 tone-gold" />
                      Pro 尊榮深析：十脈分歧調停與高勝率執行心法
                    </div>
                    <p className="text-[var(--text-main)]/95">
                      {data.masterSynthesis.proStrategicDossier.divergenceArbitration}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {proDimensions.map((item) => (
                    <DimensionCard key={item.dimension} item={item} />
                  ))}
                </div>
              </div>
            </PaywallGate>
          )}
        </>
      )}

      {/* Integrated Skills Attribution */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] font-semibold">東西多脈與二十套開源命理引擎已同步校驗：</span>
        {data.meta.integratedSkills.map((sk) => (
          <span key={sk} className="px-2.5 py-1 rounded-lg surface-elevated flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 tone-jade shrink-0" />
            {sk}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CompatAndTimingPanel({
  primaryInput,
  data,
  tier,
  onUpgradeClick,
}: {
  primaryInput: BirthInput;
  data: UnifiedAnalysisResponse;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const [partnerDate, setPartnerDate] = useState("1994-05-18");
  const [partnerTime, setPartnerTime] = useState("10:30");
  const [partnerGender, setPartnerGender] = useState<"male" | "female">(
    primaryInput.gender === "male" ? "female" : "male"
  );
  const [compat, setCompat] = useState<CompatibilityResult | null>(null);
  const [timingDays, setTimingDays] = useState<AuspiciousDayItem[] | null>(null);
  const [loadingCompat, setLoadingCompat] = useState(false);
  const [loadingTiming, setLoadingTiming] = useState(false);
  const [toolsSubTab, setToolsSubTab] = useState<"luopan" | "qimen_studio" | "compat_timing">("luopan");
  const fengShui = data.fengShui;
  const defaultProsperityDir: FengShuiAnnualPalace["direction"] =
    fengShui?.palaces.find((p) => p.starNumber === 9)?.direction || "東南";
  const [selectedPalaceDir, setSelectedPalaceDir] = useState<FengShuiAnnualPalace["direction"]>(
    defaultProsperityDir
  );

  useEffect(() => {
    const saved = readStorage<{ date: string; time: string; gender: "male" | "female" } | null>(
      STORAGE_KEYS.COMPAT_PARTNER,
      null
    );
    if (saved?.date && saved?.time) {
      setPartnerDate(saved.date);
      setPartnerTime(saved.time);
      setPartnerGender(saved.gender === "male" ? "male" : "female");
    }
  }, []);

  const updatePartner = (next: { date?: string; time?: string; gender?: "male" | "female" }) => {
    const d = next.date ?? partnerDate;
    const t = next.time ?? partnerTime;
    const g = next.gender ?? partnerGender;
    if (next.date !== undefined) setPartnerDate(d);
    if (next.time !== undefined) setPartnerTime(t);
    if (next.gender !== undefined) setPartnerGender(g);
    writeStorage(STORAGE_KEYS.COMPAT_PARTNER, { date: d, time: t, gender: g });
  };

  const runCompat = async () => {
    setLoadingCompat(true);
    try {
      const res = await fetch("/api/compat-timing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "compatibility",
          personA: primaryInput,
          personB: {
            date: partnerDate,
            time: partnerTime,
            gender: partnerGender,
            longitude: primaryInput.longitude,
            timezoneOffset: primaryInput.timezoneOffset,
          },
        }),
      });
      if (res.ok) setCompat(await res.json());
    } finally {
      setLoadingCompat(false);
    }
  };

  const runTiming = async () => {
    setLoadingTiming(true);
    try {
      const res = await fetch("/api/compat-timing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "timing",
          startDate: new Date().toISOString().slice(0, 10),
          xiYong: data.bazi.dayMaster.xiYong,
          jiShen: data.bazi.dayMaster.jiShen,
          days: 7,
        }),
      });
      if (res.ok) {
        const j = await res.json();
        setTimingDays(j.days);
      }
    } finally {
      setLoadingTiming(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Clean 3-Tab Pill Switcher: Luopan × Qimen Nine-Palace Studio × Compat/Timing */}
      <div className="inline-flex flex-wrap p-1 rounded-xl surface-card border border-[var(--border-subtle)] gap-1 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setToolsSubTab("luopan")}
          className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            toolsSubTab === "luopan"
              ? "btn-imperial shadow-xs"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Compass className="w-3.5 h-3.5 shrink-0" />
          實景八卦奇門羅盤
        </button>
        <button
          type="button"
          onClick={() => setToolsSubTab("qimen_studio")}
          className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            toolsSubTab === "qimen_studio"
              ? "btn-imperial shadow-xs"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Grid3X3 className="w-3.5 h-3.5 shrink-0" />
          奇門遁甲九宮占決
        </button>
        <button
          type="button"
          onClick={() => setToolsSubTab("compat_timing")}
          className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            toolsSubTab === "compat_timing"
              ? "btn-imperial shadow-xs"
              : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
          八字合盤 × 7日擇吉
        </button>
      </div>

      {toolsSubTab === "luopan" ? (
        <div className="space-y-4 animate-tab-enter">
          {/* Unified Minimalist Luopan × Qimen × 12-Shichen Command Card */}
          {fengShui && (
            <section className="surface-card rounded-3xl p-4 sm:p-6">
              <FengShuiLuopan
                fengShui={fengShui}
                selectedDirection={selectedPalaceDir}
                onSelectDirection={setSelectedPalaceDir}
                xiYong={data.bazi.dayMaster.xiYong}
                jiShen={data.bazi.dayMaster.jiShen}
              />
            </section>
          )}

          {/* Quiet Collapsible Birth-Hour Qimen Reference Strip with Quick Link to Full 9-Palace Workbench */}
          <details className="surface-card rounded-2xl px-4 py-3 text-xs group">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)]">
              <span className="flex items-center gap-2 min-w-0">
                <Compass className="w-3.5 h-3.5 tone-gold shrink-0" />
                <span className="truncate">
                  原局出生時家奇門：{data.qimen.dunType}{data.qimen.juNumber}局 · 值使{data.qimen.zhiShiDoor.split("（")[0]} · 本命利方 {data.qimen.auspiciousDirection}
                </span>
              </span>
              <span className="text-[10.5px] tone-gold shrink-0 group-open:hidden">詳解</span>
              <span className="text-[10.5px] tone-gold shrink-0 hidden group-open:inline">收合</span>
            </summary>
            <div className="mt-2.5 pt-2.5 border-t border-[var(--border-subtle)] space-y-2">
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                {data.qimen.strategyNote}
              </p>
              <button
                type="button"
                onClick={() => setToolsSubTab("qimen_studio")}
                className="px-3 py-1.5 rounded-lg pill-indigo text-[11px] font-bold cursor-pointer hover:opacity-90"
              >
                開啟完整奇門遁甲九宮占決盤（主客生剋・擊刑門迫・81剋應）→
              </button>
            </div>
          </details>
        </div>
      ) : toolsSubTab === "qimen_studio" ? (
        <div className="animate-tab-enter">
          <QimenStudioPanel bazi={data.bazi} />
        </div>
      ) : (
        <div className="space-y-5 animate-tab-enter">
          <InfoExplainer
            title="雙人八字合盤配對與未來 7 日個人化擇吉指南"
            summary="將你的八字喜用神用來評估伴侶／商業合夥人的五行互補度，並挑出未來 7 天最適合簽約、發表與行動的專屬吉日吉時。"
            details={[
              "雙人合盤不只看感情，也非常適合檢視創業合夥人：若對方最旺五行正好補益你的喜用神，合作往往事半功倍。",
              "個人化擇日擇時會把你的八字喜用神權重疊加在建除十二神與黃曆宜忌上，算出專屬於你的每日吉凶分與吉時。",
            ]}
          />

          {/* Western Astro Snapshot */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
              西洋占星流年速覽
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg pill-gold font-bold">
                太陽 {data.western.sunSign}（{data.western.sunElement}·{data.western.modality}）
              </span>
              <span className="px-2.5 py-1 rounded-lg surface-elevated">上升 {data.western.ascendantApprox}</span>
            </div>
            <p className="text-sm">{data.western.keyTrait}</p>
            <p className="text-xs text-[var(--text-muted)]">{data.western.transitNote}</p>
          </div>

          {/* Pro Commercial Gate: Dual Compatibility & Personalized 7-Day Timing */}
      <PaywallGate
        tier={tier}
        feature="compat_and_timing"
        title="解鎖「雙人八字合盤配對」與「未來 7 日專屬擇吉」"
        description="計算伴侶或商業合夥人的五行互補與日柱合沖，並依你的專屬喜用神挑出本週最佳簽約、發表與行動吉日吉時。"
        bullets={[
          "雙人五行互補評分＋天干五合／地支六合六沖完整分析",
          "依你專屬喜用神（" + data.bazi.dayMaster.xiYong.join("、") + "）加權計算每日吉凶分數",
          "自動標出每日 3 個最適合你的專屬行動吉時段",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="space-y-5">
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[var(--accent-gold)]" />
              雙人八字合盤配對（感情／事業合夥）
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">對象出生日期（陽曆）</label>
                <input
                  type="date"
                  value={partnerDate}
                  onChange={(e) => updatePartner({ date: e.target.value })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">出生時間</label>
                <input
                  type="time"
                  value={partnerTime}
                  onChange={(e) => updatePartner({ time: e.target.value })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">對象性別</label>
                <select
                  value={partnerGender}
                  onChange={(e) => updatePartner({ gender: e.target.value as "male" | "female" })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                >
                  <option value="female">女命（坤造）</option>
                  <option value="male">男命（乾造）</option>
                </select>
              </div>
              <button
                type="button"
                onClick={runCompat}
                disabled={loadingCompat}
                className="py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm cursor-pointer disabled:opacity-50"
              >
                {loadingCompat ? "合盤運算中..." : "計算雙人合盤"}
              </button>
            </div>

            {compat && (
              <div className="surface-elevated rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-bold">
                    合盤總評：<span className="text-2xl tone-gold">{compat.score}</span> 分 ·{" "}
                    <span className="tone-jade">{compat.grade}</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    五行互補 {compat.elementComplementScore} 分｜日柱契合 {compat.pillarHarmonyScore} 分
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="surface-card rounded-lg p-3 space-y-1">
                    <div className="font-bold tone-jade">共振亮點</div>
                    {compat.highlights.map((h, i) => (
                      <p key={i}>• {h}</p>
                    ))}
                  </div>
                  <div className="surface-card rounded-lg p-3 space-y-1">
                    <div className="font-bold tone-ochre">磨合提醒</div>
                    {compat.cautions.map((c, i) => (
                      <p key={i}>• {c}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[var(--accent-gold)]" />
                  未來七日個人化擇日擇時（喜用神：{data.bazi.dayMaster.xiYong.join("、")}）
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  結合老黃曆建除十二神、宜忌與個人八字喜忌自動評分，挑出最適合簽約、上線與重要決策的吉日吉時。
                </p>
              </div>
              <button
                type="button"
                onClick={runTiming}
                disabled={loadingTiming}
                className="py-2 px-4 rounded-xl btn-imperial font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                {loadingTiming ? "排算中..." : "生成未來 7 日擇吉表"}
              </button>
            </div>

            {timingDays && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {timingDays.map((d) => (
                  <div key={d.date} className="surface-elevated rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {d.date} ({d.weekday})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          d.personalTag === "上吉日"
                            ? "pill-jade"
                            : d.personalTag === "宜低調"
                            ? "pill-cinnabar"
                            : "pill-gold"
                        }`}
                      >
                        {d.personalTag} · {d.personalScore}
                      </span>
                    </div>
                    <div className="text-[var(--text-muted)]">
                      農曆 {d.lunarDate}｜{d.dayGanZhi}({d.dayElement}) · {d.jianChu}
                    </div>
                    <div>
                      <span className="tone-jade font-semibold">宜：</span>
                      {d.yi.join("、")}
                    </div>
                    <div className="text-[var(--text-muted)]">
                      <span className="tone-cinnabar font-semibold">忌：</span>
                      {d.ji.join("、")}
                    </div>
                    <div className="pt-1.5 border-t border-[var(--border-subtle)] text-[11px]">
                      <span className="text-[var(--accent-gold)] font-semibold">個人吉時：</span>
                      {d.bestHours.join(" / ")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </PaywallGate>
        </div>
      )}
    </div>
  );
}

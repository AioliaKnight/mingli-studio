"use client";

import React, { useState } from "react";
import type {
  AuspiciousDayItem,
  BirthInput,
  CompatibilityResult,
  UnifiedAnalysisResponse,
} from "@/lib/types";
import { Calendar, CheckCircle2, Compass, Download, HeartHandshake, Scale, Sparkles } from "lucide-react";

export function CrossVerificationPanel({ data }: { data: UnifiedAnalysisResponse }) {
  const cv = data.crossVerification;

  const downloadFullJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-cross-verification-${data.meta.targetYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Executive Resonance Summary */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-bold text-[var(--accent-gold)] flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              多維命理跨體系交叉驗證總覽 · weizeW/mingli-skills
            </div>
            <p className="text-sm leading-relaxed">{cv.executiveSummary}</p>
          </div>
          <button
            type="button"
            onClick={downloadFullJson}
            className="text-xs px-3.5 py-2 rounded-xl bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            匯出全體系溯源 JSON
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-xs text-[var(--text-muted)]">跨體系共振度</div>
            <div className="text-2xl font-extrabold text-[var(--accent-gold)] mt-1">
              {cv.overallResonanceScore}
              <span className="text-xs font-normal opacity-70">/100</span>
            </div>
          </div>
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-xs text-[var(--text-muted)]">強共識信號</div>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">{cv.strongSignalsCount} 項</div>
          </div>
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-xs text-[var(--text-muted)]">矛盾分歧信號</div>
            <div className="text-2xl font-extrabold text-amber-400 mt-1">{cv.divergentSignalsCount} 項</div>
          </div>
        </div>
      </div>

      {/* 5 Dimensions Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cv.dimensions.map((item) => (
          <div key={item.dimension} className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base">{item.dimension}</h4>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    item.signalType === "強共識信號"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : item.signalType === "矛盾信號"
                      ? "bg-rose-500/20 text-rose-400"
                      : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {item.signalType}
                </span>
                <span className="text-xs font-mono font-bold opacity-80">{item.confidence}%</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed">{item.consensusVerdict}</p>

            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              {item.evidences.map((ev, idx) => (
                <div key={idx} className="surface-elevated rounded-lg px-3 py-2 text-xs flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--accent-gold)]">{ev.system}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{ev.basis}</span>
                  </div>
                  <span className="opacity-90">{ev.finding}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Integrated Skills Attribution */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] font-semibold">本報告已整合五大開源 Skill 框架：</span>
        {data.meta.integratedSkills.map((sk) => (
          <span key={sk} className="px-2.5 py-1 rounded-lg surface-elevated flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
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
}: {
  primaryInput: BirthInput;
  data: UnifiedAnalysisResponse;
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
    <div className="space-y-6">
      {/* Western Astro & Qimen Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-5 space-y-2.5">
          <h4 className="font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            西洋占星速覽
          </h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-bold">
              太陽 {data.western.sunSign}（{data.western.sunElement}·{data.western.modality}）
            </span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">上升 {data.western.ascendantApprox}</span>
          </div>
          <p className="text-sm">{data.western.keyTrait}</p>
          <p className="text-xs text-[var(--text-muted)]">{data.western.transitNote}</p>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-2.5">
          <h4 className="font-bold flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--accent-gold)]" />
            奇門遁甲排局策略
          </h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-bold">
              {data.qimen.dunType} {data.qimen.juNumber} 局
            </span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">值符：{data.qimen.zhiFuStar}</span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">值使：{data.qimen.zhiShiDoor}</span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">利方：{data.qimen.auspiciousDirection}</span>
          </div>
          <p className="text-sm">{data.qimen.strategyNote}</p>
        </div>
      </div>

      {/* Dual BaZi Compatibility */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <h4 className="font-bold flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-[var(--accent-gold)]" />
          雙人八字合盤配對（感情／事業合夥）
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">對象出生日期（陽曆）</label>
            <input
              type="date"
              value={partnerDate}
              onChange={(e) => setPartnerDate(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">出生時間</label>
            <input
              type="time"
              value={partnerTime}
              onChange={(e) => setPartnerTime(e.target.value)}
              className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-muted)]">對象性別</label>
            <select
              value={partnerGender}
              onChange={(e) => setPartnerGender(e.target.value as "male" | "female")}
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
            className="py-2.5 px-4 rounded-xl bg-[var(--accent-gold)] text-black font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            {loadingCompat ? "合盤運算中..." : "計算雙人合盤"}
          </button>
        </div>

        {compat && (
          <div className="surface-elevated rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-base font-bold">
                合盤總評：<span className="text-2xl text-[var(--accent-gold)]">{compat.score}</span> 分 ·{" "}
                <span className="text-emerald-400">{compat.grade}</span>
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                五行互補 {compat.elementComplementScore} 分｜日柱契合 {compat.pillarHarmonyScore} 分
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="surface-card rounded-lg p-3 space-y-1">
                <div className="font-bold text-emerald-400">共振亮點</div>
                {compat.highlights.map((h, i) => (
                  <p key={i}>• {h}</p>
                ))}
              </div>
              <div className="surface-card rounded-lg p-3 space-y-1">
                <div className="font-bold text-amber-400">磨合提醒</div>
                {compat.cautions.map((c, i) => (
                  <p key={i}>• {c}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 7-Day Personalized Auspicious Timing */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--accent-gold)]" />
              未來七日個人化擇日擇時（依你喜用神【{data.bazi.dayMaster.xiYong.join("、")}】加權）
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              結合老黃曆建除十二神、宜忌與個人八字喜忌自動評分，挑出最適合簽約、上線與重要決策的吉日吉時。
            </p>
          </div>
          <button
            type="button"
            onClick={runTiming}
            disabled={loadingTiming}
            className="py-2 px-4 rounded-xl bg-[var(--accent-gold)] text-black font-bold text-xs cursor-pointer disabled:opacity-50"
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
                        ? "bg-emerald-500/20 text-emerald-400"
                        : d.personalTag === "宜低調"
                        ? "bg-rose-500/20 text-rose-400"
                        : "bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]"
                    }`}
                  >
                    {d.personalTag} · {d.personalScore}
                  </span>
                </div>
                <div className="text-[var(--text-muted)]">
                  農曆 {d.lunarDate}｜{d.dayGanZhi}({d.dayElement}) · {d.jianChu}
                </div>
                <div>
                  <span className="text-emerald-400 font-semibold">宜：</span>
                  {d.yi.join("、")}
                </div>
                <div className="text-[var(--text-muted)]">
                  <span className="text-rose-400 font-semibold">忌：</span>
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
  );
}

"use client";

import React from "react";
import type { BaziResult, ElementName } from "@/lib/types";
import { BookOpen, Clock, Compass, Flame, ShieldAlert, Sparkles } from "lucide-react";

const EL_COLOR: Record<ElementName, string> = {
  木: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  火: "text-rose-400 border-rose-500/40 bg-rose-500/10",
  土: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  金: "text-yellow-300 border-yellow-400/40 bg-yellow-400/10",
  水: "text-sky-400 border-sky-500/40 bg-sky-500/10",
};

const EL_BAR: Record<ElementName, string> = {
  木: "bg-emerald-500",
  火: "bg-rose-500",
  土: "bg-amber-500",
  金: "bg-yellow-400",
  水: "bg-sky-500",
};

export function BaziPanel({ bazi }: { bazi: BaziResult }) {
  const { dayMaster, trueSolar } = bazi;

  return (
    <div className="space-y-6">
      {/* True Solar Time & Lunar Banner */}
      <div className="surface-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
            <Clock className="w-4 h-4" />
            真太陽時天文校正 · xuemian168/bazi-skill
          </div>
          <div className="text-sm sm:text-base font-medium">
            平太陽時 <span className="opacity-70">{trueSolar.civilTime}</span> → 真太陽時{" "}
            <span className="text-[var(--accent-gold)] font-bold">{trueSolar.trueSolarTime}</span>
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full surface-elevated">
              {trueSolar.shichenName}
            </span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            農曆：{bazi.lunarText}（生肖：{bazi.zodiac}）｜{bazi.jieQiContext}
          </div>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="surface-elevated rounded-xl px-3 py-2 text-center">
            <div className="text-[var(--text-muted)]">經度修正</div>
            <div className="font-mono font-bold text-sm">
              {trueSolar.longitudeOffsetMin >= 0 ? "+" : ""}
              {trueSolar.longitudeOffsetMin}m
            </div>
          </div>
          <div className="surface-elevated rounded-xl px-3 py-2 text-center">
            <div className="text-[var(--text-muted)]">均時差 EoT</div>
            <div className="font-mono font-bold text-sm">
              {trueSolar.equationOfTimeMin >= 0 ? "+" : ""}
              {trueSolar.equationOfTimeMin}m
            </div>
          </div>
          <div className="surface-elevated rounded-xl px-3 py-2 text-center">
            <div className="text-[var(--text-muted)]">總偏移</div>
            <div className="font-mono font-bold text-sm text-[var(--accent-gold)]">
              {trueSolar.totalOffsetMin >= 0 ? "+" : ""}
              {trueSolar.totalOffsetMin}m
            </div>
          </div>
        </div>
      </div>

      {/* Four Pillars Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {bazi.pillars.map((p) => (
          <div key={p.label} className="surface-card rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-muted)]">{p.label}</span>
              <span className="text-xs px-2 py-0.5 rounded-md surface-elevated font-semibold text-[var(--accent-gold)]">
                {p.tenGod}
              </span>
            </div>

            <div className="flex items-center justify-center gap-3 py-2">
              <div className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.ganElement]}`}>
                <span className="text-2xl font-bold leading-none">{p.gan}</span>
                <span className="text-[10px] mt-1 opacity-80">{p.ganElement}</span>
              </div>
              <div className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.zhiElement]}`}>
                <span className="text-2xl font-bold leading-none">{p.zhi}</span>
                <span className="text-[10px] mt-1 opacity-80">{p.zhiElement}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs border-t border-[var(--border-subtle)] pt-3">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">藏干</span>
                <span className="font-medium">
                  {p.hiddenStems.map((h) => `${h.gan}(${h.tenGod})`).join(" ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">納音 / 長生</span>
                <span>
                  {p.naYin} · {p.lifeStage}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">旬空</span>
                <span className="font-mono">{p.kongWang}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Day Master Strength + Five Elements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <Flame className="w-4 h-4 text-[var(--accent-gold)]" />
              日主強弱與格局定性
            </h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-bold">
              {dayMaster.patternName}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="surface-elevated rounded-xl p-3">
              <div className="text-xs text-[var(--text-muted)]">日主本元</div>
              <div className="text-xl font-bold mt-1">
                {dayMaster.gan}
                <span className="text-sm ml-1 text-[var(--accent-gold)]">
                  ({dayMaster.polarity}{dayMaster.element})
                </span>
              </div>
            </div>
            <div className="surface-elevated rounded-xl p-3">
              <div className="text-xs text-[var(--text-muted)]">強弱量化</div>
              <div className="text-xl font-bold mt-1">{dayMaster.strengthScore}/100</div>
              <div className="text-[11px] text-[var(--accent-gold)]">{dayMaster.strengthLabel}</div>
            </div>
            <div className="surface-elevated rounded-xl p-3">
              <div className="text-xs text-[var(--text-muted)]">得令 / 得地 / 得勢</div>
              <div className="text-sm font-bold mt-2">
                {dayMaster.deLing ? "得令" : "失令"} · {dayMaster.deDiCount}柱 · {dayMaster.deShiCount}透
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-muted)]">喜用神：</span>
              {dayMaster.xiYong.map((el) => (
                <span key={el} className={`text-xs px-2.5 py-0.5 rounded-md border font-bold ${EL_COLOR[el]}`}>
                  {el}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-muted)]">忌神：</span>
              {dayMaster.jiShen.map((el) => (
                <span key={el} className="text-xs px-2 py-0.5 rounded-md surface-elevated opacity-80">
                  {el}
                </span>
              ))}
            </div>
          </div>

          <div className="text-xs p-3 rounded-xl surface-elevated leading-relaxed">
            <span className="font-bold text-[var(--accent-gold)]">窮通調候：</span>
            {dayMaster.tiaoHou}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--accent-gold)]" />
            五行能量分布（含月令加權）與神煞
          </h3>

          <div className="space-y-2.5">
            {(["木", "火", "土", "金", "水"] as ElementName[]).map((el) => {
              const stat = bazi.elements[el];
              return (
                <div key={el} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">
                      {el} <span className="text-[var(--text-muted)]">（出現 {stat.count} 次｜權重 {stat.weight}）</span>
                    </span>
                    <span className="font-mono font-bold">{stat.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${EL_BAR[el]}`} style={{ width: `${Math.max(4, stat.pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              命局核心神煞
            </div>
            <div className="flex flex-wrap gap-2">
              {bazi.shenSha.length > 0 ? (
                bazi.shenSha.map((s) => (
                  <span
                    key={`${s.name}-${s.pillar}`}
                    title={s.meaning}
                    className="text-xs px-2.5 py-1 rounded-lg surface-elevated border border-[var(--border-subtle)]"
                  >
                    <strong className="text-[var(--accent-gold)]">{s.name}</strong>
                    <span className="ml-1 text-[var(--text-muted)]">({s.pillar})</span>
                  </span>
                ))
              ) : (
                <span className="text-xs text-[var(--text-muted)]">命局清純，以正格十神論斷為主</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Classical Books Traceable Citations */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent-gold)]" />
            九典八字溯源論斷 · jinchenma94/bazi-skill
          </h3>
          <span className="text-xs text-[var(--text-muted)]">每項斷語皆標註原局排盤依據</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bazi.citations.map((c) => (
            <div key={c.book + c.topic} className="surface-elevated rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
                  {c.book}
                </span>
                <span className="text-xs font-semibold">{c.topic}</span>
              </div>
              <p className="text-xs italic text-[var(--text-muted)]">{c.excerpt}</p>
              <p className="text-sm leading-relaxed">{c.interpretation}</p>
              <div className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
                溯源依據：{c.basis}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DaYun Timeline */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[var(--accent-gold)]" />
          八步大運走勢總覽
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bazi.daYun.map((dy) => (
            <div key={dy.index} className="surface-elevated rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold">{dy.ganZhi}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    dy.favorability === "喜用"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : dy.favorability === "忌神"
                      ? "bg-rose-500/20 text-rose-400"
                      : "bg-slate-500/20 text-slate-300"
                  }`}
                >
                  {dy.favorability}
                </span>
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {dy.startAge}–{dy.endAge} 歲（{dy.startYear}–{dy.endYear}）
              </div>
              <div className="text-xs font-semibold text-[var(--accent-gold)]">
                {dy.ganTenGod} · 地支{dy.element}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-snug">{dy.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

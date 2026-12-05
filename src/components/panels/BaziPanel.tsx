"use client";

import React from "react";
import type { BaziResult, ElementName, NameologyResult } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PILLAR_LIFE_STAGE, TEN_GOD_PLAIN } from "@/lib/plainGuides";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { BookOpen, Clock, Compass, Flame, ShieldAlert, Sparkles, Type } from "lucide-react";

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

export function BaziPanel({
  bazi,
  nameology,
  tier,
  onUpgradeClick,
}: {
  bazi: BaziResult;
  nameology: NameologyResult;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const { dayMaster, trueSolar } = bazi;

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="新手看懂八字排盤（30 秒快速入門）"
        summary="先看「日柱天干」代表你自己，再看「身旺／身弱」找出最補運的喜用神五行。"
        details={[
          "四柱分別對應不同人生階段：年柱（原生家庭／祖輩）、月柱（事業格局／青年期）、日柱（你自己與配偶宮）、時柱（子女／晚運與最終收成）。",
          "「身旺」不是比較好、「身弱」也不是比較差，核心在於五行平衡：身旺適合透過輸出（食傷）、財星或壓力挑戰（官殺）發揮實力；身弱則最需要貴人支援（印星）與團隊互助（比劫）。",
          "我們已先用天文公式把你的出生鐘錶時間校正為「真太陽時」，避免時辰交界排錯時柱。",
        ]}
      />

      {/* True Solar Time & Lunar Banner */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--accent-gold)] font-semibold">
            <Clock className="w-4 h-4" />
            真太陽時天文校正 · 經度＋均時差
          </div>
          <div className="text-sm sm:text-base font-medium leading-snug">
            平太陽時 <span className="opacity-70">{trueSolar.civilTime}</span> → 真太陽時{" "}
            <span className="text-[var(--accent-gold)] font-bold">{trueSolar.trueSolarTime}</span>
            <span className="inline-block mt-1 sm:mt-0 sm:ml-2 text-xs px-2 py-0.5 rounded-full surface-elevated">
              {trueSolar.shichenName}
            </span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            農曆：{bazi.lunarText}（生肖：{bazi.zodiac}）｜{bazi.jieQiContext}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="surface-elevated rounded-xl px-2.5 py-2 text-center">
            <div className="text-[10px] text-[var(--text-muted)]">經度修正</div>
            <div className="font-mono font-bold text-sm">
              {trueSolar.longitudeOffsetMin >= 0 ? "+" : ""}
              {trueSolar.longitudeOffsetMin}m
            </div>
          </div>
          <div className="surface-elevated rounded-xl px-2.5 py-2 text-center">
            <div className="text-[10px] text-[var(--text-muted)]">均時差</div>
            <div className="font-mono font-bold text-sm">
              {trueSolar.equationOfTimeMin >= 0 ? "+" : ""}
              {trueSolar.equationOfTimeMin}m
            </div>
          </div>
          <div className="surface-elevated rounded-xl px-2.5 py-2 text-center">
            <div className="text-[10px] text-[var(--text-muted)]">總偏移</div>
            <div className="font-mono font-bold text-sm text-[var(--accent-gold)]">
              {trueSolar.totalOffsetMin >= 0 ? "+" : ""}
              {trueSolar.totalOffsetMin}m
            </div>
          </div>
        </div>
      </div>

      {/* Four Pillars Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {bazi.pillars.map((p) => (
          <div key={p.label} className="surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold">{p.label}</span>
                <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">
                  {PILLAR_LIFE_STAGE[p.label]?.age}
                </span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-md surface-elevated font-semibold text-[var(--accent-gold)]">
                {p.tenGod}
              </span>
            </div>

            <div className="text-[10px] text-[var(--text-muted)] leading-snug">
              {PILLAR_LIFE_STAGE[p.label]?.represents}
            </div>

            <div className="flex items-center justify-center gap-2.5 py-1.5">
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.ganElement]}`}>
                <span className="text-xl sm:text-2xl font-bold leading-none">{p.gan}</span>
                <span className="text-[10px] mt-1 opacity-80">{p.ganElement}</span>
              </div>
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex flex-col items-center justify-center ${EL_COLOR[p.zhiElement]}`}>
                <span className="text-xl sm:text-2xl font-bold leading-none">{p.zhi}</span>
                <span className="text-[10px] mt-1 opacity-80">{p.zhiElement}</span>
              </div>
            </div>

            <div className="space-y-1 text-[11px] border-t border-[var(--border-subtle)] pt-2.5">
              <div className="flex justify-between gap-1">
                <span className="text-[var(--text-muted)] shrink-0">藏干</span>
                <span className="font-medium text-right truncate">
                  {p.hiddenStems.map((h) => `${h.gan}(${h.tenGod})`).join(" ")}
                </span>
              </div>
              <div className="flex justify-between gap-1">
                <span className="text-[var(--text-muted)] shrink-0">納音·長生</span>
                <span className="text-right truncate">
                  {p.naYin}·{p.lifeStage}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">旬空</span>
                <span className="font-mono">{p.kongWang}</span>
              </div>
              <div className="pt-1.5 border-t border-[var(--border-subtle)]/60 text-[10.5px] text-[var(--text-muted)] leading-snug">
                <strong className="text-[var(--accent-gold)]">{p.tenGod}白話：</strong>
                {TEN_GOD_PLAIN[p.tenGod] || "主導此階段互動能量"}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Day Master Strength + Five Elements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-[var(--accent-gold)]" />
              日主強弱與格局定性
            </h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-bold">
              {dayMaster.patternName}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="surface-elevated rounded-xl p-2.5 sm:p-3">
              <div className="text-[11px] text-[var(--text-muted)]">日主本元</div>
              <div className="text-lg sm:text-xl font-bold mt-1">
                {dayMaster.gan}
                <span className="text-xs ml-0.5 text-[var(--accent-gold)]">
                  ({dayMaster.polarity}{dayMaster.element})
                </span>
              </div>
            </div>
            <div className="surface-elevated rounded-xl p-2.5 sm:p-3">
              <div className="text-[11px] text-[var(--text-muted)]">強弱量化</div>
              <div className="text-lg sm:text-xl font-bold mt-1">{dayMaster.strengthScore}/100</div>
              <div className="text-[11px] text-[var(--accent-gold)]">{dayMaster.strengthLabel}</div>
            </div>
            <div className="surface-elevated rounded-xl p-2.5 sm:p-3">
              <div className="text-[11px] text-[var(--text-muted)]">令 / 地 / 勢</div>
              <div className="text-xs sm:text-sm font-bold mt-2">
                {dayMaster.deLing ? "得令" : "失令"}·{dayMaster.deDiCount}柱·{dayMaster.deShiCount}透
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-sm pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--text-muted)]">喜用神（補運五行）：</span>
              {dayMaster.xiYong.map((el) => (
                <span key={el} className={`text-xs px-2.5 py-0.5 rounded-md border font-bold ${EL_COLOR[el]}`}>
                  {el}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--text-muted)]">忌神：</span>
              {dayMaster.jiShen.map((el) => (
                <span key={el} className="text-xs px-2 py-0.5 rounded-md surface-elevated opacity-80">
                  {el}
                </span>
              ))}
            </div>
          </div>

          <div className="text-xs p-3 rounded-xl surface-elevated leading-relaxed">
            <span className="font-bold text-[var(--accent-gold)]">窮通調候白話建議：</span>
            {dayMaster.tiaoHou}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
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
                      {el}{" "}
                      <span className="text-[var(--text-muted)]">
                        （出現 {stat.count} 次｜權重 {stat.weight}）
                      </span>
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
              命局核心神煞（點擊或懸停看含義）
            </div>
            <div className="space-y-1.5">
              {bazi.shenSha.length > 0 ? (
                bazi.shenSha.map((s) => (
                  <div
                    key={`${s.name}-${s.pillar}`}
                    className="text-xs px-3 py-1.5 rounded-lg surface-elevated flex items-center justify-between gap-2"
                  >
                    <span>
                      <strong className="text-[var(--accent-gold)]">{s.name}</strong>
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
      </div>

      {/* Nameology × BaZi XiYong Integration Panel */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
            <Type className="w-4 h-4 text-[var(--accent-gold)]" />
            五格姓名學 × 八字喜用補益分析（{nameology.analyzedName}）
          </h3>
          <span className="text-xs px-3 py-1 rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-bold">
            姓名×八字契合度 {nameology.baziMatchScore}/100 · 三才【{nameology.sanCai}】
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-5 surface-elevated rounded-xl p-3.5 space-y-2">
            <div className="text-xs font-bold text-[var(--text-muted)]">逐字五行結構與筆畫</div>
            <div className="space-y-1.5">
              {nameology.charBreakdown.map((c, idx) => (
                <div key={`${c.char}-${idx}`} className="flex items-center justify-between text-xs surface-card rounded-lg px-3 py-1.5">
                  <span className="text-base font-extrabold">{c.char}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">{c.note}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded border font-bold ${EL_COLOR[c.element]}`}>
                    {c.element}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-7 space-y-2.5">
            <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
              {(
                [
                  ["天格", nameology.fiveGrids.tianGe],
                  ["人格", nameology.fiveGrids.renGe],
                  ["地格", nameology.fiveGrids.diGe],
                  ["外格", nameology.fiveGrids.waiGe],
                  ["總格", nameology.fiveGrids.zongGe],
                ] as const
              ).map(([label, g]) => (
                <div key={label} className="surface-elevated rounded-xl p-2 space-y-0.5">
                  <div className="text-[10px] text-[var(--text-muted)]">{label}</div>
                  <div className="text-sm font-extrabold font-mono">{g.num}</div>
                  <div className="text-[10px] text-[var(--accent-gold)] font-bold">{g.element}</div>
                  <div className="text-[9.5px] text-[var(--text-muted)] leading-tight">{g.luck.split("（")[0]}</div>
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed surface-elevated rounded-xl p-3">
              <strong className="text-[var(--accent-gold)]">白話契合評語：</strong>
              {nameology.baziMatchSummary}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)] px-1">
              💡 <strong>補運命名／字號方向：</strong>
              {nameology.namingAdvice}
            </p>
          </div>
        </div>
      </div>

      {/* Classical Books Traceable Citations (Commercial Pro Gate) */}
      <PaywallGate
        tier={tier}
        feature="bazi_classical_citations"
        title="解鎖《子平真詮》《窮通寶典》九典原局溯源"
        description="將傳統九本八字經典逐條對照你的四柱結構，給出有憑有據的格局、調候與用神深度論斷。"
        bullets={[
          "《子平真詮》月令格局定性與破格／成格條件",
          "《窮通寶典》寒暖燥濕調候指南與實務補運法",
          "《滴天髓》《三命通會》日柱心性與晚景格局解析",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent-gold)]" />
              九典八字溯源論斷 · jinchenma94/bazi-skill
            </h3>
            <span className="text-xs text-[var(--text-muted)]">每項斷語皆標註原局排盤依據</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {bazi.citations.map((c) => (
              <div key={c.book + c.topic} className="surface-elevated rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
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
      </PaywallGate>

      {/* DaYun Timeline */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-gold)]" />
            八步大運走勢（每十年一個主軸）
          </h3>
          <span className="text-xs text-[var(--text-muted)]">綠標「喜用」宜擴張進攻，紅標「忌神」重風控守成</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bazi.daYun.map((dy) => (
            <div key={dy.index} className="surface-elevated rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold">{dy.ganZhi}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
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
              <div className="text-[11px] text-[var(--text-muted)]">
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

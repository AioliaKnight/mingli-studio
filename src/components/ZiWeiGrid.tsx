"use client";

import React, { useState } from "react";
import type { ZiWeiPalaceView, ZiWeiResult } from "@/lib/types";
import { AlertTriangle, Layers, Sparkles } from "lucide-react";

// Traditional 4x4 Zi Wei Dou Shu Earthly Branch layout:
// Row 0: 巳 午 未 申
// Row 1: 辰 [center] 酉
// Row 2: 卯 [center] 戌
// Row 3: 寅 丑 子 亥
const GRID_BRANCHES: (string | "CENTER")[] = [
  "巳", "午", "未", "申",
  "辰", "CENTER", "CENTER", "酉",
  "卯", "CENTER", "CENTER", "戌",
  "寅", "丑", "子", "亥",
];

export function ZiWeiGrid({ ziwei }: { ziwei: ZiWeiResult }) {
  const mingIdx = ziwei.palaces.find((p) => p.name === "命宮")?.index ?? 0;
  const [activeIdx, setActiveIdx] = useState<number>(mingIdx);

  const byBranch = new Map<string, ZiWeiPalaceView>(
    ziwei.palaces.map((p) => [p.earthlyBranch, p])
  );
  const activePalace = ziwei.palaces[activeIdx] || ziwei.palaces[0];
  const sanFangSet = new Set(activePalace.sanFangIndices);

  const renderPalace = (p: ZiWeiPalaceView) => {
    const isSelected = p.index === activeIdx;
    const isSanFang = sanFangSet.has(p.index) && !isSelected;
    const isOpp = p.index === activePalace.sanFangIndices[1];

    return (
      <button
        key={p.earthlyBranch}
        type="button"
        onClick={() => setActiveIdx(p.index)}
        className={`text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer flex flex-col justify-between min-h-[132px] border ${
          isSelected
            ? "bg-[var(--accent-gold)]/15 border-[var(--accent-gold)] shadow-lg"
            : isSanFang
            ? "bg-[var(--accent-cyan)]/10 border-[var(--accent-cyan)]/60"
            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50"
        }`}
      >
        {/* Top Row: Major Stars */}
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {p.majorStars.map((st) => (
              <span
                key={st.name}
                className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                  st.borrowed
                    ? "border border-dashed border-[var(--accent-cyan)]/70 text-[var(--accent-cyan)]"
                    : "text-rose-400 bg-rose-500/10"
                }`}
              >
                {st.name}
                {st.brightness ? <span className="text-[10px] opacity-75 ml-0.5">{st.brightness}</span> : null}
                {st.mutagen ? (
                  <span className="ml-0.5 px-1 rounded bg-rose-500 text-white text-[10px]">
                    {st.mutagen}
                  </span>
                ) : null}
                {st.borrowed ? <span className="text-[9px] ml-0.5 opacity-80">借</span> : null}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {p.minorStars.slice(0, 4).map((st) => (
              <span key={st.name} className="text-[10px] text-[var(--text-muted)]">
                {st.name}
                {st.mutagen ? <strong className="text-[var(--accent-gold)]">[{st.mutagen}]</strong> : null}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Row: Palace Meta */}
        <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] flex items-end justify-between gap-1">
          <div>
            <div className="text-[10px] font-mono text-[var(--text-muted)]">
              {p.decadalRange[0]}–{p.decadalRange[1]}歲
            </div>
            <div className="text-xs font-bold flex items-center gap-1">
              <span>{p.name}</span>
              {p.isBodyPalace && (
                <span className="text-[9px] px-1 rounded bg-[var(--accent-gold)] text-black font-bold">身</span>
              )}
              {p.isEmptyPalace && (
                <span className="text-[9px] px-1 rounded bg-sky-500/20 text-sky-300">空宮</span>
              )}
              {isOpp && (
                <span className="text-[9px] px-1 rounded bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)]">對宮</span>
              )}
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-[var(--accent-gold)]">
            {p.heavenlyStem}
            {p.earthlyBranch}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Pattern Badges & Si Hua */}
      <div className="surface-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[var(--accent-gold)] font-bold">
            <Layers className="w-4 h-4" />
            紫微斗數視覺化命盤（iztro 引擎）· learnwithu/mingli-master
          </div>
          <div className="flex flex-wrap gap-2">
            {ziwei.patternBadges.map((b) => (
              <span key={b} className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-semibold">
                {b}
              </span>
            ))}
            <span className="text-xs px-2.5 py-1 rounded-full surface-elevated">
              {ziwei.fiveElementsClass} · 命主{ziwei.soulMaster} · 身主{ziwei.bodyMaster}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {ziwei.siHuaSummary.map((s) => (
            <span
              key={`${s.mutagen}-${s.star}`}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                s.mutagen === "忌"
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                  : "surface-elevated"
              }`}
            >
              {s.star}化{s.mutagen}（{s.palace}）
            </span>
          ))}
        </div>
      </div>

      {/* Interactive 4x4 12-Palace Grid */}
      <div className="surface-card rounded-2xl p-3 sm:p-5">
        <div className="text-xs text-[var(--text-muted)] mb-3 flex flex-wrap items-center justify-between gap-2">
          <span>點擊任一宮位，自動高亮「三方四正」（本宮／對宮／雙三合宮）</span>
          <span>
            目前聚焦：<strong className="text-[var(--accent-gold)]">{activePalace.name}</strong>（三方四正：
            {activePalace.sanFangIndices.map((i) => ziwei.palaces[i]?.name).join(" · ")}）
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Row 0: 巳 午 未 申 */}
          {["巳", "午", "未", "申"].map((br) => {
            const p = byBranch.get(br);
            return p ? renderPalace(p) : null;
          })}

          {/* Row 1 Left: 辰 */}
          {byBranch.get("辰") && renderPalace(byBranch.get("辰")!)}

          {/* Center Panel spanning 2x2 on sm+ */}
          <div className="col-span-2 sm:row-span-2 surface-elevated rounded-xl p-4 flex flex-col justify-between gap-3 border border-[var(--accent-gold)]/30">
            <div className="space-y-1">
              <div className="text-xs text-[var(--accent-gold)] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                中宮總覽 · {ziwei.targetYearInfo.year} 流年壓力監測
              </div>
              <div className="text-xs text-[var(--text-muted)]">干支：{ziwei.chineseDate}</div>
              <div className="text-xs text-[var(--text-muted)]">農曆：{ziwei.lunarDate}</div>
              <div className="text-xs mt-1">
                大限落宮：<strong>{ziwei.targetYearInfo.decadalPalace}</strong>｜流年命宮：
                <strong className="text-[var(--accent-gold)]">{ziwei.targetYearInfo.yearlyPalace}</strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span>{ziwei.targetYearInfo.year} 流年時空壓力指數</span>
                <span className="font-mono font-bold text-[var(--accent-gold)]">
                  {ziwei.targetYearInfo.pressureScore}/100
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    ziwei.targetYearInfo.pressureScore >= 65 ? "bg-rose-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${ziwei.targetYearInfo.pressureScore}%` }}
                />
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                流年四化：{ziwei.targetYearInfo.yearlyMutagens.join(" · ")}
              </div>
            </div>

            <div className="text-xs p-2.5 rounded-lg surface-card space-y-1">
              <div className="font-bold text-[var(--accent-gold)]">
                聚焦宮位：{activePalace.name}（{activePalace.heavenlyStem}{activePalace.earthlyBranch}）
              </div>
              {activePalace.isEmptyPalace ? (
                <p className="text-[11px] text-[var(--accent-cyan)]">
                  ⚡ 空宮借星：已借對宮【{activePalace.borrowedFrom}】主星（{activePalace.majorStars.map((s) => s.name).join("、")}），能量按 70% 折算、環境適應力更強。
                </p>
              ) : (
                <p className="text-[11px] text-[var(--text-muted)]">
                  本宮主星：{activePalace.majorStars.map((s) => s.name).join("、")}｜雜曜：{activePalace.adjectiveStars.join("、") || "無"}
                </p>
              )}
            </div>
          </div>

          {/* Row 1 Right: 酉 */}
          {byBranch.get("酉") && renderPalace(byBranch.get("酉")!)}

          {/* Row 2 Left: 卯 */}
          {byBranch.get("卯") && renderPalace(byBranch.get("卯")!)}

          {/* Row 2 Right: 戌 */}
          {byBranch.get("戌") && renderPalace(byBranch.get("戌")!)}

          {/* Row 3: 寅 丑 子 亥 */}
          {["寅", "丑", "子", "亥"].map((br) => {
            const p = byBranch.get(br);
            return p ? renderPalace(p) : null;
          })}
        </div>
      </div>

      {/* Hua Ji Chong Alerts & Empty Palace Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            化忌疊沖與年度風險閥檢測
          </h4>
          {ziwei.huaJiAlerts.map((a, i) => (
            <div key={i} className="surface-elevated rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                    a.level === "高壓" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {a.level}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">{a.basis}</span>
              </div>
              <p className="text-xs leading-relaxed">{a.description}</p>
            </div>
          ))}
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-3">
          <h4 className="font-bold text-sm">空宮借對宮主星清單（能量降階 70% 規則）</h4>
          {ziwei.emptyPalaces.length > 0 ? (
            <div className="space-y-2">
              {ziwei.emptyPalaces.map((ep) => (
                <div key={ep.palace} className="surface-elevated rounded-xl p-3 flex items-center justify-between text-xs">
                  <div>
                    <strong className="text-[var(--accent-cyan)]">{ep.palace}</strong>
                    <span className="text-[var(--text-muted)] ml-2">借對宮【{ep.borrowedFrom}】</span>
                  </div>
                  <span className="font-semibold">{ep.stars.join(" · ")}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">本命盤十二宮皆有主星進駐，無空宮借星現象。</p>
          )}
        </div>
      </div>
    </div>
  );
}

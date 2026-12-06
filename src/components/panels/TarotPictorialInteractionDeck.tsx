"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { getTarotArtworkPath } from "@/lib/data/tarot78DB";
import { getCardPictorialMeta } from "@/lib/data/tarotPictorialInteractionDB";
import type {
  DrawnTarotCard,
  TarotPictorialGaze,
  TarotPictorialInteractionReport,
} from "@/lib/types";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Eye,
  Film,
  Layers,
  Package,
  RotateCcw,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

function GazeChip({ gaze, reversedFlipped }: { gaze: TarotPictorialGaze; reversedFlipped?: boolean }) {
  const map: Record<
    TarotPictorialGaze,
    { label: string; cls: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    right: { label: "視線→右", cls: "pill-jade", Icon: ArrowRight },
    left: { label: "視線←左", cls: "pill-indigo", Icon: ArrowLeft },
    front: { label: "直視觀者", cls: "pill-cinnabar", Icon: Eye },
    away: { label: "背身轉離", cls: "pill-ochre", Icon: RotateCcw },
    up: { label: "仰望天啟", cls: "pill-gold", Icon: ArrowUp },
    down: { label: "低頭聚焦", cls: "pill-gold", Icon: ArrowDown },
    dual: { label: "雙向互望", cls: "pill-indigo", Icon: Users },
  };
  const cfg = map[gaze] || map.front;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${cfg.cls}`}
    >
      <Icon className="w-2.5 h-2.5 shrink-0" />
      {cfg.label}
      {reversedFlipped ? "↻" : ""}
    </span>
  );
}

export function TarotPictorialInteractionDeck({
  cards,
  report,
  onSelectCard,
}: {
  cards: DrawnTarotCard[];
  report: TarotPictorialInteractionReport;
  onSelectCard?: (idx: number) => void;
}) {
  const [activeLinkIdx, setActiveLinkIdx] = useState(0);
  const [subView, setSubView] = useState<"pairs" | "overview">("pairs");
  const activeLink = report.pairLinks[activeLinkIdx] || report.pairLinks[0] || null;
  const cardMetas = cards.map((c) => c.pictorialMeta || getCardPictorialMeta(c.cardId, c.isReversed));

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Top Header + Storyboard Summary */}
      <div className="surface-elevated rounded-2xl p-4 border-l-4 border-[var(--accent-gold)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5 tone-gold">
            <Film className="w-4 h-4" />
            層次二｜偉特實圖牌面互動解法（視線 × 身體走向 × 物品延伸三軸剖析）
          </div>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
            78 張 1909 原畫實圖校準
          </span>
        </div>
        <p className="text-xs sm:text-[13.5px] leading-[1.85] text-[var(--text-main)]/93">
          {report.storyboardNarrative}
        </p>
      </div>

      {/* Interactive Visual Storyboard Stage: Cards + Clickable Gaze & Item Flow Connectors */}
      <div className="surface-card rounded-2xl p-4 space-y-3.5 border border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[var(--text-main)]">
            ✦ 實圖分鏡舞台（點擊鄰牌間的「互動箭頭」切換該組視線與物品對話）
          </div>
          <div className="inline-flex items-center p-0.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
            <button
              type="button"
              onClick={() => setSubView("pairs")}
              className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                subView === "pairs" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Package className="w-3 h-3" />
              逐對視線與物品互動
            </button>
            <button
              type="button"
              onClick={() => setSubView("overview")}
              className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                subView === "overview" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Layers className="w-3 h-3" />
              氛圍・符號・好壞總斷
            </button>
          </div>
        </div>

        {/* Horizontal Storyboard Rail */}
        <div className="flex flex-nowrap items-center overflow-x-auto gap-2 pb-2 pt-1 no-scrollbar">
          {cards.map((card, idx) => {
            const meta = cardMetas[idx];
            const linkAfter = report.pairLinks[idx];
            const isHighlightedByLink =
              subView === "pairs" &&
              activeLink &&
              (card.positionIndex === activeLink.fromIndex ||
                card.positionIndex === activeLink.toIndex);

            return (
              <React.Fragment key={`${card.cardId}-${card.positionIndex}`}>
                <button
                  type="button"
                  onClick={() => onSelectCard?.(idx)}
                  className={`w-[138px] sm:w-[148px] shrink-0 surface-elevated rounded-xl p-2 space-y-1.5 text-left transition-all cursor-pointer border ${
                    isHighlightedByLink
                      ? "border-[var(--accent-cinnabar)] shadow-md ring-1 ring-[var(--accent-gold)]/55"
                      : "border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-mono font-bold tone-gold">#{card.positionIndex}</span>
                    <span className="truncate font-semibold text-[var(--text-muted)]">
                      {card.positionLabel}
                    </span>
                  </div>
                  <div className="relative w-full aspect-[2/3] rounded-lg overflow-hidden border border-[var(--accent-gold)]/60">
                    <img
                      src={getTarotArtworkPath(card.cardId)}
                      alt={card.name}
                      className={`w-full h-full object-cover ${card.isReversed ? "rotate-180" : ""}`}
                    />
                    {meta.isSplitVector && (
                      <span className="absolute top-1 left-1 bg-[#a62c22]/90 text-[#fff6e4] text-[9px] font-bold px-1.5 py-0.2 rounded inline-flex items-center gap-0.5">
                        <Zap className="w-2.5 h-2.5" />
                        身眼分離
                      </span>
                    )}
                    <span className="absolute bottom-1 inset-x-1 bg-black/75 text-[#fae9c5] text-[10px] font-serif-editorial font-bold px-1.5 py-0.5 rounded text-center truncate">
                      {card.name}
                      {card.isReversed ? " 逆" : ""}
                    </span>
                  </div>
                  {/* 3-Axis Compact Telemetry Chips */}
                  <div className="flex flex-col items-center gap-1 pt-0.5">
                    <GazeChip
                      gaze={meta.effectiveGaze}
                      reversedFlipped={card.isReversed && meta.gaze !== meta.effectiveGaze}
                    />
                    <span className="text-[9.5px] font-semibold text-[var(--text-muted)] truncate max-w-full">
                      {meta.itemSideLabel.replace("（逆轉）", "↻")}
                    </span>
                  </div>
                </button>

                {/* Clickable Gaze + Item Handoff Connector */}
                {linkAfter && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLinkIdx(idx);
                      setSubView("pairs");
                    }}
                    className={`shrink-0 px-2.5 py-2 rounded-xl border text-center space-y-1 cursor-pointer transition-all active:scale-95 max-w-[104px] ${
                      subView === "pairs" && activeLinkIdx === idx
                        ? "btn-imperial border-transparent shadow-md scale-105"
                        : linkAfter.tone === "synergy"
                        ? "pill-jade border-[var(--accent-jade)]/40 hover:opacity-90"
                        : linkAfter.tone === "tension"
                        ? "pill-cinnabar border-[var(--accent-cinnabar)]/40 hover:opacity-90"
                        : "surface-elevated border-[var(--border-strong)]/60 hover:border-[var(--accent-gold)]"
                    }`}
                    title="點擊查看此組鄰牌視線與物品互動解析"
                  >
                    <div className="font-mono text-sm font-extrabold tracking-widest leading-none">
                      {linkAfter.arrowGlyph}
                    </div>
                    <div className="text-[9.5px] font-bold whitespace-nowrap">
                      {linkAfter.badge.split("・")[0]}
                    </div>
                    {linkAfter.itemInteractionBadge && (
                      <div className="text-[8.5px] opacity-90 truncate border-t border-current/20 pt-0.5">
                        {linkAfter.itemInteractionBadge.replace(/^[^\u4e00-\u9fff]+/, "").slice(0, 6)}
                      </div>
                    )}
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* SUB-VIEW A: FOCUSED PAIR INTERACTION (GAZE × BODY × ITEMS) */}
        {subView === "pairs" && activeLink && (
          <motion.div
            key={`pair-link-${activeLink.fromIndex}-${activeLink.toIndex}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="antique-frame rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    activeLink.tone === "synergy"
                      ? "pill-jade"
                      : activeLink.tone === "tension"
                      ? "pill-cinnabar"
                      : "pill-gold"
                  }`}
                >
                  {activeLink.arrowGlyph} {activeLink.badge}
                </span>
                <span className="font-serif-editorial font-bold text-sm">
                  #{activeLink.fromIndex} {activeLink.fromCardName} ↔ #{activeLink.toIndex}{" "}
                  {activeLink.toCardName}
                </span>
              </div>
              {activeLink.atmosphereShift && (
                <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                  氛圍：{activeLink.atmosphereShift}
                </span>
              )}
            </div>

            <div className="text-xs font-bold tone-cinnabar">{activeLink.headline}</div>
            <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/93">
              {activeLink.narrative}
            </p>

            {/* Item Cross-Card Handoff Callout */}
            {activeLink.itemInteractionNote && (
              <div className="surface-elevated rounded-xl px-3.5 py-2.5 border-l-4 border-[var(--accent-gold)] space-y-1 text-xs">
                <div className="font-bold tone-gold">
                  {activeLink.itemInteractionBadge || "✦ 跨牌物品聯動"}
                </div>
                <p className="leading-relaxed text-[var(--text-main)]/92">
                  {activeLink.itemInteractionNote}
                </p>
              </div>
            )}

            {/* Split-Vector Alert (when Body & Eyes point opposite ways!) */}
            {activeLink.splitVectorAlert && (
              <div className="surface-elevated rounded-xl px-3.5 py-2.5 border-l-4 border-[var(--accent-cinnabar)] text-xs leading-relaxed text-[var(--text-main)]/93">
                <strong className="tone-cinnabar">身眼異向警訊：</strong>
                {activeLink.splitVectorAlert}
              </div>
            )}

            {/* Side-by-side Verified Items, Gaze & Body Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11.5px]">
              {[activeLink.fromIndex - 1, activeLink.toIndex - 1].map((cIdx) => {
                const c = cards[cIdx];
                const m = cardMetas[cIdx];
                if (!c || !m) return null;
                return (
                  <div
                    key={c.positionIndex}
                    className="surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]"
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <strong className="font-serif-editorial text-xs tone-gold">
                        #{c.positionIndex} {c.name}（{c.isReversed ? "逆位" : "正位"}）
                      </strong>
                      <span className="text-[10px] px-2 py-0.2 rounded-full pill-indigo font-semibold">
                        {m.bodyFacingLabel}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--text-main)]/90">
                      {m.actionVector}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {m.keyItems.map((item) => (
                        <span
                          key={item}
                          className="text-[10px] px-2 py-0.5 rounded-md surface-card border border-[var(--border-subtle)] font-medium text-[var(--text-muted)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg px-3 py-2 pill-jade text-xs font-medium leading-relaxed">
              <strong>▸ 此組互動實戰解法：</strong>
              {activeLink.practicalTakeaway}
            </div>
          </motion.div>
        )}

        {/* SUB-VIEW B: FULL-SPREAD ATMOSPHERE, MOTIF BRIDGES & CANDID GOOD/BAD CONCLUSION */}
        {subView === "overview" && (
          <motion.div
            key="pictorial-overview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="space-y-3.5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]">
                <div className="font-bold tone-gold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  畫面色調與氛圍轉場
                </div>
                <p className="leading-[1.75] text-[var(--text-main)]/92">{report.atmosphereArc}</p>
              </div>
              <div className="surface-elevated rounded-xl p-3.5 space-y-1 border border-[var(--border-subtle)]">
                <div className="font-bold tone-indigo flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  人物密度與獨處／群體節奏
                </div>
                <p className="leading-[1.75] text-[var(--text-main)]/92">
                  {report.populationRhythm}
                </p>
              </div>
            </div>

            {report.sharedMotifBridges.length > 0 && (
              <div className="surface-elevated rounded-xl p-3.5 space-y-2 border border-[var(--border-subtle)]">
                <div className="text-xs font-bold tone-gold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  跨牌重複符號橋樑（多張牌面同時出現的 RWS 視覺密碼）
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  {report.sharedMotifBridges.map((bridge) => (
                    <div
                      key={bridge.motif}
                      className="surface-card rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold tone-cinnabar">✦ 共用符號：{bridge.motif}</span>
                        <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                          {bridge.cards.join(" × ")}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[var(--text-main)]/90">{bridge.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#1b664f] space-y-1">
                  <div className="font-bold tone-jade flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    牌面互動利好訊號（好）
                  </div>
                  <p className="leading-[1.75] text-[var(--text-main)]/92">{report.honestGood}</p>
                </div>
                <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#a62c22] space-y-1">
                  <div className="font-bold tone-cinnabar flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    牌面互動張力警訊（壞）
                  </div>
                  <p className="leading-[1.75] text-[var(--text-main)]/92">{report.honestBad}</p>
                </div>
              </div>
              <div className="antique-frame rounded-xl px-4 py-2.5 text-xs sm:text-[13px] font-semibold leading-relaxed">
                <strong className="tone-cinnabar mr-1">▸ 牌面互動結論：</strong>
                {report.decisiveConclusion.replace(/^牌面直斷：/, "")}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

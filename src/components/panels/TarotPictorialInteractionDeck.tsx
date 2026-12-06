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
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";

function GazeChip({ gaze, reversedFlipped }: { gaze: TarotPictorialGaze; reversedFlipped?: boolean }) {
  const map: Record<
    TarotPictorialGaze,
    { label: string; cls: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    right: { label: "朝右推進", cls: "pill-jade", Icon: ArrowRight },
    left: { label: "朝左回望", cls: "pill-indigo", Icon: ArrowLeft },
    front: { label: "直視觀者", cls: "pill-cinnabar", Icon: Eye },
    away: { label: "背身轉離", cls: "pill-ochre", Icon: RotateCcw },
    up: { label: "仰望天啟", cls: "pill-gold", Icon: ArrowUp },
    down: { label: "低頭落地", cls: "pill-gold", Icon: ArrowDown },
    dual: { label: "雙向互望", cls: "pill-indigo", Icon: Users },
  };
  const cfg = map[gaze] || map.front;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap ${cfg.cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {cfg.label}
      {reversedFlipped ? " (逆轉)" : ""}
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
  const activeLink = report.pairLinks[activeLinkIdx] || report.pairLinks[0] || null;
  const cardMetas = cards.map((c) => c.pictorialMeta || getCardPictorialMeta(c.cardId, c.isReversed));

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Intro + Storyboard Narrative */}
      <div className="surface-elevated rounded-2xl p-4 border-l-4 border-[var(--accent-gold)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5 tone-gold">
            <Film className="w-4 h-4" />
            偉特牌面互動解法（視線方向 × 動作延伸 × 氛圍轉場 × 共用符號）
          </div>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
            1909 Pamela Colman Smith 圖像分鏡法
          </span>
        </div>
        <p className="text-xs sm:text-[13.5px] leading-[1.85] text-[var(--text-main)]/93">
          {report.storyboardNarrative}
        </p>
      </div>

      {/* Interactive Visual Storyboard Stage: Cards + Clickable Glowing Gaze Connectors */}
      <div className="surface-card rounded-2xl p-4 space-y-3 border border-[var(--border-subtle)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-xs font-bold text-[var(--text-main)]">
            ✦ 牌面互動分鏡舞台（點擊牌與牌之間的「互動箭頭徽章」查看該組視覺對話詳解）
          </div>
          <span className="text-[10.5px] text-[var(--text-muted)]">
            逆位牌會同步翻轉人物視線朝向（左↔右／上↔下）
          </span>
        </div>

        <div className="flex flex-nowrap items-center overflow-x-auto gap-2 pb-2 pt-1 no-scrollbar">
          {cards.map((card, idx) => {
            const meta = cardMetas[idx];
            const linkAfter = report.pairLinks[idx];
            const isHighlightedByLink =
              activeLink &&
              (card.positionIndex === activeLink.fromIndex ||
                card.positionIndex === activeLink.toIndex);

            return (
              <React.Fragment key={`${card.cardId}-${card.positionIndex}`}>
                <button
                  type="button"
                  onClick={() => onSelectCard?.(idx)}
                  className={`w-[126px] sm:w-[136px] shrink-0 surface-elevated rounded-xl p-2 space-y-1.5 text-left transition-all cursor-pointer border ${
                    isHighlightedByLink
                      ? "border-[var(--accent-cinnabar)] shadow-md ring-1 ring-[var(--accent-gold)]/50"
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
                    <span className="absolute bottom-1 inset-x-1 bg-black/75 text-[#fae9c5] text-[10px] font-serif-editorial font-bold px-1.5 py-0.5 rounded text-center truncate">
                      {card.name}
                      {card.isReversed ? " 逆" : ""}
                    </span>
                  </div>
                  <div className="flex justify-center pt-0.5">
                    <GazeChip
                      gaze={meta.effectiveGaze}
                      reversedFlipped={card.isReversed && meta.gaze !== meta.effectiveGaze}
                    />
                  </div>
                </button>

                {/* Clickable Gaze Interaction Connector between Card i and Card i+1 */}
                {linkAfter && (
                  <button
                    type="button"
                    onClick={() => setActiveLinkIdx(idx)}
                    className={`shrink-0 px-2.5 py-2 rounded-xl border text-center space-y-1 cursor-pointer transition-all active:scale-95 ${
                      activeLinkIdx === idx
                        ? "btn-imperial border-transparent shadow-md scale-105"
                        : linkAfter.tone === "synergy"
                        ? "pill-jade border-[var(--accent-jade)]/40 hover:opacity-90"
                        : linkAfter.tone === "tension"
                        ? "pill-cinnabar border-[var(--accent-cinnabar)]/40 hover:opacity-90"
                        : "surface-elevated border-[var(--border-strong)]/60 hover:border-[var(--accent-gold)]"
                    }`}
                    title="點擊查看此組鄰牌互動解析"
                  >
                    <div className="font-mono text-sm font-extrabold tracking-widest leading-none">
                      {linkAfter.arrowGlyph}
                    </div>
                    <div className="text-[9.5px] font-bold whitespace-nowrap">
                      {linkAfter.badge.split("・")[0]}
                    </div>
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Focused Pair Interaction Detail Card */}
        {activeLink && (
          <motion.div
            key={`pair-link-${activeLink.fromIndex}-${activeLink.toIndex}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="antique-frame rounded-xl p-4 space-y-2.5"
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
                  氛圍轉場：{activeLink.atmosphereShift}
                </span>
              )}
            </div>

            <div className="text-xs font-bold tone-cinnabar">{activeLink.headline}</div>
            <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/93">
              {activeLink.narrative}
            </p>

            {/* Side-by-side Action Vectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11.5px]">
              <div className="surface-elevated rounded-lg px-3 py-2">
                <strong className="tone-gold">
                  #{activeLink.fromIndex} {activeLink.fromCardName} 畫面動作：
                </strong>
                {cardMetas[activeLink.fromIndex - 1]?.actionVector}
              </div>
              <div className="surface-elevated rounded-lg px-3 py-2">
                <strong className="tone-gold">
                  #{activeLink.toIndex} {activeLink.toCardName} 畫面動作：
                </strong>
                {cardMetas[activeLink.toIndex - 1]?.actionVector}
              </div>
            </div>

            <div className="rounded-lg px-3 py-2 pill-jade text-xs font-medium leading-relaxed">
              <strong>▸ 此組互動實戰解法：</strong>
              {activeLink.practicalTakeaway}
            </div>
          </motion.div>
        )}
      </div>

      {/* Atmosphere Arc & Population Rhythm */}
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
          <p className="leading-[1.75] text-[var(--text-main)]/92">{report.populationRhythm}</p>
        </div>
      </div>

      {/* Shared RWS Visual Motif Bridges */}
      {report.sharedMotifBridges.length > 0 && (
        <div className="surface-card rounded-2xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
          <div className="text-xs font-bold tone-gold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            跨牌重複符號橋樑（多張牌面同時出現的 RWS 視覺密碼）
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {report.sharedMotifBridges.map((bridge) => (
              <div
                key={bridge.motif}
                className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]"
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

      {/* Candid Balanced Good / Bad / Conclusion from Pictorial Interaction */}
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
    </div>
  );
}

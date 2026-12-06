"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TAROT_CARD_BACK_IMG } from "@/lib/data/tarot78DB";
import type { SpreadPositionDef } from "@/lib/engines/tarotEngine";
import {
  Hand,
  Layers,
  LayoutGrid,
  RefreshCw,
  Scissors,
  Shuffle,
  Sparkles,
} from "lucide-react";

export interface ShuffledDeckSlot {
  slotIndex: number; // 0..77 or 0..21
  cardId: string;
  isReversed: boolean;
}

interface TarotDeckPickerProps {
  stage: "shuffling" | "cutting" | "picking";
  question: string;
  spreadName: string;
  positions: SpreadPositionDef[];
  shuffledDeck: ShuffledDeckSlot[];
  pickedSlotIndices: number[];
  onCutDeck: (pileIndex: 0 | 1 | 2) => void;
  onSkipCut: () => void;
  onPickSlot: (slotIndex: number) => void;
  onAutoPickRemaining: () => void;
  onReshuffle: () => void;
  isCommitting?: boolean;
}

export function TarotDeckPicker({
  stage,
  question,
  spreadName,
  positions,
  shuffledDeck,
  pickedSlotIndices,
  onCutDeck,
  onSkipCut,
  onPickSlot,
  onAutoPickRemaining,
  onReshuffle,
  isCommitting = false,
}: TarotDeckPickerProps) {
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [layoutMode, setLayoutMode] = useState<"arc" | "ribbon">("arc");
  const [cuttingPile, setCuttingPile] = useState<number | null>(null);
  const ribbonRef = useRef<HTMLDivElement | null>(null);

  const totalDeckCount = shuffledDeck.length;
  const remainingCount = totalDeckCount - pickedSlotIndices.length;
  const nextPosition =
    pickedSlotIndices.length < positions.length ? positions[pickedSlotIndices.length] : null;

  useEffect(() => {
    setCuttingPile(null);
  }, [stage]);

  const handleSelectCutPile = (pile: 0 | 1 | 2) => {
    if (cuttingPile !== null) return;
    setCuttingPile(pile);
    window.setTimeout(() => {
      onCutDeck(pile);
    }, 520);
  };

  const scrollRibbonToSection = (ratio: number) => {
    const el = ribbonRef.current;
    if (!el) return;
    el.scrollTo({ left: Math.round((el.scrollWidth - el.clientWidth) * ratio), behavior: "smooth" });
  };

  // === PHASE 2A: RIFFLE SHUFFLE RITUAL ALTAR ===
  if (stage === "shuffling") {
    return (
      <section className="antique-frame tarot-altar-glow rounded-2xl py-12 px-4 flex flex-col items-center justify-center gap-6 overflow-hidden">
        <div className="relative w-64 h-48 flex items-center justify-center">
          <motion.div
            animate={{ scale: [0.92, 1.12, 0.96], opacity: [0.22, 0.45, 0.22] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="w-44 h-44 rounded-full bg-[var(--accent-gold)]/25 blur-2xl absolute"
          />
          {[-2, -1, 0, 1, 2].map((offset) => (
            <motion.div
              key={offset}
              initial={{ x: offset * 34, rotate: offset * 9, y: Math.abs(offset) * 5, opacity: 0.9 }}
              animate={{
                x: [offset * 38, offset * -24, offset * 28, 0],
                rotate: [offset * 10, offset * -7, offset * 5, 0],
                y: [Math.abs(offset) * 6, -10 + Math.abs(offset) * 3, Math.abs(offset) * 4, 0],
              }}
              transition={{
                duration: 0.95,
                ease: [0.22, 1, 0.36, 1],
                delay: Math.abs(offset) * 0.04,
              }}
              className="absolute w-24 aspect-[2/3] rounded-xl overflow-hidden border-2 border-[var(--accent-gold)]/85 shadow-xl"
              style={{ zIndex: 10 - Math.abs(offset) }}
            >
              <img src={TAROT_CARD_BACK_IMG} alt="洗牌中" className="w-full h-full object-cover" />
            </motion.div>
          ))}
        </div>

        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-0.5 rounded-full pill-gold">
            <Shuffle className="w-3 h-3" />
            完整 {totalDeckCount} 張牌組洗牌中
          </div>
          <div className="font-serif-editorial font-bold text-lg tone-cinnabar tracking-[0.18em]">
            凝神聚氣・雙疊交錯洗牌
          </div>
          <p className="text-xs text-[var(--text-muted)] max-w-md leading-relaxed">
            請在心中默念您的問題：「<strong className="text-[var(--text-main)]">{question}</strong>」，即將進入三疊切牌定氣儀式...
          </p>
        </div>
      </section>
    );
  }

  // === PHASE 2B: INTERACTIVE 3-PILE CUT RITUAL ===
  if (stage === "cutting") {
    const piles: { id: 0 | 1 | 2; title: string; sub: string; range: string }[] = [
      { id: 0, title: "左疊・溯源切牌", sub: "從前段切入・偏重因由與過去慣性", range: `第 1–${Math.floor(totalDeckCount / 3)} 張` },
      { id: 1, title: "中疊・核心切牌", sub: "從中段切入・直指當下能量核心", range: `第 ${Math.floor(totalDeckCount / 3) + 1}–${Math.floor((totalDeckCount * 2) / 3)} 張` },
      { id: 2, title: "右疊・開新切牌", sub: "從後段切入・呼應未來趨勢與轉折", range: `第 ${Math.floor((totalDeckCount * 2) / 3) + 1}–${totalDeckCount} 張` },
    ];

    return (
      <section className="antique-frame tarot-altar-glow rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full seal-stamp text-[11px] font-bold inline-flex items-center gap-1">
                <Scissors className="w-3 h-3" />
                儀式步驟：三疊切牌定氣
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full pill-gold font-bold">
                完整 {totalDeckCount} 張牌組
              </span>
            </div>
            <h3 className="font-serif-editorial text-lg font-bold">
              憑直覺任選一疊完成切牌，接著展開全部 {totalDeckCount} 張牌組
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              模擬真實塔羅桌「三疊切牌重整順序」儀式——您選擇的切牌位置會真實重排整副 {totalDeckCount} 張牌的順序。
            </p>
          </div>
          <button
            type="button"
            onClick={onSkipCut}
            className="text-xs px-3 py-1.5 rounded-xl surface-elevated hover:border-[var(--accent-gold)] font-semibold tone-gold cursor-pointer active:scale-95"
          >
            跳過切牌，直接展開 {totalDeckCount} 張 ▸
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto py-2">
          {piles.map((pile) => {
            const selected = cuttingPile === pile.id;
            return (
              <motion.button
                key={pile.id}
                type="button"
                disabled={cuttingPile !== null}
                onClick={() => handleSelectCutPile(pile.id)}
                whileHover={{ y: -8, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                animate={
                  cuttingPile === null
                    ? { opacity: 1, y: 0 }
                    : selected
                    ? { y: -16, scale: 1.06, opacity: 1 }
                    : { opacity: 0.35, scale: 0.95 }
                }
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="surface-card rounded-2xl p-4 border border-[var(--border-strong)]/60 hover:border-[var(--accent-cinnabar)] flex flex-col items-center gap-3 cursor-pointer shadow-sm group"
              >
                <div className="relative w-24 h-36 flex items-center justify-center my-1">
                  {/* Stacked 3D deck illusion */}
                  <div className="absolute w-22 aspect-[2/3] rounded-xl bg-[#2c2119] border border-[var(--accent-gold)]/50 translate-x-2 translate-y-2 shadow-sm" />
                  <div className="absolute w-22 aspect-[2/3] rounded-xl bg-[#3a2b20] border border-[var(--accent-gold)]/65 translate-x-1 translate-y-1 shadow-md" />
                  <div className="relative w-22 aspect-[2/3] rounded-xl overflow-hidden border-2 border-[var(--accent-gold)] group-hover:border-[var(--accent-cinnabar)] shadow-lg">
                    <img src={TAROT_CARD_BACK_IMG} alt={pile.title} className="w-full h-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 text-[#f8e7c2] text-[10px] font-mono py-0.5 text-center">
                      {pile.range}
                    </span>
                  </div>
                </div>
                <div className="text-center space-y-0.5">
                  <div className="font-serif-editorial font-bold text-sm group-hover:tone-cinnabar">
                    {pile.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] leading-snug">{pile.sub}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    );
  }

  // === PHASE 2C: COMPLETE 78-CARD (OR 22-CARD) FULL-DECK PICKER ===
  const isFull78 = totalDeckCount > 24;
  const upperRow = isFull78 ? shuffledDeck.slice(0, Math.ceil(totalDeckCount / 2)) : shuffledDeck;
  const lowerRow = isFull78 ? shuffledDeck.slice(Math.ceil(totalDeckCount / 2)) : [];

  const renderArcRow = (rowSlots: ShuffledDeckSlot[], rowLabel: string) => {
    const count = rowSlots.length;
    const mid = (count - 1) / 2;
    const maxAngle = isFull78 ? 22 : 26;
    const stepDeg = count > 1 ? (maxAngle * 2) / (count - 1) : 0;
    const overlapPx = isFull78 ? -46 : -36;

    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between px-2 text-[10px] font-mono text-[var(--text-muted)]">
          <span>{rowLabel}</span>
          <span>
            #{String(rowSlots[0].slotIndex + 1).padStart(2, "0")} — #
            {String(rowSlots[count - 1].slotIndex + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="flex items-end justify-center pt-10 pb-5 px-4 overflow-visible min-h-[156px]">
          <div className="flex items-end justify-center">
            {rowSlots.map((slot, localIdx) => {
              const isPicked = pickedSlotIndices.includes(slot.slotIndex);
              const isHovered = hoveredSlot === slot.slotIndex;
              const offset = localIdx - mid;
              const norm = mid > 0 ? offset / mid : 0; // -1 .. +1
              const angle = offset * stepDeg;
              const arcDropY = norm * norm * (isFull78 ? 26 : 30);

              return (
                <button
                  key={slot.slotIndex}
                  type="button"
                  disabled={isPicked || isCommitting || !nextPosition}
                  onMouseEnter={() => setHoveredSlot(slot.slotIndex)}
                  onMouseLeave={() => setHoveredSlot((prev) => (prev === slot.slotIndex ? null : prev))}
                  onFocus={() => setHoveredSlot(slot.slotIndex)}
                  onBlur={() => setHoveredSlot((prev) => (prev === slot.slotIndex ? null : prev))}
                  onClick={() => onPickSlot(slot.slotIndex)}
                  aria-label={`從完整 ${totalDeckCount} 張牌組選取第 ${slot.slotIndex + 1} 張牌`}
                  style={{
                    marginLeft: localIdx === 0 ? 0 : overlapPx,
                    transform: isPicked
                      ? `translateY(-54px) scale(0.75)`
                      : isHovered
                      ? `translateY(${arcDropY - 30}px) rotate(0deg) scale(1.18)`
                      : `translateY(${arcDropY}px) rotate(${angle}deg)`,
                    zIndex: isHovered ? 60 : localIdx + 1,
                  }}
                  className={`relative ${
                    isFull78 ? "w-[64px]" : "w-[78px]"
                  } aspect-[2/3] rounded-lg overflow-hidden border transition-all duration-200 ease-out focus:outline-none ${
                    isPicked
                      ? "opacity-0 pointer-events-none border-transparent"
                      : isHovered
                      ? "border-2 border-[var(--accent-cinnabar)] shadow-[0_14px_30px_rgba(166,44,34,0.38)] cursor-pointer ring-2 ring-[var(--accent-gold)]/70"
                      : "border-[var(--accent-gold)]/75 shadow-md cursor-pointer"
                  }`}
                >
                  <img
                    src={TAROT_CARD_BACK_IMG}
                    alt={`第 ${slot.slotIndex + 1} 張牌背`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {isHovered && !isPicked && (
                    <span className="absolute inset-x-0 bottom-0 bg-[#1a110b]/90 text-[#f9e5ba] text-[9.5px] font-mono font-bold py-0.5 text-center">
                      #{String(slot.slotIndex + 1).padStart(2, "0")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="antique-frame tarot-altar-glow rounded-2xl p-4 sm:p-6 space-y-5">
      {/* Top Ritual Command Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full seal-stamp text-[11px] font-bold inline-flex items-center gap-1">
              <Hand className="w-3 h-3" />
              親手抽牌（{pickedSlotIndices.length} / {positions.length}）
            </span>
            <span className="px-2.5 py-0.5 rounded-full pill-gold text-[11px] font-mono font-bold">
              完整牌組 {totalDeckCount} 張・剩餘 {remainingCount} 張
            </span>
            <h3 className="font-serif-editorial font-bold text-base sm:text-lg">
              {spreadName.split("（")[0]}
            </h3>
          </div>
          {nextPosition ? (
            <p className="text-xs text-[var(--text-muted)]">
              請靜心凝視下方完整 {totalDeckCount} 張牌陣，憑第一直覺點選一張作為{" "}
              <strong className="tone-cinnabar">
                第 {pickedSlotIndices.length + 1} 位【{nextPosition.label}】
              </strong>
              （{nextPosition.role}）
            </p>
          ) : (
            <p className="text-xs tone-jade font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              全數 {positions.length} 個牌位已親選完成，正在推演牌面互動與解讀...
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {/* Desktop View Mode Toggle: Dual-Arc Full Spread vs Continuous Ribbon */}
          <div className="hidden sm:inline-flex items-center p-0.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
            <button
              type="button"
              onClick={() => setLayoutMode("arc")}
              className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                layoutMode === "arc" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Layers className="w-3 h-3" />
              星軌全展 ({totalDeckCount})
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("ribbon")}
              className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                layoutMode === "ribbon" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <LayoutGrid className="w-3 h-3" />
              絲綢長卷
            </button>
          </div>

          <button
            type="button"
            disabled={isCommitting}
            onClick={onReshuffle}
            className="text-xs px-2.5 py-1.5 rounded-xl surface-elevated hover:border-[var(--border-strong)] font-semibold inline-flex items-center gap-1 cursor-pointer active:scale-95"
            title="重新洗牌與切牌"
          >
            <RefreshCw className="w-3 h-3 tone-gold" />
            重洗
          </button>

          <button
            type="button"
            disabled={isCommitting || !nextPosition}
            onClick={onAutoPickRemaining}
            className="text-xs px-3 py-1.5 rounded-xl pill-gold font-bold hover:opacity-90 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            直覺自動抽完 ▸
          </button>
        </div>
      </div>

      {/* Live Hover Telemetry Bar (Desktop) */}
      <div className="hidden sm:flex items-center justify-between px-3.5 py-1.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
        <span className="text-[var(--text-muted)]">
          ✦ 滑鼠輕滑牌背感受能量浮動，每張編號真實對應您洗牌切牌後的第 1–{totalDeckCount} 張實體牌位
        </span>
        <span className="font-mono font-bold tone-cinnabar">
          {hoveredSlot !== null
            ? `正感應第 #${String(hoveredSlot + 1).padStart(2, "0")} 張牌`
            : `待選第 ${Math.min(positions.length, pickedSlotIndices.length + 1)} / ${positions.length} 張`}
        </span>
      </div>

      {/* DESKTOP VIEW A: FULL 78-CARD DUAL-ARC (or 22-CARD SINGLE ARC) */}
      {layoutMode === "arc" && (
        <div className="hidden sm:block space-y-2 py-1">
          {renderArcRow(upperRow, isFull78 ? "上弧星軌（前半牌組）" : "22 張大阿爾克那全展星軌")}
          {isFull78 && lowerRow.length > 0 && renderArcRow(lowerRow, "下弧星軌（後半牌組）")}
        </div>
      )}

      {/* CONTINUOUS 78-CARD SILK RIBBON (Always on Mobile < sm, or Desktop when "ribbon" selected) */}
      <div className={`${layoutMode === "ribbon" ? "block" : "sm:hidden"} space-y-2.5`}>
        {isFull78 && (
          <div className="flex items-center justify-center gap-1.5 text-[10.5px]">
            <button
              type="button"
              onClick={() => scrollRibbonToSection(0)}
              className="px-2.5 py-1 rounded-full surface-elevated hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] font-mono font-bold cursor-pointer"
            >
              前段 #01–26
            </button>
            <button
              type="button"
              onClick={() => scrollRibbonToSection(0.5)}
              className="px-2.5 py-1 rounded-full surface-elevated hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] font-mono font-bold cursor-pointer"
            >
              中段 #27–52
            </button>
            <button
              type="button"
              onClick={() => scrollRibbonToSection(1)}
              className="px-2.5 py-1 rounded-full surface-elevated hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] font-mono font-bold cursor-pointer"
            >
              後段 #53–78
            </button>
          </div>
        )}

        <div
          ref={ribbonRef}
          className="flex flex-nowrap items-end overflow-x-auto pt-8 pb-4 px-5 no-scrollbar snap-x"
        >
          {shuffledDeck.map((slot, idx) => {
            const isPicked = pickedSlotIndices.includes(slot.slotIndex);
            return (
              <button
                key={slot.slotIndex}
                type="button"
                disabled={isPicked || isCommitting || !nextPosition}
                onClick={() => onPickSlot(slot.slotIndex)}
                aria-label={`從完整 ${totalDeckCount} 張牌組選取第 ${slot.slotIndex + 1} 張牌`}
                style={{
                  marginLeft: idx === 0 ? 0 : -26,
                  zIndex: idx + 1,
                }}
                className={`relative w-[68px] sm:w-[76px] shrink-0 snap-center aspect-[2/3] rounded-xl overflow-hidden border-2 transition-all duration-200 focus:outline-none ${
                  isPicked
                    ? "opacity-0 pointer-events-none border-transparent -translate-y-8 scale-75"
                    : "border-[var(--accent-gold)]/85 shadow-md cursor-pointer hover:z-40 hover:-translate-y-6 hover:scale-110 hover:border-[var(--accent-cinnabar)] active:-translate-y-5 active:scale-105"
                }`}
              >
                <img
                  src={TAROT_CARD_BACK_IMG}
                  alt={`第 ${slot.slotIndex + 1} 張牌背`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute bottom-1 right-1 text-[8.5px] font-mono font-bold px-1 rounded bg-black/70 text-[#f5e3be]">
                  {slot.slotIndex + 1}
                </span>
              </button>
            );
          })}
        </div>
        <div className="text-[10.5px] text-center text-[var(--text-muted)]">
          ← 左右橫滑完整 {totalDeckCount} 張絲綢牌卷，憑直覺輕點選牌 →
        </div>
      </div>

      {/* Live Target Spread Slots beneath Deck */}
      <div className="pt-3.5 border-t border-[var(--border-subtle)] space-y-2.5">
        <div className="text-[11px] font-bold text-[var(--text-muted)] text-center">
          已入陣牌位（依序抽滿 {positions.length} 張即刻展開 3D 翻牌與牌面互動解析）
        </div>
        <div
          className={`flex flex-nowrap overflow-x-auto gap-2.5 pb-1.5 px-1 no-scrollbar snap-x ${
            positions.length <= 5 ? "sm:justify-center" : "lg:justify-center"
          }`}
        >
          {positions.map((pos, sIdx) => {
            const filled = sIdx < pickedSlotIndices.length;
            const pickedSlotNum = filled ? pickedSlotIndices[sIdx] + 1 : null;
            const isNext = sIdx === pickedSlotIndices.length;
            return (
              <div
                key={pos.label + sIdx}
                className="w-[74px] sm:w-[88px] shrink-0 snap-center space-y-1 text-center"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={filled ? `filled-${pickedSlotNum}` : `empty-${sIdx}`}
                    initial={filled ? { y: -24, scale: 0.85, opacity: 0 } : false}
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className={`relative aspect-[2/3] rounded-xl flex items-center justify-center overflow-hidden transition-all ${
                      filled
                        ? "border-2 border-[var(--accent-cinnabar)] shadow-md"
                        : isNext
                        ? "border-2 border-dashed border-[var(--accent-gold)] bg-[var(--accent-gold-bg)] animate-pulse"
                        : "border border-dashed border-[var(--border-strong)]/60 surface-elevated/50"
                    }`}
                  >
                    {filled ? (
                      <>
                        <img
                          src={TAROT_CARD_BACK_IMG}
                          alt="已選牌"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-1 right-1 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-black/75 text-[#fae7bd]">
                          #{String(pickedSlotNum).padStart(2, "0")}
                        </span>
                      </>
                    ) : (
                      <span className="font-mono text-xs font-bold tone-gold">{sIdx + 1}</span>
                    )}
                  </motion.div>
                </AnimatePresence>
                <div className="text-[10px] font-bold truncate text-[var(--text-muted)]">
                  {pos.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

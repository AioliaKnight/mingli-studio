"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DaoistBaziProfile } from "@/lib/types";
import { Scale, Sparkles } from "lucide-react";

export function BaziBoneWeightCard({
  boneWeight,
}: {
  boneWeight: DaoistBaziProfile["boneWeight"];
}) {
  const isDefaultFemale = boneWeight.genderMode === "坤造（女命版）";
  const [viewAltGender, setViewAltGender] = useState(false);

  const activeModeLabel = viewAltGender
    ? isDefaultFemale
      ? "乾造（男命版）"
      : "坤造（女命版）"
    : boneWeight.genderMode || "乾造（男命版）";

  const activePoem = viewAltGender && boneWeight.altGenderPoem ? boneWeight.altGenderPoem : boneWeight.poem;
  const activeNote = viewAltGender && boneWeight.altGenderNote ? boneWeight.altGenderNote : boneWeight.modernNote;
  const weightDecimal = boneWeight.weightDecimal || (boneWeight.weightTenths / 10).toFixed(1);
  const percentile = boneWeight.percentile ?? Math.min(98, Math.max(8, Math.round(((boneWeight.weightTenths - 21) / 51) * 100)));
  const rulerPct = Math.min(97, Math.max(3, ((boneWeight.weightTenths - 21) / (72 - 21)) * 100));

  return (
    <section
      id="bazi-bone-weight"
      className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-strong)]/60 scroll-mt-20"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Scale className="w-4 h-4 tone-cinnabar" />
            八字重量精算（唐・袁天罡稱骨算命系統）
          </h3>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            依農曆年干支、出生月、日與時辰精準加總斤兩，支援乾造男命／坤造女命雙版本原典歌訣與閏月古法校準。
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-serif-editorial text-lg sm:text-xl font-extrabold px-3 py-0.5 rounded-xl pill-cinnabar">
            {boneWeight.label}
            <span className="ml-1.5 font-mono text-xs font-bold opacity-85">({weightDecimal} 兩)</span>
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full pill-gold font-bold">{boneWeight.tier}</span>
        </div>
      </div>

      {/* 4-Pillar Bone Weight Components */}
      {boneWeight.components && boneWeight.components.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {boneWeight.components.map((comp, idx) => {
            const sharePct = Math.round((comp.weightTenths / Math.max(1, boneWeight.weightTenths)) * 100);
            return (
              <div
                key={comp.pillar}
                className="surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]/80"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold tone-gold">{comp.pillar}</span>
                  <span className="text-[var(--text-muted)] font-medium">{comp.sourceLabel}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-serif-editorial text-base font-bold text-[var(--text-main)]">
                    {comp.weightText}
                  </span>
                  <span className="font-mono text-[11px] tone-cinnabar font-bold">
                    +{(comp.weightTenths / 10).toFixed(1)} 兩
                  </span>
                </div>
                <div className="h-1.5 rounded-full bar-track overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(10, sharePct)}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.06 }}
                    style={{ backgroundColor: idx === 2 || idx === 3 ? "#a62c22" : "#8c5a14" }}
                  />
                </div>
                <div className="text-[10px] text-[var(--text-muted)] text-right font-mono">
                  佔總重 {sharePct}%
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Theoretical Population Percentile Ruler */}
      <div className="rounded-xl px-3.5 py-3 surface-elevated space-y-2 border border-[var(--border-subtle)]/70">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--text-main)]">
            全人群骨重分布座標（{boneWeight.breakdown}）
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-full pill-jade font-bold">
            高於約 {percentile}% 生辰組合
          </span>
        </div>
        <div className="relative h-2.5 rounded-full overflow-hidden bg-gradient-to-r from-[#254f7a]/30 via-[#8c5a14]/35 to-[#1b664f]/45 border border-[var(--border-subtle)]">
          {/* Population mean marker around 3.9 兩 (~35% on 2.1..7.2 scale) */}
          <div
            className="absolute inset-y-0 w-[1.5px] bg-[var(--text-muted)]/50"
            style={{ left: "35.3%" }}
            title="全人群平均骨重約 3.9 兩"
          />
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--accent-cinnabar)] border-2 border-[#fdf8ee] shadow-sm"
            initial={{ left: "35%" }}
            animate={{ left: `${rulerPct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          />
        </div>
        <div className="flex justify-between text-[9.5px] text-[var(--text-muted)]">
          <span>2.1 兩（白手起步）</span>
          <span>3.9 兩（均值中線）</span>
          <span>5.0 兩（厚福分水嶺）</span>
          <span>7.2 兩（極品上限）</span>
        </div>
      </div>

      {/* Classical Verse & Modern Editorial Translation with Gender Edition Switch */}
      <div className="surface-elevated rounded-xl p-4 space-y-2.5 border-l-4 border-[var(--accent-gold)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tone-gold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            原典稱骨批詩 · {activeModeLabel}
          </span>
          {boneWeight.altGenderPoem && (
            <button
              type="button"
              onClick={() => setViewAltGender((v) => !v)}
              className="text-[11px] px-2.5 py-0.5 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold transition-all cursor-pointer"
            >
              切換對照：{viewAltGender ? boneWeight.genderMode : isDefaultFemale ? "乾造（男命版）" : "坤造（女命版）"}
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeModeLabel}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-2"
          >
            <blockquote className="surface-card rounded-lg px-3.5 py-2.5 font-serif-editorial text-sm sm:text-[15px] leading-relaxed text-[var(--text-main)]">
              「{activePoem}」
            </blockquote>
            <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
              <strong className="tone-jade">現代白話解析：</strong>
              {activeNote}
            </p>
          </motion.div>
        </AnimatePresence>

        {boneWeight.leapMonthNote && (
          <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-gold leading-relaxed">
            <strong>閏月計重校準：</strong>
            {boneWeight.leapMonthNote}
          </div>
        )}
        <div className="text-[10.5px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]/60">
          備註：稱骨算命屬道家民俗精簡參考模型，核心人生格局與流年進退仍須以「子平四柱格局 × 五行喜用 × 十年大運」為主軸合參。
        </div>
      </div>
    </section>
  );
}

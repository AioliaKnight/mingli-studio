"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BaziResult, ElementName, NameGridDetail, NameologyResult } from "@/lib/types";
import { ArrowRight, CheckCircle2, HeartHandshake, Sparkles, Type } from "lucide-react";

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

export function BaziNameologyTab({
  bazi,
  nameology,
}: {
  bazi: BaziResult;
  nameology: NameologyResult;
}) {
  const { dayMaster } = bazi;
  const [selectedGrid, setSelectedGrid] = useState<NameGridDetail["label"]>("人格");
  const detailedGrids = nameology.fiveGridsDetailed || [];
  const sanCaiNodes = useMemo(
    () =>
      (["天格", "人格", "地格"] as const)
        .map((lbl) => detailedGrids.find((g) => g.label === lbl))
        .filter((g): g is NameGridDetail => Boolean(g)),
    [detailedGrids]
  );
  const activeGridObj =
    detailedGrids.find((g) => g.label === selectedGrid) || detailedGrids[1] || detailedGrids[0];

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2">
            <Type className="w-4 h-4 tone-indigo" />
            康熙五格姓名學深度剖析 × 八字補運選字（{nameology.analyzedName}）
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            拆解天、人、地、外、總五格 81 數理吉凶、三才生克流向與姓名對事業／財富／感情的後天影響。
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full pill-gold font-bold">
          契合度 {nameology.baziMatchScore}/100 · 三才【{nameology.sanCai}】
        </span>
      </div>

      {/* Animated Visual SanCai Flow Diagram (天格 → 人格 → 地格) */}
      {nameology.sanCaiFlow && (
        <div className="surface-elevated rounded-xl p-4 space-y-3.5 border-l-4 border-[var(--accent-gold)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold tone-gold flex items-center gap-1.5 flex-wrap">
              <span>三才生克流向圖譜：</span>
              <span className="font-serif-editorial text-sm text-[var(--text-main)]">
                {nameology.sanCaiFlow.relation}
              </span>
            </div>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
              {nameology.sanCaiFlow.grade}
            </span>
          </div>

          {sanCaiNodes.length === 3 && (
            <div className="flex items-center justify-between gap-1.5 sm:gap-3 py-1">
              {sanCaiNodes.map((node, i) => (
                <React.Fragment key={node.label}>
                  <motion.button
                    type="button"
                    onClick={() => setSelectedGrid(node.label)}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: i * 0.08 }}
                    className={`flex-1 rounded-xl px-2.5 py-2.5 text-center border transition-all cursor-pointer ${
                      selectedGrid === node.label
                        ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                        : "surface-card border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                    }`}
                  >
                    <div className="text-[10px] text-[var(--text-muted)] font-bold">{node.label}</div>
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                      <span className="font-mono font-extrabold text-base sm:text-lg leading-none">
                        {node.num}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${EL_COLOR[node.element]}`}>
                        {node.element}
                      </span>
                    </div>
                    <div className="text-[9.5px] text-[var(--text-muted)] mt-1 truncate">
                      {node.baziFit}
                    </div>
                  </motion.button>
                  {i < 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.12 + i * 0.08 }}
                      className="shrink-0 flex flex-col items-center tone-gold"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
            {nameology.sanCaiFlow.explanation}
          </p>
        </div>
      )}

      {/* Interactive 5-Grid Cards + Animated Selected Grid Detail */}
      {detailedGrids.length > 0 && (
        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {detailedGrids.map((g) => {
              const active = g.label === selectedGrid;
              const fitClass =
                g.baziFit === "喜用加分"
                  ? "pill-jade"
                  : g.baziFit === "偏忌宜調"
                  ? "pill-cinnabar"
                  : "surface-card text-[var(--text-muted)]";
              return (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => setSelectedGrid(g.label)}
                  className={`relative rounded-xl py-2 px-1 sm:p-3 text-center transition-all cursor-pointer border active:scale-95 ${
                    active
                      ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                      : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="text-[10px] sm:text-[11px] font-bold text-[var(--text-muted)]">
                    {g.label}
                  </div>
                  <div className="text-base sm:text-xl font-mono font-extrabold text-[var(--text-main)] mt-0.5 leading-none">
                    {g.num}
                  </div>
                  <div className="flex items-center justify-center gap-0.5 sm:gap-1 mt-1.5 flex-wrap">
                    <span className={`text-[9.5px] sm:text-[10px] px-1.5 py-0.2 sm:py-0.5 rounded font-bold ${EL_COLOR[g.element]}`}>
                      {g.element}
                    </span>
                    <span className={`hidden sm:inline text-[9.5px] px-1.5 py-0.5 rounded font-bold ${fitClass}`}>
                      {g.baziFit}
                    </span>
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] mt-1 truncate">
                    {g.luck.split("（")[0]}
                  </div>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeGridObj && (
              <motion.div
                key={activeGridObj.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="surface-elevated rounded-xl p-4 space-y-1.5 text-xs border border-[var(--border-subtle)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm">
                    {activeGridObj.label}（{activeGridObj.num} 數・五行屬{activeGridObj.element}）—{" "}
                    <span className="tone-gold">{activeGridObj.domain}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full pill-gold font-bold text-[11px]">
                    81 數理：{activeGridObj.luck}
                  </span>
                </div>
                <p className="leading-relaxed text-[var(--text-main)]/92">{activeGridObj.commentary}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Nameology 4-Facet Commentary Cards */}
      {nameology.facets && nameology.facets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {nameology.facets.map((nf, idx) => (
            <motion.div
              key={nf.facet}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="surface-elevated rounded-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 tone-cinnabar" />
                  姓名對【{nf.facet}】之影響
                </span>
                <span className="text-xs font-mono font-bold tone-gold">{nf.score} 分</span>
              </div>
              <div className="h-1 rounded-full bar-track overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(15, nf.score))}%` }}
                  transition={{ duration: 0.55, delay: 0.08 * idx }}
                  style={{
                    backgroundColor: nf.score >= 82 ? "#1b664f" : nf.score >= 70 ? "#8c5a14" : "#a62c22",
                  }}
                />
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/92">{nf.verdict}</p>
              <div className="text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)] flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                <span>{nf.tip}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Recommended Radicals & Auspicious Characters for XiYong */}
      {nameology.recommendedRadicals && nameology.recommendedRadicals.length > 0 && (
        <div className="rounded-xl p-4 surface-elevated space-y-3 border border-[var(--border-strong)]/60">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-bold tone-cinnabar flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              專屬補運命名／藝名／品牌字號推薦（對齊八字喜用：{dayMaster.xiYong.join("、")}）
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">可用於英文名意象、自媒體稱呼或公司字號</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {nameology.recommendedRadicals.map((rec) => (
              <div key={rec.element} className="surface-card rounded-xl p-3 space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded font-bold ${EL_COLOR[rec.element]}`}>
                    補【{rec.element}】喜用
                  </span>
                  <span className="text-[var(--text-muted)]">推薦部首：{rec.radicals}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[var(--text-muted)]">康熙吉字參考：</span>
                  {rec.sampleChars.map((ch) => (
                    <span
                      key={ch}
                      className="font-serif-editorial text-sm font-bold px-2 py-0.5 rounded-md surface-elevated border border-[var(--border-subtle)]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed flex items-start gap-1.5">
            <ArrowRight className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
            <span>{nameology.namingAdvice}</span>
          </p>
        </div>
      )}
    </section>
  );
}

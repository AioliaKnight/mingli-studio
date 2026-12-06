"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { BaziResult, ElementName, NameGridDetail, NameologyResult } from "@/lib/types";
import { AppDialog } from "@/components/common/AppDialog";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Type,
} from "lucide-react";

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

function getSanCaiBadgeClass(grade?: string, classicalLuck?: string): string {
  if (classicalLuck === "大吉" || grade === "上吉連生") return "pill-jade";
  if (classicalLuck === "凶" || grade === "磨練相克") return "pill-cinnabar";
  return "pill-gold";
}

function get81LuckBadgeClass(luckText: string): string {
  if (luckText.startsWith("大吉")) return "pill-jade";
  if (luckText.startsWith("平慎")) return "pill-cinnabar";
  return "pill-gold";
}

export function BaziNameologyTab({
  bazi,
  nameology,
}: {
  bazi: BaziResult;
  nameology: NameologyResult;
}) {
  const { dayMaster } = bazi;
  const [modalGridIdx, setModalGridIdx] = useState<number | null>(null);
  const detailedGrids = nameology.fiveGridsDetailed || [];
  const sanCaiNodes = useMemo(
    () =>
      (["天格", "人格", "地格"] as const)
        .map((lbl) => detailedGrids.find((g) => g.label === lbl))
        .filter((g): g is NameGridDetail => Boolean(g)),
    [detailedGrids]
  );
  const modalGridObj =
    modalGridIdx !== null ? detailedGrids[modalGridIdx] || null : null;

  const openGridByLabel = (lbl: NameGridDetail["label"]) => {
    const idx = detailedGrids.findIndex((g) => g.label === lbl);
    if (idx >= 0) setModalGridIdx(idx);
  };

  const sanCaiBadgeClass = getSanCaiBadgeClass(
    nameology.sanCaiFlow?.grade,
    nameology.sanCaiFlow?.classicalLuck
  );

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-serif-editorial text-lg font-bold flex items-center gap-2 flex-wrap">
            <Type className="w-4 h-4 tone-indigo" />
            <span>康熙五格姓名學深度剖析 × 八字補運選字（{nameology.analyzedName}）</span>
            {nameology.normalizedTraditionalName && (
              <span className="text-[11px] px-2 py-0.5 rounded-full pill-indigo font-semibold">
                康熙繁體正字：{nameology.normalizedTraditionalName}
              </span>
            )}
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            融合康熙 1,168 實查字庫、熊崎氏正宗 81 數理（超 81 減 80）、125 組三才吉凶原典與 12 生肖字根逐字實查。
          </p>
        </div>
        <span
          className={`text-xs px-3 py-1 rounded-full font-bold ${
            nameology.baziMatchScore >= 80
              ? "pill-jade"
              : nameology.baziMatchScore >= 65
              ? "pill-gold"
              : "pill-cinnabar"
          }`}
        >
          綜合評分 {nameology.baziMatchScore}/100 · 三才【{nameology.sanCai}】
        </span>
      </div>

      {/* Transparent 4-Pillar 100-Point Nameology Score Breakdown */}
      {nameology.scoreBreakdown && nameology.scoreBreakdown.length > 0 && (
        <div className="surface-elevated rounded-xl p-4 space-y-3 border border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold tone-gold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>姓名四維百分配分核帳（公開透明・天格祖姓不扣分）</span>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              合計 <strong className="tone-cinnabar text-xs">{nameology.baziMatchScore}</strong> / 100 分
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {nameology.scoreBreakdown.map((pillar, idx) => {
              const pct = Math.round((pillar.score / pillar.maxScore) * 100);
              const barColor = pct >= 76 ? "#1b664f" : pct >= 55 ? "#8c5a14" : "#a62c22";
              return (
                <div
                  key={pillar.key}
                  className="surface-card rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]/80"
                >
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-bold text-[var(--text-main)]">{pillar.label}</span>
                    <span className="font-mono font-extrabold" style={{ color: barColor }}>
                      {pillar.score}
                      <span className="text-[10px] font-normal text-[var(--text-muted)]">
                        /{pillar.maxScore}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bar-track overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.06 }}
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                  <p className="text-[10.5px] leading-snug text-[var(--text-muted)]">{pillar.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Animated Visual SanCai Flow Diagram (天格 → 人格 → 地格) */}
      {nameology.sanCaiFlow && (
        <div
          className={`surface-elevated rounded-xl p-4 space-y-3.5 border-l-4 ${
            nameology.sanCaiFlow.grade === "上吉連生"
              ? "border-[#1b664f]"
              : nameology.sanCaiFlow.grade === "磨練相克"
              ? "border-[#a62c22]"
              : "border-[var(--accent-gold)]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold tone-gold flex items-center gap-1.5 flex-wrap">
              <span>125 組三才生克流向圖譜：</span>
              <span className="font-serif-editorial text-sm text-[var(--text-main)]">
                {nameology.sanCaiFlow.relation}
              </span>
            </div>
            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${sanCaiBadgeClass}`}>
              {nameology.sanCaiFlow.classicalLuck ? `${nameology.sanCaiFlow.classicalLuck}・` : ""}
              {nameology.sanCaiFlow.grade}
            </span>
          </div>

          {sanCaiNodes.length === 3 && (
            <div className="flex items-center justify-between gap-1.5 sm:gap-3 py-1">
              {sanCaiNodes.map((node, i) => (
                <React.Fragment key={node.label}>
                  <motion.button
                    type="button"
                    onClick={() => openGridByLabel(node.label)}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: i * 0.08 }}
                    className="flex-1 rounded-xl px-2.5 py-2.5 text-center border transition-all cursor-pointer surface-card border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:shadow-sm active:scale-95"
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

      {/* Real Character-by-Character Zodiac Radical Audit */}
      {nameology.zodiacAudit && (
        <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 tone-indigo" />
              <span>
                生肖姓名學逐字字根實查（屬{nameology.zodiacAudit.zodiac}・{nameology.zodiacAudit.branch}）
              </span>
            </div>
            <span
              className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                nameology.zodiacAudit.grade === "生肖大合" || nameology.zodiacAudit.grade === "生肖偏吉"
                  ? "pill-jade"
                  : nameology.zodiacAudit.grade === "生肖須調"
                  ? "pill-cinnabar"
                  : "pill-gold"
              }`}
            >
              {nameology.zodiacAudit.grade}（{nameology.zodiacAudit.fitScore}/15分）
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {nameology.zodiacAudit.matchedGoodChars.map((ch) => (
              <span
                key={`good-${ch}`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full pill-jade font-bold text-[11px]"
              >
                <CheckCircle2 className="w-3 h-3" />
                喜用命中：「{ch}」
              </span>
            ))}
            {nameology.zodiacAudit.matchedBadChars.map((ch) => (
              <span
                key={`bad-${ch}`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full pill-cinnabar font-bold text-[11px]"
              >
                <AlertTriangle className="w-3 h-3" />
                忌用留意：「{ch}」
              </span>
            ))}
            {nameology.zodiacAudit.matchedGoodChars.length === 0 &&
              nameology.zodiacAudit.matchedBadChars.length === 0 && (
                <span className="px-2.5 py-0.5 rounded-full pill-gold font-semibold text-[11px]">
                  名用字根對屬{nameology.zodiacAudit.zodiac}呈平穩中性，無明顯沖害
                </span>
              )}
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
            {nameology.zodiacAudit.summary}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-[var(--border-subtle)]/70">
            {nameology.zodiacAudit.tip}
          </p>
        </div>
      )}

      {/* Interactive 5-Grid Cards — Click Any Grid for Instant Popup Detail */}
      {detailedGrids.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span className="font-bold text-[var(--text-main)]">五格 81 數理剖象總覽（點擊任一格位彈出完整詳解）</span>
            <span className="hidden sm:inline">天格祖姓・人格主運・地格前運・外格人脈・總格後運</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {detailedGrids.map((g, idx) => {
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
                  onClick={() => setModalGridIdx(idx)}
                  className="relative rounded-xl py-2.5 px-1 sm:p-3 text-center transition-all cursor-pointer border active:scale-95 surface-elevated border-transparent hover:border-[var(--accent-gold)] hover:shadow-sm group"
                >
                  <div className="text-[10px] sm:text-[11px] font-bold text-[var(--text-muted)] group-hover:tone-cinnabar">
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
                <span
                  className={`text-xs font-mono font-bold ${
                    nf.score >= 80 ? "tone-jade" : nf.score >= 65 ? "tone-gold" : "tone-cinnabar"
                  }`}
                >
                  {nf.score} 分
                </span>
              </div>
              <div className="h-1 rounded-full bar-track overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(15, nf.score))}%` }}
                  transition={{ duration: 0.55, delay: 0.08 * idx }}
                  style={{
                    backgroundColor: nf.score >= 80 ? "#1b664f" : nf.score >= 65 ? "#8c5a14" : "#a62c22",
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
                  <span className="text-[11px] text-[var(--text-muted)]">康熙實查吉字：</span>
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

      {/* Five-Grid 81 Numerology Detail Popup Modal (Prev/Next Navigation) */}
      <AppDialog
        open={modalGridObj !== null}
        onOpenChange={(o) => {
          if (!o) setModalGridIdx(null);
        }}
        title={
          modalGridObj
            ? `${modalGridObj.label}（${modalGridObj.num} 數 · 五行屬${modalGridObj.element}）`
            : "五格數理詳解"
        }
        description={modalGridObj?.domain}
        icon={<Type className="w-4 h-4" />}
        maxWidthClass="sm:max-w-lg"
        footer={
          modalGridIdx !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setModalGridIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + detailedGrids.length) % detailedGrids.length
                  )
                }
                className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一格
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {modalGridIdx + 1} / {detailedGrids.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setModalGridIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % detailedGrids.length
                  )
                }
                className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一格
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        }
      >
        {modalGridObj && (
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 surface-elevated rounded-2xl p-4 border border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${EL_COLOR[modalGridObj.element]}`}>
                  五行屬{modalGridObj.element}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                    modalGridObj.baziFit === "喜用加分"
                      ? "pill-jade"
                      : modalGridObj.baziFit === "偏忌宜調"
                      ? "pill-cinnabar"
                      : "pill-gold"
                  }`}
                >
                  八字呼應：{modalGridObj.baziFit}
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${get81LuckBadgeClass(
                  modalGridObj.luck
                )}`}
              >
                81 數理：{modalGridObj.luck}
              </span>
            </div>
            <div className="surface-elevated rounded-xl p-4 border-l-4 border-[var(--accent-gold)] space-y-1.5">
              <div className="text-xs font-bold tone-gold">格位深度釋義</div>
              <p className="text-sm leading-[1.85] text-[var(--text-main)]/94">{modalGridObj.commentary}</p>
            </div>
          </div>
        )}
      </AppDialog>
    </section>
  );
}

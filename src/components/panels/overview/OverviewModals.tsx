"use client";

import React from "react";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import type { MasterCommentaryChapter, UnifiedAnalysisResponse } from "@/lib/types";
import { AppDialog } from "@/components/common/AppDialog";
import { auditQiongtongAndDitiansui } from "@/lib/data/baziQiongtongDitiansuiDB";
import { lookupSanmingRishi } from "@/lib/data/sanmingRishi120DB";
import { matchZiWeiClassicalVerses } from "@/lib/data/ziweiClassicsCanonDB";
import { analyzeAstroClassics } from "@/lib/data/astroClassicsCanonDB";
import { calculateVimshottariTimeline } from "@/lib/data/vedicDasha9DB";
import { lookupGeneKey } from "@/lib/data/geneKeys64DB";

export function OverviewChapterModal({
  chapters,
  modalChapterIdx,
  onChangeIdx,
}: {
  chapters: MasterCommentaryChapter[];
  modalChapterIdx: number | null;
  onChangeIdx: React.Dispatch<React.SetStateAction<number | null>>;
}) {
  const modalChapter = modalChapterIdx !== null ? chapters[modalChapterIdx] ?? null : null;

  return (
    <AppDialog
      open={modalChapter !== null}
      onOpenChange={(o) => {
        if (!o) onChangeIdx(null);
      }}
      title={modalChapter ? `第${modalChapter.numeral}章 · ${modalChapter.title}` : "大師章節批示"}
      description={modalChapter?.subtitle}
      icon={<BookOpen className="w-4 h-4" />}
      maxWidthClass="sm:max-w-2xl"
      footer={
        modalChapterIdx !== null && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() =>
                onChangeIdx((prev) =>
                  prev === null ? 0 : (prev - 1 + chapters.length) % chapters.length
                )
              }
              className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              上一章
            </button>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              第 {modalChapterIdx + 1} 章 / 共 {chapters.length} 章
            </span>
            <button
              type="button"
              onClick={() =>
                onChangeIdx((prev) => (prev === null ? 0 : (prev + 1) % chapters.length))
              }
              className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              下一章
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      }
    >
      {modalChapter && (
        <div className="p-5 space-y-4">
          <div className="text-xs sm:text-sm font-bold tone-cinnabar bg-[var(--accent-cinnabar-bg)] px-4 py-3 rounded-xl leading-relaxed">
            {modalChapter.headline}
          </div>
          <p className="text-sm sm:text-[15px] leading-[1.95] text-[var(--text-main)]/94">
            {modalChapter.body}
          </p>
          {(modalChapter.brightSide || modalChapter.hardTruth) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
              {modalChapter.brightSide && (
                <div className="surface-elevated rounded-xl p-3 border-l-4 border-[#1b664f] space-y-1">
                  <div className="font-bold tone-jade">✦ 優勢明牌（好）</div>
                  <p className="text-[var(--text-main)]/92">{modalChapter.brightSide}</p>
                </div>
              )}
              {modalChapter.hardTruth && (
                <div className="surface-elevated rounded-xl p-3 border-l-4 border-[#a62c22] space-y-1">
                  <div className="font-bold tone-cinnabar">▸ 結構硬傷（壞）</div>
                  <p className="text-[var(--text-main)]/92">{modalChapter.hardTruth}</p>
                </div>
              )}
            </div>
          )}
          <div className="editorial-callout callout-gold text-xs sm:text-[13px] leading-relaxed">
            <strong className="tone-gold">▸ 核心結論：</strong>
            {modalChapter.keyTakeaway}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {modalChapter.sources.map((src) => (
              <span key={src} className="tag-slip pill-gold font-medium">
                {src}
              </span>
            ))}
          </div>
        </div>
      )}
    </AppDialog>
  );
}

export function OverviewClassicDossierModal({
  open,
  onOpenChange,
  userName,
  data,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName: string;
  data: UnifiedAnalysisResponse;
}) {
  const allStems = data.bazi.pillars.flatMap((p) => [
    p.gan,
    ...(p.hiddenStems || []).map((h) => h.gan),
  ]);
  const qt = auditQiongtongAndDitiansui({
    dayMaster: data.bazi.dayMaster.gan,
    monthBranch: data.bazi.pillars[1]?.zhi || "寅",
    allStemsAndHidden: allStems,
  });
  const sm = lookupSanmingRishi(
    data.bazi.dayMaster.gan,
    data.bazi.pillars[3]?.zhi || "午"
  );
  const zw = matchZiWeiClassicalVerses(data.ziwei.palaces);
  const astroC = analyzeAstroClassics({
    planets: data.natalChart.planets,
    ascendantSign: data.natalChart.ascendantSign,
    ascendantDegree: data.natalChart.ascendantDegree,
  });
  const targetYr = new Date().getFullYear();
  const dasha = data.vedicNakshatra
    ? calculateVimshottariTimeline({
        siderealMoonDeg: data.vedicNakshatra.siderealMoonDeg,
        birthYear: targetYr - (data.annualProfection?.age ?? 30),
        targetYear: targetYr,
      })
    : null;
  const sunGate = data.humanDesign.personality[0]?.gate;
  const gk = typeof sunGate === "number" ? lookupGeneKey(sunGate) : null;

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`${userName} · 東西七大古典典籍實盤核帳總覽`}
      description="橫跨《窮通寶鑑》《三命通會》《滴天髓》《紫微全書》《Picatrix 旬度恆星》《吠陀 BPHS 120年大運》與《基因天命 64 閘門》"
      icon={<BookOpen className="w-4 h-4" />}
      maxWidthClass="sm:max-w-3xl"
    >
      <div className="p-4 sm:p-5 space-y-3 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {qt && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--accent-gold)]/30">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-editorial font-extrabold tone-cinnabar">
                  1. 《窮通寶鑑》120 調候 · {qt.entry.dayMaster}生{qt.entry.monthBranch}月
                </span>
                <span className="tag-slip pill-gold font-bold">{qt.grade.split("・")[0]}</span>
              </div>
              <p className="italic text-[var(--text-main)]">「{qt.entry.classicalQuote}」</p>
              <p className="text-[var(--text-muted)] leading-relaxed">{qt.verdict}</p>
            </div>
          )}

          {sm && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-editorial font-extrabold tone-gold">
                  2. 《三命通會》論日時 · {sm.classicalPattern}
                </span>
                <span className="tag-slip pill-jade font-bold">{sm.tier}</span>
              </div>
              <p className="italic text-[var(--text-main)]">「{sm.classicalQuote}」</p>
              <p className="text-[var(--text-muted)] leading-relaxed">{sm.lateLifeSummary}</p>
            </div>
          )}

          {qt && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
              <span className="font-serif-editorial font-extrabold tone-indigo block">
                3. 《滴天髓・天干》· {qt.ditiansui.stem}{qt.ditiansui.element}「{qt.ditiansui.title}」
              </span>
              <p className="italic text-[var(--text-main)]">「{qt.ditiansui.originalVerse}」</p>
              <p className="text-[var(--text-muted)] leading-relaxed">{qt.ditiansui.careerTalent}</p>
            </div>
          )}

          {zw.matched[0] && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif-editorial font-extrabold tone-cinnabar">
                  4. 《紫微全書・骨髓賦》· {zw.matched[0].name}
                </span>
                <span className="tag-slip pill-gold font-bold">共命中 {zw.matched.length} 條</span>
              </div>
              <p className="italic text-[var(--text-main)]">「{zw.matched[0].originalVerse}」</p>
              <p className="text-[var(--text-muted)] leading-relaxed">{zw.matched[0].modernAdvice}</p>
            </div>
          )}

          {astroC.sunDecan && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
              <span className="font-serif-editorial font-extrabold tone-indigo block">
                5. 古典 36 旬度 × 《Picatrix》恆星 · {astroC.sunDecan.signZh}第{astroC.sunDecan.decanNum}旬
              </span>
              <p className="text-[var(--text-main)] font-semibold">
                {astroC.sunDecan.titleZh}（塔羅共振：{astroC.sunDecan.tarotCardZh}）
                {astroC.fixedStarHits[0]
                  ? ` ｜ 恆星合相：${astroC.fixedStarHits[0].planetName} ☌ ${astroC.fixedStarHits[0].star.nameZh}`
                  : ""}
              </p>
              <p className="text-[var(--text-muted)] leading-relaxed">{astroC.sunDecan.modernTrait}</p>
            </div>
          )}

          {dasha && (
            <div className="surface-elevated rounded-xl p-3.5 space-y-1.5 border border-[var(--border-subtle)]">
              <span className="font-serif-editorial font-extrabold tone-jade block">
                6. 印度吠陀《BPHS》120 年大運 · {dasha.currentMahadasha.planet.nameZh}大運
              </span>
              <p className="text-[var(--text-main)] font-semibold">
                當下行運：{dasha.currentMahadasha.startAge}–{dasha.currentMahadasha.endAge} 歲（小運：{dasha.currentAntardashaPlanet.nameZh}）
              </p>
              <p className="text-[var(--text-muted)] leading-relaxed">{dasha.currentMahadasha.planet.careerWealth}</p>
            </div>
          )}
        </div>

        {gk && (
          <div className="surface-card rounded-xl p-3.5 border border-[var(--accent-jade)]/40 space-y-1">
            <div className="font-serif-editorial font-extrabold tone-jade">
              7. 人類圖 × 基因天命（第 {gk.gate} 閘門 · {gk.hexagramZh}卦）：{gk.shadowZh.split("（")[0]} → {gk.giftZh.split("（")[0]} → {gk.siddhiZh.split("（")[0]}
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">{gk.upgradePractice}</p>
          </div>
        )}
      </div>
    </AppDialog>
  );
}

"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BaziResult, ElementName } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { BookOpen, CalendarRange, Compass, ShieldAlert } from "lucide-react";

const EL_COLOR: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

export function BaziDaoistLuckTab({
  bazi,
  activeYear,
  tier,
  onUpgradeClick,
}: {
  bazi: BaziResult;
  activeYear: number;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const currentDaYunIdx = Math.max(
    0,
    bazi.daYun.findIndex((dy) => activeYear >= dy.startYear && activeYear <= dy.endYear)
  );
  const [selectedDaYunIdx, setSelectedDaYunIdx] = useState<number>(currentDaYunIdx);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(() => {
    const nowM = new Date().getMonth();
    return (nowM + 11) % 12;
  });

  const selectedDaYun = bazi.daYun[selectedDaYunIdx] || bazi.daYun[currentDaYunIdx] || bazi.daYun[0];
  const activeMonthItem =
    bazi.annualTransit?.monthlyRhythm[selectedMonthIdx] || bazi.annualTransit?.monthlyRhythm[0];

  return (
    <div className="space-y-6">
      {/* 1. Daoist Metaphysics Canonical Dossier */}
      {bazi.daoistProfile && (
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4 border border-[var(--border-strong)]/60">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="font-serif-editorial text-base sm:text-lg font-bold flex items-center gap-2">
                <Compass className="w-4 h-4 tone-cinnabar" />
                道教命理正統檔案（太歲星君・北斗本命・袁天罡稱骨・下元九運）
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {bazi.daoistProfile.taoFullDate}
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full pill-gold font-bold">
              {bazi.daoistProfile.taoCalendarYear} · {bazi.daoistProfile.natalXiu.name}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* TaiSui */}
            <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                  六十甲子太歲星君 × {bazi.daoistProfile.taiSui.targetYear} 歲運檢測
                </span>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    bazi.daoistProfile.taiSui.status === "犯太歲宜慎"
                      ? "pill-cinnabar"
                      : bazi.daoistProfile.taiSui.status === "微動留意"
                      ? "pill-gold"
                      : "pill-jade"
                  }`}
                >
                  {bazi.daoistProfile.taiSui.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="surface-card rounded-lg p-2.5">
                  <div className="text-[10px] text-[var(--text-muted)]">
                    本命太歲（{bazi.daoistProfile.taiSui.birthYearGanZhi}）
                  </div>
                  <div className="font-serif-editorial font-bold text-sm mt-0.5">
                    {bazi.daoistProfile.taiSui.benMingGeneral}
                  </div>
                </div>
                <div className="surface-card rounded-lg p-2.5">
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {bazi.daoistProfile.taiSui.targetYear} 值年太歲（{bazi.daoistProfile.taiSui.targetYearGanZhi}）
                  </div>
                  <div className="font-serif-editorial font-bold text-sm mt-0.5">
                    {bazi.daoistProfile.taiSui.zhiNianGeneral}
                  </div>
                </div>
              </div>
              {bazi.daoistProfile.taiSui.fanTaiSuiTypes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {bazi.daoistProfile.taiSui.fanTaiSuiTypes.map((ft) => (
                    <span key={ft} className="text-[10.5px] px-2 py-0.5 rounded pill-cinnabar font-bold">
                      {ft}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                {bazi.daoistProfile.taiSui.guidance}
              </p>
            </div>

            {/* BeiDou */}
            <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-serif-editorial font-bold text-sm tone-indigo">
                  《北斗本命延生真經》本命星君
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                  {bazi.daoistProfile.beiDouStar.palaceName}
                </span>
              </div>
              <div className="surface-card rounded-lg p-3 space-y-1">
                <div className="font-serif-editorial font-bold text-base text-[var(--text-main)]">
                  {bazi.daoistProfile.beiDouStar.canonicalTitle}
                </div>
                <div className="text-[11px] font-semibold tone-gold">
                  星君氣場：{bazi.daoistProfile.beiDouStar.archetype}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                <strong className="tone-jade">道家修心心法：</strong>
                {bazi.daoistProfile.beiDouStar.cultivationTip}
              </p>
            </div>

            {/* Yuan TianGang Bone Weight */}
            <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-serif-editorial font-bold text-sm tone-gold">
                  唐・袁天罡《稱骨算命歌》
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono font-extrabold px-2.5 py-0.5 rounded-full pill-cinnabar">
                    骨重 {bazi.daoistProfile.boneWeight.label}
                  </span>
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-gold font-bold">
                    {bazi.daoistProfile.boneWeight.tier}
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-[var(--text-muted)] font-mono">
                四柱骨重拆解：{bazi.daoistProfile.boneWeight.breakdown}
              </div>
              <blockquote className="surface-card rounded-lg px-3 py-2 font-serif-editorial text-xs sm:text-[13px] leading-relaxed text-[var(--text-main)] border-l-2 border-[var(--accent-gold)]">
                「{bazi.daoistProfile.boneWeight.poem}」
              </blockquote>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                <strong className="tone-jade">現代轉譯：</strong>
                {bazi.daoistProfile.boneWeight.modernNote}
              </p>
            </div>

            {/* SanYuan JiuYun + 28 Xiu */}
            <div className="surface-elevated rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                  {bazi.daoistProfile.jiuYun.epochName}（{bazi.daoistProfile.jiuYun.span}）
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-jade font-bold">
                  {bazi.daoistProfile.jiuYun.fitLevel}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                {bazi.daoistProfile.jiuYun.summary}
              </p>
              <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-gold leading-relaxed">
                <strong>時代行動建議：</strong>
                {bazi.daoistProfile.jiuYun.actionTip}
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1 text-[11px] text-[var(--text-muted)]">
                <div>
                  <strong className="text-[var(--text-main)]">本命二十八星宿：</strong>
                  {bazi.daoistProfile.natalXiu.fourSymbol}・{bazi.daoistProfile.natalXiu.name}（{bazi.daoistProfile.natalXiu.luck}）｜建除：{bazi.daoistProfile.natalZhiXing}
                </div>
                <div>
                  <strong className="text-[var(--text-main)]">先天吉神方位：</strong>
                  喜神【{bazi.daoistProfile.natalDirections.xi}】・財神【{bazi.daoistProfile.natalDirections.cai}】・福神【{bazi.daoistProfile.natalDirections.fu}】
                </div>
                <div>
                  <strong className="text-[var(--text-main)]">彭祖百忌參看：</strong>
                  {bazi.daoistProfile.pengZuTaboo}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Annual LiuNian Transit + Interactive 12-Month Rhythm */}
      {bazi.annualTransit && (
        <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                <CalendarRange className="w-4 h-4 tone-cinnabar" />
                {bazi.annualTransit.year}【{bazi.annualTransit.ganZhi}】流年全景詳批 × 十二流月節律圖
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                天干【{bazi.annualTransit.ganTenGod}】・地支【{bazi.annualTransit.zhiTenGod}】・納音【{bazi.annualTransit.naYin}】
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  bazi.annualTransit.favorability === "喜用順風"
                    ? "pill-jade"
                    : bazi.annualTransit.favorability === "忌神考驗"
                    ? "pill-cinnabar"
                    : "pill-gold"
                }`}
              >
                {bazi.annualTransit.favorability}
              </span>
              <span className="font-mono font-extrabold text-sm tone-cinnabar">
                {bazi.annualTransit.score} 分
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 text-xs">
            <div className="lg:col-span-7 surface-elevated rounded-xl p-3.5 space-y-2 border-l-4 border-[var(--accent-gold)]">
              <p className="leading-relaxed text-[var(--text-main)]/92 font-medium">
                {bazi.annualTransit.summary}
              </p>
              <p className="leading-relaxed text-[var(--text-main)]/88">
                <strong className="tone-gold">大運×流年連動：</strong>
                {bazi.annualTransit.daYunResonance}
              </p>
              {bazi.annualTransit.natalInteractions.length > 0 && (
                <div className="pt-1.5 border-t border-[var(--border-subtle)] space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-muted)]">流年引動原局四柱：</div>
                  {bazi.annualTransit.natalInteractions.slice(0, 4).map((ni) => (
                    <div key={ni} className="text-[11px] text-[var(--text-main)]/90 flex items-start gap-1.5">
                      <span className="tone-cinnabar font-bold">•</span>
                      <span>{ni}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
              <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                <div className="text-[11px] font-bold tone-jade">年度順風進攻窗口</div>
                <p className="leading-relaxed text-[var(--text-main)]/90">{bazi.annualTransit.opportunities}</p>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                <div className="text-[11px] font-bold tone-cinnabar">年度風控留意節點</div>
                <p className="leading-relaxed text-[var(--text-main)]/90">{bazi.annualTransit.risks}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-main)]">
                {bazi.annualTransit.year} 年十二流月能量起伏（五虎遁月法・點擊月份查看戰略）
              </span>
              <span className="hidden sm:inline">松石＝旺運進攻 ｜ 金＝平穩推進 ｜ 硃砂＝宜守控險</span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-end pt-2">
              {bazi.annualTransit.monthlyRhythm.map((m, idx) => {
                const isSel = idx === selectedMonthIdx;
                const barColor =
                  m.favorability === "旺運"
                    ? "#1b664f"
                    : m.favorability === "宜守"
                    ? "#a62c22"
                    : "#b07d24";
                const barH = Math.max(20, Math.round(((m.score - 35) / 65) * 62));
                return (
                  <button
                    key={m.monthNum}
                    type="button"
                    onClick={() => setSelectedMonthIdx(idx)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-1.5 px-1 border transition-all cursor-pointer ${
                      isSel
                        ? "surface-elevated border-[var(--accent-cinnabar)] shadow-sm"
                        : "border-transparent hover:surface-elevated"
                    }`}
                  >
                    <span className="text-[9.5px] font-mono font-bold text-[var(--text-muted)]">
                      {m.score}
                    </span>
                    <div className="w-full h-16 flex items-end justify-center">
                      <motion.div
                        initial={{ height: 6 }}
                        animate={{ height: `${barH}px` }}
                        transition={{ duration: 0.45, delay: idx * 0.025 }}
                        className="w-4 sm:w-5 rounded-t-md"
                        style={{ backgroundColor: barColor, opacity: isSel ? 1 : 0.72 }}
                      />
                    </div>
                    <span className="font-serif-editorial text-[11px] font-bold leading-none">
                      {m.ganZhi}
                    </span>
                    <span className="text-[9.5px] text-[var(--text-muted)] leading-none">
                      {m.monthName}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeMonthItem && (
                <motion.div
                  key={`month-${activeMonthItem.monthNum}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="surface-elevated rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs border border-[var(--border-subtle)]"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      {activeMonthItem.monthName}・{activeMonthItem.ganZhi}（{activeMonthItem.solarApprox}）
                    </span>
                    <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${EL_COLOR[activeMonthItem.element]}`}>
                      {activeMonthItem.ganTenGod} · 地支{activeMonthItem.element}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-main)]/92 w-full sm:w-auto">
                    {activeMonthItem.tip}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* 3. Classical Books Traceable Citations */}
      <PaywallGate
        tier={tier}
        feature="bazi_classical_citations"
        title="解鎖《子平真詮》《窮通寶典》《滴天髓》《三命通會》九典原局溯源"
        description="將傳統八字經典原文逐條對照你的四柱與六十甲子日柱，給出可驗證的格局、調候與用神深度論斷。"
        bullets={[
          "《子平真詮》月令透干取格法則與成敗條件",
          "《窮通寶典》十干四季專屬調候指南與實務補運法",
          "《滴天髓》《三命通會》《淵海子平》三垣盲派與日柱精批",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 tone-gold" />
              九典八字原典溯源論斷
            </h3>
            <span className="text-xs text-[var(--text-muted)]">每條斷語皆附原典摘錄與原局排盤依據</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {bazi.citations.map((c) => (
              <div key={c.book + c.topic} className="surface-elevated rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold px-2 py-0.5 rounded pill-gold">{c.book}</span>
                  <span className="text-xs font-semibold">{c.topic}</span>
                </div>
                <p className="text-xs italic text-[var(--text-muted)] leading-relaxed">{c.excerpt}</p>
                <p className="text-sm leading-relaxed">{c.interpretation}</p>
                {c.plainTranslation && (
                  <div className="text-xs px-3 py-2 rounded-lg pill-jade leading-relaxed">
                    <strong>白話直譯：</strong>
                    {c.plainTranslation}
                  </div>
                )}
                <div className="text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)]">
                  溯源依據：{c.basis}
                </div>
              </div>
            ))}
          </div>
        </div>
      </PaywallGate>

      {/* 4. DaYun 10-Year Timeline */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 tone-gold" />
              八步十年大運走勢（點擊任一大運查看該十年戰略）
            </h3>
            {bazi.startLuckInfo && (
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {bazi.startLuckInfo.direction} ｜ {bazi.startLuckInfo.startAgeText}（公曆 {bazi.startLuckInfo.startSolarDate} 交運）｜ {bazi.startLuckInfo.paipanRule}
              </div>
            )}
          </div>
          <span className="text-[11px] sm:text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
            <span className="sm:hidden">← 左右滑動點擊十年大運 →</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              松石「<TermExplain term="喜用神" label="喜用" className="tone-jade font-bold" />」宜擴張進攻，硃砂「<TermExplain term="忌神" label="忌神" className="tone-cinnabar font-bold" />」重風控守成
            </span>
          </span>
        </div>

        <AnimatePresence mode="wait">
          {selectedDaYun && (
            <motion.div
              key={`dy-spot-${selectedDaYun.index}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="surface-elevated rounded-xl p-3.5 border-l-4 border-[var(--accent-gold)] space-y-1 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif-editorial font-bold text-sm flex items-center gap-2">
                  <span className="tone-cinnabar">
                    {selectedDaYun.ganZhi}大運（{selectedDaYun.startAge}–{selectedDaYun.endAge} 歲｜{selectedDaYun.startYear}–{selectedDaYun.endYear}）
                  </span>
                  {activeYear >= selectedDaYun.startYear && activeYear <= selectedDaYun.endYear && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded seal-stamp font-sans font-bold">現行大運</span>
                  )}
                </div>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    selectedDaYun.favorability === "喜用"
                      ? "pill-jade"
                      : selectedDaYun.favorability === "忌神"
                      ? "pill-cinnabar"
                      : "pill-gold"
                  }`}
                >
                  {selectedDaYun.favorability}大運 · 天干{selectedDaYun.ganTenGod} · 地支{selectedDaYun.element}
                </span>
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/92">
                {selectedDaYun.summary}
                {selectedDaYun.favorability === "喜用"
                  ? " 此十年外部順風阻力小，非常適合放大籌碼、升級事業賽道與建立代表作。"
                  : selectedDaYun.favorability === "忌神"
                  ? " 此十年外在環境考驗偏多，最佳勝率心法是「降槓桿、穩現金流、深耕核心硬實力」。"
                  : " 此十年屬於穩健過渡與蓄力調整期，宜按部就班累積信用與長線複利。"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex overflow-x-auto pb-1.5 gap-2.5 snap-x no-scrollbar sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:pb-0">
          {bazi.daYun.map((dy, idx) => {
            const isCurrent = activeYear >= dy.startYear && activeYear <= dy.endYear;
            const isSel = idx === selectedDaYunIdx;
            return (
              <button
                key={dy.index}
                type="button"
                onClick={() => setSelectedDaYunIdx(idx)}
                className={`text-left snap-start shrink-0 w-[166px] sm:w-auto surface-elevated rounded-xl p-3 space-y-1.5 border transition-all cursor-pointer active:scale-[0.98] ${
                  isSel
                    ? "antique-frame border-[var(--accent-cinnabar)] palace-active-glow"
                    : isCurrent
                    ? "border-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)]/25"
                    : "border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif-editorial text-lg font-bold">{dy.ganZhi}</span>
                    {isCurrent && (
                      <span className="text-[9.5px] px-1.5 py-0.5 rounded seal-stamp font-bold">現行</span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      dy.favorability === "喜用"
                        ? "pill-jade"
                        : dy.favorability === "忌神"
                        ? "pill-cinnabar"
                        : "surface-card text-[var(--text-muted)]"
                    }`}
                  >
                    {dy.favorability}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {dy.startAge}–{dy.endAge} 歲（{dy.startYear}–{dy.endYear}）
                </div>
                <div className="text-xs font-semibold tone-gold">
                  {dy.ganTenGod} · 地支{dy.element}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug">{dy.summary}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

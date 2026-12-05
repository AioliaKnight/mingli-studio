"use client";

import React, { useState } from "react";
import type { ZiWeiPalaceView, ZiWeiResult } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { ZIWEI_STAR_PLAIN } from "@/lib/plainGuides";
import { ZIWEI_PALACES_DB, ZIWEI_STARS_DB } from "@/lib/data/ziweiStarsDB";
import { AlertTriangle, Grid2x2, Layers, List, Sparkles } from "lucide-react";

const PALACE_MEANING: Record<string, string> = {
  命宮: "核心性格、思維底色與人生主軸",
  兄弟宮: "手足、核心合夥人與現金流儲備",
  夫妻宮: "伴侶互動模式、合作關係與情感需求",
  子女宮: "晚輩、投資合夥與創意延伸",
  財帛宮: "賺錢方式、理財習慣與現金流動",
  疾厄宮: "體質傾向、內在壓力與情緒暗面",
  遷移宮: "外在形象、出外發展與貴人機遇",
  僕役宮: "團隊、客戶群、下屬與廣義人脈",
  官祿宮: "事業發展、工作風格與社會地位",
  田宅宮: "不動產、資產沉澱與居家環境",
  福德宮: "精神享受、抗壓心態與決策格局",
  父母宮: "長輩、主管、法規與文書合約緣",
};

export function ZiWeiGrid({
  ziwei,
  tier,
  onUpgradeClick,
}: {
  ziwei: ZiWeiResult;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const mingIdx = ziwei.palaces.find((p) => p.name === "命宮")?.index ?? 0;
  const [activeIdx, setActiveIdx] = useState<number>(mingIdx);
  const [mobileView, setMobileView] = useState<"cards" | "grid">("cards");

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
        className={`text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer flex flex-col justify-between min-h-[126px] border ${
          isSelected
            ? "bg-[var(--accent-gold)]/15 border-[var(--accent-gold)] shadow-lg"
            : isSanFang
            ? "bg-[var(--accent-cyan)]/10 border-[var(--accent-cyan)]/60"
            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50"
        }`}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {p.majorStars.map((st) => (
              <span
                key={st.name}
                className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                  st.borrowed
                    ? "border border-dashed border-[var(--accent-cyan)] tone-indigo"
                    : "pill-cinnabar"
                }`}
              >
                {st.name}
                {st.brightness ? <span className="text-[10px] opacity-80 ml-0.5">{st.brightness}</span> : null}
                {st.mutagen ? (
                  <span className="ml-0.5 px-1 rounded bg-[#a62c22] text-[#fdf6e8] text-[10px]">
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

        <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] flex items-end justify-between gap-1">
          <div>
            <div className="text-[10px] font-mono text-[var(--text-muted)]">
              {p.decadalRange[0]}–{p.decadalRange[1]}歲
            </div>
            <div className="text-xs font-bold flex items-center gap-1 flex-wrap">
              <span>{p.name}</span>
              {p.isBodyPalace && (
                <span className="text-[9px] px-1 rounded seal-stamp font-bold">身</span>
              )}
              {p.isEmptyPalace && (
                <span className="text-[9px] px-1 rounded pill-indigo">空宮</span>
              )}
              {isOpp && (
                <span className="text-[9px] px-1 rounded pill-gold">對宮</span>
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
    <div className="space-y-5">
      <InfoExplainer
        title="新手看懂紫微斗數命盤（點擊宮位自動算三方四正）"
        summary="點擊任意宮位，亮青色框起的就是與它聯動的「對宮＋雙三合宮」；標有「借」字代表空宮借對宮主星（能量按 70% 算）。"
        details={[
          "十二宮分工明確：想看事業點「官祿宮」、看財運點「財帛宮」、看伴侶點「夫妻宮」、看內在心態點「福德宮」。",
          "「身宮（金標身）」代表你 35 歲後的人生重心轉移方向——例如身宮在官祿偏重事業成就，在財帛偏重財務獨立。",
          "「化祿／化權／化科／化忌」是紫微四化能量：祿主資源機緣、權主掌控力、科主名聲貴人、忌主執著與年度必須留意的壓力點。",
        ]}
      />

      {/* Top Pattern Badges & Si Hua */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[var(--accent-gold)] font-bold">
            <Layers className="w-4 h-4" />
            紫微斗數視覺化命盤（iztro 官方引擎）
          </div>
          <div className="flex flex-wrap gap-1.5">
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
        <div className="flex flex-wrap gap-1.5 text-xs">
          {ziwei.siHuaSummary.map((s) => (
            <span
              key={`${s.mutagen}-${s.star}`}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                s.mutagen === "忌" ? "pill-cinnabar" : "surface-elevated"
              }`}
            >
              {s.star}化{s.mutagen}（{s.palace}）
            </span>
          ))}
        </div>
      </div>

      {/* Focused Palace Plain-Language Card (always visible & great on mobile!) */}
      <div className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/40 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-[var(--accent-gold)]">
              聚焦解讀：{activePalace.name}（{activePalace.heavenlyStem}{activePalace.earthlyBranch}）
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded surface-elevated">
              {activePalace.decadalRange[0]}–{activePalace.decadalRange[1]} 歲大限
            </span>
          </div>
          <div className="md:hidden inline-flex rounded-lg p-0.5 surface-elevated text-[11px]">
            <button
              type="button"
              onClick={() => setMobileView("cards")}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer ${
                mobileView === "cards" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
              }`}
            >
              <List className="w-3 h-3" />
              手機卡片
            </button>
            <button
              type="button"
              onClick={() => setMobileView("grid")}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer ${
                mobileView === "grid" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
              }`}
            >
              <Grid2x2 className="w-3 h-3" />
              傳統方盤
            </button>
          </div>
        </div>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          <strong>宮位主掌：</strong>
          {ZIWEI_PALACES_DB[activePalace.name]?.domain || PALACE_MEANING[activePalace.name] || "本宮結構分析"}｜<strong>三方四正聯動：</strong>
          {activePalace.sanFangIndices.map((i) => ziwei.palaces[i]?.name).join(" ↔ ")}
          {ZIWEI_PALACES_DB[activePalace.name]?.sanFangNote && (
            <span className="block mt-1 opacity-90">
              ▸ 典籍解宮：{ZIWEI_PALACES_DB[activePalace.name].sanFangNote}
            </span>
          )}
        </p>
        {activePalace.isEmptyPalace ? (
          <p className="text-xs text-[var(--accent-cyan)]">
            ⚡ 此宮無主星（空宮），已借對宮【{activePalace.borrowedFrom}】主星（
            {activePalace.majorStars.map((s) => s.name).join("、")}），能量按 70% 折算，代表高度彈性與環境可塑性。
          </p>
        ) : (
          <p className="text-xs">
            本宮主星：<strong>{activePalace.majorStars.map((s) => `${s.name}${s.brightness || ""}`).join("、")}</strong>
            {activePalace.adjectiveStars.length > 0 && (
              <span className="text-[var(--text-muted)]">｜輔雜曜：{activePalace.adjectiveStars.join("、")}</span>
            )}
          </p>
        )}
        {activePalace.majorStars.length > 0 && (
          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
            {activePalace.majorStars.map((st) => {
              const starClassic = ZIWEI_STARS_DB[st.name];
              return (
                <div key={st.name} className="text-[11px] leading-relaxed text-[var(--text-main)]/92 surface-elevated rounded-lg px-3 py-2">
                  <div>
                    <strong className="tone-gold">
                      ★ {st.name}
                      {st.borrowed ? "（對宮借星）" : ""}
                    </strong>
                    {starClassic && (
                      <span className="text-[10px] text-[var(--text-muted)] ml-1.5">
                        〔{starClassic.element} · {starClassic.huaQi}〕
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5">
                    {starClassic
                      ? `${starClassic.mingTrait} ${starClassic.careerWealth}`
                      : ZIWEI_STAR_PLAIN[st.name] || "核心主星能量進駐，主導本宮特質。"}
                  </div>
                  {starClassic && (
                    <div className="text-[10.5px] tone-indigo mt-0.5">
                      四化要訣：{starClassic.siHuaNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Swipe-Friendly Card List (shown on mobile when mobileView === "cards") */}
      {mobileView === "cards" && (
        <div className="md:hidden grid grid-cols-2 gap-2.5">
          {ziwei.palaces.map((p) => renderPalace(p))}
        </div>
      )}

      {/* Traditional 4x4 12-Palace Grid (always shown on md+, optional toggle on mobile) */}
      <div className={`${mobileView === "cards" ? "hidden md:block" : "block"} surface-card rounded-2xl p-3 sm:p-5 overflow-x-auto`}>
        <div className="grid grid-cols-4 gap-2.5 min-w-[600px]">
          {["巳", "午", "未", "申"].map((br) => {
            const p = byBranch.get(br);
            return p ? renderPalace(p) : null;
          })}

          {byBranch.get("辰") && renderPalace(byBranch.get("辰")!)}

          {/* Center Panel spanning 2x2 */}
          <div className="col-span-2 row-span-2 surface-elevated rounded-xl p-4 flex flex-col justify-between gap-3 border border-[var(--accent-gold)]/30">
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
              <div className="h-2 rounded-full bar-track overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    ziwei.targetYearInfo.pressureScore >= 65 ? "bg-[#a62c22]" : "bg-[#1b664f]"
                  }`}
                  style={{ width: `${ziwei.targetYearInfo.pressureScore}%` }}
                />
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                流年四化：{ziwei.targetYearInfo.yearlyMutagens.join(" · ")}
              </div>
            </div>

            <div className="text-[11px] p-2.5 rounded-lg surface-card text-[var(--text-muted)]">
              身宮落入 <strong className="text-[var(--accent-gold)]">{ziwei.shenPalaceName}</strong>，代表中年後人生核心聚焦領域。
            </div>
          </div>

          {byBranch.get("酉") && renderPalace(byBranch.get("酉")!)}
          {byBranch.get("卯") && renderPalace(byBranch.get("卯")!)}
          {byBranch.get("戌") && renderPalace(byBranch.get("戌")!)}

          {["寅", "丑", "子", "亥"].map((br) => {
            const p = byBranch.get(br);
            return p ? renderPalace(p) : null;
          })}
        </div>
      </div>

      {/* Hua Ji Chong Alerts (Commercial Pro Gate) */}
      <PaywallGate
        tier={tier}
        feature="ziwei_huaji_alerts"
        title="解鎖本命 × 大限 × 流年「化忌疊沖」年度風險警報"
        description="提前辨識今年最容易出狀況的宮位軸線與空宮借星折算影響，讓你在關鍵決策前做好避險準備。"
        bullets={[
          "自動偵測雙化忌疊沖與流年引動本命化忌軸線",
          "量化年度時空壓力指數（0–100）與具體行動建議",
          "完整列出十二宮空宮借星清單與 70% 能量調整標記",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 tone-cinnabar" />
              化忌疊沖與年度風險閥檢測
            </h4>
            {ziwei.huaJiAlerts.map((a, i) => (
              <div key={i} className="surface-elevated rounded-xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                      a.level === "高壓" ? "pill-cinnabar" : "pill-ochre"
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

          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="font-bold text-sm">空宮借對宮主星清單（能量降階 70% 規則）</h4>
            {ziwei.emptyPalaces.length > 0 ? (
              <div className="space-y-2">
                {ziwei.emptyPalaces.map((ep) => (
                  <div key={ep.palace} className="surface-elevated rounded-xl p-3 flex items-center justify-between text-xs gap-2">
                    <div>
                      <strong className="text-[var(--accent-cyan)]">{ep.palace}</strong>
                      <span className="text-[var(--text-muted)] ml-1.5">借對宮【{ep.borrowedFrom}】</span>
                    </div>
                    <span className="font-semibold text-right">{ep.stars.join(" · ")}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">本命盤十二宮皆有主星進駐，無空宮借星現象。</p>
            )}
          </div>
        </div>
      </PaywallGate>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import type { MonthlyFortuneItem, PersonalTopicReading, UnifiedAnalysisResponse } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { PaywallGate } from "@/components/common/PaywallGate";
import { AppDialog } from "@/components/common/AppDialog";
import { MonthlyDetailModalBody } from "@/components/common/MonthlyDetailModalBody";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Compass,
  Download,
  Heart,
  MessageSquareText,
  Milestone,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import type { TabKey } from "@/components/layout/MobileBottomNav";

const TOPIC_ICONS: Record<PersonalTopicReading["key"], React.ComponentType<{ className?: string }>> = {
  personality: UserCheck,
  career: Briefcase,
  wealth: Coins,
  love: Heart,
  health: Activity,
  social: Users,
};

function generateAntiqueShareCardPng(data: UnifiedAnalysisResponse, userName: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const syn = data.masterSynthesis;
  const prof = data.personalProfile;

  // 1. Xuan-Paper warm parchment background
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#f7f0e0");
  grad.addColorStop(1, "#ede1c9");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Double antique border
  ctx.strokeStyle = "#b99c72";
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 996, 1266);
  ctx.strokeStyle = "rgba(185, 156, 114, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 56, 968, 1238);

  // Cinnabar Seal Stamp top-left
  ctx.fillStyle = "#a62c22";
  ctx.fillRect(92, 96, 86, 86);
  ctx.strokeStyle = "#f9f1e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(98, 102, 74, 74);
  ctx.fillStyle = "#fcf8ef";
  ctx.font = "bold 30px serif";
  ctx.textAlign = "center";
  ctx.fillText("玄樞", 135, 150);

  // Brand Header
  ctx.textAlign = "left";
  ctx.fillStyle = "#241b13";
  ctx.font = "bold 46px serif";
  ctx.fillText("天機玄樞 · 十脈合參命格印卡", 204, 140);
  ctx.fillStyle = "#6e5c49";
  ctx.font = "24px sans-serif";
  ctx.fillText(`命造：${userName} ｜ ${data.meta.targetYear} 流年卷 ｜ ${syn.overallGrade}`, 204, 178);

  // Divider
  ctx.strokeStyle = "rgba(140, 90, 20, 0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 222);
  ctx.lineTo(988, 222);
  ctx.stroke();

  // Overall Score Pill & Archetype Title
  ctx.fillStyle = "#a62c22";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(`全盤綜合氣場 ${syn.overallScore} / 100 · ${syn.currentPhaseTag}`, 92, 278);

  ctx.fillStyle = "#241b13";
  ctx.font = "bold 56px serif";
  ctx.fillText(syn.archetypeTitle, 92, 355);

  // Classical Poetic Couplet Box
  ctx.fillStyle = "#fcf8ef";
  ctx.fillRect(92, 392, 896, 134);
  ctx.fillStyle = "#a62c22";
  ctx.fillRect(92, 392, 10, 134);
  ctx.fillStyle = "#8c5a14";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("典籍判詞 · 命格詩批", 126, 434);
  ctx.fillStyle = "#241b13";
  ctx.font = "bold 36px serif";
  ctx.fillText(`${syn.poeticCouplet[0]}，${syn.poeticCouplet[1]}。`, 126, 492);

  // 4-System Identity Cards (2x2)
  const badges = [
    { k: "子平八字", v: `${data.bazi.pillars[2].ganZhi}日柱 · ${data.bazi.dayMaster.patternName}`, sub: `${data.bazi.dayMaster.strengthLabel} · 喜用${data.bazi.dayMaster.xiYong.join("、")}`, col: "#8c5a14" },
    { k: "紫微斗數", v: data.ziwei.patternBadges[0], sub: `${data.ziwei.fiveElementsClass} · 流年壓力 ${data.ziwei.targetYearInfo.pressureScore}/100`, col: "#a62c22" },
    { k: "西洋星盤", v: `☉${data.natalChart.sunSign} · ☽${data.natalChart.moonSign}`, sub: `上升${data.natalChart.ascendantSign} · 天頂${data.natalChart.midheavenSign}`, col: "#254f7a" },
    { k: "人類圖設計", v: `${data.humanDesign.type} ${data.humanDesign.profile}`, sub: `${data.humanDesign.authority.split("（")[0]} · ${data.humanDesign.channels.length}條通道`, col: "#1b664f" },
  ];

  badges.forEach((b, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 92 + col * 462;
    const y = 562 + row * 158;
    ctx.fillStyle = "#fcf8ef";
    ctx.fillRect(x, y, 434, 136);
    ctx.strokeStyle = "rgba(185, 156, 114, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 434, 136);

    ctx.fillStyle = "#6e5c49";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(b.k, x + 24, y + 38);
    ctx.fillStyle = b.col;
    ctx.font = "bold 30px serif";
    ctx.fillText(b.v.slice(0, 14), x + 24, y + 82);
    ctx.fillStyle = "#5a4938";
    ctx.font = "20px sans-serif";
    ctx.fillText(b.sub.slice(0, 22), x + 24, y + 116);
  });

  // 6-Dimension Bar Summary
  ctx.fillStyle = "#241b13";
  ctx.font = "bold 28px serif";
  ctx.fillText("六維盤勢能量指數", 92, 922);

  syn.radarAxes.forEach((ax, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 92 + col * 462;
    const y = 955 + row * 68;
    ctx.fillStyle = "#241b13";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`${ax.label}`, x, y + 22);
    ctx.fillStyle = "#a62c22";
    ctx.textAlign = "right";
    ctx.fillText(`${ax.score} 分`, x + 434, y + 22);
    ctx.textAlign = "left";

    ctx.fillStyle = "#e0d2b8";
    ctx.fillRect(x, y + 34, 434, 12);
    ctx.fillStyle = ax.score >= 80 ? "#1b664f" : ax.score >= 65 ? "#8c5a14" : "#a62c22";
    ctx.fillRect(x, y + 34, (434 * ax.score) / 100, 12);
  });

  // Best Months & Lucky Guide Footer
  ctx.fillStyle = "#fcf8ef";
  ctx.fillRect(92, 1168, 896, 86);
  ctx.fillStyle = "#1b664f";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(`★ ${prof.bestMonthsSummary}`, 118, 1204);
  ctx.fillStyle = "#8c5a14";
  ctx.font = "20px sans-serif";
  ctx.fillText(`開運喜用：${syn.luckyElementsGuide.xiYong.join("、")} ｜ 奇門利方：${data.qimen.auspiciousDirection}`, 118, 1238);

  // Watermark
  ctx.fillStyle = "#6e5c49";
  ctx.font = "19px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("天機玄樞 · MingLi Studio ｜ 東西十脈命理精算平台（僅供自我探索參考）", 540, 1292);

  const link = document.createElement("a");
  link.download = `mingli-card-${userName}-${data.meta.targetYear}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function PersonalDossierPanel({
  data,
  userName,
  tier,
  onUpgradeClick,
  onOpenConsult,
  onNavigate,
}: {
  data: UnifiedAnalysisResponse;
  userName: string;
  tier: PlanTier;
  onUpgradeClick: () => void;
  onOpenConsult: () => void;
  onNavigate?: (tab: TabKey) => void;
}) {
  const prof = data.personalProfile;
  const [activeTopicKey, setActiveTopicKey] = useState<PersonalTopicReading["key"]>("personality");
  const [modalMonthIdx, setModalMonthIdx] = useState<number | null>(null);
  const [modalDecadeIdx, setModalDecadeIdx] = useState<number | null>(null);

  const activeTopic = prof.topics.find((t) => t.key === activeTopicKey) || prof.topics[0];
  const isProTopic = activeTopic.key === "wealth" || activeTopic.key === "love";
  const modalMonth: MonthlyFortuneItem | null =
    modalMonthIdx !== null ? prof.monthlyForecast[modalMonthIdx] || null : null;
  const modalDecade =
    modalDecadeIdx !== null ? prof.goldenDecades[modalDecadeIdx] || null : null;
  const peakDecade = [...prof.goldenDecades].sort((a, b) => b.score - a.score)[0];

  return (
    <div className="space-y-6">
      {/* 1. Personal Identity Header + One-Click Shareable Fortune Card */}
      <section className="antique-frame rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-7 h-7 rounded-md seal-stamp inline-flex items-center justify-center font-serif-editorial text-xs font-bold">
                私密
              </span>
              <span className="text-xs font-bold tracking-wider tone-gold">
                {userName} 的專屬個人命運深度卷宗
              </span>
              <span className="tag-verdict pill-indigo text-[11px]">
                {prof.mbtiStyleMapping}
              </span>
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-[0.04em] text-[var(--text-main)]">
              {prof.personaTagline}
            </h2>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {prof.coreKeywords.map((kw) => (
                <span key={kw} className="tag-slip">
                  <span className="tone-gold font-bold">#</span>
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={onOpenConsult}
              className="text-xs px-3.5 py-2 rounded-xl btn-imperial font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              一對一命盤問事
            </button>
            <button
              type="button"
              onClick={() => generateAntiqueShareCardPng(data, userName)}
              className="text-xs px-3.5 py-2 rounded-xl pill-gold font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              下載古風命格印卡 (PNG)
            </button>
          </div>
        </div>
      </section>

      {/* 2. Six Comprehensive Personal Life Topics (Personality / Career / Wealth / Love / Health / Social) */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {prof.topics.map((topic) => {
            const Icon = TOPIC_ICONS[topic.key] || UserCheck;
            const active = topic.key === activeTopicKey;
            const lockedHint = (topic.key === "wealth" || topic.key === "love") && tier === "free";
            const shortTitle =
              topic.key === "personality"
                ? "性格操作手冊"
                : topic.key === "career"
                ? "事業與談薪"
                : topic.key === "wealth"
                ? "財富與風控"
                : topic.key === "love"
                ? "伴侶與關係"
                : topic.key === "health"
                ? "健康與精力"
                : "貴人與人際";
            return (
              <button
                key={topic.key}
                type="button"
                onClick={() => setActiveTopicKey(topic.key)}
                className={`rounded-2xl p-3 text-left transition-all cursor-pointer border ${
                  active
                    ? "btn-imperial border-transparent shadow-md"
                    : "surface-card border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Icon className={`w-4 h-4 ${active ? "text-[var(--btn-primary-text)]" : "tone-cinnabar"}`} />
                  <span
                    className={`tag-metric px-2 py-0.5 text-[10.5px] font-mono ${
                      active ? "bg-black/22 text-[var(--btn-primary-text)] border border-white/15" : "pill-gold"
                    }`}
                  >
                    {lockedHint ? "Pro" : `${topic.score}分`}
                  </span>
                </div>
                <div className="font-serif-editorial font-bold text-[13px] mt-2 truncate">
                  {shortTitle}
                </div>
                <div className={`text-[10px] truncate mt-0.5 ${active ? "opacity-85" : "text-[var(--text-muted)]"}`}>
                  {topic.subtitle.split("×")[0].split("・")[0]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Topic Deep Reading Body */}
        {isProTopic ? (
          <PaywallGate
            tier={tier}
            feature="personal_deep_dossier"
            title={`解鎖「${activeTopic.title}」完整深度專論`}
            description="免費版已完整開放性格原廠剖析與事業變現藍圖；升級 Pro 即可解鎖財富守財風控、親密關係伴侶畫像與未來 12 個月逐月詳解。"
            bullets={[
              "紫微三財宮（財帛／兄弟／田宅）× 八字財星投資風控深度解析",
              "理想伴侶／商業合夥人五行互補畫像與情感盲區排雷",
              "解鎖無限次「天機問事顧問」一對一命盤問答",
            ]}
            onUpgradeClick={onUpgradeClick}
          >
            <TopicReadingCard topic={activeTopic} onOpenConsult={onOpenConsult} />
          </PaywallGate>
        ) : (
          <TopicReadingCard topic={activeTopic} onOpenConsult={onOpenConsult} />
        )}
      </section>

      {/* 2B. Annual Executive Traffic-Light Playbook: Top 3 High-ROI Moves vs Top 3 Stop-Doing Traps */}
      {(prof.practicalTopDo?.length || prof.practicalTopDont?.length) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-5 space-y-3 border-l-4 border-[#1b664f]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-sm sm:text-base font-bold tone-jade flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {data.meta.targetYear} 最值得優先落地的 3 件高回報行動
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full pill-jade font-bold">立即執行</span>
            </div>
            <div className="space-y-2">
              {(prof.practicalTopDo || []).map((item, idx) => (
                <div
                  key={idx}
                  className="surface-elevated rounded-xl px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2.5"
                >
                  <span className="font-mono text-[11px] font-extrabold px-1.5 py-0.5 rounded-md pill-jade shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-[var(--text-main)]/93">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3 border-l-4 border-[#a62c22]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-sm sm:text-base font-bold tone-cinnabar flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                {data.meta.targetYear} 最容易破財內耗的 3 大必戒紅線
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full pill-cinnabar font-bold">嚴守底線</span>
            </div>
            <div className="space-y-2">
              {(prof.practicalTopDont || []).map((item, idx) => (
                <div
                  key={idx}
                  className="surface-elevated rounded-xl px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2.5"
                >
                  <span className="font-mono text-[11px] font-extrabold px-1.5 py-0.5 rounded-md pill-cinnabar shrink-0">
                    忌{idx + 1}
                  </span>
                  <span className="text-[var(--text-main)]/93">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Compact High-Signal Key Months Strip (Zero Duplication with Overview 12-Month Bar Chart!) */}
      <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-sm sm:text-base font-bold flex items-center gap-2">
              <CalendarDays className="w-4 h-4 tone-cinnabar" />
              {data.meta.targetYear} 年關鍵流月節點速覽（點選月份即開詳解彈窗）
            </h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              精選今年最強 3 個進攻月與最須防守的 3 個月份；完整 12 月柱狀圖請見「全盤總論」。
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("overview")}
              className="text-[11px] px-3 py-1.5 rounded-xl surface-elevated font-bold tone-gold hover:border-[var(--border-strong)] inline-flex items-center gap-1 cursor-pointer"
            >
              看 12 月完整脈動圖 <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {(() => {
          const indexed = prof.monthlyForecast.map((m, idx) => ({ m, idx }));
          const peakTop3 = [...indexed].sort((a, b) => b.m.score - a.m.score).slice(0, 3);
          const lowTop3 = [...indexed].sort((a, b) => a.m.score - b.m.score).slice(0, 3);
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="surface-elevated rounded-xl p-3 space-y-2 border border-[var(--border-subtle)]">
                <div className="text-[11px] font-bold tone-jade">✦ 三大黃金衝刺月（提案・談薪・簽約優先）</div>
                <div className="grid grid-cols-3 gap-2">
                  {peakTop3.map(({ m, idx }) => (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() => setModalMonthIdx(idx)}
                      className="surface-card rounded-lg p-2.5 text-left hover:border-[var(--accent-jade)] border border-transparent transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-editorial font-bold text-xs">{m.monthLabel}</span>
                        <span className="font-mono text-xs font-extrabold tone-jade">{m.score}</span>
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                        {m.ganZhi} · {m.tenGod}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="surface-elevated rounded-xl p-3 space-y-2 border border-[var(--border-subtle)]">
                <div className="text-[11px] font-bold tone-cinnabar flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  三大風控守成月（嚴忌加槓桿與情緒異動）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {lowTop3.map(({ m, idx }) => (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() => setModalMonthIdx(idx)}
                      className="surface-card rounded-lg p-2.5 text-left hover:border-[var(--accent-cinnabar)] border border-transparent transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-editorial font-bold text-xs">{m.monthLabel}</span>
                        <span className="font-mono text-xs font-extrabold tone-cinnabar">{m.score}</span>
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                        {m.ganZhi} · {m.tenGod}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* 4. Golden Decades Roadmap (人生黃金十年大運圖譜 — 點擊任一張即開彈窗詳解，免向下滑動!) */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial text-base sm:text-lg font-bold flex items-center gap-2">
              <Milestone className="w-4 h-4 tone-gold" />
              人生黃金十年路線圖（八步大運分齡全景 × 紫微大限合參）
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              依年齡階段、前五年天干 × 後五年地支十神、原局沖合與紫微大限獨立推演；點擊任一步大運即以彈出視窗開啟完整詳解。
            </p>
          </div>
          {peakDecade && (
            <button
              type="button"
              onClick={() => {
                const pi = prof.goldenDecades.findIndex((g) => g.ganZhi === peakDecade.ganZhi && g.ageRange === peakDecade.ageRange);
                if (pi >= 0) setModalDecadeIdx(pi);
              }}
              className="text-xs px-3 py-1.5 rounded-xl pill-jade font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:opacity-90 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              一生最強十年：{peakDecade.ganZhi}（{peakDecade.ageRange} · {peakDecade.score}分）
            </button>
          )}
        </div>

        {/* Interactive 8-Decade Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {prof.goldenDecades.map((gd, idx) => {
            const [sy, ey] = gd.yearRange.split("–").map(Number);
            const isCurrent = data.meta.targetYear >= sy && data.meta.targetYear <= ey;
            const ratingPill =
              gd.rating === "黃金爆發運"
                ? "pill-jade"
                : gd.rating === "穩步攀升運"
                ? "pill-gold"
                : gd.rating === "打底蓄能運"
                ? "pill-indigo"
                : "pill-cinnabar";
            return (
              <button
                key={gd.ganZhi + gd.ageRange}
                type="button"
                onClick={() => setModalDecadeIdx(idx)}
                className={`text-left rounded-xl p-3.5 space-y-2 border transition-all cursor-pointer active:scale-[0.98] flex flex-col justify-between group hover:shadow-sm ${
                  isCurrent
                    ? "antique-frame border-[var(--accent-cinnabar)]/80"
                    : "surface-elevated border-transparent hover:border-[var(--accent-gold)]"
                }`}
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-serif-editorial text-lg font-bold tone-gold group-hover:tone-cinnabar">
                        {gd.ganZhi}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded seal-stamp font-bold">現行</span>
                      )}
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${ratingPill}`}>
                      {gd.rating} · {gd.score}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="font-mono text-[var(--text-muted)]">
                      {gd.ageRange}（{gd.yearRange}）
                    </span>
                    {gd.stageLabel && (
                      <span className="text-[10px] font-bold tone-indigo">{gd.stageLabel}</span>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bar-track overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${gd.score}%`,
                        backgroundColor:
                          gd.score >= 84 ? "#1b664f" : gd.score >= 71 ? "#8c5a14" : gd.score >= 58 ? "#3a5c8f" : "#a62c22",
                      }}
                    />
                  </div>
                  {gd.themeTitle && (
                    <div className="text-[11px] font-bold text-[var(--text-main)] leading-snug">
                      {gd.themeTitle}
                    </div>
                  )}
                  <p className="text-[11px] leading-relaxed text-[var(--text-muted)] line-clamp-2">
                    {gd.focus}
                  </p>
                </div>

                <div className="pt-1.5 border-t border-[var(--border-subtle)]/70 flex items-center justify-between gap-1 text-[10px] w-full">
                  <span className="truncate tone-gold font-semibold">
                    {gd.natalTrigger || gd.ziweiDecadal || "前後五年詳解"}
                  </span>
                  <span className="shrink-0 font-bold tone-cinnabar">開啟詳解 ↗</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modal 1: Monthly Fortune Detail Popup (Zero Scroll + Prev/Next) */}
      <AppDialog
        open={modalMonth !== null}
        onOpenChange={(o) => {
          if (!o) setModalMonthIdx(null);
        }}
        title={
          modalMonth
            ? `${modalMonth.year} 年 ${modalMonth.monthLabel}（${modalMonth.ganZhi}月 · ${modalMonth.tenGod}）`
            : "流月運勢詳解"
        }
        description={modalMonth ? `${modalMonth.level} · 五行屬${modalMonth.element} · ${modalMonth.tag}` : undefined}
        icon={<CalendarDays className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
        footer={
          modalMonthIdx !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setModalMonthIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + prof.monthlyForecast.length) % prof.monthlyForecast.length
                  )
                }
                className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一月
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {modalMonthIdx + 1} / {prof.monthlyForecast.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setModalMonthIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % prof.monthlyForecast.length
                  )
                }
                className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一月
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        }
      >
        {modalMonth && (
          <MonthlyDetailModalBody
            item={{
              ganZhi: modalMonth.ganZhi,
              ganTenGod: modalMonth.tenGod,
              zhiTenGod: modalMonth.zhiTenGod,
              element: modalMonth.element,
              score: modalMonth.score,
              levelLabel: modalMonth.level,
              levelTone:
                modalMonth.level === "大吉衝刺"
                  ? "jade"
                  : modalMonth.level === "順風上揚"
                  ? "gold"
                  : modalMonth.level === "平穩積累"
                  ? "indigo"
                  : "cinnabar",
              subHeader: `${modalMonth.year} 年 ${modalMonth.monthLabel} · ${modalMonth.tag}`,
              structureTag: modalMonth.structureTag,
              shenShaTags: modalMonth.shenShaTags,
              natalTriggers: modalMonth.natalTriggers,
              monthlyFlyingStar: modalMonth.monthlyFlyingStar,
              personalMonthNum: modalMonth.personalMonthNum,
              domainScores: modalMonth.domainScores,
              doActions: modalMonth.doActions,
              avoidActions: modalMonth.avoidActions,
              luckyElementTip: modalMonth.luckyElementTip,
              tip: modalMonth.tip,
            }}
          />
        )}
      </AppDialog>

      {/* Modal 2: Golden Decade Deep Split Popup (Zero Scroll + Prev/Next) */}
      <AppDialog
        open={modalDecade !== null}
        onOpenChange={(o) => {
          if (!o) setModalDecadeIdx(null);
        }}
        title={
          modalDecade
            ? `${modalDecade.ganZhi} 大運（${modalDecade.ageRange} · ${modalDecade.yearRange}）`
            : "黃金十年大運詳解"
        }
        description={
          modalDecade
            ? `${modalDecade.stageLabel || "人生十年"} · ${modalDecade.themeTitle || modalDecade.rating}`
            : undefined
        }
        icon={<Milestone className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
        footer={
          modalDecadeIdx !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setModalDecadeIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + prof.goldenDecades.length) % prof.goldenDecades.length
                  )
                }
                className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一步大運
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                第 {modalDecadeIdx + 1} 步 / 共 {prof.goldenDecades.length} 步大運
              </span>
              <button
                type="button"
                onClick={() =>
                  setModalDecadeIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % prof.goldenDecades.length
                  )
                }
                className="px-3 py-1.5 rounded-xl btn-imperial font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一步大運
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        }
      >
        {modalDecade && (
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 surface-elevated rounded-2xl p-4 border border-[var(--border-subtle)]">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {modalDecade.stageLabel && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                      {modalDecade.stageLabel}
                    </span>
                  )}
                  {modalDecade.ganTenGod && modalDecade.zhiTenGod && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      天干{modalDecade.ganTenGod} × 地支{modalDecade.zhiTenGod}
                    </span>
                  )}
                  {modalDecade.natalTrigger && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full surface-card border border-[var(--border-subtle)] font-semibold tone-gold">
                      {modalDecade.natalTrigger}
                    </span>
                  )}
                </div>
                {modalDecade.themeTitle && (
                  <div className="font-serif-editorial text-sm font-bold text-[var(--text-main)]">
                    十年核心主題：{modalDecade.themeTitle}
                  </div>
                )}
              </div>
              <div className="surface-card rounded-xl px-3.5 py-2 border border-[var(--border-subtle)] text-left sm:text-right shrink-0">
                <div className="text-[10px] text-[var(--text-muted)]">大運評級</div>
                <div className="font-mono font-extrabold text-base tone-cinnabar leading-none mt-0.5 whitespace-nowrap">
                  {modalDecade.score} 分 · {modalDecade.rating}
                </div>
              </div>
            </div>

            <p className="text-sm leading-[1.85] text-[var(--text-main)]/94">{modalDecade.focus}</p>

            {(modalDecade.firstFiveYears || modalDecade.lastFiveYears) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {modalDecade.firstFiveYears && (
                  <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[var(--accent-gold)] space-y-1">
                    <div className="font-bold tone-gold">① 前五年節奏（天干外顯）</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">{modalDecade.firstFiveYears}</p>
                  </div>
                )}
                {modalDecade.lastFiveYears && (
                  <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#1b664f] space-y-1">
                    <div className="font-bold tone-jade">② 後五年落實（地支收成）</div>
                    <p className="leading-relaxed text-[var(--text-main)]/92">{modalDecade.lastFiveYears}</p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {modalDecade.ziweiDecadal && (
                  <span className="px-2.5 py-1 rounded-full pill-cinnabar font-bold">
                    同期紫微大限：{modalDecade.ziweiDecadal}
                  </span>
                )}
                {modalDecade.peakYears && modalDecade.peakYears.length > 0 && (
                  <span className="px-2.5 py-1 rounded-full pill-jade font-bold">
                    十年最強爆發年：{modalDecade.peakYears.join("、")}
                  </span>
                )}
              </div>
              {modalDecade.caution && (
                <div className="surface-elevated rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                  {modalDecade.caution}
                </div>
              )}
            </div>
          </div>
        )}
      </AppDialog>
    </div>
  );
}

function TopicReadingCard({
  topic,
  onOpenConsult,
}: {
  topic: PersonalTopicReading;
  onOpenConsult: () => void;
}) {
  return (
    <article className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-serif-editorial text-lg sm:text-xl font-bold tracking-[0.04em]">{topic.title}</h3>
            <span className="tag-verdict pill-cinnabar">
              {topic.archetypeBadge}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] tracking-wide">{topic.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="tag-metric pill-gold text-[13px] px-3 py-1 font-mono">
            維度指數 {topic.score}/100
          </span>
        </div>
      </div>

      <div className="editorial-callout callout-cinnabar text-[14px] font-semibold leading-[1.82] text-[var(--text-main)]">
        {topic.summary}
      </div>

      {/* Candid Balanced Pros / Cons / Decisive Verdict Ledger */}
      {(topic.pros || topic.cons || topic.verdict) && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-[13px]">
            {topic.pros && (
              <div className="editorial-callout callout-jade space-y-1.5">
                <div className="font-bold tone-jade flex items-center gap-1.5 text-xs tracking-wide">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  明牌優勢（好在哪裡）
                </div>
                <p className="leading-[1.85] text-[var(--text-main)]/92">{topic.pros}</p>
              </div>
            )}
            {topic.cons && (
              <div className="editorial-callout callout-cinnabar space-y-1.5">
                <div className="font-bold tone-cinnabar flex items-center gap-1.5 text-xs tracking-wide">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  結構硬傷（壞在哪裡／真實盲區）
                </div>
                <p className="leading-[1.85] text-[var(--text-main)]/92">{topic.cons}</p>
              </div>
            )}
          </div>
          {topic.verdict && (
            <div className="antique-frame rounded-xl px-4 py-3 text-[13.5px] font-semibold leading-[1.8] text-[var(--text-main)]">
              <strong className="tone-cinnabar mr-1.5">▸ 客觀結論：</strong>
              {topic.verdict.replace(/^直斷：/, "")}
            </div>
          )}
        </div>
      )}

      <div className="editorial-prose pt-0.5">
        {topic.deepParagraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="editorial-callout callout-jade text-[13.5px] font-bold tone-jade flex items-center gap-2">
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>{topic.idealMatchOrTrack}</span>
      </div>

      {/* Concrete Real-World Scenario SOP & Red Flags */}
      {(topic.practicalScenario || (topic.redFlags && topic.redFlags.length > 0)) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-1">
          {topic.practicalScenario && (
            <div className="lg:col-span-7 editorial-callout callout-gold space-y-1.5">
              <div className="text-xs font-bold tone-gold flex items-center gap-1.5 tracking-wide">
                <Compass className="w-3.5 h-3.5" />
                真實情境實戰 SOP（遇到狀況照這步做）
              </div>
              <p className="text-[13px] leading-[1.82] text-[var(--text-main)]/93">
                {topic.practicalScenario}
              </p>
            </div>
          )}
          {topic.redFlags && topic.redFlags.length > 0 && (
            <div className="lg:col-span-5 editorial-callout callout-cinnabar space-y-1.5">
              <div className="text-xs font-bold tone-cinnabar flex items-center gap-1.5 tracking-wide">
                <AlertTriangle className="w-3.5 h-3.5" />
                高風險避坑紅線
              </div>
              <ul className="space-y-1.5 text-[12.5px] leading-[1.7] text-[var(--text-main)]/90">
                {topic.redFlags.map((rf, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="tone-cinnabar font-bold shrink-0">✕</span>
                    <span>{rf}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)]">
        <div className="section-kicker tone-gold">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)]" />
          專屬實戰行動清單
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {topic.actionTips.map((tip, i) => (
            <div key={i} className="surface-elevated rounded-xl p-3.5 text-[12.5px] leading-[1.75] flex items-start gap-2 border border-[var(--border-subtle)]/80">
              <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-1" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
        <div className="flex flex-wrap gap-1.5">
          {topic.citations.map((c) => (
            <span key={c} className="tag-slip text-[10.5px] text-[var(--text-muted)]">
              {c}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenConsult}
          className="text-xs font-bold tone-cinnabar hover:underline flex items-center gap-1 cursor-pointer no-print"
        >
          <MessageSquareText className="w-3.5 h-3.5" />
          針對此主題向天機顧問深入提問 →
        </button>
      </div>
    </article>
  );
}

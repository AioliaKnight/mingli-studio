"use client";

import React, { useEffect, useState } from "react";
import type {
  AuspiciousDayItem,
  BirthInput,
  CompatibilityResult,
  UnifiedAnalysisResponse,
} from "@/lib/types";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { Calendar, CheckCircle2, Compass, Download, HeartHandshake, Scale, Sparkles } from "lucide-react";

export function CrossVerificationPanel({
  data,
  tier,
  onUpgradeClick,
}: {
  data: UnifiedAnalysisResponse;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const cv = data.crossVerification;
  const canExport = hasFeatureAccess(tier, "json_export");

  const downloadFullJson = () => {
    if (!canExport) {
      onUpgradeClick();
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-cross-verification-${data.meta.targetYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const freeDimensions = cv.dimensions.slice(0, 2);
  const proDimensions = cv.dimensions.slice(2);

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="為什麼要做「跨體系交叉驗證」？"
        summary="單一命理工具的斷語只是「假設」，多套系統指向同一個結論才是高勝率「強共識信號」。"
        details={[
          "我們將你的真太陽時生辰同步送入【八字九典 × 紫微斗數 × 西洋占星 × 奇門遁甲】獨立計算，再自動比對五大維度的共振度。",
          "「強共識信號（綠標）」代表多個體系互相印證，可作為今年重點發力方向；「矛盾信號（紅標）」則誠實提醒你機會與風險並存，絕不模稜兩可。",
          "每張卡片下方都列出具體「溯源依據」，讓你清楚知道每一句判斷來自哪個宮位、哪本典籍。",
        ]}
      />

      {/* Daily XiaoLiuRen Quick Fortune Dashboard (hhszzzz/taibu & Brhiza/mingyu) */}
      <div className="antique-frame surface-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold tone-indigo">
              今日小六壬速占 · {data.dailyFortune.dateText}（{data.dailyFortune.lunarDateText}）
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full pill-cinnabar font-extrabold">
              {data.dailyFortune.palace} · {data.dailyFortune.luckLevel}（{data.dailyFortune.score}分）
            </span>
          </div>
          <p className="text-xs sm:text-sm">{data.dailyFortune.meaning}</p>
          <p className="text-xs tone-gold font-semibold">💡 今日行動錦囊：{data.dailyFortune.dailyActionTip}</p>
        </div>
      </div>

      {/* Lunar Conversion or Unknown Time Helpful Notices */}
      {(data.meta.calendarConvertedFrom || data.meta.unknownTimeNotice) && (
        <div className="surface-elevated rounded-xl p-3 text-xs space-y-1 border border-[var(--border-strong)]">
          {data.meta.calendarConvertedFrom && (
            <div>
              📅 <strong className="tone-gold">農曆自動換算：</strong>
              {data.meta.calendarConvertedFrom}
            </div>
          )}
          {data.meta.unknownTimeNotice && (
            <div className="tone-ochre font-semibold">⚠️ {data.meta.unknownTimeNotice}</div>
          )}
        </div>
      )}

      {/* Executive Resonance Summary */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-bold text-[var(--accent-gold)] flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              多維命理跨體系交叉驗證總覽（{data.meta.targetYear} 流年）
            </div>
            <p className="text-sm leading-relaxed">{cv.executiveSummary}</p>
          </div>
          <button
            type="button"
            onClick={downloadFullJson}
            className="text-xs px-3.5 py-2 rounded-xl pill-gold font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {canExport ? "匯出全體系溯源 JSON" : "Pro 匯出 JSON"}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">跨體系共振度</div>
            <div className="text-xl sm:text-2xl font-extrabold tone-gold mt-1">
              {cv.overallResonanceScore}
              <span className="text-xs font-normal opacity-75">/100</span>
            </div>
          </div>
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">強共識信號</div>
            <div className="text-xl sm:text-2xl font-extrabold tone-jade mt-1">{cv.strongSignalsCount} 項</div>
          </div>
          <div className="surface-elevated rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">矛盾分歧信號</div>
            <div className="text-xl sm:text-2xl font-extrabold tone-ochre mt-1">{cv.divergentSignalsCount} 項</div>
          </div>
        </div>
      </div>

      {/* Free Preview: First 2 Core Dimensions (事業官祿 & 財運累積) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {freeDimensions.map((item) => (
          <div key={item.dimension} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base">{item.dimension}</h4>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    item.signalType === "強共識信號"
                      ? "pill-jade"
                      : item.signalType === "矛盾信號"
                      ? "pill-cinnabar"
                      : "pill-ochre"
                  }`}
                >
                  {item.signalType}
                </span>
                <span className="text-xs font-mono font-bold opacity-80">{item.confidence}%</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed">{item.consensusVerdict}</p>

            <div className="text-[11px] px-3 py-2 rounded-lg pill-ochre leading-relaxed">
              <strong>⚖️ {item.counterEvidence}</strong>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              {item.evidences.map((ev, idx) => (
                <div key={idx} className="surface-elevated rounded-lg px-3 py-2 text-xs flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--accent-gold)]">{ev.system}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{ev.basis}</span>
                  </div>
                  <span className="opacity-90">{ev.finding}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pro Gate: Remaining 3 Deep Dimensions (感情人際 / 壓力健康 / 流年轉折) */}
      <PaywallGate
        tier={tier}
        feature="cross_full_dimensions"
        title="解鎖「感情人際・壓力健康・流年轉折」完整交叉驗證"
        description="免費版已展示事業與財運兩大核心維度，升級 Pro 即可解鎖剩餘三大關鍵維度與年度轉折決策建議。"
        bullets={[
          "感情人際：八字日支夫妻宮 × 紫微夫妻宮化忌雙向對照",
          "壓力健康：《窮通寶典》體質調候 × 紫微年度壓力指數",
          "流年轉折：運勢 K 線多空方向 × 流年四化疊加總判",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {proDimensions.map((item) => (
            <div key={item.dimension} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-base">{item.dimension}</h4>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                    item.signalType === "強共識信號"
                      ? "pill-jade"
                      : item.signalType === "矛盾信號"
                      ? "pill-cinnabar"
                      : "pill-ochre"
                  }`}
                >
                  {item.signalType}
                </span>
              </div>

              <p className="text-sm leading-relaxed">{item.consensusVerdict}</p>

              <div className="text-[11px] px-3 py-2 rounded-lg pill-ochre leading-relaxed">
                <strong>⚖️ {item.counterEvidence}</strong>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                {item.evidences.map((ev, idx) => (
                  <div key={idx} className="surface-elevated rounded-lg px-3 py-2 text-xs flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--accent-gold)]">{ev.system}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{ev.basis}</span>
                    </div>
                    <span className="opacity-90">{ev.finding}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </PaywallGate>

      {/* Integrated Skills Attribution */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] font-semibold">五大開源命理引擎已同步校驗：</span>
        {data.meta.integratedSkills.map((sk) => (
          <span key={sk} className="px-2.5 py-1 rounded-lg surface-elevated flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 tone-jade shrink-0" />
            {sk}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CompatAndTimingPanel({
  primaryInput,
  data,
  tier,
  onUpgradeClick,
}: {
  primaryInput: BirthInput;
  data: UnifiedAnalysisResponse;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const [partnerDate, setPartnerDate] = useState("1994-05-18");
  const [partnerTime, setPartnerTime] = useState("10:30");
  const [partnerGender, setPartnerGender] = useState<"male" | "female">(
    primaryInput.gender === "male" ? "female" : "male"
  );
  const [compat, setCompat] = useState<CompatibilityResult | null>(null);
  const [timingDays, setTimingDays] = useState<AuspiciousDayItem[] | null>(null);
  const [loadingCompat, setLoadingCompat] = useState(false);
  const [loadingTiming, setLoadingTiming] = useState(false);

  useEffect(() => {
    const saved = readStorage<{ date: string; time: string; gender: "male" | "female" } | null>(
      STORAGE_KEYS.COMPAT_PARTNER,
      null
    );
    if (saved?.date && saved?.time) {
      setPartnerDate(saved.date);
      setPartnerTime(saved.time);
      setPartnerGender(saved.gender === "male" ? "male" : "female");
    }
  }, []);

  const updatePartner = (next: { date?: string; time?: string; gender?: "male" | "female" }) => {
    const d = next.date ?? partnerDate;
    const t = next.time ?? partnerTime;
    const g = next.gender ?? partnerGender;
    if (next.date !== undefined) setPartnerDate(d);
    if (next.time !== undefined) setPartnerTime(t);
    if (next.gender !== undefined) setPartnerGender(g);
    writeStorage(STORAGE_KEYS.COMPAT_PARTNER, { date: d, time: t, gender: g });
  };

  const runCompat = async () => {
    setLoadingCompat(true);
    try {
      const res = await fetch("/api/compat-timing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "compatibility",
          personA: primaryInput,
          personB: {
            date: partnerDate,
            time: partnerTime,
            gender: partnerGender,
            longitude: primaryInput.longitude,
            timezoneOffset: primaryInput.timezoneOffset,
          },
        }),
      });
      if (res.ok) setCompat(await res.json());
    } finally {
      setLoadingCompat(false);
    }
  };

  const runTiming = async () => {
    setLoadingTiming(true);
    try {
      const res = await fetch("/api/compat-timing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "timing",
          startDate: new Date().toISOString().slice(0, 10),
          xiYong: data.bazi.dayMaster.xiYong,
          jiShen: data.bazi.dayMaster.jiShen,
          days: 7,
        }),
      });
      if (res.ok) {
        const j = await res.json();
        setTimingDays(j.days);
      }
    } finally {
      setLoadingTiming(false);
    }
  };

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="合盤配對、個人擇吉與奇門西占怎麼搭配使用？"
        summary="除了看自己，更可以把八字喜用神用來評估伴侶／商業合夥人的五行互補度，並挑出未來 7 天最適合簽約與推進的專屬吉日吉時。"
        details={[
          "雙人合盤不只看感情，也非常適合檢視創業合夥人：若對方最旺五行正好補益你的喜用神，合作往往事半功倍。",
          "個人化擇日擇時不同於一般萬年曆：系統會把你的八字喜用神權重疊加在建除十二神與黃曆宜忌上，算出專屬於你的每日吉凶分與吉時。",
        ]}
      />

      {/* Free: Western Astro & Qimen Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-2.5">
          <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            西洋占星速覽
          </h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg pill-gold font-bold">
              太陽 {data.western.sunSign}（{data.western.sunElement}·{data.western.modality}）
            </span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">上升 {data.western.ascendantApprox}</span>
          </div>
          <p className="text-sm">{data.western.keyTrait}</p>
          <p className="text-xs text-[var(--text-muted)]">{data.western.transitNote}</p>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-2.5">
          <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--accent-gold)]" />
            奇門遁甲排局策略
          </h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg pill-indigo font-bold">
              {data.qimen.dunType} {data.qimen.juNumber} 局
            </span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">值符：{data.qimen.zhiFuStar}</span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">值使：{data.qimen.zhiShiDoor}</span>
            <span className="px-2.5 py-1 rounded-lg surface-elevated">利方：{data.qimen.auspiciousDirection}</span>
          </div>
          <p className="text-sm">{data.qimen.strategyNote}</p>
        </div>
      </div>

      {/* Pro Commercial Gate: Dual Compatibility & Personalized 7-Day Timing */}
      <PaywallGate
        tier={tier}
        feature="compat_and_timing"
        title="解鎖「雙人八字合盤配對」與「未來 7 日專屬擇吉」"
        description="計算伴侶或商業合夥人的五行互補與日柱合沖，並依你的專屬喜用神挑出本週最佳簽約、發表與行動吉日吉時。"
        bullets={[
          "雙人五行互補評分＋天干五合／地支六合六沖完整分析",
          "依你專屬喜用神（" + data.bazi.dayMaster.xiYong.join("、") + "）加權計算每日吉凶分數",
          "自動標出每日 3 個最適合你的專屬行動吉時段",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="space-y-5">
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[var(--accent-gold)]" />
              雙人八字合盤配對（感情／事業合夥）
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">對象出生日期（陽曆）</label>
                <input
                  type="date"
                  value={partnerDate}
                  onChange={(e) => updatePartner({ date: e.target.value })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">出生時間</label>
                <input
                  type="time"
                  value={partnerTime}
                  onChange={(e) => updatePartner({ time: e.target.value })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">對象性別</label>
                <select
                  value={partnerGender}
                  onChange={(e) => updatePartner({ gender: e.target.value as "male" | "female" })}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                >
                  <option value="female">女命（坤造）</option>
                  <option value="male">男命（乾造）</option>
                </select>
              </div>
              <button
                type="button"
                onClick={runCompat}
                disabled={loadingCompat}
                className="py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm cursor-pointer disabled:opacity-50"
              >
                {loadingCompat ? "合盤運算中..." : "計算雙人合盤"}
              </button>
            </div>

            {compat && (
              <div className="surface-elevated rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-bold">
                    合盤總評：<span className="text-2xl tone-gold">{compat.score}</span> 分 ·{" "}
                    <span className="tone-jade">{compat.grade}</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    五行互補 {compat.elementComplementScore} 分｜日柱契合 {compat.pillarHarmonyScore} 分
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="surface-card rounded-lg p-3 space-y-1">
                    <div className="font-bold tone-jade">共振亮點</div>
                    {compat.highlights.map((h, i) => (
                      <p key={i}>• {h}</p>
                    ))}
                  </div>
                  <div className="surface-card rounded-lg p-3 space-y-1">
                    <div className="font-bold tone-ochre">磨合提醒</div>
                    {compat.cautions.map((c, i) => (
                      <p key={i}>• {c}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[var(--accent-gold)]" />
                  未來七日個人化擇日擇時（喜用神：{data.bazi.dayMaster.xiYong.join("、")}）
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  結合老黃曆建除十二神、宜忌與個人八字喜忌自動評分，挑出最適合簽約、上線與重要決策的吉日吉時。
                </p>
              </div>
              <button
                type="button"
                onClick={runTiming}
                disabled={loadingTiming}
                className="py-2 px-4 rounded-xl btn-imperial font-extrabold text-xs cursor-pointer disabled:opacity-50"
              >
                {loadingTiming ? "排算中..." : "生成未來 7 日擇吉表"}
              </button>
            </div>

            {timingDays && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {timingDays.map((d) => (
                  <div key={d.date} className="surface-elevated rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {d.date} ({d.weekday})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          d.personalTag === "上吉日"
                            ? "pill-jade"
                            : d.personalTag === "宜低調"
                            ? "pill-cinnabar"
                            : "pill-gold"
                        }`}
                      >
                        {d.personalTag} · {d.personalScore}
                      </span>
                    </div>
                    <div className="text-[var(--text-muted)]">
                      農曆 {d.lunarDate}｜{d.dayGanZhi}({d.dayElement}) · {d.jianChu}
                    </div>
                    <div>
                      <span className="tone-jade font-semibold">宜：</span>
                      {d.yi.join("、")}
                    </div>
                    <div className="text-[var(--text-muted)]">
                      <span className="tone-cinnabar font-semibold">忌：</span>
                      {d.ji.join("、")}
                    </div>
                    <div className="pt-1.5 border-t border-[var(--border-subtle)] text-[11px]">
                      <span className="text-[var(--accent-gold)] font-semibold">個人吉時：</span>
                      {d.bestHours.join(" / ")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </PaywallGate>
    </div>
  );
}

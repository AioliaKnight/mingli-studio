"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarClock,
  Clock,
  Compass,
  Coins,
  Heart,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { BaziResult } from "@/lib/types";
import {
  calculateLiveQimenBoard,
  type QimenPalaceLive,
} from "@/lib/engines/qimenLiveEngine";
import { lookupQimen81Pattern } from "@/lib/data/qimen81PatternsDB";
import {
  auditQimenPalaceConditions,
  QIMEN_DEITIES_CANON,
  QIMEN_DOORS_CANON,
  QIMEN_STARS_CANON,
} from "@/lib/data/qimenCanonDeepDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";

type QimenTimeMode = "live" | "birth" | "custom";
type QimenTopicKey = "career" | "wealth" | "love" | "negotiation";

const SHICHEN_OPTIONS = [
  { label: "子時 (23-01)", hour: 0 },
  { label: "丑時 (01-03)", hour: 2 },
  { label: "寅時 (03-05)", hour: 4 },
  { label: "卯時 (05-07)", hour: 6 },
  { label: "辰時 (07-09)", hour: 8 },
  { label: "巳時 (09-11)", hour: 10 },
  { label: "午時 (11-13)", hour: 12 },
  { label: "未時 (13-15)", hour: 14 },
  { label: "申時 (15-17)", hour: 16 },
  { label: "酉時 (17-19)", hour: 18 },
  { label: "戌時 (19-21)", hour: 20 },
  { label: "亥時 (21-23)", hour: 22 },
] as const;

const SSR_FALLBACK = new Date(2026, 11, 7, 10, 30, 0);

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function QimenStudioPanel({ bazi }: { bazi: BaziResult }) {
  const [timeMode, setTimeMode] = useState<QimenTimeMode>("live");
  const [nowDate, setNowDate] = useState<Date>(SSR_FALLBACK);
  const [customDateStr, setCustomDateStr] = useState<string>(() => toDateInputValue(SSR_FALLBACK));
  const [customHour, setCustomHour] = useState<number>(10);
  const [selectedPalaceNum, setSelectedPalaceNum] = useState<number | null>(null);
  const [topic, setTopic] = useState<QimenTopicKey>("career");

  useEffect(() => {
    const cur = new Date();
    setNowDate(cur);
    setCustomDateStr(toDateInputValue(cur));
    const h = cur.getHours();
    setCustomHour(h === 23 ? 0 : Math.floor((h + 1) / 2) * 2 % 24);
    const timer = window.setInterval(() => setNowDate(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeDate = useMemo(() => {
    if (timeMode === "birth") {
      const sd = bazi.trueSolar.solarDate;
      return new Date(sd.year, sd.month - 1, sd.day, sd.hour, sd.minute, 0);
    }
    if (timeMode === "custom") {
      const [y, m, d] = customDateStr.split("-").map(Number);
      if (y && m && d) return new Date(y, m - 1, d, customHour, 30, 0);
    }
    return nowDate;
  }, [timeMode, nowDate, bazi.trueSolar.solarDate, customDateStr, customHour]);

  const board = useMemo(() => calculateLiveQimenBoard(activeDate), [activeDate]);

  const activePalace: QimenPalaceLive = useMemo(() => {
    if (selectedPalaceNum !== null) {
      const hit = board.palaces.find((p) => p.palaceNum === selectedPalaceNum);
      if (hit) return hit;
    }
    return (
      board.palaces.find((p) => p.palaceNum === board.timeStemPalace) ||
      board.byDirection[board.bestDoorDirection] ||
      board.palaces[0]
    );
  }, [board, selectedPalaceNum]);

  const activePattern = useMemo(
    () =>
      activePalace.palaceNum === 5
        ? null
        : lookupQimen81Pattern(activePalace.heavenStem, activePalace.earthStem),
    [activePalace]
  );

  const activeConditions = useMemo(
    () =>
      auditQimenPalaceConditions({
        palaceNum: activePalace.palaceNum,
        heavenStem: activePalace.heavenStem,
        earthStem: activePalace.earthStem,
        carriedStem: activePalace.carriedStem,
        door: activePalace.door,
        deity: activePalace.deity,
      }),
    [activePalace]
  );

  const doorCanon = QIMEN_DOORS_CANON[activePalace.door] || QIMEN_DOORS_CANON["中宮"];
  const starCanon = QIMEN_STARS_CANON[activePalace.star.replace(/\(.*\)/, "")] || QIMEN_STARS_CANON["天禽"];
  const deityCanon = QIMEN_DEITIES_CANON[activePalace.deity] || QIMEN_DEITIES_CANON["中樞"];

  const dayPalaceObj = board.palaces.find((p) => p.palaceNum === board.dayStemPalace);
  const timePalaceObj = board.palaces.find((p) => p.palaceNum === board.timeStemPalace);

  return (
    <div className="space-y-4">
      <InfoExplainer
        title="正宗「時家轉盤奇門遁甲（拆補定局）」看盤三步驟"
        summary="奇門遁甲號稱帝王之學，核心在「時空擇機與主客對比」：以【日干落宮】看自己、以【時干落宮】看所問之事，再合參八門、九星、八神、81 剋應與擊刑門迫。"
        details={[
          "第一步看【主客生剋】：事體宮生我方宮（事生人）最順；同宮或比和次之；若事克人則先避鋒芒、改借開／休／生三吉門方位切入。",
          "第二步看【宮內格局】：天盤＋地盤構成《奇門遁甲統宗》81 剋應；若見「擊刑・門迫・入墓・空亡」代表吉門減力或隱藏卡點，須照下方化解提醒處置。",
          "第三步選【起局視角】：日常問事用「當下即時起局」、預約談判用「自訂日時起局」、看天生運籌底盤用「原局出生奇門」。",
        ]}
      />

      {/* Top Mode & Time Command Header */}
      <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-1.5">
                <Compass className="w-4.5 h-4.5 tone-cinnabar" />
                時家轉盤奇門遁甲（拆補法）
              </h3>
              <span className="tag-verdict pill-cinnabar">
                {board.jieQi} {board.yuanName} · {board.dunType}{board.juNumber}局
              </span>
              {board.boardFormation !== "常規活局" && (
                <span className="tag-slip pill-gold font-bold">{board.boardFormation}</span>
              )}
            </div>
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap font-mono">
              <span>{board.dateLabel} {board.timeLabel}</span>
              <span>·</span>
              <span>
                四柱：{board.fourPillars.year} {board.fourPillars.month} {board.fourPillars.day} {board.fourPillars.time}
              </span>
              <span>·</span>
              <span>旬首：{board.xunHead}</span>
            </div>
          </div>

          {/* 3-Mode Perspective Switcher */}
          <div className="inline-flex p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
            {(
              [
                ["live", "當下即時"],
                ["birth", "出生原局"],
                ["custom", "自訂日時"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setTimeMode(k);
                  setSelectedPalaceNum(null);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all ${
                  timeMode === k ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Date & Shichen Controls */}
        {timeMode === "custom" && (
          <div className="flex flex-wrap items-center gap-2.5 p-3 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
            <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-muted)]">
              <CalendarClock className="w-3.5 h-3.5 tone-gold" />
              日期：
              <input
                type="date"
                value={customDateStr}
                onChange={(e) => setCustomDateStr(e.target.value)}
                className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-strong)]/70 text-[var(--text-main)] font-mono"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-muted)]">
              <Clock className="w-3.5 h-3.5 tone-indigo" />
              時辰：
              <select
                value={customHour}
                onChange={(e) => setCustomHour(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-strong)]/70 text-[var(--text-main)] font-semibold"
              >
                {SHICHEN_OPTIONS.map((opt) => (
                  <option key={opt.hour} value={opt.hour}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Key Board Telemetry + Day vs Time Host-Guest Verdict */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <div className="md:col-span-5 rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
            <span className="tag-metric">值符：{board.zhiFuStar}</span>
            <span className="tag-metric">值使：{board.zhiShiDoor}（{board.zhiShiDirection}）</span>
            <span className="tag-slip pill-jade font-bold">最優吉方：{board.bestDoorSummary}</span>
          </div>

          <div
            className={`md:col-span-7 editorial-callout ${
              board.hostGuestRelation.tone === "jade"
                ? "callout-jade"
                : board.hostGuestRelation.tone === "cinnabar"
                ? "callout-cinnabar"
                : board.hostGuestRelation.tone === "gold"
                ? "callout-gold"
                : "callout-indigo"
            } space-y-1`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <strong className="text-[11.5px] flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                主客生剋直斷：{board.hostGuestRelation.relationLabel}
              </strong>
              <div className="flex items-center gap-1.5">
                {dayPalaceObj && (
                  <button
                    type="button"
                    onClick={() => setSelectedPalaceNum(dayPalaceObj.palaceNum)}
                    className="px-2 py-0.5 rounded-md pill-indigo text-[10px] font-bold cursor-pointer"
                  >
                    日干(我)：{dayPalaceObj.palaceName}
                  </button>
                )}
                {timePalaceObj && (
                  <button
                    type="button"
                    onClick={() => setSelectedPalaceNum(timePalaceObj.palaceNum)}
                    className="px-2 py-0.5 rounded-md pill-cinnabar text-[10px] font-bold cursor-pointer"
                  >
                    時干(事)：{timePalaceObj.palaceName}
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
              {board.hostGuestRelation.verdict}
            </p>
          </div>
        </div>
      </div>

      {/* Main 12-Col Master Workbench: 3x3 Lo Shu Nine-Palace Board + Selected Palace Deep Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT (7 cols): Authentic South-Top 3x3 Qimen Nine-Palace Grid */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] px-1">
            <span>傳統南上北下洛書九宮（點擊任一宮展開詳解）</span>
            <span className="font-mono">日=求測人 · 時=事體 · 符=值符 · 使=值使 · ○空 · 馬=驛馬</span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {board.palaces.map((p) => {
              const isSel = activePalace.palaceNum === p.palaceNum;
              const isCenter = p.palaceNum === 5;
              const isLuckyDoor = p.door === "開門" || p.door === "休門" || p.door === "生門";

              if (isCenter) {
                return (
                  <button
                    key={p.palaceNum}
                    type="button"
                    onClick={() => setSelectedPalaceNum(5)}
                    className={`rounded-2xl p-3 text-center flex flex-col justify-between min-h-[144px] sm:min-h-[164px] border transition-all cursor-pointer ${
                      isSel
                        ? "surface-card border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold)]/25"
                        : "surface-elevated/85 border-[var(--border-strong)]/60 hover:border-[var(--accent-gold)]"
                    }`}
                  >
                    <div className="text-[10px] font-bold tone-gold">中五宮（寄坤二）</div>
                    <div className="space-y-0.5">
                      <div className="font-serif-editorial font-extrabold text-sm sm:text-base tone-cinnabar">
                        {board.dunType} {board.juNumber} 局
                      </div>
                      <div className="text-[10.5px] text-[var(--text-muted)]">
                        天禽星 · 地盤 <strong className="text-[var(--text-main)]">{p.earthStem}</strong>
                      </div>
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      寄隨天芮飛行
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={p.palaceNum}
                  type="button"
                  onClick={() => setSelectedPalaceNum(p.palaceNum)}
                  className={`text-left rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between min-h-[144px] sm:min-h-[164px] border transition-all cursor-pointer active:scale-[0.985] ${
                    isSel
                      ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/25 shadow-sm"
                      : p.rating === "大吉奇門"
                      ? "bg-[var(--accent-jade)]/6 border-[var(--accent-jade)]/45 hover:border-[var(--accent-jade)]"
                      : p.rating === "凶門宜守"
                      ? "bg-[var(--accent-cinnabar)]/5 border-[var(--accent-cinnabar)]/30 hover:border-[var(--accent-cinnabar)]/70"
                      : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {/* Row 1: Eight Deity + Status Markers */}
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-bold tone-indigo truncate">{p.deity}</span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {p.isDayStemPalace && (
                        <span className="px-1 rounded bg-[#254f7a] text-[#fdf6e8] font-bold text-[9px]" title="日干落宮（自己）">
                          日
                        </span>
                      )}
                      {p.isTimeStemPalace && (
                        <span className="px-1 rounded bg-[#a62c22] text-[#fdf6e8] font-bold text-[9px]" title="時干落宮（所問事）">
                          時
                        </span>
                      )}
                      {p.isZhiFu && (
                        <span className="px-1 rounded pill-gold font-bold text-[9px]" title="值符星落宮">
                          符
                        </span>
                      )}
                      {p.isZhiShi && (
                        <span className="px-1 rounded pill-jade font-bold text-[9px]" title="值使門落宮">
                          使
                        </span>
                      )}
                      {p.isHorse && (
                        <span className="px-1 rounded pill-indigo font-bold text-[9px]" title="時支驛馬">
                          馬
                        </span>
                      )}
                      {p.isVoid && (
                        <span className="font-bold tone-cinnabar" title="時旬空亡">
                          ○
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Nine Star + Heaven/Carried Stem */}
                  <div className="flex items-center justify-between gap-1 text-[11px] pt-1">
                    <span className="text-[var(--text-muted)] font-semibold truncate">{p.star}</span>
                    <span className="font-mono font-extrabold text-xs text-[var(--text-main)] shrink-0">
                      {p.heavenStem}
                      {p.carriedStem && (
                        <sup className="text-[9px] tone-gold ml-0.5" title={`天禽寄干：${p.carriedStem}`}>
                          {p.carriedStem}
                        </sup>
                      )}
                    </span>
                  </div>

                  {/* Row 3: Eight Door (Hero) + Earth Stem */}
                  <div className="flex items-baseline justify-between gap-1">
                    <span
                      className={`font-serif-editorial font-extrabold text-sm sm:text-base ${
                        isLuckyDoor ? "tone-jade" : p.door === "景門" ? "tone-gold" : "tone-cinnabar"
                      }`}
                    >
                      {p.door}
                    </span>
                    <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                      {p.earthStem}
                    </span>
                  </div>

                  {/* Row 4: Pattern Name + Condition Micro-Badges (九遁 / 擊刑 / 門迫 / 入墓) + Palace Direction */}
                  <div className="pt-1.5 mt-1 border-t border-[var(--border-subtle)]/70 space-y-1">
                    <div className="flex items-center justify-between gap-1 min-h-[16px]">
                      <span className="text-[9.5px] text-[var(--text-muted)] truncate">
                        {p.patternName || p.rating}
                      </span>
                      {(p.jiuDun?.length || p.jiXing || p.menPo || p.ruMu) && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          {p.jiuDun?.slice(0, 2).map((d) => (
                            <span key={d} className="text-[8.5px] px-1 py-[0.5px] rounded pill-jade font-bold leading-tight">
                              {d}
                            </span>
                          ))}
                          {p.jiXing && (
                            <span className="text-[8.5px] px-1 py-[0.5px] rounded pill-cinnabar font-bold leading-tight">
                              擊刑
                            </span>
                          )}
                          {p.menPo && (
                            <span className="text-[8.5px] px-1 py-[0.5px] rounded pill-cinnabar font-bold leading-tight">
                              門迫
                            </span>
                          )}
                          {p.ruMu && (
                            <span className="text-[8.5px] px-1 py-[0.5px] rounded pill-gold font-bold leading-tight">
                              入墓
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-[var(--text-muted)]">
                      <span>{p.palaceName} · {p.direction}</span>
                      <span className="font-mono font-bold">{p.score}分</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT (5 cols): Active Palace Deep Classical & Tactical Decoder */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 border border-[var(--border-subtle)] space-y-3.5 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {activePalace.palaceName} · {activePalace.direction}
                {activePalace.isDayStemPalace ? " · 【日干・我方宮】" : ""}
                {activePalace.isTimeStemPalace ? " · 【時干・事體宮】" : ""}
              </div>
              <div className="font-serif-editorial font-extrabold text-lg tone-cinnabar mt-0.5">
                {activePalace.door} × {activePalace.star} × {activePalace.deity}
              </div>
            </div>
            <span
              className={`tag-verdict shrink-0 ${
                activePalace.rating === "大吉奇門"
                  ? "pill-jade"
                  : activePalace.rating === "凶門宜守"
                  ? "pill-cinnabar"
                  : "pill-gold"
              }`}
            >
              {activePalace.rating} · {activePalace.score}分
            </span>
          </div>

          {/* 81-Pattern Classical Verse Card */}
          {activePattern && (
            <div className="rounded-xl p-3.5 surface-elevated border border-[var(--accent-gold)]/35 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-serif-editorial font-extrabold tone-gold">
                  天盤【{activePalace.heavenStem}
                  {activePalace.carriedStem ? `/${activePalace.carriedStem}寄` : ""}】加地盤【{activePalace.earthStem}】
                  <span className="ml-1.5 text-[10px] font-normal text-[var(--text-muted)]">《奇門遁甲統宗》</span>
                </span>
                <span
                  className={`tag-slip font-bold ${
                    activePattern.tier === "大吉格"
                      ? "pill-jade"
                      : activePattern.tier === "凶格警戒"
                      ? "pill-cinnabar"
                      : "pill-gold"
                  }`}
                >
                  {activePattern.patternName}
                </span>
              </div>
              <blockquote className="font-serif-editorial italic text-[11.5px] px-2.5 py-1.5 rounded-lg surface-card border-l-2 border-[var(--accent-gold)] text-[var(--text-main)]">
                「{activePattern.classicalVerse}」
              </blockquote>
              <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                <strong className="tone-jade">▸ 現代決策指引：</strong>
                {activePattern.modernDecision}
              </p>
            </div>
          )}

          {/* Condition Alerts: 九遁 / 擊刑 / 門迫 / 入墓 / 空亡 / 驛馬 */}
          {(activeConditions.bonuses.length > 0 ||
            activeConditions.warnings.length > 0 ||
            activePalace.isVoid ||
            activePalace.isHorse) && (
            <div className="space-y-1.5">
              {activeConditions.bonuses.map((b) => (
                <div key={b} className="editorial-callout callout-jade text-[11.5px]">
                  <strong className="tone-jade">✦ 奇格加乘：</strong>
                  {b}
                </div>
              ))}
              {activeConditions.warnings.map((w) => (
                <div key={w} className="editorial-callout callout-cinnabar text-[11.5px] flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 tone-cinnabar shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
              {activePalace.isVoid && (
                <div className="editorial-callout callout-gold text-[11.5px]">
                  <strong className="tone-gold">○ 旬空提醒：</strong>
                  本宮逢時旬空亡，短期訊號偏虛或延遲落地，宜待出空或對沖填實再拍板。
                </div>
              )}
              {activePalace.isHorse && (
                <div className="editorial-callout callout-indigo text-[11.5px]">
                  <strong className="tone-indigo">驛馬星動：</strong>
                  本宮帶驛馬加速動能，變化快速、利於出差推進與遠方聯繫。
                </div>
              )}
            </div>
          )}

          {/* Door × Star × Deity 3-Layer Breakdown */}
          <div className="space-y-1.5 rounded-xl p-3 surface-elevated border border-[var(--border-subtle)]">
            <div className="text-[11px] font-bold tone-gold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              門・星・神三層原典解析
            </div>
            <div className="space-y-1 text-[11.5px] leading-relaxed">
              <div>
                <strong className="tone-cinnabar">【{doorCanon.name}】</strong>
                <span className="text-[var(--text-main)]/90">{doorCanon.archetype}</span>
              </div>
              <div>
                <strong className="tone-indigo">【{activePalace.star}】</strong>
                <span className="text-[var(--text-muted)]">{starCanon.trait}</span>
              </div>
              <div>
                <strong className="tone-gold">【{deityCanon.name}】</strong>
                <span className="text-[var(--text-muted)]">{deityCanon.trait}</span>
              </div>
            </div>
          </div>

          {/* 4-Topic Tactical Action Switcher */}
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
              {(
                [
                  ["career", "事業", Briefcase],
                  ["wealth", "財運", Coins],
                  ["love", "感情", Heart],
                  ["negotiation", "談判", MessageSquare],
                ] as const
              ).map(([k, lbl, Icon]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTopic(k)}
                  className={`py-1.5 rounded-lg font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    topic === k ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {lbl}
                </button>
              ))}
            </div>
            <div className="editorial-callout callout-gold text-[11.5px] leading-relaxed">
              <strong className="tone-gold">▸ {activePalace.door}實務策論：</strong>
              {doorCanon[topic]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

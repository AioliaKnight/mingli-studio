"use client";

import React, { useEffect, useState } from "react";
import { TAROT_SPREADS } from "@/lib/engines/tarotEngine";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import type {
  DrawnTarotCard,
  ElementName,
  NatalTarotSummary,
  TarotSpreadId,
  TarotSpreadResult,
} from "@/lib/types";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import {
  CheckCircle2,
  History,
  RefreshCw,
  RotateCw,
  Shuffle,
  Sparkles,
  Wand2,
} from "lucide-react";

const SAMPLE_TAROT_QUESTIONS = [
  "這個新機會或合作案接下來三個月的發展走向？",
  "選項 A（留原職穩健）與選項 B（轉型跳槽）該怎麼選？",
  "我近期財運與投資最該注意的盲點與破局方法？",
  "這段重要關係接下來的真實狀態與相處建議？",
];

const EL_PILL: Record<"火" | "水" | "風" | "土", string> = {
  火: "pill-cinnabar",
  水: "pill-indigo",
  風: "pill-jade",
  土: "pill-gold",
};

export function TarotPanel({
  natalTarot,
  targetYear,
  userXiYong,
}: {
  natalTarot?: NatalTarotSummary;
  targetYear?: number;
  userXiYong?: ElementName[];
}) {
  const [spreadId, setSpreadId] = useState<TarotSpreadId>("three_time");
  const [deckMode, setDeckMode] = useState<"full78" | "major22">("full78");
  const [allowReversed, setAllowReversed] = useState(true);
  const [question, setQuestion] = useState(SAMPLE_TAROT_QUESTIONS[0]);
  const [result, setResult] = useState<TarotSpreadResult | null>(null);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [history, setHistory] = useState<TarotSpreadResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = readStorage<TarotSpreadResult[]>(STORAGE_KEYS.TAROT_HISTORY, []);
    if (Array.isArray(saved) && saved.length > 0) {
      setHistory(saved);
      setResult(saved[0]);
      setQuestion(saved[0].question);
      setSpreadId(saved[0].spreadId);
      setSelectedCardIdx(0);
    }
  }, []);

  const drawCards = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tarot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadId,
          question,
          deckMode,
          allowReversed,
          userXiYong,
        }),
      });
      const data = (await res.json()) as TarotSpreadResult;
      if (res.ok) {
        setResult(data);
        setSelectedCardIdx(data.cards.length - 1); // highlight conclusion card by default
        setHistory((prev) => {
          const next = [data, ...prev].slice(0, 6);
          writeStorage(STORAGE_KEYS.TAROT_HISTORY, next);
          return next;
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const activeCard: DrawnTarotCard | undefined =
    result?.cards[selectedCardIdx] || result?.cards[0];

  const tendencyPill =
    result?.overallTendency === "順風顯化"
      ? "pill-jade"
      : result?.overallTendency === "防風控險"
      ? "pill-cinnabar"
      : result?.overallTendency === "轉折契機"
      ? "pill-gold"
      : "pill-indigo";

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="偉特塔羅牌怎麼與東方八字／紫微搭配使用？"
        summary="八字紫微看「長期大局與命格骨架」，78 張偉特塔羅專精「當下潛意識狀態、二選一決策推演與短期 1–3 個月變化」。"
        details={[
          "大阿爾克那（22 張主牌）代表人生關鍵課題與重大轉折；小阿爾克那（56 張副牌：權杖火／聖杯水／寶劍風／星幣土）精準描繪具體日常事件與行動細節。",
          "「逆位牌」絕不單純等於壞事！它往往代表能量內化、時機尚未成熟、過度消耗或隱藏阻力，提前看見就能主動排雷。",
          "本系統會自動結合你的「本命靈魂牌／流年年度牌」與八字喜用五行，給出東西合參的實戰行動指引。",
        ]}
      />

      {/* 1. Natal Tarot Soul Card & Annual Year Card Banner */}
      {natalTarot && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-5 antique-frame rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tone-cinnabar tracking-wider">
                本命靈魂牌（Soul Card）
              </span>
              <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.soulCard.element]}`}>
                {natalTarot.soulCard.element}象 · {natalTarot.soulCard.astro}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif-editorial text-xl font-bold tone-gold">
                {natalTarot.soulCard.roman}. {natalTarot.soulCard.name}
              </span>
              <span className="text-xs text-[var(--text-muted)] font-serif-editorial">
                {natalTarot.soulCard.nameEn}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
              {natalTarot.soulCard.meaning}
            </p>
          </div>

          <div className="lg:col-span-7 surface-card rounded-2xl p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold tone-indigo tracking-wider">
                  {targetYear || new Date().getFullYear()} 流年年度塔羅牌（Year Card）
                </span>
                <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.yearCard.element]}`}>
                  {natalTarot.yearCard.roman}. {natalTarot.yearCard.name}（{natalTarot.yearCard.element}象）
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/92">
                {natalTarot.yearCard.meaning}
              </p>
            </div>
            <div className="text-[11px] px-3 py-2 rounded-lg pill-gold font-medium">
              ✦ {natalTarot.tarotElementAdvice}
            </div>
          </div>
        </section>
      )}

      {/* 2. Tarot Spread Controls & Deck Settings */}
      <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial font-bold text-base flex items-center gap-2">
              <Wand2 className="w-4 h-4 tone-cinnabar" />
              偉特塔羅牌陣占卜（Rider-Waite-Smith 78 張全牌組）
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              靜心專注於一個明確問題，選擇牌陣後洗牌抽牌；結果將自動記憶於本機。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex rounded-lg p-0.5 surface-elevated">
              <button
                type="button"
                onClick={() => setDeckMode("full78")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  deckMode === "full78" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                全 78 張
              </button>
              <button
                type="button"
                onClick={() => setDeckMode("major22")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  deckMode === "major22" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                22 大主牌
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg surface-elevated cursor-pointer">
              <input
                type="checkbox"
                checked={allowReversed}
                onChange={(e) => setAllowReversed(e.target.checked)}
                className="accent-[var(--accent-cinnabar)]"
              />
              <span className="font-semibold">啟用正逆位</span>
            </label>
          </div>
        </div>

        {/* 5 Classic Spread Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {TAROT_SPREADS.map((sp) => {
            const active = sp.id === spreadId;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSpreadId(sp.id)}
                className={`rounded-xl p-3 text-left transition-all cursor-pointer border ${
                  active
                    ? "btn-imperial border-transparent shadow-sm"
                    : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-serif-editorial font-bold text-xs">{sp.name.split("（")[0]}</span>
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      active ? "bg-black/20" : "pill-gold"
                    }`}
                  >
                    {sp.cardCount}張
                  </span>
                </div>
                <div className={`text-[10.5px] mt-1 line-clamp-2 ${active ? "opacity-85" : "text-[var(--text-muted)]"}`}>
                  {sp.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Recent Saved Tarot History */}
        {history.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px] pt-1 border-t border-[var(--border-subtle)]">
            <span className="text-[var(--text-muted)] shrink-0 flex items-center gap-1 font-semibold">
              <History className="w-3 h-3 tone-gold" />
              最近塔羅記憶：
            </span>
            {history.map((h, i) => (
              <button
                key={`${h.castTime}-${i}`}
                type="button"
                onClick={() => {
                  setResult(h);
                  setQuestion(h.question);
                  setSpreadId(h.spreadId);
                  setSelectedCardIdx(h.cards.length - 1);
                }}
                className={`px-2.5 py-1 rounded-full shrink-0 cursor-pointer ${
                  result?.castTime === h.castTime && result?.spreadId === h.spreadId
                    ? "pill-cinnabar font-bold"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {h.spreadName.split("（")[0]} · {h.cards[h.cards.length - 1]?.name}（{h.castTime.slice(5, 16)}）
              </button>
            ))}
          </div>
        )}

        {/* Quick Prompts */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {SAMPLE_TAROT_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuestion(q)}
              className="text-[11px] px-2.5 py-1 rounded-full surface-elevated text-[var(--text-muted)] hover:text-[var(--accent-gold)] shrink-0 cursor-pointer"
            >
              範例：{q}
            </button>
          ))}
        </div>

        {/* Question Input + Draw CTA */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="在心中默念你的具體問題，例如：這個合作案值得投入嗎？"
            className="flex-1 rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
          />
          <button
            type="button"
            disabled={loading}
            onClick={drawCards}
            className="px-5 py-2.5 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0 shadow-sm"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shuffle className="w-4 h-4" />}
            靜心洗牌・抽取塔羅
          </button>
        </div>
      </section>

      {/* 3. Drawn Tarot Spread Results */}
      {result && (
        <div className="space-y-5">
          {/* Antique Tarot Card Table */}
          <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial font-bold text-base">
                  {result.spreadName}
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  問事：{result.question} ｜ {result.castTime}（點擊任一張牌查看詳解）
                </p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-bold ${tendencyPill}`}>
                牌陣總勢：{result.overallTendency}
              </span>
            </div>

            <div
              className={`grid gap-3 ${
                result.cards.length === 1
                  ? "grid-cols-1 max-w-xs mx-auto"
                  : result.cards.length === 3
                  ? "grid-cols-1 sm:grid-cols-3"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
              }`}
            >
              {result.cards.map((c, idx) => {
                const selected = idx === selectedCardIdx;
                return (
                  <button
                    key={`${c.cardId}-${idx}`}
                    type="button"
                    onClick={() => setSelectedCardIdx(idx)}
                    className={`rounded-2xl p-3.5 text-center transition-all cursor-pointer flex flex-col justify-between gap-3 border-2 ${
                      selected
                        ? "antique-frame border-[var(--accent-cinnabar)] shadow-md -translate-y-0.5"
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {/* Top Position Tag */}
                    <div className="space-y-1">
                      <div className="text-[10.5px] font-bold tone-gold tracking-wider">
                        {c.positionIndex}. {c.positionLabel}
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            c.isReversed ? "pill-cinnabar" : "pill-jade"
                          }`}
                        >
                          {c.isReversed ? "逆位 ↻" : "正位"}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${EL_PILL[c.element]}`}>
                          {c.element}
                        </span>
                      </div>
                    </div>

                    {/* Central Classical Emblem Medallion (rotates 180deg if reversed!) */}
                    <div className="py-3 px-2 rounded-xl surface-card border border-[var(--border-strong)]/60 flex flex-col items-center justify-center gap-1.5">
                      <div className="text-[11px] font-serif-editorial font-bold text-[var(--text-muted)] tracking-widest">
                        {c.roman}
                      </div>
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border border-[var(--accent-gold)]/50 bg-[var(--accent-gold-bg)] transition-transform ${
                          c.isReversed ? "rotate-180" : ""
                        }`}
                      >
                        <span className={c.isMajor ? "tone-cinnabar" : "tone-gold"}>{c.symbol}</span>
                      </div>
                      <div className="font-serif-editorial font-bold text-base text-[var(--text-main)] mt-0.5">
                        {c.name}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate max-w-full">
                        {c.nameEn}
                      </div>
                    </div>

                    {/* Keywords */}
                    <div className="flex flex-wrap justify-center gap-1">
                      {c.keywords.slice(0, 2).map((kw) => (
                        <span key={kw} className="text-[10px] px-1.5 py-0.5 rounded pill-gold font-medium">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Card Deep Interpretation */}
          {activeCard && (
            <section className="antique-frame rounded-2xl p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded seal-stamp font-serif-editorial text-xs font-bold">
                    第 {activeCard.positionIndex} 位
                  </span>
                  <h4 className="font-serif-editorial text-lg font-bold">
                    {activeCard.positionLabel}：{activeCard.roman}. {activeCard.name}（
                    {activeCard.isReversed ? "逆位" : "正位"}）
                  </h4>
                  <span className="text-xs text-[var(--text-muted)]">{activeCard.nameEn}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-bold ${EL_PILL[activeCard.element]}`}>
                    {activeCard.suitLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full pill-gold font-semibold">
                    對應：{activeCard.astro}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[var(--text-muted)]">
                <strong>牌位意義：</strong>
                {activeCard.positionRole}
                {activeCard.isReversed && (
                  <span className="ml-2 tone-cinnabar font-semibold inline-flex items-center gap-0.5">
                    <RotateCw className="w-3 h-3" />
                    逆位提示能量受阻、內化或需調整節奏
                  </span>
                )}
              </div>

              <p className="text-sm leading-[1.85] text-[var(--text-main)]/95">
                {activeCard.interpretation}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                <div className="surface-elevated rounded-xl p-3 space-y-1">
                  <div className="font-bold tone-gold">事業與財富啟示</div>
                  <p className="text-[var(--text-muted)] leading-relaxed">{activeCard.careerWealthAdvice}</p>
                </div>
                <div className="surface-elevated rounded-xl p-3 space-y-1">
                  <div className="font-bold tone-cinnabar">感情與人際啟示</div>
                  <p className="text-[var(--text-muted)] leading-relaxed">{activeCard.loveAdvice}</p>
                </div>
              </div>
            </section>
          )}

          {/* Overall Spread Synthesis & East-West Cross-Link */}
          <section className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif-editorial font-bold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 tone-gold" />
                塔羅全陣綜合總判 × 東西元素合參
              </h4>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full pill-gold font-semibold">
                  大主牌 {result.majorCount}/{result.cards.length}
                </span>
                <span className="px-2.5 py-0.5 rounded-full pill-cinnabar font-semibold">
                  逆位 {result.reversedCount}/{result.cards.length}
                </span>
              </div>
            </div>

            <p className="text-sm leading-[1.8]">{result.synthesisVerdict}</p>

            <div className="rounded-xl px-3.5 py-2.5 pill-indigo text-xs leading-relaxed font-medium">
              {result.eastWestLinkNote}
            </div>

            {/* 4-Element Distribution */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {(["火", "水", "風", "土"] as const).map((el) => (
                <div key={el} className="surface-elevated rounded-xl py-2 px-2">
                  <div className="text-[10.5px] text-[var(--text-muted)]">{el}象牌數</div>
                  <div className="text-base font-mono font-extrabold tone-gold mt-0.5">
                    {result.elementDistribution[el]} 張
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-xs font-bold tone-jade">實戰行動建議</div>
              <div className="space-y-1.5">
                {result.actionChecklist.map((tip, idx) => (
                  <div key={idx} className="text-xs leading-relaxed flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

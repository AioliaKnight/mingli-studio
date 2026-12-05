"use client";

import React, { useEffect, useState } from "react";
import { getTarotArtworkPath, TAROT_CARD_BACK_IMG } from "@/lib/data/tarot78DB";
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
  Eye,
  History,
  RefreshCw,
  RotateCw,
  Shuffle,
  Sparkles,
  Wand2,
  X,
  ZoomIn,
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
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [history, setHistory] = useState<TarotSpreadResult[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const [lightboxCard, setLightboxCard] = useState<{
    src: string;
    title: string;
    subtitle: string;
    isReversed?: boolean;
  } | null>(null);

  useEffect(() => {
    const saved = readStorage<TarotSpreadResult[]>(STORAGE_KEYS.TAROT_HISTORY, []);
    if (Array.isArray(saved) && saved.length > 0) {
      setHistory(saved);
      setResult(saved[0]);
      setQuestion(saved[0].question);
      setSpreadId(saved[0].spreadId);
      setFlippedIndices(saved[0].cards.map((_, i) => i));
      setSelectedCardIdx(saved[0].cards.length - 1);
    }
  }, []);

  const revealAllSequentially = (count: number) => {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        setFlippedIndices((prev) => (prev.includes(i) ? prev : [...prev, i]));
        if (i === count - 1) setSelectedCardIdx(count - 1);
      }, i * 140);
    }
  };

  const drawCards = async () => {
    setShuffling(true);
    setFlippedIndices([]);
    try {
      const [res] = await Promise.all([
        fetch("/api/tarot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            spreadId,
            question,
            deckMode,
            allowReversed,
            userXiYong,
          }),
        }),
        // Brief tactile shuffle ritual duration (650ms)
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
      const data = (await res.json()) as TarotSpreadResult;
      if (res.ok) {
        setResult(data);
        setSelectedCardIdx(0);
        setHistory((prev) => {
          const next = [data, ...prev].slice(0, 6);
          writeStorage(STORAGE_KEYS.TAROT_HISTORY, next);
          return next;
        });
      }
    } finally {
      setShuffling(false);
    }
  };

  const handleCardClick = (idx: number) => {
    if (!flippedIndices.includes(idx)) {
      setFlippedIndices((prev) => [...prev, idx]);
    }
    setSelectedCardIdx(idx);
  };

  const allFlipped = Boolean(result && flippedIndices.length >= result.cards.length);
  const activeCard: DrawnTarotCard | undefined =
    result && flippedIndices.includes(selectedCardIdx)
      ? result.cards[selectedCardIdx]
      : result && flippedIndices.length > 0
      ? result.cards[flippedIndices[flippedIndices.length - 1]]
      : undefined;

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
        summary="八字紫微看「長期大局與命格骨架」，78 張泥金藝術偉特塔羅專精「當下潛意識狀態、二選一決策推演與短期 1–3 個月變化」。"
        details={[
          "大阿爾克那（22 張主牌）代表人生關鍵課題與重大轉折；小阿爾克那（56 張副牌：權杖火／聖杯水／寶劍風／星幣土）精準描繪具體日常事件與行動細節。",
          "洗牌抽牌後，可逐張點擊牌背感受 3D 實體翻牌儀式，或按「一鍵全部翻開」快速總覽；逆位牌藝術畫作將同步 180° 倒轉提示內化阻力。",
          "本系統會自動結合你的「本命靈魂牌／流年年度牌」與八字喜用五行，給出東西合參的實戰行動指引。",
        ]}
      />

      {/* 1. Natal Tarot Soul Card & Annual Year Card Banner with Real Antique Art Plates */}
      {natalTarot && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-6 antique-frame rounded-2xl p-4 flex items-center gap-4 card-interactive">
            <button
              type="button"
              onClick={() =>
                setLightboxCard({
                  src: getTarotArtworkPath(`major-${natalTarot.soulCard.number}`),
                  title: `${natalTarot.soulCard.roman}. ${natalTarot.soulCard.name}（${natalTarot.soulCard.nameEn}）`,
                  subtitle: `本命靈魂牌 · ${natalTarot.soulCard.element}象 · ${natalTarot.soulCard.astro}`,
                })
              }
              className="w-20 sm:w-24 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-md shrink-0 relative group cursor-pointer"
              title="點擊放大鑑賞原畫"
            >
              <img
                src={getTarotArtworkPath(`major-${natalTarot.soulCard.number}`)}
                alt={natalTarot.soulCard.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/55 text-[#fcf4e3] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-1.5 py-1 text-center">
                <div className="text-[9px] font-serif-editorial text-[#f8ecd4] font-bold tracking-wider">
                  {natalTarot.soulCard.roman}. {natalTarot.soulCard.name}
                </div>
              </div>
            </button>

            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold tone-cinnabar tracking-wider">
                  本命靈魂牌（Soul Card）
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.soulCard.element]}`}>
                  {natalTarot.soulCard.element}象 · {natalTarot.soulCard.astro}
                </span>
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="font-serif-editorial text-lg sm:text-xl font-bold tone-gold">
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
          </div>

          <div className="lg:col-span-6 surface-card rounded-2xl p-4 flex items-center gap-4 card-interactive">
            <button
              type="button"
              onClick={() =>
                setLightboxCard({
                  src: getTarotArtworkPath(`major-${natalTarot.yearCard.number}`),
                  title: `${natalTarot.yearCard.roman}. ${natalTarot.yearCard.name}（${natalTarot.yearCard.nameEn}）`,
                  subtitle: `${targetYear || new Date().getFullYear()} 流年年度牌 · ${natalTarot.yearCard.element}象 · ${natalTarot.yearCard.astro}`,
                })
              }
              className="w-20 sm:w-24 aspect-[2/3] rounded-xl overflow-hidden border border-[var(--border-strong)] shadow-md shrink-0 relative group cursor-pointer"
              title="點擊放大鑑賞原畫"
            >
              <img
                src={getTarotArtworkPath(`major-${natalTarot.yearCard.number}`)}
                alt={natalTarot.yearCard.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/55 text-[#fcf4e3] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-1.5 py-1 text-center">
                <div className="text-[9px] font-serif-editorial text-[#f8ecd4] font-bold tracking-wider">
                  {natalTarot.yearCard.roman}. {natalTarot.yearCard.name}
                </div>
              </div>
            </button>

            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold tone-indigo tracking-wider">
                  {targetYear || new Date().getFullYear()} 流年年度牌（Year Card）
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${EL_PILL[natalTarot.yearCard.element]}`}>
                  {natalTarot.yearCard.element}象 · {natalTarot.yearCard.astro}
                </span>
              </div>
              <div className="font-serif-editorial text-base sm:text-lg font-bold text-[var(--text-main)]">
                {natalTarot.yearCard.roman}. {natalTarot.yearCard.name}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                {natalTarot.yearCard.meaning}
              </p>
              <div className="text-[10.5px] px-2.5 py-1.5 rounded-lg pill-gold font-medium">
                ✦ {natalTarot.tarotElementAdvice}
              </div>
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
              古風泥金・偉特塔羅牌陣占卜（78 張全牌組）
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              靜心專注於一個明確問題，選擇牌陣洗牌抽牌，逐張翻牌感受牌面啟示。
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
                  setFlippedIndices(h.cards.map((_, idx) => idx));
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
            disabled={shuffling}
            onClick={drawCards}
            className="px-5 py-2.5 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0 shadow-sm"
          >
            {shuffling ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shuffle className="w-4 h-4" />}
            {shuffling ? "正在靜心洗牌..." : "靜心洗牌・抽取塔羅"}
          </button>
        </div>
      </section>

      {/* Ritual Shuffling Fan Animation Overlay */}
      {shuffling && (
        <section className="antique-frame rounded-2xl py-10 px-4 flex flex-col items-center justify-center gap-4 animate-scroll-reveal">
          <div className="relative w-40 h-44 flex items-center justify-center">
            <img
              src={TAROT_CARD_BACK_IMG}
              alt="洗牌中"
              className="w-24 aspect-[2/3] object-cover rounded-xl shadow-xl border border-[var(--accent-gold)]/70 absolute animate-shuffle-left"
            />
            <img
              src={TAROT_CARD_BACK_IMG}
              alt="洗牌中"
              className="w-24 aspect-[2/3] object-cover rounded-xl shadow-xl border border-[var(--accent-gold)]/70 absolute animate-shuffle-right"
            />
            <img
              src={TAROT_CARD_BACK_IMG}
              alt="洗牌中"
              className="w-24 aspect-[2/3] object-cover rounded-xl shadow-2xl border-2 border-[var(--accent-gold)] relative z-10"
            />
          </div>
          <div className="text-center space-y-1">
            <div className="font-serif-editorial font-bold text-base tone-cinnabar tracking-widest">
              凝神聚氣・洗牌定陣中
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              請在心中默念你的問題，隨即展開專屬牌陣...
            </div>
          </div>
        </section>
      )}

      {/* Idle Fanned Card-Back Altar (invites user to draw!) */}
      {!shuffling && !result && (
        <section className="antique-frame rounded-2xl py-8 px-5 flex flex-col items-center justify-center gap-4 text-center animate-scroll-reveal">
          <button
            type="button"
            onClick={drawCards}
            className="relative w-56 h-44 flex items-center justify-center cursor-pointer group focus:outline-none"
            aria-label="點擊牌組開始抽牌"
          >
            <img
              src={TAROT_CARD_BACK_IMG}
              alt="塔羅牌組"
              className="w-24 aspect-[2/3] object-cover rounded-xl shadow-lg border border-[var(--accent-gold)]/70 absolute -translate-x-10 -rotate-12 group-hover:-translate-x-14 group-hover:-rotate-16 transition-all duration-300"
            />
            <img
              src={TAROT_CARD_BACK_IMG}
              alt="塔羅牌組"
              className="w-24 aspect-[2/3] object-cover rounded-xl shadow-lg border border-[var(--accent-gold)]/70 absolute translate-x-10 rotate-12 group-hover:translate-x-14 group-hover:rotate-16 transition-all duration-300"
            />
            <div className="w-26 aspect-[2/3] rounded-xl shadow-2xl border-2 border-[var(--accent-gold)] relative z-10 overflow-hidden tarot-shimmer group-hover:-translate-y-1.5 transition-transform duration-300">
              <img
                src={TAROT_CARD_BACK_IMG}
                alt="點擊牌組洗牌抽牌"
                className="w-full h-full object-cover"
              />
            </div>
          </button>
          <div className="space-y-1 max-w-md">
            <div className="font-serif-editorial font-bold text-base tone-cinnabar tracking-wider">
              78 張古風泥金偉特牌組已就緒
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              點擊上方牌組或「靜心洗牌・抽取塔羅」，即可展開 3D 翻牌儀式與東西元素合參總判。
            </p>
          </div>
        </section>
      )}

      {/* 3. Drawn Tarot Spread Results with True 3D Card Flip */}
      {!shuffling && result && (
        <div className="space-y-5 animate-scroll-reveal">
          {/* Antique Tarot Card Table */}
          <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial font-bold text-base">
                  {result.spreadName}
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  問事：{result.question} ｜ {result.castTime}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!allFlipped ? (
                  <button
                    type="button"
                    onClick={() => revealAllSequentially(result.cards.length)}
                    className="text-xs px-3 py-1.5 rounded-lg btn-imperial font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    一鍵全部翻開 ({flippedIndices.length}/{result.cards.length})
                  </button>
                ) : (
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${tendencyPill}`}>
                    牌陣總勢：{result.overallTendency}
                  </span>
                )}
              </div>
            </div>

            {/* 3D Flip Card Grid */}
            <div
              className={`grid gap-4 ${
                result.cards.length === 1
                  ? "grid-cols-1 max-w-[230px] mx-auto"
                  : result.cards.length === 3
                  ? "grid-cols-1 sm:grid-cols-3 max-w-3xl mx-auto"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
              }`}
            >
              {result.cards.map((c, idx) => {
                const isFlipped = flippedIndices.includes(idx);
                const selected = isFlipped && idx === selectedCardIdx;
                const artSrc = getTarotArtworkPath(c.cardId);

                return (
                  <div key={`${c.cardId}-${idx}`} className="space-y-2 text-center">
                    <div className="text-[11px] font-bold tone-gold tracking-wider">
                      {c.positionIndex}. {c.positionLabel}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCardClick(idx)}
                      className="w-full tarot-perspective cursor-pointer group focus:outline-none"
                      aria-label={isFlipped ? `查看 ${c.name}` : `翻開第 ${c.positionIndex} 張牌`}
                    >
                      <div
                        className={`tarot-flip-inner ${isFlipped ? "is-flipped" : ""} ${
                          selected ? "ring-2 ring-[var(--accent-cinnabar)] rounded-[1rem] shadow-xl" : ""
                        }`}
                      >
                        {/* BACK FACE (Ornate Gold-Foil Card Back) */}
                        <div className="tarot-face tarot-shimmer border-2 border-[var(--accent-gold)]/70 shadow-lg group-hover:scale-[1.02] transition-transform">
                          <img
                            src={TAROT_CARD_BACK_IMG}
                            alt="塔羅牌背"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-3 flex justify-center">
                            <span className="text-[11px] font-serif-editorial font-bold px-3 py-1 rounded-full bg-[#1a120c]/85 text-[#f6e3ba] border border-[#d6ae60]/60 shadow">
                              輕點翻開 ✦
                            </span>
                          </div>
                        </div>

                        {/* FRONT FACE (Bespoke Song Dynasty Gold-Foil Illustration) */}
                        <div className="tarot-face tarot-face-front border-2 border-[var(--border-strong)] bg-[#fcf8ef] shadow-lg">
                          <img
                            src={artSrc}
                            alt={c.name}
                            className={`w-full h-full object-cover transition-transform duration-500 ${
                              c.isReversed ? "rotate-180" : ""
                            }`}
                          />

                          {/* Top Floating Roman Numeral + Reversed Badge */}
                          <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1">
                            <span className="text-[10px] font-serif-editorial font-bold px-2 py-0.5 rounded-md bg-[#1a130d]/82 text-[#f6e3ba] border border-[#d6ae60]/50">
                              {c.roman}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow ${
                                c.isReversed
                                  ? "bg-[#a62c22]/92 text-[#fcf8ef]"
                                  : "bg-[#1b664f]/90 text-[#fcf8ef]"
                              }`}
                            >
                              {c.isReversed ? "逆位 ↻" : "正位"}
                            </span>
                          </div>

                          {/* Bottom Translucent Antique Plaque */}
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#19120c]/95 via-[#19120c]/75 to-transparent pt-7 pb-2.5 px-2 text-center">
                            <div className="font-serif-editorial font-bold text-sm sm:text-base text-[#fcf4e3] tracking-wider leading-tight">
                              {c.name}
                            </div>
                            <div className="text-[9.5px] text-[#e8d5b3] truncate mt-0.5">
                              {c.nameEn} · {c.element}象
                            </div>
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Mini keywords under flipped card */}
                    {isFlipped ? (
                      <div className="flex flex-wrap justify-center gap-1">
                        {c.keywords.slice(0, 2).map((kw) => (
                          <span key={kw} className="text-[10px] px-1.5 py-0.5 rounded pill-gold font-medium">
                            {kw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10px] text-[var(--text-muted)]">點擊揭曉此位牌義</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Active Card Deep Interpretation with Large Art Showcase */}
          {activeCard && (
            <section className="antique-frame rounded-2xl p-5 animate-scroll-reveal">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxCard({
                        src: getTarotArtworkPath(activeCard.cardId),
                        title: `${activeCard.roman}. ${activeCard.name}（${activeCard.nameEn}）`,
                        subtitle: `${activeCard.positionLabel} · ${activeCard.isReversed ? "逆位 ↻" : "正位"} · ${activeCard.astro}`,
                        isReversed: activeCard.isReversed,
                      })
                    }
                    className="w-40 md:w-full max-w-[190px] aspect-[2/3] rounded-2xl overflow-hidden border-2 border-[var(--accent-gold)]/70 shadow-xl relative group cursor-pointer"
                    title="點擊放大鑑賞原畫"
                  >
                    <img
                      src={getTarotArtworkPath(activeCard.cardId)}
                      alt={activeCard.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        activeCard.isReversed ? "rotate-180" : ""
                      }`}
                    />
                    <div className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-[#fcf4e3] opacity-80 group-hover:opacity-100">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#19120c]/95 via-[#19120c]/70 to-transparent pt-6 pb-2.5 px-2 text-center">
                      <div className="font-serif-editorial font-bold text-base text-[#fcf4e3]">
                        {activeCard.roman}. {activeCard.name}
                      </div>
                      <div className="text-[10px] text-[#e8d5b3]">
                        {activeCard.isReversed ? "逆位 ↻" : "正位"} · {activeCard.astro}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="md:col-span-9 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded seal-stamp font-serif-editorial text-xs font-bold">
                        第 {activeCard.positionIndex} 位
                      </span>
                      <h4 className="font-serif-editorial text-lg font-bold">
                        {activeCard.positionLabel}：{activeCard.roman}. {activeCard.name}（
                        {activeCard.isReversed ? "逆位" : "正位"}）
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className={`px-2 py-0.5 rounded-full font-bold ${EL_PILL[activeCard.element]}`}>
                        {activeCard.suitLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-full pill-gold font-semibold">
                        占星：{activeCard.astro}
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="surface-elevated rounded-xl p-3 space-y-1">
                      <div className="font-bold tone-gold">事業與財富啟示</div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{activeCard.careerWealthAdvice}</p>
                    </div>
                    <div className="surface-elevated rounded-xl p-3 space-y-1">
                      <div className="font-bold tone-cinnabar">感情與人際啟示</div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{activeCard.loveAdvice}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Overall Spread Synthesis & East-West Cross-Link (shown once all cards are flipped!) */}
          {allFlipped && (
            <section className="surface-card rounded-2xl p-5 space-y-4 animate-scroll-reveal">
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
          )}
        </div>
      )}

      {/* Full-Size Art Appreciation Lightbox */}
      {lightboxCard && (
        <div
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-4 animate-scroll-reveal"
          onClick={() => setLightboxCard(null)}
        >
          <div
            className="relative max-w-sm w-full space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxCard(null)}
              className="absolute -top-11 right-0 p-2 rounded-full bg-white/15 text-[#fcf8ef] hover:bg-white/25 cursor-pointer"
              aria-label="關閉大圖鑑賞"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="rounded-2xl overflow-hidden border-2 border-[#d6ae60] shadow-2xl bg-[#1a130d]">
              <img
                src={lightboxCard.src}
                alt={lightboxCard.title}
                className={`w-full aspect-[2/3] object-cover ${lightboxCard.isReversed ? "rotate-180" : ""}`}
              />
            </div>
            <div className="space-y-0.5">
              <div className="font-serif-editorial font-bold text-lg text-[#fcf4e3] tracking-wider">
                {lightboxCard.title}
              </div>
              <div className="text-xs text-[#e5cfa4]">{lightboxCard.subtitle}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

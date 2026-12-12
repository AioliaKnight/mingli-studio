"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type {
  BirthRuneProfile,
  DrawnRuneItem,
  ElementName,
  RuneAett,
  RuneDefinition,
  RuneSpreadId,
  RuneSpreadResult,
} from "@/lib/types";
import {
  castRunes,
  ELDER_FUTHARK_24,
  RUNE_SPREAD_META,
} from "@/lib/engines/runesEngine";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { InfoExplainer } from "@/components/common/InfoExplainer";
const BindruneStudio = dynamic(
  () => import("./BindruneStudio").then((m) => m.BindruneStudio),
  { ssr: false }
);
const CrystalBraceletStudio = dynamic(
  () => import("./CrystalBraceletStudio").then((m) => m.CrystalBraceletStudio),
  { ssr: false }
);
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Dices,
  Gem,
  History,
  Scale,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";

const SAMPLE_RUNE_QUESTIONS = [
  "這個合作案或專案，接下來三個月該如何破局？",
  "選項 A（穩守升級）vs 選項 B（跨界開新局），哪條路更順？",
  "此刻最需要我看清的核心盲點與行動密碼是什麼？",
];

const AETT_ORDER: { key: RuneAett; subtitle: string; tone: string }[] = [
  { key: "弗雷亞之組", subtitle: "第一組（1–8）· 財富・資源・開創顯化", tone: "tone-gold" },
  { key: "海姆達爾之組", subtitle: "第二組（9–16）· 變局・耐力・守護轉化", tone: "tone-indigo" },
  { key: "提爾之組", subtitle: "第三組（17–24）· 策略・協作・傳承基業", tone: "tone-cinnabar" },
];

/**
 * Museum-grade Sharp Carved Elder Futhark Stone SVG
 * Strictly honors sharp angular historical geometry (no rounded fonts)
 * and authentic 15-Reversible (Merkstave 180deg) vs 9-Symmetrical rules.
 */
function CarvedRuneStone({
  rune,
  orientation = "正位",
  size = "md",
  selected = false,
}: {
  rune: RuneDefinition;
  orientation?: DrawnRuneItem["orientation"];
  size?: "sm" | "md" | "lg";
  selected?: boolean;
}) {
  const isReversed = orientation === "逆位" && rune.reversible;
  const dims =
    size === "sm"
      ? "w-[56px] h-[74px]"
      : size === "lg"
      ? "w-[104px] h-[138px]"
      : "w-[86px] h-[116px]";

  const strokeColor = isReversed ? "#d97757" : "#e6c37a";

  return (
    <div
      className={`relative ${dims} shrink-0 rounded-[18px] flex items-center justify-center select-none transition-transform duration-300 ${
        selected ? "scale-[1.04]" : ""
      }`}
      style={{
        background:
          "radial-gradient(circle at 30% 22%, #3a342c 0%, #231e19 64%, #15120f 100%)",
        boxShadow: selected
          ? "0 0 0 2px #a62c22, 0 10px 22px -10px rgba(21,18,15,0.75), inset 0 1px 1px rgba(230,195,122,0.45)"
          : "0 8px 18px -10px rgba(21,18,15,0.65), inset 0 1px 1px rgba(230,195,122,0.28)",
        border: "1px solid rgba(196, 159, 89, 0.42)",
      }}
    >
      {/* Subtle carved inner border */}
      <div
        className="absolute inset-[4px] rounded-[13px] pointer-events-none"
        style={{ border: "1px solid rgba(230, 195, 122, 0.16)" }}
      />
      <svg
        viewBox="0 0 60 90"
        className={`w-[72%] h-[76%] transition-transform duration-500 ${
          isReversed ? "rotate-180" : ""
        }`}
        aria-label={`${rune.nameEn} ${rune.nameZh}`}
      >
        <defs>
          <filter id={`rune-glow-${rune.id}-${size}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#000000" floodOpacity="0.85" />
          </filter>
        </defs>
        <g
          fill="none"
          stroke={strokeColor}
          strokeWidth={size === "sm" ? 4.4 : 3.8}
          strokeLinecap="square"
          strokeLinejoin="miter"
          filter={`url(#rune-glow-${rune.id}-${size})`}
        >
          {rune.svgPaths.map((d, idx) => (
            <path key={idx} d={d} />
          ))}
        </g>
      </svg>

      {/* Top corner index number */}
      <span className="absolute top-1.5 left-2 text-[8.5px] font-mono text-[#e6c37a]/65">
        {String(rune.index).padStart(2, "0")}
      </span>
      {/* Bottom micro-name */}
      <span className="absolute bottom-1.5 inset-x-1 text-center text-[8.5px] tracking-widest uppercase font-semibold text-[#e6c37a]/85 truncate">
        {rune.nameEn}
      </span>
    </div>
  );
}

export function RunesPanel({
  birthRune,
  baziXiYong,
  baziWeakElements,
  userName,
}: {
  birthRune?: BirthRuneProfile;
  baziXiYong?: ElementName[];
  baziWeakElements?: ElementName[];
  userName?: string;
}) {
  const [runeViewMode, setRuneViewMode] = useState<"divination" | "bindrune" | "bracelet">("divination");
  const [spreadId, setSpreadId] = useState<RuneSpreadId>("norns");
  const [question, setQuestion] = useState(SAMPLE_RUNE_QUESTIONS[0]);
  const [allowMerkstave, setAllowMerkstave] = useState(true);
  const [result, setResult] = useState<RuneSpreadResult | null>(() =>
    castRunes({
      spreadId: "norns",
      question: SAMPLE_RUNE_QUESTIONS[0],
      allowMerkstave: true,
      baziXiYong,
      birthRuneId: birthRune?.rune.id,
    })
  );
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [history, setHistory] = useState<RuneSpreadResult[]>([]);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [showLexicon, setShowLexicon] = useState(false);
  const [lexiconRune, setLexiconRune] = useState<RuneDefinition>(
    birthRune?.rune || ELDER_FUTHARK_24[0]
  );

  useEffect(() => {
    const saved = readStorage<RuneSpreadResult[]>(STORAGE_KEYS.RUNES_HISTORY, []);
    if (Array.isArray(saved) && saved.length > 0) {
      setHistory(saved);
    }
  }, []);

  const handleCast = (overrideSpread?: RuneSpreadId) => {
    const activeSpread = overrideSpread || spreadId;
    if (overrideSpread) setSpreadId(overrideSpread);
    const next = castRunes({
      spreadId: activeSpread,
      question,
      allowMerkstave,
      baziXiYong,
      birthRuneId: birthRune?.rune.id,
    });
    setResult(next);
    setSelectedIdx(0);
    setHistory((prev) => {
      const updated = [next, ...prev].slice(0, 24);
      writeStorage(STORAGE_KEYS.RUNES_HISTORY, updated);
      return updated;
    });
  };

  const handleCopyBrief = async () => {
    if (!result) return;
    const lines = [
      `【天機玄樞 · 北歐古弗薩克 24 盧恩神諭】`,
      `陣法：${result.spreadName}｜傾向：${result.tendency}（${result.overallScore}分）`,
      `問題：${result.question}`,
      `Seed：${result.seed}｜時間：${result.castTime}`,
      ...result.drawn.map(
        (d) => `- ${d.positionLabel}：${d.rune.glyph} ${d.rune.nameEn} ${d.rune.nameZh}（${d.orientation}）— ${d.activeKeywords.join("、")}`
      ),
      `總論：${result.synthesisVerdict}`,
      `行動建議：${result.actionChecklist.join(" / ")}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const focusedItem: DrawnRuneItem | null =
    result?.drawn[selectedIdx] || result?.drawn[0] || null;

  return (
    <div className="space-y-5 animate-tab-enter">
      <InfoExplainer
        title="新手看懂「北歐古弗薩克 24 盧恩符文（Elder Futhark）」"
        summary="嚴格遵循 GitHub 學術開源標準（dajiaohuang/divination-skills × oraclebone）：僅用正宗 24 古符、禁用 1982 年現代空符，並精準區分「15 可逆符」與「9 對稱不可逆符」。"
        details={[
          "24 枚古弗薩克符文分為三大群組（Aettir）：弗雷亞之組（物質財富與啟動）、海姆達爾之組（變局洗牌與守護）、提爾之組（策略行動與基業傳承）。",
          "正統符文禮制中，有 9 枚幾何對稱符文（蓋博ᚷ、哈格拉茲ᚺ、諾蒂茲ᚾ、伊薩ᛁ、耶拉ᛃ、艾瓦茲ᛇ、索維羅ᛊ、英格瓦茲ᛜ、達格茲ᛞ）永遠不會翻成真正逆位，僅其餘 15 枚具 Merkstave 逆位。",
          "每次抽石皆以無放回隨機洗石並附可重現符石編號，並自動與你的「本命半月盧恩」及「八字喜用神」進行東西跨體系參照。",
        ]}
      />

      {/* Personal Birth Rune Banner */}
      {birthRune && (
        <section className="antique-frame rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <CarvedRuneStone rune={birthRune.rune} size="sm" selected />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                個人本命盧恩 · Birth Rune
              </span>
              <span className="text-xs font-serif-editorial font-extrabold tone-gold">
                {birthRune.rune.glyph} {birthRune.rune.nameEn} · {birthRune.rune.nameZh}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full surface-elevated text-[var(--text-muted)]">
                當令半月 {birthRune.solarWindow} · {birthRune.rune.aett} · {birthRune.rune.element}象
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-main)]/92">
              {birthRune.plainSummary}
            </p>
          </div>
        </section>
      )}

      {/* Runes Feature Switcher: Divination vs Bindrune Tattoo Atelier vs Crystal Bracelet Atelier */}
      <div className="surface-card rounded-2xl p-1.5 border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setRuneViewMode("divination")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            runeViewMode === "divination"
              ? "btn-imperial shadow-xs"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Dices className="w-4 h-4 shrink-0" />
          盧恩神諭占卜
        </button>
        <button
          type="button"
          onClick={() => setRuneViewMode("bindrune")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            runeViewMode === "bindrune"
              ? "btn-imperial shadow-xs"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Wand2 className="w-4 h-4 shrink-0" />
          組合刺青＆開運鎖屏
          <span
            className={`text-[9.5px] px-1.5 py-0.5 rounded-full border hidden lg:inline ${
              runeViewMode === "bindrune"
                ? "bg-white/20 text-amber-100 border-white/30"
                : "bg-[var(--accent-gold)]/15 tone-gold border-[var(--accent-gold)]/35"
            }`}
          >
            Bindrune
          </span>
        </button>
        <button
          type="button"
          onClick={() => setRuneViewMode("bracelet")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            runeViewMode === "bracelet"
              ? "btn-imperial shadow-xs"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Gem className="w-4 h-4 shrink-0" />
          五行水晶手串工坊
          <span
            className={`text-[9.5px] px-1.5 py-0.5 rounded-full border hidden lg:inline ${
              runeViewMode === "bracelet"
                ? "bg-white/20 text-amber-100 border-white/30"
                : "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/35"
            }`}
          >
            NEW
          </span>
        </button>
      </div>

      {runeViewMode === "bindrune" ? (
        <BindruneStudio
          userName={userName}
          birthRune={birthRune}
          baziXiYong={baziXiYong}
          baziWeakElements={baziWeakElements}
        />
      ) : runeViewMode === "bracelet" ? (
        <CrystalBraceletStudio
          userName={userName}
          baziXiYong={baziXiYong}
          baziWeakElements={baziWeakElements}
        />
      ) : (
      <>
      {/* Spread Controls */}
      <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <Compass className="w-4 h-4 tone-gold" />
              北歐古弗薩克 24 盧恩神諭抽石
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {RUNE_SPREAD_META[spreadId].subtitle}
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl surface-elevated cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allowMerkstave}
              onChange={(e) => setAllowMerkstave(e.target.checked)}
              className="accent-[var(--accent-cinnabar)]"
            />
            <span className="font-semibold">啟用 Merkstave 逆位（僅 15 可逆符）</span>
          </label>
        </div>

        {/* 4 Spread Buttons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {(Object.entries(RUNE_SPREAD_META) as [RuneSpreadId, (typeof RUNE_SPREAD_META)[RuneSpreadId]][]).map(
            ([id, meta]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleCast(id)}
                className={`text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer border active:scale-[0.98] ${
                  spreadId === id
                    ? "btn-imperial border-transparent shadow-sm"
                    : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="font-bold text-xs sm:text-sm">{meta.name}</div>
                <div
                  className={`text-[10.5px] mt-0.5 line-clamp-1 ${
                    spreadId === id ? "text-white/85" : "text-[var(--text-muted)]"
                  }`}
                >
                  {meta.subtitle}
                </div>
              </button>
            )
          )}
        </div>

        {/* Recent Saved Rune Casting History */}
        {history.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px] pt-1 border-t border-[var(--border-subtle)]">
            <span className="text-[var(--text-muted)] shrink-0 flex items-center gap-1 font-semibold">
              <History className="w-3 h-3 tone-gold" />
              最近抽符記憶：
            </span>
            {history.map((h, i) => (
              <button
                key={`${h.seed}-${i}`}
                type="button"
                onClick={() => {
                  setResult(h);
                  setSpreadId(h.spreadId);
                  setQuestion(h.question);
                  setSelectedIdx(0);
                }}
                className={`px-2.5 py-1 rounded-full shrink-0 cursor-pointer ${
                  result?.seed === h.seed
                    ? "pill-cinnabar font-bold"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {h.drawn.map((d) => d.rune.glyph).join("")} · {h.spreadName.split("（")[0]}
              </button>
            ))}
          </div>
        )}

        {/* Sample Question Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {SAMPLE_RUNE_QUESTIONS.map((q) => (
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

        {/* Question Input & Cast CTA */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-8 space-y-1">
            <label className="text-xs text-[var(--text-muted)]">占問焦點（心中默念單一明確問題）</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
          </div>
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => handleCast()}
              className="w-full py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Dices className="w-4 h-4" />
              立即抽取北歐盧恩石
            </button>
          </div>
        </div>
      </section>

      {/* Active Spread Display */}
      {result && (
        <div className="space-y-4">
          {/* Strictly Single-Row Horizontal Carved Stone Spread */}
          <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h4 className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2">
                  <Sparkles className="w-4 h-4 tone-gold" />
                  {result.spreadName}
                </h4>
                <div className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
                  Seed: {result.seed} · {result.castTime} · 點擊任一符文石切換深度解碼
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold flex items-center gap-1 cursor-pointer hover:border-[var(--border-strong)]"
                >
                  {copiedBrief ? <Check className="w-3.5 h-3.5 tone-jade" /> : <Copy className="w-3.5 h-3.5 tone-gold" />}
                  {copiedBrief ? "已複製神諭" : "複製摘錄"}
                </button>
                <span className="font-mono font-extrabold text-lg tone-gold">
                  {result.overallScore} 分
                </span>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-bold ${
                    result.tendency === "順風顯化"
                      ? "pill-jade"
                      : result.tendency === "主動破局"
                      ? "pill-gold"
                      : result.tendency === "沉澱轉化"
                      ? "pill-indigo"
                      : "pill-cinnabar"
                  }`}
                >
                  {result.tendency}
                </span>
              </div>
            </div>

            {/* Single-Row Horizontal Stones Tray */}
            <div className="flex flex-nowrap overflow-x-auto sm:justify-center gap-3 pb-2 px-1 no-scrollbar">
              {result.drawn.map((item, idx) => {
                const isSelected = idx === selectedIdx;
                const oriClass =
                  item.orientation === "逆位"
                    ? "pill-cinnabar"
                    : item.orientation === "對稱不可逆"
                    ? "pill-jade"
                    : "pill-gold";
                return (
                  <button
                    key={`${item.rune.id}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-[128px] sm:w-[146px] shrink-0 rounded-2xl p-3 flex flex-col items-center gap-2 transition-all cursor-pointer border text-center ${
                      isSelected
                        ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/25 shadow-sm"
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="text-[10.5px] font-bold text-[var(--text-muted)] line-clamp-1">
                      {item.positionLabel}
                    </span>
                    <CarvedRuneStone
                      rune={item.rune}
                      orientation={item.orientation}
                      size="md"
                      selected={isSelected}
                    />
                    <div className="space-y-1 w-full">
                      <div className="font-serif-editorial font-bold text-xs truncate">
                        {item.rune.nameZh.split("（")[0]}
                      </div>
                      <span className={`inline-block text-[9.5px] px-2 py-0.5 rounded-full font-bold ${oriClass}`}>
                        {item.orientation}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Two-Choice A vs B Live Showdown Bar */}
            {result.choiceComparison && (
              <div className="surface-card rounded-2xl p-4 space-y-3 border border-[var(--accent-gold)]/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                    <Scale className="w-4 h-4 tone-cinnabar" />
                    盧恩二選一 A / B 能量對決儀表板
                  </div>
                  <span className="text-xs px-3 py-0.5 rounded-full pill-cinnabar font-bold">
                    {result.choiceComparison.verdict}（分差 {result.choiceComparison.margin}）
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="surface-elevated rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span className="tone-jade">選項 A 路線能量</span>
                      <span className="font-mono tone-gold">{result.choiceComparison.optionAScore} / 100</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-jade)] rounded-full transition-all duration-500"
                        style={{ width: `${result.choiceComparison.optionAScore}%` }}
                      />
                    </div>
                    <p className="leading-relaxed text-[var(--text-main)]/90">
                      {result.choiceComparison.optionASummary}
                    </p>
                  </div>
                  <div className="surface-elevated rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span className="tone-indigo">選項 B 路線能量</span>
                      <span className="font-mono tone-gold">{result.choiceComparison.optionBScore} / 100</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-cyan)] rounded-full transition-all duration-500"
                        style={{ width: `${result.choiceComparison.optionBScore}%` }}
                      />
                    </div>
                    <p className="leading-relaxed text-[var(--text-main)]/90">
                      {result.choiceComparison.optionBSummary}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  <strong className="tone-gold">定調建議：</strong>
                  {result.choiceComparison.tieBreakAdvice}
                </p>
              </div>
            )}

            {/* Focused Rune Deep Scholarly-to-Vernacular Inspector */}
            {focusedItem && (
              <div className="surface-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-[var(--border-strong)]/60">
                <div className="md:col-span-3 flex flex-col items-center gap-2 text-center">
                  <CarvedRuneStone
                    rune={focusedItem.rune}
                    orientation={focusedItem.orientation}
                    size="lg"
                    selected
                  />
                  <div className="text-xs font-bold tone-cinnabar">{focusedItem.positionLabel}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{focusedItem.positionDesc}</div>
                </div>

                <div className="md:col-span-9 space-y-3 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h5 className="font-serif-editorial font-extrabold text-base sm:text-lg">
                        {focusedItem.rune.glyph} {focusedItem.rune.nameEn} · {focusedItem.rune.nameZh}
                      </h5>
                      <div className="text-xs text-[var(--text-muted)]">
                        古北歐原義：{focusedItem.rune.oldNorseMeaning} ｜ {focusedItem.rune.aett} ｜ {focusedItem.rune.element}象
                      </div>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-bold ${
                        focusedItem.orientation === "逆位"
                          ? "pill-cinnabar"
                          : focusedItem.orientation === "對稱不可逆"
                          ? "pill-jade"
                          : "pill-gold"
                      }`}
                    >
                      {focusedItem.orientation === "逆位"
                        ? "Merkstave 逆位"
                        : focusedItem.orientation === "對稱不可逆"
                        ? "對稱不可逆（9 符正統規則）"
                        : "正位顯化"}
                    </span>
                  </div>

                  {/* Active Keywords */}
                  <div className="flex flex-wrap gap-1.5">
                    {focusedItem.activeKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[11px] px-2.5 py-0.5 rounded-full surface-elevated font-semibold tone-gold"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>

                  {/* Classical Old Norse Rune Poem */}
                  <div className="surface-elevated rounded-xl p-3 text-xs italic text-[var(--text-muted)] border-l-3 border-[var(--accent-gold)]">
                    <strong className="not-italic tone-gold">古盧恩詩原典：</strong>「{focusedItem.rune.runePoem}」
                  </div>

                  {/* Vernacular Decoding */}
                  <p className="leading-relaxed text-[var(--text-main)]/95">
                    <strong className="tone-cinnabar">現代白話解碼：</strong>
                    {focusedItem.activePlain}
                  </p>

                  {/* Concrete Action */}
                  <div className="rounded-xl p-3 border border-[var(--accent-jade)]/40 bg-[var(--accent-jade-bg)] text-xs leading-relaxed">
                    <strong className="tone-jade">落地行動一步：</strong>
                    {focusedItem.rune.actionAdvice}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Synthesis, Pair Synergies, Aettir Balance & East-West Cross-Link */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-3">
              <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 tone-jade" />
                全陣總論・雙符組合神諭與行動清單
              </h4>
              <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl p-3.5">
                {result.synthesisVerdict}
              </p>

              {result.pairSynergies && result.pairSynergies.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold tone-gold">雙符組合神諭（Rune Pair Synergy）</div>
                  {result.pairSynergies.map((syn) => (
                    <div
                      key={syn.pairLabel}
                      className="surface-elevated rounded-xl p-3 text-xs space-y-0.5 border-l-3 border-[var(--accent-cinnabar)]"
                    >
                      <div className="font-bold tone-cinnabar">
                        {syn.pairLabel} · {syn.title}
                      </div>
                      <p className="leading-relaxed text-[var(--text-main)]/90">{syn.insight}</p>
                    </div>
                  ))}
                </div>
              )}

              {result.eastWestLinkNote && (
                <div className="rounded-xl p-3 border border-[var(--accent-cyan)]/40 surface-elevated text-xs leading-relaxed">
                  <strong className="tone-indigo">東西跨系統連動校驗：</strong>
                  {result.eastWestLinkNote}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold tone-gold">三大符文群組（Aettir）能量分布</div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {(["弗雷亞之組", "海姆達爾之組", "提爾之組"] as RuneAett[]).map((aett) => (
                  <div key={aett} className="surface-elevated rounded-xl p-2.5 space-y-0.5">
                    <div className="text-[10.5px] font-bold">{aett.replace("之組", "組")}</div>
                    <div className="text-lg font-mono font-extrabold tone-gold">
                      {result.aettCounts[aett]}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {aett === "弗雷亞之組" ? "資源財富" : aett === "海姆達爾之組" ? "考驗轉化" : "策略傳承"}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                {(["火", "土", "風", "水"] as const).map((el) => (
                  <div key={el} className="surface-elevated rounded-lg py-1.5">
                    <span className="text-[var(--text-muted)]">{el}象 </span>
                    <strong className="font-mono tone-cinnabar">{result.elementCounts[el]}</strong>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                <div className="text-xs font-bold tone-jade">可逆小步行動清單</div>
                <ul className="space-y-1.5 text-xs">
                  {result.actionChecklist.map((act, i) => (
                    <li key={i} className="surface-elevated rounded-lg px-3 py-2 leading-relaxed">
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Collapsible Full 24 Elder Futhark Lexicon (3 Aettir) */}
      <section className="surface-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowLexicon((v) => !v)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[var(--bg-elevated)]/60 transition-colors"
        >
          <span className="font-serif-editorial font-bold text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 tone-gold" />
            古弗薩克 24 盧恩石完整圖鑑（三大群組 × 半月本命對照 × 正逆規則）
          </span>
          <span className="text-xs tone-gold font-semibold flex items-center gap-1">
            {showLexicon ? "收合圖鑑" : "展開 24 符圖鑑"}
            {showLexicon ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showLexicon && (
          <div className="p-4 sm:p-5 pt-2 border-t border-[var(--border-subtle)] space-y-4">
            <div className="space-y-3">
              {AETT_ORDER.map((group) => (
                <div key={group.key} className="space-y-2">
                  <div className={`text-xs font-bold ${group.tone}`}>{group.subtitle}</div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {ELDER_FUTHARK_24.filter((r) => r.aett === group.key).map((r) => {
                      const active = lexiconRune.id === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setLexiconRune(r)}
                          className={`rounded-xl p-2 flex flex-col items-center gap-1 cursor-pointer border transition-all ${
                            active
                              ? "antique-frame border-[var(--accent-cinnabar)]"
                              : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <span className="text-lg font-bold tone-gold leading-none">{r.glyph}</span>
                          <span className="text-[10px] font-bold truncate w-full text-center">
                            {r.nameZh.split("（")[0]}
                          </span>
                          <span className="text-[9px] text-[var(--text-muted)]">
                            {r.reversible ? "可逆" : "對稱"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="surface-elevated rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-[var(--border-strong)]/50">
              <CarvedRuneStone rune={lexiconRune} size="sm" selected />
              <div className="space-y-1 text-xs flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-sm font-serif-editorial tone-cinnabar">
                    #{lexiconRune.index} {lexiconRune.glyph} {lexiconRune.nameEn} · {lexiconRune.nameZh}
                  </strong>
                  <span className="px-2 py-0.5 rounded-full pill-gold font-semibold text-[10px]">
                    本命半月：{lexiconRune.solarRange}
                  </span>
                  <span className="px-2 py-0.5 rounded-full surface-card text-[10px] font-semibold">
                    {lexiconRune.reversible ? "可逆符（15 符）" : "對稱不可逆（9 符）"}
                  </span>
                </div>
                <p className="text-[var(--text-muted)] italic">古詩：「{lexiconRune.runePoem}」</p>
                <p className="leading-relaxed">{lexiconRune.uprightPlain}</p>
              </div>
            </div>
          </div>
        )}
      </section>
      </>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import type { LiuYaoResult, MeihuaHexInfo, MeihuaResult } from "@/lib/types";
import { castMeihua } from "@/lib/engines/meihuaEngine";
import {
  analyzeHexagramStructure,
  ZENGSHAN_BUYI_16_RULES,
} from "@/lib/data/ichingClassicsCanonDB";
import { computeIChingFourTransforms } from "@/lib/data/ichingTransformDB";
import {
  castDaLiuRenOracle,
  DALIUREN_12_GENERALS_DB,
  type DaLiuRenOracleResult,
} from "@/lib/data/daliurenCanonDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { LIUYAO_GODS_GUIDE, LIUYAO_RELATIVES_GUIDE } from "@/lib/plainGuides";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { Coins, Compass, Dices, History, RefreshCw, Shield, Sparkles } from "lucide-react";

function MeihuaHexCard({
  stageLabel,
  stageRole,
  hex,
  movingLine,
}: {
  stageLabel: string;
  stageRole: string;
  hex: MeihuaHexInfo;
  movingLine?: number;
}) {
  // binary is bottom-to-top index 0..5 -> render top-to-bottom (5 down to 0)
  const bitsTopDown = [5, 4, 3, 2, 1, 0].map((idx) => ({
    lineNum: idx + 1,
    isYang: hex.binary[idx] === "1",
    isMoving: movingLine === idx + 1,
  }));

  return (
    <div className="surface-card rounded-2xl p-4 space-y-3 border border-[var(--border-subtle)] flex flex-col justify-between">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full pill-gold">
            {stageLabel}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">{stageRole}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-serif-editorial font-extrabold text-base tone-cinnabar">
              {hex.name}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">{hex.fullTitle}</div>
          </div>
          <div className="text-right text-[11px] text-[var(--text-muted)]">
            <div>上：{hex.upperTrigram}</div>
            <div>下：{hex.lowerTrigram}</div>
          </div>
        </div>

        {/* 6 Hexagram Bars */}
        <div className="surface-elevated rounded-xl p-3 space-y-1.5">
          {bitsTopDown.map((bar) => (
            <div key={bar.lineNum} className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-[var(--text-muted)] w-5">
                {bar.lineNum}爻
              </span>
              <div className="flex-1 flex items-center justify-center">
                {bar.isYang ? (
                  <div
                    className={`w-full max-w-[120px] h-2 rounded-sm ${
                      bar.isMoving ? "bg-[var(--accent-cinnabar)]" : "bg-[var(--accent-gold)]"
                    }`}
                  />
                ) : (
                  <div className="w-full max-w-[120px] flex justify-between gap-2">
                    <div
                      className={`w-[45%] h-2 rounded-sm ${
                        bar.isMoving ? "bg-[var(--accent-cinnabar)]" : "bg-[var(--accent-gold)]"
                      }`}
                    />
                    <div
                      className={`w-[45%] h-2 rounded-sm ${
                        bar.isMoving ? "bg-[var(--accent-cinnabar)]" : "bg-[var(--accent-gold)]"
                      }`}
                    />
                  </div>
                )}
              </div>
              <span className="text-[10px] font-bold w-6 text-right tone-cinnabar">
                {bar.isMoving ? "動" : ""}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-1 text-xs">
        <p className="text-[var(--text-muted)] italic leading-relaxed">「{hex.judgement}」</p>
        <p className="leading-relaxed text-[var(--text-main)]/92">{hex.plainAdvice}</p>
      </div>
    </div>
  );
}

const SAMPLE_QUESTIONS = [
  "這筆投資或合作案近期適合進場嗎？",
  "未來三個月換跑道／轉職的發展如何？",
  "這段重要關係接下來的走向與建議？",
];

export function LiuYaoPanel() {
  const [oracleMode, setOracleMode] = useState<"liuyao" | "meihua" | "daliuren">("liuyao");
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [method, setMethod] = useState<"coins" | "numbers" | "time">("coins");
  const [meihuaMethod, setMeihuaMethod] = useState<"time" | "numbers" | "text">("time");
  const [num1, setNum1] = useState(3);
  const [num2, setNum2] = useState(7);
  const [num3, setNum3] = useState(5);
  const [result, setResult] = useState<LiuYaoResult | null>(null);
  const [meihuaResult, setMeihuaResult] = useState<MeihuaResult | null>(null);
  const [daliurenResult, setDaliurenResult] = useState<DaLiuRenOracleResult | null>(null);
  const [history, setHistory] = useState<LiuYaoResult[]>([]);
  const [loading, setLoading] = useState(false);

  const runDaLiuRen = (overrideQ?: string) => {
    setDaliurenResult(castDaLiuRenOracle(overrideQ ?? question));
  };

  const runMeihua = () => {
    const res = castMeihua({
      question,
      method: meihuaMethod,
      num1,
      num2,
      num3,
    });
    setMeihuaResult(res);
  };

  useEffect(() => {
    const saved = readStorage<LiuYaoResult[]>(STORAGE_KEYS.LIUYAO_HISTORY, []);
    if (Array.isArray(saved) && saved.length > 0) {
      setHistory(saved);
      setResult(saved[0]);
      setQuestion(saved[0].question);
    }
  }, []);

  const castHexagram = async (overrideMethod?: "coins" | "numbers" | "time") => {
    const activeMethod = overrideMethod || method;
    setLoading(true);
    try {
      let coinSums: (6 | 7 | 8 | 9)[] | undefined;
      if (activeMethod === "coins") {
        coinSums = Array.from({ length: 6 }, () => {
          const toss = () => (Math.random() < 0.5 ? 2 : 3);
          return (toss() + toss() + toss()) as 6 | 7 | 8 | 9;
        });
      }
      const res = await fetch("/api/liuyao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          method: activeMethod,
          coinSums,
          numbers: activeMethod === "numbers" ? [num1, num2, num3] : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setHistory((prev) => {
          const next = [data, ...prev].slice(0, 24);
          writeStorage(STORAGE_KEYS.LIUYAO_HISTORY, next);
          return next;
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Triple Eastern Oracle Mode Switcher: LiuYao | Meihua | DaLiuRen */}
      <div className="surface-card rounded-2xl p-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setOracleMode("liuyao")}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            oracleMode === "liuyao"
              ? "btn-imperial shadow-sm"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Coins className="w-4 h-4 shrink-0" />
          京房八宮六爻
        </button>
        <button
          type="button"
          onClick={() => {
            setOracleMode("meihua");
            if (!meihuaResult) runMeihua();
          }}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            oracleMode === "meihua"
              ? "btn-imperial shadow-sm"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          邵康節梅花易數
        </button>
        <button
          type="button"
          onClick={() => {
            setOracleMode("daliuren");
            if (!daliurenResult) runDaLiuRen();
          }}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
            oracleMode === "daliuren"
              ? "btn-imperial shadow-sm"
              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
          }`}
        >
          <Shield className="w-4 h-4 shrink-0" />
          大六壬三傳十二將
          <span
            className={`text-[9.5px] px-1.5 py-0.5 rounded-full border hidden lg:inline ${
              oracleMode === "daliuren"
                ? "bg-white/20 text-amber-100 border-white/30"
                : "bg-[var(--accent-gold)]/15 tone-gold border-[var(--accent-gold)]/35"
            }`}
          >
            三式之首
          </span>
        </button>
      </div>

      {oracleMode === "daliuren" ? (
        <div className="space-y-5 animate-tab-enter">
          <InfoExplainer
            title="新手看懂「三式之首：《大六壬指南》三傳十二天將」"
            summary="與太乙、奇門並稱中國古代「三式絕學」：以節氣月將加臨占時，演化出「初傳（起因）→ 中傳（過程）→ 末傳（終局）」並配十二天將（貴人、青龍、六合、白虎、玄武等），專長精準剖析人事互動與事件演進。"
            details={[
              "三傳看脈絡：初傳看眼下發動的引信，中傳看中途轉折與關鍵變數，末傳看最終收束結果。",
              "十二天將：貴人、青龍、六合、太常、太陰、天后為六吉將；騰蛇、勾陳、白虎、玄武為風險警戒將，能精準點出隱患來源。",
            ]}
          />

          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  <Shield className="w-4 h-4 tone-gold" />
                  《大六壬指南》即時月將三傳起課
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  結合當下節氣月將、占時與問事活時起課，自動定出九宗門課體與三傳十二將斷語。
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQuestion(q);
                      runDaLiuRen(q);
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-full surface-elevated hover:border-[var(--accent-gold)] border border-[var(--border-subtle)] cursor-pointer"
                  >
                    {q.slice(0, 12)}…
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="輸入想占測的人事合作、事業走向或談判決策..."
                className="flex-1 px-3.5 py-2.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent-gold)]"
              />
              <button
                type="button"
                onClick={() => runDaLiuRen()}
                className="px-5 py-2.5 rounded-xl btn-imperial font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                立即起大六壬課
              </button>
            </div>
          </div>

          {daliurenResult && (
            <div className="space-y-4">
              <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="font-serif-editorial font-extrabold text-base sm:text-lg tone-cinnabar">
                      課體：{daliurenResult.method.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      節氣月將：{daliurenResult.monthGeneral} ｜ 占時：{daliurenResult.hourBranch} ｜ 起課：{daliurenResult.castTime}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-bold ${
                      daliurenResult.overallTier === "大吉順成"
                        ? "pill-jade"
                        : daliurenResult.overallTier === "先曲後直"
                        ? "pill-gold"
                        : daliurenResult.overallTier === "穩守化解"
                        ? "pill-indigo"
                        : "pill-cinnabar"
                    }`}
                  >
                    {daliurenResult.overallTier}
                  </span>
                </div>

                {/* Three Transmissions (初傳 -> 中傳 -> 末傳) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {daliurenResult.transmissions.map((tr) => (
                    <div
                      key={tr.stage}
                      className="surface-card rounded-xl p-3.5 border border-[var(--border-subtle)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold tone-gold">{tr.stage}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            tr.general.auspiciousness === "大吉將"
                              ? "pill-jade"
                              : tr.general.auspiciousness === "中吉將"
                              ? "pill-gold"
                              : tr.general.auspiciousness === "平性將"
                              ? "pill-indigo"
                              : "pill-cinnabar"
                          }`}
                        >
                          {tr.general.auspiciousness}
                        </span>
                      </div>
                      <div className="font-serif-editorial font-extrabold text-base text-[var(--text-main)]">
                        {tr.branch} · {tr.general.name}（{tr.general.element}）
                      </div>
                      <div className="text-[11px] font-semibold tone-indigo">{tr.general.domain}</div>
                      <p className="text-xs italic text-[var(--text-muted)]">「{tr.general.classicalNote}」</p>
                      <p className="text-xs leading-relaxed surface-elevated rounded-lg p-2.5 text-[var(--text-main)]/92">
                        ▸ {tr.general.modernAdvice}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="surface-card rounded-xl p-3.5 space-y-2 text-xs sm:text-[13px]">
                  <p className="leading-relaxed">
                    <strong className="tone-gold">✦ 三傳總斷：</strong>
                    {daliurenResult.verdictSummary}
                  </p>
                  <p className="leading-relaxed surface-elevated rounded-lg p-3 border-l-3 border-[var(--accent-gold)]">
                    <strong className="tone-jade">▸ 實戰行動指引：</strong>
                    {daliurenResult.actionGuide}
                  </p>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    《大六壬指南》九宗門取傳法則：{daliurenResult.method.classicalRule}
                  </div>
                </div>
              </section>

              {/* 12 Celestial Generals Compact Reference Matrix */}
              <section className="surface-card rounded-2xl p-4 space-y-2.5">
                <div className="font-serif-editorial font-bold text-xs sm:text-sm tone-gold">
                  《大六壬指南》十二天將速查典籍（6 吉將 × 2 平將 × 4 警戒將）
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {DALIUREN_12_GENERALS_DB.map((g) => (
                    <div key={g.name} className="surface-elevated rounded-xl p-2.5 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-[var(--text-main)]">{g.name}（{g.element}）</span>
                        <span
                          className={`text-[9.5px] px-1.5 rounded font-bold ${
                            g.auspiciousness === "大吉將"
                              ? "pill-jade"
                              : g.auspiciousness === "中吉將"
                              ? "pill-gold"
                              : g.auspiciousness === "平性將"
                              ? "pill-indigo"
                              : "pill-cinnabar"
                          }`}
                        >
                          {g.auspiciousness.slice(0, 2)}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">{g.domain}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      ) : oracleMode === "meihua" ? (
        <div className="space-y-5 animate-tab-enter">
          <InfoExplainer
            title="新手看懂「邵康節《梅花易數》體用生克速占」"
            summary="北宋易學宗師邵康節心易秘法：不需搖銅錢，依時間、報數或心中念頭瞬間排出「本卦→互卦→變卦」，用五行生克一眼斷吉凶。"
            details={[
              "「體卦（靜卦）」代表你自己，「用卦（動卦）」代表所問之事、對方或外境條件。",
              "斷卦黃金五則：用生體（大吉最省力）＞ 體用比和（順遂同頻）＞ 體克用（我方主導可成）＞ 體生用（耗神須控成本）＞ 用克體（外境施壓宜守）。",
              "三卦看全程：本卦＝起點現狀、互卦＝中段暗藏演變、變卦＝最終落點走向。",
            ]}
          />

          {/* Meihua Controls */}
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--accent-gold)]" />
                  邵康節《梅花易數》先天體用速占
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  依先天八卦數（乾1兌2離3震4巽5坎6艮7坤8）自動排定體用五行、本互變三卦與白話決斷。
                </p>
              </div>
              <div className="flex gap-1.5 text-xs">
                {(
                  [
                    ["time", "時間起卦"],
                    ["numbers", "報數起卦"],
                    ["text", "測字心念"],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMeihuaMethod(m)}
                    className={`px-3 py-1.5 rounded-lg cursor-pointer font-semibold ${
                      meihuaMethod === m
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={`mh-${q}`}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full surface-elevated text-[var(--text-muted)] hover:text-[var(--accent-gold)] shrink-0 cursor-pointer"
                >
                  範例：{q}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-7 space-y-1">
                <label className="text-xs text-[var(--text-muted)]">速占問題（測字模式將直接依題面文字起卦）</label>
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                />
              </div>

              {meihuaMethod === "numbers" && (
                <div className="md:col-span-3 grid grid-cols-3 gap-2">
                  {[
                    ["上卦數", num1, setNum1],
                    ["下卦數", num2, setNum2],
                    ["動爻數", num3, setNum3],
                  ].map(([lbl, val, setter]) => (
                    <div key={`mh-${lbl as string}`} className="space-y-1">
                      <label className="text-[11px] text-[var(--text-muted)]">{lbl as string}</label>
                      <input
                        type="number"
                        min={1}
                        value={val as number}
                        onChange={(e) => (setter as React.Dispatch<React.SetStateAction<number>>)(Number(e.target.value))}
                        className="w-full rounded-lg px-2 py-2 text-sm surface-elevated font-mono"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className={meihuaMethod === "numbers" ? "md:col-span-2" : "md:col-span-5"}>
                <button
                  type="button"
                  onClick={runMeihua}
                  className="w-full py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  立即梅花速占
                </button>
              </div>
            </div>
          </div>

          {meihuaResult && (
            <div className="space-y-4">
              {/* Top Ti-Yong Verdict Banner */}
              <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {meihuaResult.methodLabel} · 動第 {meihuaResult.movingLine} 爻 · {meihuaResult.castTime}
                    </div>
                    <h4 className="font-serif-editorial font-extrabold text-base sm:text-lg tone-cinnabar mt-0.5">
                      {meihuaResult.tiYongRelation}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-xl tone-gold">
                      {meihuaResult.score} 分
                    </span>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-bold ${
                        meihuaResult.tendency === "大吉順遂"
                          ? "pill-jade"
                          : meihuaResult.tendency === "主動可成"
                          ? "pill-gold"
                          : meihuaResult.tendency === "耗神須控"
                          ? "pill-indigo"
                          : "pill-cinnabar"
                      }`}
                    >
                      {meihuaResult.tendency}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-jade)]">
                    <div className="font-bold tone-jade">體卦（代表自己）：{meihuaResult.tiTrigram}</div>
                    <div className="text-[var(--text-muted)] mt-0.5">象意：{meihuaResult.tiImage}</div>
                  </div>
                  <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-gold)]">
                    <div className="font-bold tone-gold">用卦（代表事體外境）：{meihuaResult.yongTrigram}</div>
                    <div className="text-[var(--text-muted)] mt-0.5">象意：{meihuaResult.yongImage}</div>
                  </div>
                </div>

                <p className="text-sm leading-relaxed surface-elevated rounded-xl p-3.5">
                  {meihuaResult.plainVerdict}
                </p>

                <div className="text-xs p-3.5 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/8 leading-relaxed">
                  <strong className="tone-gold">梅花行動心法：</strong>
                  {meihuaResult.actionTip}
                </div>
              </div>

              {/* 3-Stage Progression: 本卦 → 互卦 → 變卦 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MeihuaHexCard
                  stageLabel="① 本卦"
                  stageRole="起點與當下現狀"
                  hex={meihuaResult.baseHex}
                  movingLine={meihuaResult.movingLine}
                />
                <MeihuaHexCard
                  stageLabel="② 互卦"
                  stageRole="中段演變與暗藏轉折"
                  hex={meihuaResult.mutualHex}
                />
                <MeihuaHexCard
                  stageLabel="③ 變卦"
                  stageRole="終局結果與最終走向"
                  hex={meihuaResult.changedHex}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5 animate-tab-enter">
      <InfoExplainer
        title="新手看懂「京房六爻納甲起卦」（一事一占怎麼用？）"
        summary="八字與紫微看「長期大運」，六爻專看「眼前具體一件事」的短期成敗、阻力與最佳行動時機。"
        details={[
          "起卦原則「一事一占、不重複硬搖」：心中專注想著一個明確問題（例如某專案、某次談判），再按下起卦。",
          "「世爻」代表你自己、「應爻」代表對方或大環境；應生世為外部助力，應克世則代表對手盤或大環境阻力偏大。",
          "標記 ○（老陽）或 ×（老陰）的亮金列稱為「動爻」，代表整件事正在發生轉折的核心點；標記 [空] 的「旬空」代表該條件目前還未落地。",
        ]}
      />

      {/* Casting Controls */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <Coins className="w-4 h-4 text-[var(--accent-gold)]" />
              京房八宮傳統六爻（納甲筮法）
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              自動完成京房八宮定世應、納甲地支、六親、六神、旬空與動變推算。
            </p>
          </div>
          <div className="flex gap-1.5 text-xs">
            {(
              [
                ["coins", "三枚銅錢"],
                ["numbers", "報數起卦"],
                ["time", "時間起卦"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer font-semibold ${
                  method === m
                    ? "btn-imperial"
                    : "surface-elevated text-[var(--text-muted)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Saved Divination History */}
        {history.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px] pt-1 border-t border-[var(--border-subtle)]">
            <span className="text-[var(--text-muted)] shrink-0 flex items-center gap-1 font-semibold">
              <History className="w-3 h-3 tone-gold" />
              最近占卦記憶：
            </span>
            {history.map((h, i) => (
              <button
                key={`${h.castTime}-${i}`}
                type="button"
                onClick={() => {
                  setResult(h);
                  setQuestion(h.question);
                }}
                className={`px-2.5 py-1 rounded-full shrink-0 cursor-pointer ${
                  result?.castTime === h.castTime && result?.baseHexagram.name === h.baseHexagram.name
                    ? "pill-cinnabar font-bold"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {h.baseHexagram.name}→{h.changedHexagram.name}（{h.castTime.slice(5, 16)}）
              </button>
            ))}
          </div>
        )}

        {/* Quick Question Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {SAMPLE_QUESTIONS.map((q) => (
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

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7 space-y-1">
            <label className="text-xs text-[var(--text-muted)]">占問事項</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
          </div>

          {method === "numbers" && (
            <div className="md:col-span-3 grid grid-cols-3 gap-2">
              {[
                ["下卦數", num1, setNum1],
                ["上卦數", num2, setNum2],
                ["動爻數", num3, setNum3],
              ].map(([lbl, val, setter]) => (
                <div key={lbl as string} className="space-y-1">
                  <label className="text-[11px] text-[var(--text-muted)]">{lbl as string}</label>
                  <input
                    type="number"
                    min={1}
                    value={val as number}
                    onChange={(e) => (setter as React.Dispatch<React.SetStateAction<number>>)(Number(e.target.value))}
                    className="w-full rounded-lg px-2 py-2 text-sm surface-elevated font-mono"
                  />
                </div>
              ))}
            </div>
          )}

          <div className={method === "numbers" ? "md:col-span-2" : "md:col-span-5"}>
            <button
              type="button"
              disabled={loading}
              onClick={() => castHexagram()}
              className="w-full py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Dices className="w-4 h-4" />}
              立即起卦排盤
            </button>
          </div>
        </div>
      </div>

      {/* Hexagram Display */}
      {result ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-base sm:text-lg font-bold">
                  本卦：<span className="text-[var(--accent-gold)]">{result.baseHexagram.name}</span>
                  <span className="mx-1.5 text-sm text-[var(--text-muted)]">→</span>
                  變卦：<span className="text-[var(--accent-cyan)]">{result.changedHexagram.name}</span>
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  {result.baseHexagram.palace}（{result.baseHexagram.palaceElement}·{result.baseHexagram.generation}）｜
                  月建：{result.monthBranch}｜日辰：{result.dayGanZhi}｜旬空：
                  <strong className="tone-cinnabar">{result.xunKong.join("")}</strong>
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full surface-elevated font-mono">
                {result.castTime}
              </span>
            </div>

            <div className="space-y-2">
              {[...result.lines].reverse().map((line) => (
                <div
                  key={line.position}
                  className={`grid grid-cols-12 items-center gap-1.5 px-2.5 sm:px-3 py-2.5 rounded-xl text-[11px] sm:text-xs ${
                    line.isMoving
                      ? "bg-[var(--accent-gold)]/12 border border-[var(--accent-gold)]/50"
                      : "surface-elevated"
                  }`}
                >
                  <div className="col-span-2 font-semibold text-[var(--text-muted)]">{line.sixGod}</div>
                  <div className="col-span-3 font-bold">
                    {line.sixRelative} {line.branch}
                    <span className="opacity-75">({line.element})</span>
                    {line.isKongWang && <span className="ml-0.5 text-[10px] tone-cinnabar">[空]</span>}
                  </div>
                  <div className="col-span-3 flex items-center justify-center gap-1">
                    {line.yinYang === "陽" ? (
                      <div className="w-14 sm:w-20 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                    ) : (
                      <div className="w-14 sm:w-20 flex justify-between">
                        <div className="w-6 sm:w-8 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                        <div className="w-6 sm:w-8 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                      </div>
                    )}
                    <span className="w-3.5 text-center font-bold tone-cinnabar">
                      {line.coinSum === 9 ? "○" : line.coinSum === 6 ? "×" : ""}
                    </span>
                  </div>
                  <div className="col-span-1 text-center font-bold">
                    {line.isShi ? (
                      <span className="px-1.5 py-0.5 rounded pill-cinnabar">世</span>
                    ) : line.isYing ? (
                      <span className="px-1.5 py-0.5 rounded pill-indigo">應</span>
                    ) : (
                      <span className="opacity-30">·</span>
                    )}
                  </div>
                  <div className="col-span-3 text-right">
                    {line.isMoving ? (
                      <span className="text-[var(--accent-cyan)] font-semibold">
                        變 {line.changedRelative}
                        {line.changedBranch}
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)] opacity-60">{line.positionName}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
                  納甲斷卦結論
                </h4>
                <span className="text-xs px-3 py-1 rounded-full bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] font-bold">
                  {result.verdict.tendency}
                </span>
              </div>

              <div className="text-xs text-[var(--text-muted)]">所占事項：{result.question}</div>

              <p className="text-sm leading-relaxed surface-elevated rounded-xl p-3.5">
                {result.verdict.summary}
              </p>

              <div className="text-xs p-3.5 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/8 leading-relaxed">
                <strong className="text-[var(--accent-gold)]">白話行動建議：</strong>
                {result.verdict.actionAdvice}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[var(--text-muted)]">可追溯排盤依據鏈</div>
                <ul className="space-y-1.5 text-xs">
                  {result.verdict.traceBasis.map((b, i) => (
                    <li key={i} className="surface-elevated rounded-lg px-3 py-2">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          心中默念想問的事情，點擊上方「立即起卦排盤」，系統將免費為你排出完整京房八宮納甲卦盤。
        </div>
      )}

      {/* Classical 《周易・大象傳》 × 錯綜互卦結構透視 × 《增刪卜易》應期法則 */}
      {result && (() => {
        const struct = analyzeHexagramStructure(result.baseHexagram.binary);
        if (!struct) return null;
        return (
          <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif-editorial font-bold text-sm sm:text-base tone-gold">
                📖 《周易・大象傳》第 {struct.number} 卦「{struct.name}」× 錯綜互卦多維透視
              </h4>
              <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                十翼象傳 × 《增刪卜易》
              </span>
            </div>

            <blockquote className="text-xs sm:text-sm font-serif-editorial italic px-3.5 py-2.5 rounded-xl surface-elevated border-l-3 border-[var(--accent-gold)] text-[var(--text-main)]">
              「{struct.daxiang}」
              <span className="block not-italic text-xs text-[var(--text-muted)] mt-1">
                ▸ 現代決策心法：{struct.leadershipLesson}
              </span>
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {computeIChingFourTransforms(result.baseHexagram.binary).map((hx) => {
                const rolePill =
                  hx.role === "本卦"
                    ? "pill-cinnabar"
                    : hx.role === "互卦"
                    ? "pill-gold"
                    : hx.role === "錯卦"
                    ? "pill-indigo"
                    : "pill-jade";
                return (
                  <div
                    key={hx.role}
                    className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`tag-slip font-bold ${rolePill}`}>
                        {hx.role} · {hx.roleTag}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        第{hx.kingWen}卦
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-serif-editorial font-extrabold text-sm text-[var(--text-main)]">
                        {hx.name}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-muted)]">
                        {hx.upperTrigram}/{hx.lowerTrigram}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-main)]/90 leading-relaxed">
                      {hx.plainMeaning}
                    </p>
                    <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed pt-1 border-t border-[var(--border-subtle)]/60">
                      {hx.perspectiveTip}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {ZENGSHAN_BUYI_16_RULES.slice(0, 4).map((rule) => (
                <div key={rule.id} className="surface-elevated rounded-xl p-2.5 text-[11px] space-y-0.5">
                  <div className="font-bold tone-cinnabar">
                    {rule.sourceBook} · {rule.title}
                  </div>
                  <div className="italic text-[var(--text-main)]/90">「{rule.quote}」</div>
                  <div className="text-[var(--text-muted)]">{rule.plainGuide}</div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Six Relatives & Six Gods Quick Reference Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl p-4 space-y-2.5">
          <h4 className="text-xs font-bold text-[var(--accent-gold)]">六親用神白話速查（問什麼事看哪個六親？）</h4>
          <div className="space-y-1.5 text-xs">
            {LIUYAO_RELATIVES_GUIDE.map((item) => (
              <div key={item.name} className="surface-elevated rounded-lg px-3 py-2">
                <strong className="text-[var(--accent-gold)] mr-1.5">{item.name}：</strong>
                <span className="text-[var(--text-muted)]">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="surface-card rounded-2xl p-4 space-y-2.5">
          <h4 className="text-xs font-bold text-[var(--accent-gold)]">六神象義白話速查（判斷事情發生的風格與心態）</h4>
          <div className="space-y-1.5 text-xs">
            {LIUYAO_GODS_GUIDE.map((item) => (
              <div key={item.name} className="surface-elevated rounded-lg px-3 py-2">
                <strong className="text-[var(--accent-cyan)] mr-1.5">{item.name}：</strong>
                <span className="text-[var(--text-muted)]">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
      )}
    </div>
  );
}

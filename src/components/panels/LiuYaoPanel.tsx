"use client";

import React, { useEffect, useState } from "react";
import type { LiuYaoResult } from "@/lib/types";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { LIUYAO_GODS_GUIDE, LIUYAO_RELATIVES_GUIDE } from "@/lib/plainGuides";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import { Coins, Dices, History, RefreshCw, Sparkles } from "lucide-react";

const SAMPLE_QUESTIONS = [
  "這筆投資或合作案近期適合進場嗎？",
  "未來三個月換跑道／轉職的發展如何？",
  "這段重要關係接下來的走向與建議？",
];

export function LiuYaoPanel() {
  const [question, setQuestion] = useState(SAMPLE_QUESTIONS[0]);
  const [method, setMethod] = useState<"coins" | "numbers" | "time">("coins");
  const [num1, setNum1] = useState(3);
  const [num2, setNum2] = useState(7);
  const [num3, setNum3] = useState(5);
  const [result, setResult] = useState<LiuYaoResult | null>(null);
  const [history, setHistory] = useState<LiuYaoResult[]>([]);
  const [loading, setLoading] = useState(false);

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
          const next = [data, ...prev].slice(0, 6);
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
  );
}

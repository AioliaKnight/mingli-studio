"use client";

import React, { useState } from "react";
import type { LiuYaoResult } from "@/lib/types";
import { Coins, Dices, RefreshCw, Sparkles } from "lucide-react";

export function LiuYaoPanel() {
  const [question, setQuestion] = useState("近期這項專案與投資決策是否值得推進？");
  const [method, setMethod] = useState<"coins" | "numbers" | "time">("coins");
  const [num1, setNum1] = useState(3);
  const [num2, setNum2] = useState(7);
  const [num3, setNum3] = useState(5);
  const [result, setResult] = useState<LiuYaoResult | null>(null);
  const [loading, setLoading] = useState(false);

  const castHexagram = async (overrideMethod?: "coins" | "numbers" | "time") => {
    const activeMethod = overrideMethod || method;
    setLoading(true);
    try {
      let coinSums: (6 | 7 | 8 | 9)[] | undefined;
      if (activeMethod === "coins") {
        // Authentic 3-coin probability distribution: 6(1/8), 7(3/8), 8(3/8), 9(1/8)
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
      if (res.ok) setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Casting Controls */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <Coins className="w-4 h-4 text-[var(--accent-gold)]" />
              京房八宮傳統六爻（納甲筮法）· baiyanwu/liuyao-skill
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              完整裝配：京房八宮歸屬、納甲地支、六親、六神、世應定位、旬空與動變回頭生克。
            </p>
          </div>
          <div className="flex gap-1.5 text-xs">
            {(
              [
                ["coins", "三枚銅錢搖卦"],
                ["numbers", "報數起卦"],
                ["time", "即時時間起卦"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer font-semibold ${
                  method === m
                    ? "bg-[var(--accent-gold)] text-black"
                    : "surface-elevated text-[var(--text-muted)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7 space-y-1">
            <label className="text-xs text-[var(--text-muted)]">占問事項（一事一占，意念專注）</label>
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
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent-gold)] text-black font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer disabled:opacity-50"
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
          {/* Left: Traditional 6-Line Table */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-lg font-bold">
                  本卦：<span className="text-[var(--accent-gold)]">{result.baseHexagram.name}</span>
                  <span className="mx-2 text-sm text-[var(--text-muted)]">→</span>
                  變卦：<span className="text-[var(--accent-cyan)]">{result.changedHexagram.name}</span>
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  {result.baseHexagram.palace}（{result.baseHexagram.palaceElement} · {result.baseHexagram.generation}）｜
                  月建：{result.monthBranch}｜日辰：{result.dayGanZhi}｜旬空：
                  <strong className="text-rose-400">{result.xunKong.join("")}</strong>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full surface-elevated font-mono">
                {result.castTime}
              </span>
            </div>

            {/* 6 Lines from Top (上爻) to Bottom (初爻) */}
            <div className="space-y-2">
              {[...result.lines].reverse().map((line) => (
                <div
                  key={line.position}
                  className={`grid grid-cols-12 items-center gap-2 px-3 py-2.5 rounded-xl text-xs ${
                    line.isMoving
                      ? "bg-[var(--accent-gold)]/12 border border-[var(--accent-gold)]/50"
                      : "surface-elevated"
                  }`}
                >
                  <div className="col-span-2 font-semibold text-[var(--text-muted)]">{line.sixGod}</div>
                  <div className="col-span-3 font-bold">
                    {line.sixRelative} {line.stem}
                    {line.branch}
                    <span className="opacity-75">({line.element})</span>
                    {line.isKongWang && <span className="ml-1 text-[10px] text-rose-400">[空]</span>}
                  </div>
                  {/* Traditional Yao Bar */}
                  <div className="col-span-3 flex items-center justify-center gap-1.5">
                    {line.yinYang === "陽" ? (
                      <div className="w-20 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                    ) : (
                      <div className="w-20 flex justify-between">
                        <div className="w-8 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                        <div className="w-8 h-2.5 rounded-sm bg-[var(--accent-gold)]" />
                      </div>
                    )}
                    <span className="w-4 text-center font-bold text-rose-400">
                      {line.coinSum === 9 ? "○" : line.coinSum === 6 ? "×" : ""}
                    </span>
                  </div>
                  <div className="col-span-1 text-center font-bold">
                    {line.isShi ? (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400">世</span>
                    ) : line.isYing ? (
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400">應</span>
                    ) : (
                      <span className="opacity-30">·</span>
                    )}
                  </div>
                  <div className="col-span-3 text-right">
                    {line.isMoving ? (
                      <span className="text-[var(--accent-cyan)] font-semibold">
                        變 {line.changedRelative}
                        {line.changedBranch}({line.changedElement})
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)] opacity-60">{line.positionName}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Traceable Verdict */}
          <div className="lg:col-span-5 surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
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

              <div className="text-xs p-3.5 rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/8">
                <strong className="text-[var(--accent-gold)]">行動建議：</strong>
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
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          點擊上方「立即起卦排盤」，系統將自動依京房八宮體系完成裝卦、納甲、六親、六神、世應與旬空推演。
        </div>
      )}
    </div>
  );
}

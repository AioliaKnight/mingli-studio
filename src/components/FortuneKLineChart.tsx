"use client";

import React, { useState } from "react";
import type { FortuneKLinePoint } from "@/lib/types";
import { Check, Copy, Download, TrendingUp } from "lucide-react";

export function FortuneKLineChart({
  data,
  targetYear,
}: {
  data: FortuneKLinePoint[];
  targetYear: number;
}) {
  const [asiaColors, setAsiaColors] = useState(true); // true = 紅漲綠跌
  const [selected, setSelected] = useState<FortuneKLinePoint>(
    () => data.find((d) => d.year === targetYear) || data[Math.floor(data.length / 2)]
  );
  const [copied, setCopied] = useState(false);

  const width = 920;
  const height = 310;
  const padL = 42;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const yScale = (val: number) => padT + ((100 - val) / 100) * chartH;
  const stepX = chartW / Math.max(1, data.length);
  const candleW = Math.max(6, Math.min(13, stepX * 0.62));

  const bullColor = asiaColors ? "#f43f5e" : "#10b981";
  const bearColor = asiaColors ? "#10b981" : "#f43f5e";
  const flatColor = "#94a3b8";

  const copyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fortune-kline-${targetYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold flex items-center gap-2 text-base">
              <TrendingUp className="w-4 h-4 text-[var(--accent-gold)]" />
              人生運勢 K 線圖（OHLC 45 年走勢）· xuemian168/bazi-skill
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              點擊或滑過任一根流年 K 棒查看大運、干支與波段結構；支援一鍵匯出結構化 K 線 JSON。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAsiaColors((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-lg surface-elevated hover:opacity-90 cursor-pointer"
            >
              配色：{asiaColors ? "紅漲綠跌（台港陸）" : "綠漲紅跌（美股/幣圈）"}
            </button>
            <button
              type="button"
              onClick={copyJson}
              className="text-xs px-3 py-1.5 rounded-lg surface-elevated flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "已複製 JSON" : "複製 JSON"}
            </button>
            <button
              type="button"
              onClick={downloadJson}
              className="text-xs px-3 py-1.5 rounded-lg bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              下載 JSON
            </button>
          </div>
        </div>

        {/* SVG Candlestick Chart */}
        <div className="w-full overflow-x-auto pb-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[680px] h-auto select-none"
            role="img"
            aria-label="人生運勢K線圖"
          >
            {/* Horizontal grid lines */}
            {[20, 40, 60, 80].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  y1={yScale(v)}
                  x2={width - padR}
                  y2={yScale(v)}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                  strokeDasharray="4 4"
                />
                <text x={padL - 8} y={yScale(v) + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity={0.55}>
                  {v}
                </text>
              </g>
            ))}

            {/* Candles */}
            {data.map((pt, idx) => {
              const cx = padL + idx * stepX + stepX / 2;
              const isSelected = selected?.year === pt.year;
              const isTarget = pt.year === targetYear;
              const color = pt.trend === "bull" ? bullColor : pt.trend === "bear" ? bearColor : flatColor;
              const yHigh = yScale(pt.high);
              const yLow = yScale(pt.low);
              const yOpen = yScale(pt.open);
              const yClose = yScale(pt.close);
              const bodyTop = Math.min(yOpen, yClose);
              const bodyH = Math.max(3, Math.abs(yClose - yOpen));

              return (
                <g
                  key={pt.year}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelected(pt)}
                  onClick={() => setSelected(pt)}
                >
                  {(isSelected || isTarget) && (
                    <rect
                      x={cx - stepX / 2}
                      y={padT}
                      width={stepX}
                      height={chartH}
                      fill={isTarget ? "#e5b84b" : "#ffffff"}
                      fillOpacity={isTarget ? 0.14 : 0.07}
                    />
                  )}
                  <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth={1.6} />
                  <rect
                    x={cx - candleW / 2}
                    y={bodyTop}
                    width={candleW}
                    height={bodyH}
                    rx={1.5}
                    fill={color}
                    stroke={isSelected ? "#ffffff" : "none"}
                    strokeWidth={isSelected ? 1.2 : 0}
                  />
                  {(idx % 5 === 0 || isTarget) && (
                    <text
                      x={cx}
                      y={height - 10}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={isTarget ? "bold" : "normal"}
                      fill={isTarget ? "#e5b84b" : "currentColor"}
                      opacity={isTarget ? 1 : 0.65}
                    >
                      {pt.year}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Year Detail Inspector */}
        {selected && (
          <div className="surface-elevated rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg font-bold text-[var(--accent-gold)]">
                  {selected.year} 年（{selected.ganZhi} · {selected.age} 歲）
                </span>
                <span className="text-xs px-2 py-0.5 rounded surface-card">大運：{selected.daYun}</span>
                {selected.tags.map((t) => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]">
                    {t}
                  </span>
                ))}
              </div>
              <p className="text-sm">{selected.highlight}</p>
            </div>
            <div className="grid grid-cols-4 gap-3 text-center text-xs font-mono">
              <div className="surface-card rounded-lg px-2.5 py-1.5">
                <div className="text-[var(--text-muted)]">開盤</div>
                <div className="font-bold">{selected.open}</div>
              </div>
              <div className="surface-card rounded-lg px-2.5 py-1.5">
                <div className="text-[var(--text-muted)]">最高</div>
                <div className="font-bold">{selected.high}</div>
              </div>
              <div className="surface-card rounded-lg px-2.5 py-1.5">
                <div className="text-[var(--text-muted)]">最低</div>
                <div className="font-bold">{selected.low}</div>
              </div>
              <div className="surface-card rounded-lg px-2.5 py-1.5">
                <div className="text-[var(--text-muted)]">收盤</div>
                <div className="font-bold text-[var(--accent-gold)]">{selected.close}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

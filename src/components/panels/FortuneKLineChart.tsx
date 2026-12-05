"use client";

import React, { useState } from "react";
import type { FortuneKLinePoint } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { Check, Copy, Download, TrendingUp } from "lucide-react";

export function FortuneKLineChart({
  data,
  targetYear,
  tier,
  onUpgradeClick,
}: {
  data: FortuneKLinePoint[];
  targetYear: number;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const [asiaColors, setAsiaColors] = useState(true);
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
      <InfoExplainer
        title="怎麼看懂「人生運勢 K 線圖」？"
        summary="把大運與每年流年的喜忌互動轉成金融蠟燭圖：陽線順風擴張、陰線重防禦、長影線代表該年波動劇烈。"
        details={[
          "K 棒實體（開盤 → 收盤）：收盤高於開盤代表該年干支五行順應你的喜用神，資源與推進阻力較小。",
          "上下影線長度：當流年地支與你的「日支」發生沖動時，影線會明顯拉長，象徵該年容易出現轉職、搬遷、合作重組或市場劇烈波動。",
          "手機上可以直接左右滑動圖表，點擊任一根年份 K 棒即可在下方的解讀卡片查看該年詳情。",
        ]}
      />

      <PaywallGate
        tier={tier}
        feature="fortune_kline_full"
        title="解鎖 45 年人生運勢 K 線圖與 JSON 匯出"
        description="像看金融走勢一樣掌握未來 45 年大運與流年波段，提前標記順風擴張年與高波動防禦年。"
        bullets={[
          "完整 45 年逐年 OHLC 蠟燭圖（支援紅漲綠跌／綠漲紅跌切換）",
          "逐年標記「喜用大運」「沖日支波動」與十神關鍵標籤",
          "一鍵複製／下載標準 JSON，直接串接 AI 或個人覆盤系統",
        ]}
        onUpgradeClick={onUpgradeClick}
      >
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold flex items-center gap-2 text-sm sm:text-base">
                <TrendingUp className="w-4 h-4 text-[var(--accent-gold)]" />
                人生運勢 K 線圖（OHLC 45 年走勢）
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                金框標註為當前設定的「{targetYear} 推算流年」；手機可左右滑動點選年份。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAsiaColors((v) => !v)}
                className="text-xs px-3 py-1.5 rounded-lg surface-elevated hover:opacity-90 cursor-pointer"
              >
                {asiaColors ? "紅漲綠跌" : "綠漲紅跌"}
              </button>
              <button
                type="button"
                onClick={copyJson}
                className="text-xs px-3 py-1.5 rounded-lg surface-elevated flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "已複製" : "複製 JSON"}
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

          <div className="w-full overflow-x-auto pb-2 -mx-1 px-1">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[680px] h-auto select-none"
              role="img"
              aria-label="人生運勢K線圖"
            >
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

          {selected && (
            <div className="surface-elevated rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base sm:text-lg font-bold text-[var(--accent-gold)]">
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
              <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono shrink-0">
                {[
                  ["開盤", selected.open, false],
                  ["最高", selected.high, false],
                  ["最低", selected.low, false],
                  ["收盤", selected.close, true],
                ].map(([lbl, val, highlight]) => (
                  <div key={lbl as string} className="surface-card rounded-lg px-2.5 py-1.5">
                    <div className="text-[10px] text-[var(--text-muted)]">{lbl as string}</div>
                    <div className={`font-bold ${highlight ? "text-[var(--accent-gold)]" : ""}`}>{val as number}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </PaywallGate>
    </div>
  );
}

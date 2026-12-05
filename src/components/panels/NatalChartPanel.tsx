"use client";

import React, { useState } from "react";
import type { NatalChartResult, NatalPlanetPosition } from "@/lib/types";
import { ASTRO_HOUSES_DB, ASTRO_SIGNS_DB } from "@/lib/data/astroAndHumanDesignDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { Orbit, Sparkles, Star } from "lucide-react";

const ZODIAC_RING = [
  { name: "牡羊", symbol: "♈", color: "#a62c22" },
  { name: "金牛", symbol: "♉", color: "#8c5a14" },
  { name: "雙子", symbol: "♊", color: "#254f7a" },
  { name: "巨蟹", symbol: "♋", color: "#1b664f" },
  { name: "獅子", symbol: "♌", color: "#a62c22" },
  { name: "處女", symbol: "♍", color: "#8c5a14" },
  { name: "天秤", symbol: "♎", color: "#254f7a" },
  { name: "天蠍", symbol: "♏", color: "#1b664f" },
  { name: "射手", symbol: "♐", color: "#a62c22" },
  { name: "摩羯", symbol: "♑", color: "#8c5a14" },
  { name: "水瓶", symbol: "♒", color: "#254f7a" },
  { name: "雙魚", symbol: "♓", color: "#1b664f" },
];

const HOUSE_MEANINGS: Record<number, string> = {
  1: "第一宮（命宮）：自我形象、氣場與開創風格",
  2: "第二宮（財帛宮）：個人收入、價值觀與現金累積",
  3: "第三宮（兄弟宮）：學習思考、寫作溝通與短程移動",
  4: "第四宮（田宅宮）：原生家庭、內在根基與不動產",
  5: "第五宮（子女宮）：創意才華、戀愛魅力與投機風險",
  6: "第六宮（奴僕宮）：日常紀律、工作系統與身心健康",
  7: "第七宮（夫妻宮）：伴侶關係、商業合夥與重要契約",
  8: "第八宮（疾厄宮）：深層資源、共同財務與危機轉化",
  9: "第九宮（遷移宮）：高等教育、哲學視野與海外跨境",
  10: "第十宮（官祿宮）：社會地位、事業天花板與公眾名聲",
  11: "第十一宮（福德宮）：社群圈層、網路影響力與長期願景",
  12: "第十二宮（玄秘宮）：潛意識直覺、幕後籌劃與靈性沉澱",
};

const EL_COLOR: Record<"火" | "土" | "風" | "水", string> = {
  火: "bg-[#a62c22]",
  土: "bg-[#8c5a14]",
  風: "bg-[#254f7a]",
  水: "bg-[#1b664f]",
};

export function NatalChartPanel({ chart }: { chart: NatalChartResult }) {
  const [selectedPlanet, setSelectedPlanet] = useState<NatalPlanetPosition>(chart.planets[0]);

  const cx = 210;
  const cy = 210;
  const rOuter = 188;
  const rSign = 152;
  const rPlanet = 122;
  const rInner = 84;

  // Map ecliptic longitude so Ascendant sits at the classic 9-o'clock (180° SVG) horizon
  const ascTotalDeg = ZODIAC_RING.findIndex((z) => chart.ascendantSign.startsWith(z.name)) * 30 + chart.ascendantDegree;
  const toSvgRad = (eclLon: number) => {
    const rel = 180 - (eclLon - ascTotalDeg);
    return (rel * Math.PI) / 180;
  };
  const polar = (r: number, eclLon: number) => {
    const rad = toSvgRad(eclLon);
    return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
  };

  const totalEl = Object.values(chart.elementsBalance).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="新手 30 秒讀懂「西洋本命星盤（NASA 星曆即時計算）」"
        summary="先看三大主軸：太陽（人生主目標）、月亮（內在情緒與安全感）、上升（外在人設與 12 宮起點），再點圖上任一行星看白話詳解。"
        details={[
          "星盤採用 astronomy-engine 精密計算出生當下十大行星與北交點的黃道真實經度，並依出生地經緯度推算上升點（ASC）與天頂（MC）。",
          "相位線條解讀：青綠色線（三分拱／六分相）代表順流天賦與低阻力優勢；玫紅色線（四分刑／二分沖）代表內在張力與推動突破的壓力引擎。",
          "四元素（火／土／風／水）就像人的操作系統：火重行動、土重落地、風重思辨、水重直覺共情。",
        ]}
      />

      {/* Big Three + MC Summary Banner */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Orbit className="w-5 h-5 text-[var(--accent-cyan)]" />
            西洋本命星盤 · Natal Chart
          </h3>
          <span className="text-[11px] px-2.5 py-1 rounded-full glass-pill font-semibold">
            天文 VSOP87 / ELP2000 實算
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: "太陽 Sun", val: chart.sunSign, sub: "核心目標與意志" },
            { label: "月亮 Moon", val: chart.moonSign, sub: "情緒與安全感" },
            { label: "上升 ASC", val: `${chart.ascendantSign} ${chart.ascendantDegree}°`, sub: "外在氣場與起點" },
            { label: "天頂 MC", val: `${chart.midheavenSign} ${chart.midheavenDegree}°`, sub: "事業天花板方向" },
          ].map((b) => (
            <div key={b.label} className="surface-elevated rounded-xl p-3 space-y-0.5">
              <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{b.label}</div>
              <div className="text-sm sm:text-base font-extrabold text-[var(--accent-gold)]">{b.val}</div>
              <div className="text-[11px] text-[var(--text-muted)]">{b.sub}</div>
            </div>
          ))}
        </div>

        <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl p-3.5">
          {chart.bigThreeSummary}
        </p>
      </div>

      {/* Main Wheel + Focused Planet Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive SVG Natal Wheel */}
        <div className="lg:col-span-6 surface-card rounded-2xl p-4 flex flex-col items-center justify-center">
          <svg viewBox="0 0 420 420" className="w-full max-w-[390px] h-auto select-none" role="img" aria-label="西洋星盤圓盤">
            {/* Outer Zodiac Ring */}
            <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r={rSign} fill="none" stroke="var(--border-subtle)" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r={rInner} fill="rgba(167,139,250,0.04)" stroke="var(--border-subtle)" strokeWidth="1" />

            {/* 12 Zodiac Sign Sectors */}
            {ZODIAC_RING.map((sign, i) => {
              const startLon = i * 30;
              const midLon = startLon + 15;
              const p1 = polar(rInner, startLon);
              const p2 = polar(rOuter, startLon);
              const labelPos = polar((rOuter + rSign) / 2, midLon);
              return (
                <g key={sign.name}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--border-subtle)" strokeWidth="0.9" />
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fill={sign.color}
                    fontWeight="bold"
                  >
                    {sign.symbol}
                  </text>
                </g>
              );
            })}

            {/* ASC-DSC Horizon Axis */}
            <line
              x1={cx - rOuter - 8}
              y1={cy}
              x2={cx + rOuter + 8}
              y2={cy}
              stroke="var(--accent-gold)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity={0.75}
            />
            <text x={cx - rOuter - 2} y={cy - 6} fontSize="10" fill="var(--accent-gold)" fontWeight="bold">
              ASC
            </text>

            {/* Aspect Chords inside inner circle */}
            {chart.aspects.slice(0, 8).map((asp, idx) => {
              const pA = chart.planets.find((p) => `${p.symbol}${p.name}` === asp.planetA);
              const pB = chart.planets.find((p) => `${p.symbol}${p.name}` === asp.planetB);
              if (!pA || !pB) return null;
              const ptA = polar(rInner - 4, pA.longitude);
              const ptB = polar(rInner - 4, pB.longitude);
              const stroke =
                asp.nature === "和諧" ? "#1b664f" : asp.nature === "張力" ? "#a62c22" : "#8c5a14";
              return (
                <line
                  key={idx}
                  x1={ptA.x}
                  y1={ptA.y}
                  x2={ptB.x}
                  y2={ptB.y}
                  stroke={stroke}
                  strokeWidth="1.2"
                  opacity={0.55}
                />
              );
            })}

            {/* Plotted Planets */}
            {chart.planets.map((p, idx) => {
              // Slight radial stagger to prevent overlap when planets are close
              const r = rPlanet - (idx % 3) * 11;
              const pos = polar(r, p.longitude);
              const isSel = selectedPlanet.key === p.key;
              return (
                <g
                  key={p.key}
                  className="cursor-pointer"
                  onClick={() => setSelectedPlanet(p)}
                >
                  <circle cx={pos.x} cy={pos.y} r={21} fill="transparent" />
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSel ? 14 : 11}
                    fill={isSel ? "var(--btn-primary-bg)" : "var(--bg-card)"}
                    stroke={isSel ? "var(--accent-gold)" : "var(--accent-cyan)"}
                    strokeWidth={isSel ? 2.2 : 1.3}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4.5}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="bold"
                    fill={isSel ? "var(--btn-primary-text)" : "var(--text-main)"}
                  >
                    {p.symbol}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-[11px] text-[var(--text-muted)] mt-1 text-center">
            點擊星盤上任一行星符號，或點下方快捷列即時查看星座、宮位與白話特質
          </p>
          {/* Mobile Horizontal Planet Quick-Tap Rail */}
          <div className="flex lg:hidden items-center gap-1.5 w-full overflow-x-auto pt-2.5 pb-0.5 no-scrollbar snap-x">
            {chart.planets.map((p) => {
              const active = selectedPlanet.key === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedPlanet(p)}
                  className={`snap-start shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer active:scale-95 ${
                    active
                      ? "btn-imperial border-transparent"
                      : "surface-elevated border-[var(--border-subtle)] text-[var(--text-main)]"
                  }`}
                >
                  {p.symbol} {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Planet Detail + Planet List */}
        <div className="lg:col-span-6 space-y-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-cyan)]/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl text-[var(--accent-gold)]">{selectedPlanet.symbol}</span>
                <div>
                  <div className="font-bold text-base">
                    {selectedPlanet.name}落【{selectedPlanet.sign} {selectedPlanet.degreeInSign}°】
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    第 {selectedPlanet.house} 宮 · {selectedPlanet.signElement}象能量
                  </div>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] font-bold">
                {selectedPlanet.signSymbol} {selectedPlanet.sign}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">
              <strong className="text-[var(--accent-gold)]">行星掌管：</strong>
              {selectedPlanet.plainMeaning}
            </p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              <strong>宮位場景：</strong>
              {ASTRO_HOUSES_DB[selectedPlanet.house]?.domain || HOUSE_MEANINGS[selectedPlanet.house]}
              {ASTRO_HOUSES_DB[selectedPlanet.house]?.practicalNote && (
                <span className="block mt-1 opacity-90">
                  ▸ {ASTRO_HOUSES_DB[selectedPlanet.house].practicalNote}
                </span>
              )}
            </p>
            {ASTRO_SIGNS_DB[selectedPlanet.sign] && (
              <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="surface-elevated rounded-lg px-2.5 py-1.5">
                  <strong className="tone-jade">✦ {selectedPlanet.sign}優勢（{ASTRO_SIGNS_DB[selectedPlanet.sign].modality}・守護星{ASTRO_SIGNS_DB[selectedPlanet.sign].ruler}）：</strong>
                  {ASTRO_SIGNS_DB[selectedPlanet.sign].strength}
                </div>
                <div className="surface-elevated rounded-lg px-2.5 py-1.5">
                  <strong className="tone-cinnabar">▸ 盲點提醒：</strong>
                  {ASTRO_SIGNS_DB[selectedPlanet.sign].blindSpot}
                </div>
              </div>
            )}
          </div>

          {/* All 11 Planetary Chips */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-[var(--text-muted)]">十大行星與北交點落位（點擊切換詳解）</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {chart.planets.map((p) => {
                const active = selectedPlanet.key === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setSelectedPlanet(p)}
                    className={`text-left px-2.5 py-2 rounded-xl text-xs transition-all cursor-pointer border ${
                      active
                        ? "bg-[var(--accent-gold)]/15 border-[var(--accent-gold)]"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>
                        {p.symbol} {p.name}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">{p.house}宮</span>
                    </div>
                    <div className="text-[11px] text-[var(--accent-gold)] mt-0.5">
                      {p.signSymbol} {p.sign} {p.degreeInSign}°
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Four Elements & Major Aspects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 space-y-3">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
            占星四元素能量平衡
          </h4>
          <div className="space-y-2.5">
            {(["火", "土", "風", "水"] as const).map((el) => {
              const pct = Math.round((chart.elementsBalance[el] / totalEl) * 100);
              return (
                <div key={el} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold">{el}象能量</span>
                    <span className="font-mono font-bold">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bar-track overflow-hidden">
                    <div className={`h-full rounded-full ${EL_COLOR[el]}`} style={{ width: `${Math.max(4, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">{chart.dominantElementNote}</p>
        </div>

        <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-3">
          <h4 className="font-bold text-sm flex items-center gap-2">
            <Star className="w-4 h-4 text-[var(--accent-cyan)]" />
            核心行星相位（容許度最精準前 8 組）
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chart.aspects.slice(0, 8).map((asp, i) => (
              <div key={i} className="surface-elevated rounded-xl p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {asp.planetA} <span className="text-[var(--accent-gold)]">{asp.type}</span> {asp.planetB}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      asp.nature === "和諧"
                        ? "pill-jade"
                        : asp.nature === "張力"
                        ? "pill-cinnabar"
                        : "pill-gold"
                    }`}
                  >
                    {asp.nature} · 誤差{asp.orb}°
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">{asp.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

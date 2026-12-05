"use client";

import React, { useMemo, useState } from "react";
import type {
  HellenisticProfection,
  NatalAspect,
  NatalChartResult,
  NatalPlanetPosition,
  VedicNakshatraInfo,
} from "@/lib/types";
import { ASTRO_HOUSES_DB, ASTRO_SIGNS_DB } from "@/lib/data/astroAndHumanDesignDB";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { Compass, Filter, Orbit, Sparkles, Star } from "lucide-react";

const ZODIAC_RING = [
  { name: "牡羊座", short: "牡羊", symbol: "♈\uFE0E", element: "火" as const, modality: "開創" as const, color: "#a62c22", tint: "rgba(166, 44, 34, 0.08)" },
  { name: "金牛座", short: "金牛", symbol: "♉\uFE0E", element: "土" as const, modality: "固定" as const, color: "#8a4b16", tint: "rgba(138, 75, 22, 0.08)" },
  { name: "雙子座", short: "雙子", symbol: "♊\uFE0E", element: "風" as const, modality: "變動" as const, color: "#254f7a", tint: "rgba(37, 79, 122, 0.08)" },
  { name: "巨蟹座", short: "巨蟹", symbol: "♋\uFE0E", element: "水" as const, modality: "開創" as const, color: "#1b664f", tint: "rgba(27, 102, 79, 0.08)" },
  { name: "獅子座", short: "獅子", symbol: "♌\uFE0E", element: "火" as const, modality: "固定" as const, color: "#a62c22", tint: "rgba(166, 44, 34, 0.08)" },
  { name: "處女座", short: "處女", symbol: "♍\uFE0E", element: "土" as const, modality: "變動" as const, color: "#8a4b16", tint: "rgba(138, 75, 22, 0.08)" },
  { name: "天秤座", short: "天秤", symbol: "♎\uFE0E", element: "風" as const, modality: "開創" as const, color: "#254f7a", tint: "rgba(37, 79, 122, 0.08)" },
  { name: "天蠍座", short: "天蠍", symbol: "♏\uFE0E", element: "水" as const, modality: "固定" as const, color: "#1b664f", tint: "rgba(27, 102, 79, 0.08)" },
  { name: "射手座", short: "射手", symbol: "♐\uFE0E", element: "火" as const, modality: "變動" as const, color: "#a62c22", tint: "rgba(166, 44, 34, 0.08)" },
  { name: "摩羯座", short: "摩羯", symbol: "♑\uFE0E", element: "土" as const, modality: "開創" as const, color: "#8a4b16", tint: "rgba(138, 75, 22, 0.08)" },
  { name: "水瓶座", short: "水瓶", symbol: "♒\uFE0E", element: "風" as const, modality: "固定" as const, color: "#254f7a", tint: "rgba(37, 79, 122, 0.08)" },
  { name: "雙魚座", short: "雙魚", symbol: "♓\uFE0E", element: "水" as const, modality: "變動" as const, color: "#1b664f", tint: "rgba(27, 102, 79, 0.08)" },
];

const EL_BAR: Record<"火" | "土" | "風" | "水", string> = {
  火: "bg-[#a62c22]",
  土: "bg-[#8a4b16]",
  風: "bg-[#254f7a]",
  水: "bg-[#1b664f]",
};

const EL_PILL: Record<"火" | "土" | "風" | "水", string> = {
  火: "pill-cinnabar",
  土: "pill-ochre",
  風: "pill-indigo",
  水: "pill-jade",
};

type AspectFilter = "all" | "focused" | "harmony" | "tension";

function describeArcSector(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startRad: number,
  endRad: number
) {
  const x1 = cx + rOuter * Math.cos(startRad);
  const y1 = cy - rOuter * Math.sin(startRad);
  const x2 = cx + rOuter * Math.cos(endRad);
  const y2 = cy - rOuter * Math.sin(endRad);
  const x3 = cx + rInner * Math.cos(endRad);
  const y3 = cy - rInner * Math.sin(endRad);
  const x4 = cx + rInner * Math.cos(startRad);
  const y4 = cy - rInner * Math.sin(startRad);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 0 1 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

export function NatalChartPanel({
  chart,
  annualProfection,
  vedicNakshatra,
}: {
  chart: NatalChartResult;
  annualProfection?: HellenisticProfection;
  vedicNakshatra?: VedicNakshatraInfo;
}) {
  const [selectedPlanet, setSelectedPlanet] = useState<NatalPlanetPosition>(chart.planets[0]);
  const [aspectFilter, setAspectFilter] = useState<AspectFilter>("all");
  const [focusedAspectIdx, setFocusedAspectIdx] = useState<number | null>(null);

  // Astrolabe Wheel Geometry (460 x 460)
  const size = 460;
  const cx = size / 2;
  const cy = size / 2;
  const rCompass = 216;
  const rOuter = 204;
  const rTick = 196;
  const rSignInner = 166;
  const rHouseInner = 146;
  const rAspect = 86;

  // Ascendant sits at traditional 9-o'clock (180° SVG) horizon; zodiac runs counter-clockwise (increasing SVG angle)
  const ascSignIdx = Math.max(
    0,
    ZODIAC_RING.findIndex((z) => chart.ascendantSign.startsWith(z.short))
  );
  const ascTotalDeg = ascSignIdx * 30 + chart.ascendantDegree;
  const mcSignIdx = Math.max(
    0,
    ZODIAC_RING.findIndex((z) => chart.midheavenSign.startsWith(z.short))
  );
  const mcTotalDeg = mcSignIdx * 30 + chart.midheavenDegree;

  const toSvgRad = (eclLon: number) => {
    const rel = 180 + (eclLon - ascTotalDeg);
    return (rel * Math.PI) / 180;
  };
  const polar = (r: number, eclLon: number) => {
    const rad = toSvgRad(eclLon);
    return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
  };

  // Anti-collision radial/angular placement for clustered planets
  const placedPlanets = useMemo(() => {
    const sorted = [...chart.planets].sort((a, b) => a.longitude - b.longitude);
    const lanes: { lon: number; lane: number }[] = [];
    const laneMap = new Map<string, { displayLon: number; r: number }>();

    for (const p of sorted) {
      let chosenLane = 0;
      for (let l = 0; l < 3; l++) {
        const clash = lanes.some(
          (prev) =>
            prev.lane === l &&
            Math.min(Math.abs(prev.lon - p.longitude), 360 - Math.abs(prev.lon - p.longitude)) < 14
        );
        if (!clash) {
          chosenLane = l;
          break;
        }
        chosenLane = l;
      }
      lanes.push({ lon: p.longitude, lane: chosenLane });
      const radiusByLane = [125, 105, 136][chosenLane] ?? 125;
      laneMap.set(p.key, { displayLon: p.longitude, r: radiusByLane });
    }

    return chart.planets.map((p) => {
      const cfg = laneMap.get(p.key) || { displayLon: p.longitude, r: 125 };
      return {
        planet: p,
        r: cfg.r,
        pos: polar(cfg.r, cfg.displayLon),
        rimPos: polar(rHouseInner, p.longitude),
        aspectPos: polar(rAspect, p.longitude),
      };
    });
  }, [chart.planets, ascTotalDeg]);

  const planetDisplayMap = useMemo(() => {
    const m = new Map<string, (typeof placedPlanets)[number]>();
    for (const item of placedPlanets) {
      m.set(`${item.planet.symbol}${item.planet.name}`, item);
      m.set(item.planet.key, item);
    }
    return m;
  }, [placedPlanets]);

  const selectedLabel = `${selectedPlanet.symbol}${selectedPlanet.name}`;

  const visibleAspects = useMemo(() => {
    const base = chart.aspects.slice(0, 12);
    return base.filter((asp) => {
      if (aspectFilter === "harmony") return asp.nature === "和諧";
      if (aspectFilter === "tension") return asp.nature === "張力";
      if (aspectFilter === "focused")
        return asp.planetA === selectedLabel || asp.planetB === selectedLabel;
      return true;
    });
  }, [chart.aspects, aspectFilter, selectedLabel]);

  const selectedPlanetAspects = useMemo(() => {
    return chart.aspects.filter(
      (asp) => asp.planetA === selectedLabel || asp.planetB === selectedLabel
    );
  }, [chart.aspects, selectedLabel]);

  const totalEl = Object.values(chart.elementsBalance).reduce((a, b) => a + b, 0) || 1;

  // Compute Modality Balance (開創 / 固定 / 變動) from planets
  const modalityBalance = useMemo(() => {
    const counts = { 開創: 0, 固定: 0, 變動: 0 };
    for (const p of chart.planets) {
      const signInfo = ASTRO_SIGNS_DB[p.sign];
      if (signInfo) counts[signInfo.modality] += 1;
    }
    const tot = counts.開創 + counts.固定 + counts.變動 || 1;
    return {
      開創: Math.round((counts.開創 / tot) * 100),
      固定: Math.round((counts.固定 / tot) * 100),
      變動: Math.round((counts.變動 / tot) * 100),
    };
  }, [chart.planets]);

  const mcPos = polar(rOuter + 10, mcTotalDeg);
  const icPos = polar(rOuter + 10, (mcTotalDeg + 180) % 360);
  const mcInner = polar(rAspect, mcTotalDeg);
  const icInner = polar(rAspect, (mcTotalDeg + 180) % 360);

  const isSelectedRetro = selectedPlanet.name.includes("℞");

  return (
    <div className="space-y-5">
      <InfoExplainer
        title="天文儀級「西洋本命星盤（NASA 真黃道星曆實算）」導覽"
        summary="點擊圓盤上任一行星，中央相位線會即時高亮與該行星相連的流光幾何相位（松綠＝和諧順流、硃砂＝突破張力、泥金＝合相強化）。"
        details={[
          "星盤採用 astronomy-engine 實算出生瞬間十大行星、真北交點（☊）與逆行狀態（℞），並精準錨定上升點（ASC，9 點鐘地平線）與天頂（MC，事業最高點）。",
          "外圈為 360° 黃道十二星座刻度環、中圈為古典整宮制 1–12 宮位環、內圈為行星與相位幾何弦線；可用濾鏡切換「僅看聚焦行星／和諧／張力」相位。",
          "四元素（火土風水）代表你的驅動力，三模式（開創／固定／變動）代表你推動事情與面對變化的節奏。",
        ]}
      />

      {/* Big Four Angles Summary Banner */}
      <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
            <Orbit className="w-5 h-5 tone-indigo" />
            西洋本命星盤 · Celestial Astrolabe
          </h3>
          <span className="text-[11px] px-2.5 py-1 rounded-full glass-pill font-semibold">
            VSOP87 / 真黃道交角 · 整宮制 12 宮
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          {[
            { label: "☉ 太陽 Sun", val: chart.sunSign, sub: "核心目標與人生意志", tone: "tone-cinnabar" },
            { label: "☽ 月亮 Moon", val: chart.moonSign, sub: "內在情緒與安全感", tone: "tone-indigo" },
            { label: "ASC 上升點", val: `${chart.ascendantSign} ${chart.ascendantDegree}°`, sub: "外在氣場與一宮起點", tone: "tone-gold" },
            { label: "MC 天頂", val: `${chart.midheavenSign} ${chart.midheavenDegree}°`, sub: "事業天花板與名聲", tone: "tone-jade" },
          ].map((b, i) => (
            <div
              key={b.label}
              className={`surface-elevated rounded-xl p-2.5 sm:p-3 space-y-0.5 card-interactive animate-scroll-reveal stagger-${i + 1}`}
            >
              <div className="text-[10px] text-[var(--text-muted)] tracking-wider font-semibold">{b.label}</div>
              <div className={`text-sm sm:text-base font-serif-editorial font-extrabold ${b.tone}`}>{b.val}</div>
              <div className="text-[10.5px] text-[var(--text-muted)] truncate">{b.sub}</div>
            </div>
          ))}
        </div>

        <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl p-3.5 border-l-3 border-[var(--accent-cyan)]">
          {chart.bigThreeSummary}
        </p>
      </div>

      {/* Main Astrolabe Wheel + Focused Planet & Aspect Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Classical Astrolabe SVG Wheel */}
        <div className="lg:col-span-6 surface-card rounded-2xl p-3 sm:p-4 flex flex-col items-center space-y-3">
          {/* Aspect Filter Controls */}
          <div className="w-full flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <span className="text-[var(--text-muted)] font-semibold flex items-center gap-1">
              <Filter className="w-3 h-3 tone-gold" />
              相位濾鏡
            </span>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["all", "全部"],
                  ["focused", `聚焦${selectedPlanet.name.replace("℞", "")}`],
                  ["harmony", "和諧"],
                  ["tension", "張力"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setAspectFilter(k);
                    setFocusedAspectIdx(null);
                  }}
                  className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                    aspectFilter === k
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[420px] h-auto select-none"
            role="img"
            aria-label="西洋本命星盤天文儀圓盤"
          >
            <defs>
              <radialGradient id="astroCenterGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.14" />
                <stop offset="70%" stopColor="var(--accent-cyan)" stopOpacity="0.04" />
                <stop offset="100%" stopColor="var(--bg-card)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Slow-Rotating Outer Astrolabe Compass Ring */}
            <g className="astro-compass-spin">
              <circle
                cx={cx}
                cy={cy}
                r={rCompass}
                fill="none"
                stroke="var(--accent-gold)"
                strokeWidth="0.9"
                strokeOpacity="0.35"
                strokeDasharray="2 7"
              />
            </g>

            {/* Subtle Center Celestial Glow */}
            <circle cx={cx} cy={cy} r={rAspect} fill="url(#astroCenterGlow)" />

            {/* 12 Colored Zodiac Sign Arc Sectors */}
            {ZODIAC_RING.map((sign, i) => {
              const startLon = i * 30;
              const endLon = startLon + 30;
              const midLon = startLon + 15;
              const d = describeArcSector(
                cx,
                cy,
                rSignInner,
                rOuter,
                toSvgRad(startLon),
                toSvgRad(endLon)
              );
              const symPos = polar(rSignInner + 21, midLon);
              const txtPos = polar(rSignInner + 8.5, midLon);
              const isSelectedSign = selectedPlanet.sign === sign.name;
              const pHouseLine1 = polar(rAspect, startLon);
              const pHouseLine2 = polar(rOuter, startLon);

              // Whole-sign house number (1..12)
              const houseNum = ((i - ascSignIdx + 12) % 12) + 1;
              const housePos = polar((rSignInner + rHouseInner) / 2, midLon);

              return (
                <g key={sign.name}>
                  <path
                    d={d}
                    fill={sign.tint}
                    fillOpacity={isSelectedSign ? 2.1 : 1}
                    stroke={isSelectedSign ? sign.color : "var(--border-subtle)"}
                    strokeWidth={isSelectedSign ? 1.4 : 0.8}
                  />
                  <line
                    x1={pHouseLine1.x}
                    y1={pHouseLine1.y}
                    x2={pHouseLine2.x}
                    y2={pHouseLine2.y}
                    stroke="var(--border-subtle)"
                    strokeWidth="0.8"
                    strokeOpacity={0.7}
                  />
                  {/* Zodiac Symbol */}
                  <text
                    x={symPos.x}
                    y={symPos.y + 4.5}
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight="bold"
                    fill={sign.color}
                  >
                    {sign.symbol}
                  </text>
                  {/* Zodiac Chinese Short Name */}
                  <text
                    x={txtPos.x}
                    y={txtPos.y + 3}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontWeight="600"
                    fill="var(--text-muted)"
                  >
                    {sign.short}
                  </text>
                  {/* Whole-Sign House Number */}
                  <text
                    x={housePos.x}
                    y={housePos.y + 3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight={houseNum === 1 || houseNum === 10 ? "bold" : "600"}
                    fill={
                      houseNum === 1 || houseNum === 10
                        ? "var(--accent-cinnabar)"
                        : "var(--text-muted)"
                    }
                  >
                    {houseNum}
                  </text>
                </g>
              );
            })}

            {/* Precision 5-Degree Engraved Brass Ruler Ticks */}
            {Array.from({ length: 72 }, (_, idx) => {
              const deg = idx * 5;
              const isMajor = deg % 15 === 0;
              const p1 = polar(isMajor ? rTick - 2 : rTick + 2, deg);
              const p2 = polar(rOuter, deg);
              return (
                <line
                  key={`tick-${deg}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="var(--border-strong)"
                  strokeWidth={isMajor ? 1.1 : 0.6}
                  strokeOpacity={isMajor ? 0.65 : 0.35}
                />
              );
            })}

            {/* Concentric Structural Brass Rings */}
            <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="var(--border-strong)" strokeWidth="1.6" />
            <circle cx={cx} cy={cy} r={rSignInner} fill="none" stroke="var(--border-strong)" strokeWidth="1.1" />
            <circle cx={cx} cy={cy} r={rHouseInner} fill="none" stroke="var(--border-subtle)" strokeWidth="1" />
            <circle cx={cx} cy={cy} r={rAspect} fill="none" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />

            {/* ASC–DSC Horizon Axis (9 o'clock to 3 o'clock) */}
            <line
              x1={cx - rOuter - 12}
              y1={cy}
              x2={cx + rOuter + 12}
              y2={cy}
              stroke="var(--accent-cinnabar)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity={0.7}
            />
            <rect x={4} y={cy - 9} width={28} height={17} rx={4} fill="var(--accent-cinnabar)" />
            <text x={18} y={cy + 3} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#fdf8ee">
              ASC
            </text>
            <rect x={size - 32} y={cy - 9} width={28} height={17} rx={4} fill="var(--bg-card)" stroke="var(--border-strong)" strokeWidth="1" />
            <text x={size - 18} y={cy + 3} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="var(--text-muted)">
              DSC
            </text>

            {/* MC–IC Meridian Axis */}
            <line
              x1={mcInner.x}
              y1={mcInner.y}
              x2={mcPos.x}
              y2={mcPos.y}
              stroke="var(--accent-gold)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity={0.75}
            />
            <line
              x1={icInner.x}
              y1={icInner.y}
              x2={icPos.x}
              y2={icPos.y}
              stroke="var(--accent-gold)"
              strokeWidth="0.9"
              strokeDasharray="2 4"
              opacity={0.45}
            />
            <text
              x={mcPos.x}
              y={mcPos.y + 3}
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
              fill="var(--accent-gold)"
            >
              MC
            </text>

            {/* Aspect Chords with Interactive Highlighting & Flow Animation */}
            {visibleAspects.map((asp, idx) => {
              const itemA = planetDisplayMap.get(asp.planetA);
              const itemB = planetDisplayMap.get(asp.planetB);
              if (!itemA || !itemB) return null;

              const involvesSelected =
                asp.planetA === selectedLabel || asp.planetB === selectedLabel;
              const isExplicitAspect = focusedAspectIdx === idx;
              const isEmphasized = isExplicitAspect || involvesSelected;

              const stroke =
                asp.nature === "和諧" ? "#1b664f" : asp.nature === "張力" ? "#a62c22" : "#8c5a14";

              return (
                <line
                  key={`${asp.planetA}-${asp.planetB}-${idx}`}
                  x1={itemA.aspectPos.x}
                  y1={itemA.aspectPos.y}
                  x2={itemB.aspectPos.x}
                  y2={itemB.aspectPos.y}
                  stroke={stroke}
                  strokeWidth={isExplicitAspect ? 2.6 : involvesSelected ? 1.9 : 1}
                  strokeOpacity={
                    focusedAspectIdx !== null
                      ? isExplicitAspect
                        ? 0.95
                        : 0.14
                      : involvesSelected
                      ? 0.88
                      : 0.24
                  }
                  className={isEmphasized ? "aspect-flow" : undefined}
                />
              );
            })}

            {/* Plotted Planets with Exact Rim Leader Lines + Retrograde Badges + Halo */}
            {placedPlanets.map(({ planet: p, pos, rimPos }) => {
              const isSel = selectedPlanet.key === p.key;
              const isRetro = p.name.includes("℞");
              const isConnected = selectedPlanetAspects.some(
                (asp) =>
                  (asp.planetA === selectedLabel && asp.planetB === `${p.symbol}${p.name}`) ||
                  (asp.planetB === selectedLabel && asp.planetA === `${p.symbol}${p.name}`)
              );

              return (
                <g
                  key={p.key}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedPlanet(p);
                    setFocusedAspectIdx(null);
                  }}
                >
                  {/* Exact Ecliptic Degree Pointer Tick */}
                  <line
                    x1={rimPos.x}
                    y1={rimPos.y}
                    x2={pos.x}
                    y2={pos.y}
                    stroke={isSel ? "var(--accent-cinnabar)" : "var(--border-strong)"}
                    strokeWidth={isSel ? 1.4 : 0.7}
                    strokeOpacity={isSel ? 0.9 : 0.45}
                  />
                  <circle
                    cx={rimPos.x}
                    cy={rimPos.y}
                    r={isSel ? 2.8 : 1.7}
                    fill={isSel ? "var(--accent-cinnabar)" : "var(--accent-gold)"}
                  />

                  {/* Enlarged Invisible Touch Target for Mobile Thumbs */}
                  <circle cx={pos.x} cy={pos.y} r={22} fill="transparent" />

                  {/* Breathing Halo on Selected Planet */}
                  {isSel && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={19}
                      fill="var(--accent-cinnabar)"
                      className="wuxing-xi-halo"
                    />
                  )}

                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSel ? 14 : 11.5}
                    fill={
                      isSel
                        ? "var(--btn-primary-bg)"
                        : isConnected
                        ? "var(--accent-gold-bg)"
                        : "var(--bg-card)"
                    }
                    stroke={
                      isSel
                        ? "var(--accent-gold)"
                        : isConnected
                        ? "var(--accent-gold)"
                        : "var(--accent-cyan)"
                    }
                    strokeWidth={isSel ? 2.4 : isConnected ? 1.8 : 1.2}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4.5}
                    textAnchor="middle"
                    fontSize={isSel ? "13" : "11.5"}
                    fontWeight="bold"
                    fill={isSel ? "var(--btn-primary-text)" : "var(--text-main)"}
                  >
                    {p.symbol}
                  </text>

                  {/* Tiny Retrograde Badge */}
                  {isRetro && (
                    <text
                      x={pos.x + 11}
                      y={pos.y - 7}
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="bold"
                      fill="var(--accent-cinnabar)"
                    >
                      ℞
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Compact Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10.5px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-[#1b664f] inline-block" />
              和諧拱／六分
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-[#a62c22] inline-block" />
              張力刑／沖
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-[#8c5a14] inline-block" />
              合相融合
            </span>
            <span className="tone-cinnabar font-bold">℞ 本命逆行</span>
          </div>

          {/* Mobile Horizontal Planet Quick-Tap Rail */}
          <div className="flex lg:hidden items-center gap-1.5 w-full overflow-x-auto pt-1 pb-0.5 no-scrollbar snap-x">
            {chart.planets.map((p) => {
              const active = selectedPlanet.key === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setSelectedPlanet(p);
                    setFocusedAspectIdx(null);
                  }}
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

        {/* Right: Focused Planet Deep Inspector + Planetary Placement Matrix */}
        <div className="lg:col-span-6 space-y-4">
          <div
            key={selectedPlanet.key}
            className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-cyan)]/50 space-y-3 animate-scroll-reveal"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-11 h-11 rounded-xl surface-elevated border border-[var(--border-strong)] flex items-center justify-center text-2xl tone-cinnabar shrink-0">
                  {selectedPlanet.symbol}
                </span>
                <div>
                  <div className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-1.5 flex-wrap">
                    <span>
                      {selectedPlanet.name.replace("℞", "")}落【{selectedPlanet.sign} {selectedPlanet.degreeInSign}°】
                    </span>
                    {isSelectedRetro && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded pill-cinnabar font-bold">
                        ℞ 逆行內化
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    第 {selectedPlanet.house} 宮（{ASTRO_HOUSES_DB[selectedPlanet.house]?.axis || "生命宮位"}）· {selectedPlanet.signElement}象能量
                  </div>
                </div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold shrink-0 ${EL_PILL[selectedPlanet.signElement]}`}>
                {selectedPlanet.signSymbol} {selectedPlanet.sign}
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed">
              <strong className="tone-gold">行星掌管：</strong>
              {selectedPlanet.plainMeaning}
            </p>

            <div className="text-xs text-[var(--text-muted)] leading-relaxed surface-elevated rounded-xl p-3">
              <strong className="text-[var(--text-main)]">第 {selectedPlanet.house} 宮場景：</strong>
              {ASTRO_HOUSES_DB[selectedPlanet.house]?.domain}
              {ASTRO_HOUSES_DB[selectedPlanet.house]?.practicalNote && (
                <span className="block mt-1 opacity-90">
                  ▸ {ASTRO_HOUSES_DB[selectedPlanet.house].practicalNote}
                </span>
              )}
            </div>

            {ASTRO_SIGNS_DB[selectedPlanet.sign] && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="surface-elevated rounded-lg px-2.5 py-2">
                  <strong className="tone-jade">
                    ✦ {selectedPlanet.sign}天賦（{ASTRO_SIGNS_DB[selectedPlanet.sign].modality}・守護星{ASTRO_SIGNS_DB[selectedPlanet.sign].ruler}）：
                  </strong>
                  {ASTRO_SIGNS_DB[selectedPlanet.sign].strength}
                </div>
                <div className="surface-elevated rounded-lg px-2.5 py-2">
                  <strong className="tone-cinnabar">▸ 盲點提醒：</strong>
                  {ASTRO_SIGNS_DB[selectedPlanet.sign].blindSpot}
                </div>
              </div>
            )}

            {/* Live Connected Aspects for Selected Planet */}
            {selectedPlanetAspects.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                <div className="text-[11px] font-bold tone-gold">
                  與【{selectedPlanet.name}】相連的相位（{selectedPlanetAspects.length} 組）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedPlanetAspects.map((asp, i) => (
                    <span
                      key={i}
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-semibold ${
                        asp.nature === "和諧"
                          ? "pill-jade"
                          : asp.nature === "張力"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {asp.planetA} {asp.type} {asp.planetB}（{asp.orb}°）
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* All 11 Planetary Chips */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-[var(--text-muted)]">
              十大行星與真北交點落位（點擊切換天文儀焦點）
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {chart.planets.map((p) => {
                const active = selectedPlanet.key === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setSelectedPlanet(p);
                      setFocusedAspectIdx(null);
                    }}
                    className={`text-left px-2.5 py-2 rounded-xl text-xs transition-all cursor-pointer border active:scale-95 ${
                      active
                        ? "bg-[var(--accent-cinnabar-bg)] border-[var(--accent-cinnabar)] shadow-xs"
                        : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between gap-1">
                      <span className="truncate">
                        {p.symbol} {p.name}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0">{p.house}宮</span>
                    </div>
                    <div className="text-[11px] tone-gold mt-0.5 flex items-center justify-between">
                      <span>
                        {p.signSymbol} {p.sign.replace("座", "")} {p.degreeInSign}°
                      </span>
                      <span className="text-[9.5px] opacity-80">{p.signElement}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Four Elements + Three Modalities & Interactive Major Aspects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 tone-gold" />
            占星四元素 × 三模式能量分佈
          </h4>

          <div className="space-y-2.5">
            {(["火", "土", "風", "水"] as const).map((el, idx) => {
              const pct = Math.round((chart.elementsBalance[el] / totalEl) * 100);
              return (
                <div key={el} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold">{el}象能量</span>
                    <span className="font-mono font-bold">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bar-track overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-bar-reveal stagger-${idx + 1} ${EL_BAR[el]}`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Three Modalities Strip */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <div className="text-xs font-bold flex items-center gap-1.5 text-[var(--text-muted)]">
              <Compass className="w-3.5 h-3.5 tone-indigo" />
              三模式行動節奏（開創・固定・變動）
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {(
                [
                  ["開創", modalityBalance.開創, "啟動破局"],
                  ["固定", modalityBalance.固定, "深耕堅守"],
                  ["變動", modalityBalance.變動, "靈活轉向"],
                ] as const
              ).map(([m, pct, desc]) => (
                <div key={m} className="surface-elevated rounded-xl p-2">
                  <div className="text-[11px] font-bold tone-gold">{m}星座</div>
                  <div className="text-sm font-mono font-extrabold">{pct}%</div>
                  <div className="text-[10px] text-[var(--text-muted)]">{desc}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">{chart.dominantElementNote}</p>
        </div>

        <div className="lg:col-span-7 surface-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
              <Star className="w-4 h-4 tone-indigo" />
              核心行星相位（點擊卡片即時高亮圓盤弦線）
            </h4>
            <span className="text-[11px] text-[var(--text-muted)]">依容許度精準度排序</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chart.aspects.slice(0, 10).map((asp: NatalAspect, i: number) => {
              const isHighlighted = focusedAspectIdx === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setAspectFilter("all");
                    setFocusedAspectIdx(isHighlighted ? null : i);
                    const pA = chart.planets.find((p) => `${p.symbol}${p.name}` === asp.planetA);
                    if (pA) setSelectedPlanet(pA);
                  }}
                  className={`text-left rounded-xl p-3 text-xs space-y-1 transition-all cursor-pointer border active:scale-[0.99] ${
                    isHighlighted
                      ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                      : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {asp.planetA} <span className="tone-gold">{asp.type}</span> {asp.planetB}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                        asp.nature === "和諧"
                          ? "pill-jade"
                          : asp.nature === "張力"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {asp.nature} · {asp.orb}°
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{asp.note}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Classical Hellenistic Annual Profections & Vedic 27 Nakshatra (Lahiri Sidereal) */}
      {(annualProfection || vedicNakshatra) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {annualProfection && (
            <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 tone-gold" />
                  古典希臘歲運推進法 · Annual Profections
                </h4>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                  第 {annualProfection.activatedHouse} 宮主年
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg surface-elevated font-semibold">
                  實歲 {annualProfection.age} 歲
                </span>
                <span className="px-2.5 py-1 rounded-lg pill-gold font-bold">
                  啟動星座：{annualProfection.profectedSign}
                </span>
                <span className="px-2.5 py-1 rounded-lg pill-indigo font-bold">
                  年度主星：{annualProfection.timeLord}
                </span>
              </div>
              <div className="text-sm font-serif-editorial font-bold tone-cinnabar">
                年度主軸：{annualProfection.theme}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl p-3 text-[var(--text-main)]/92">
                {annualProfection.plainGuide}
              </p>
            </div>
          )}

          {vedicNakshatra && (
            <div className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-1.5">
                  <Orbit className="w-4 h-4 tone-indigo" />
                  印度占星 27 月宿 · Vedic Nakshatra
                </h4>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                  Lahiri 恆星歲差
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg pill-gold font-bold">
                  第 {vedicNakshatra.index} 宿・{vedicNakshatra.nameZh} ({vedicNakshatra.nameEn})
                </span>
                <span className="px-2.5 py-1 rounded-lg surface-elevated font-mono font-semibold">
                  第 {vedicNakshatra.pada} 區 · {vedicNakshatra.siderealMoonDeg}°
                </span>
                <span className="px-2.5 py-1 rounded-lg pill-jade font-bold">
                  主宰星：{vedicNakshatra.ruler}
                </span>
              </div>
              <div className="text-sm font-serif-editorial font-bold tone-indigo">
                靈魂潛能與天賦底色
              </div>
              <p className="text-xs sm:text-sm leading-relaxed surface-elevated rounded-xl p-3 text-[var(--text-main)]/92">
                {vedicNakshatra.gift}（印度古占以「恆星黃道月亮落宿」觀察一個人的內心本能、潛意識情緒與人際磁場，與西洋回歸黃道星盤形成跨維度互補。）
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

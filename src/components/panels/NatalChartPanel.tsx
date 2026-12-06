"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type {
  HellenisticProfection,
  NatalAspect,
  NatalChartResult,
  NatalPlanetPosition,
  VedicNakshatraInfo,
} from "@/lib/types";
import { ASTRO_HOUSES_DB, ASTRO_SIGNS_DB } from "@/lib/data/astroAndHumanDesignDB";
import { analyzeAstroClassics } from "@/lib/data/astroClassicsCanonDB";
import { evaluateClassicalAstroDignities } from "@/lib/data/astroDignitySectDB";
import { calculateVimshottariTimeline } from "@/lib/data/vedicDasha9DB";
import {
  buildAstroDeepAnalysis,
  findPairAspect,
  PLANET_SYMBOL,
  PLANET_ZH_NAME,
} from "@/lib/engines/astroDeepAnalysisEngine";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { MotionStaggerGrid, MotionStaggerItem } from "@/components/common/MotionPrimitives";
import {
  Award,
  Clock,
  Compass,
  Filter,
  Grid3X3,
  Layers,
  Moon,
  Orbit,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";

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
type AstroDeskTab = "commentary" | "dignities" | "patterns" | "lots_firdaria" | "timing";

const ASPECT_SHORT_GLYPH: Record<NatalAspect["type"], { glyph: string; tone: string }> = {
  合相: { glyph: "☌", tone: "tone-gold" },
  六分相: { glyph: "⚹", tone: "tone-jade" },
  四分刑: { glyph: "□", tone: "tone-cinnabar" },
  三分拱: { glyph: "△", tone: "tone-jade" },
  二分沖: { glyph: "☍", tone: "tone-cinnabar" },
};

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
  const [deskTab, setDeskTab] = useState<AstroDeskTab>("commentary");
  const [showLotsOnWheel, setShowLotsOnWheel] = useState(true);

  const deep = useMemo(
    () => buildAstroDeepAnalysis(chart, annualProfection?.age ?? 30),
    [chart, annualProfection?.age]
  );
  const selectedDignity = deep.dignityMap[selectedPlanet.key];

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
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold inline-flex items-center gap-1">
              {deep.sect.type === "diurnal" ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              {deep.sect.type === "diurnal" ? "日生盤 Diurnal" : "夜生盤 Nocturnal"}
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-semibold">
              {deep.lunarPhase.name.split("（")[0]} · {deep.lunarPhase.archetype}
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full glass-pill font-semibold">
              命主 {deep.chartRuler.planetName}（{deep.chartRuler.house}宮・{deep.chartRuler.dignityTag}）
            </span>
          </div>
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

        <p className="editorial-callout callout-indigo text-xs sm:text-sm leading-relaxed">
          <strong className="tone-gold mr-1.5">【{deep.masterCommentary.archetypeHeadline}】</strong>
          {chart.bigThreeSummary}
        </p>

        {/* Live NASA VSOP87 Outer-Planet Transits vs Natal Chart */}
        {chart.liveTransits && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="section-kicker tone-indigo">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)]" />
                即時 NASA 天象行運過境（{chart.liveTransits.computedDate} 外行星 × 本命盤）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {chart.liveTransits.skyPositions.map((sp) => (
                  <span key={sp.key} className="tag-slip text-[10px] font-mono">
                    {sp.label.replace("行運", "")} {sp.sign.slice(0, 2)} {sp.degree}° · 第{sp.house}宮
                  </span>
                ))}
              </div>
            </div>

            {chart.liveTransits.activeAspects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {chart.liveTransits.activeAspects.slice(0, 3).map((hit, idx) => (
                  <div
                    key={`${hit.transitPlanet}-${hit.natalPlanet}-${idx}`}
                    className={`editorial-callout space-y-1 ${
                      hit.nature === "和諧"
                        ? "callout-jade"
                        : hit.nature === "張力"
                        ? "callout-cinnabar"
                        : "callout-gold"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="font-bold text-[11.5px] text-[var(--text-main)]">
                        {hit.transitPlanet} {hit.aspectType} {hit.natalPlanet}
                      </span>
                      <span
                        className={`tag-metric text-[9.5px] px-1.5 py-0 font-mono ${
                          hit.nature === "和諧"
                            ? "pill-jade"
                            : hit.nature === "張力"
                            ? "pill-cinnabar"
                            : "pill-gold"
                        }`}
                      >
                        {hit.nature} · {hit.orb}°
                      </span>
                    </div>
                    <p className="text-[11px] leading-[1.7] text-[var(--text-muted)]">{hit.advice}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11.5px] text-[var(--text-muted)] surface-elevated rounded-xl px-3.5 py-2">
                目前五大外行星與本命個人行星未形成緊密精確相位（容許度 4.5° 內），屬平穩自主推進期，以流年主星與本命格局節奏為主。
              </div>
            )}
          </div>
        )}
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
            <div className="flex flex-wrap gap-1 items-center">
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
              <button
                type="button"
                onClick={() => setShowLotsOnWheel((v) => !v)}
                className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer active:scale-95 border ${
                  showLotsOnWheel
                    ? "pill-gold border-[var(--accent-gold)]/50"
                    : "surface-elevated border-transparent text-[var(--text-muted)]"
                }`}
                title="於星盤標記希臘福點 ⊗ 與精神點 ⊙"
              >
                ⊗ 希臘點
              </button>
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

            {/* Optional Hellenistic Lots (Fortune ⊗ & Spirit ⊙) on Outer Rim */}
            {showLotsOnWheel &&
              deep.lots.slice(0, 2).map((lot) => {
                const lPos = polar(rHouseInner - 6, lot.longitude);
                const lRim = polar(rHouseInner, lot.longitude);
                return (
                  <g
                    key={lot.key}
                    className="cursor-pointer"
                    onClick={() => setDeskTab("lots_firdaria")}
                  >
                    <title>
                      {lot.name} · {lot.sign} {lot.degree}°（第 {lot.house} 宮）
                    </title>
                    <line
                      x1={lRim.x}
                      y1={lRim.y}
                      x2={lPos.x}
                      y2={lPos.y}
                      stroke="var(--accent-gold)"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={lPos.x}
                      cy={lPos.y}
                      r={8.5}
                      fill="var(--bg-card)"
                      stroke="var(--accent-gold)"
                      strokeWidth="1.2"
                      strokeDasharray="2 1.5"
                    />
                    <text
                      x={lPos.x}
                      y={lPos.y + 3.5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="bold"
                      fill="var(--accent-gold)"
                    >
                      {lot.symbol}
                    </text>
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
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPlanet.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-cyan)]/50 space-y-3"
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
                    {selectedDignity && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          selectedDignity.score >= 3
                            ? "pill-jade"
                            : selectedDignity.score < 0
                            ? "pill-cinnabar"
                            : "pill-gold"
                        }`}
                      >
                        {selectedDignity.statusTag} {selectedDignity.score >= 0 ? `+${selectedDignity.score}` : selectedDignity.score}
                      </span>
                    )}
                    {selectedDignity?.inJoy && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                        ✦ 行星喜樂宮
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    第 {selectedPlanet.house} 宮（{ASTRO_HOUSES_DB[selectedPlanet.house]?.axis || "生命宮位"}）· {selectedPlanet.signElement}象能量
                    {selectedDignity ? ` · ${selectedDignity.sectLabel} · 定位星：${PLANET_SYMBOL[selectedDignity.dispositor]}${PLANET_ZH_NAME[selectedDignity.dispositor]}` : ""}
                  </div>
                </div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold shrink-0 ${EL_PILL[selectedPlanet.signElement]}`}>
                {selectedPlanet.signSymbol} {selectedPlanet.sign}
              </span>
            </div>

            {selectedDignity && (
              <div className="text-[11.5px] leading-relaxed surface-elevated rounded-xl px-3 py-2 border-l-2 border-[var(--accent-gold)]">
                <strong className="tone-gold">古典尊貴判讀：</strong>
                {selectedDignity.plainComment}
              </div>
            )}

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
            </motion.div>
          </AnimatePresence>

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

      {/* 5-Tab Comprehensive Astrology Deep Analysis & Commentary Desk */}
      <section className="surface-card rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h4 className="font-serif-editorial font-bold text-base sm:text-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4 tone-gold" />
              西洋星盤全面深度分析與大師總評
            </h4>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              融合古典希臘占星（宗派・尊貴・互容・希臘點・法達星限）與現代心理占星（月相・半球重心・相位幾何格局）
            </p>
          </div>
          <span className="text-[10.5px] px-2.5 py-1 rounded-full pill-indigo font-semibold">
            五大模組分頁精讀
          </span>
        </div>

        {/* Clean 5-Tab Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs">
          {(
            [
              ["commentary", "全盤深度總評", Sparkles],
              ["dignities", "尊貴評分・互容", Award],
              ["patterns", "相位格局・矩陣", Grid3X3],
              ["lots_firdaria", "希臘點・法達星限", Clock],
              ["timing", "歲運・印度月宿", Layers],
            ] as const
          ).map(([k, lbl, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setDeskTab(k)}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                deskTab === k
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{lbl}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={deskTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {/* TAB 1: Comprehensive 4-Dimension Master Commentary + Elements / Modalities / Hemispheres */}
            {deskTab === "commentary" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-[13px]">
                  <div className="antique-frame rounded-2xl p-4 space-y-1.5">
                    <div className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      壹 · 命盤定調與核心人格架構
                    </div>
                    <p className="leading-[1.85] text-[var(--text-main)]/92">
                      {deep.masterCommentary.coreIdentity}
                    </p>
                  </div>
                  <div className="antique-frame rounded-2xl p-4 space-y-1.5">
                    <div className="font-serif-editorial font-bold text-sm tone-gold">
                      貳 · 事業變現與福點天賦賽道
                    </div>
                    <p className="leading-[1.85] text-[var(--text-main)]/92">
                      {deep.masterCommentary.careerAndWealth}
                    </p>
                  </div>
                  <div className="antique-frame rounded-2xl p-4 space-y-1.5">
                    <div className="font-serif-editorial font-bold text-sm tone-indigo">
                      參 · 內在張力與破局防禦開關
                    </div>
                    <p className="leading-[1.85] text-[var(--text-main)]/92">
                      {deep.masterCommentary.tensionAndBreakthrough}
                    </p>
                  </div>
                  <div className="antique-frame rounded-2xl p-4 space-y-1.5">
                    <div className="font-serif-editorial font-bold text-sm tone-jade">
                      肆 · 當前法達星限 × 流年運勢校準
                    </div>
                    <p className="leading-[1.85] text-[var(--text-main)]/92">
                      {deep.masterCommentary.timingGuidance}
                    </p>
                  </div>
                </div>

                {/* Elements + Modalities + Hemisphere Emphasis */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-6 surface-elevated rounded-2xl p-4 space-y-3.5">
                    <div className="font-serif-editorial font-bold text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 tone-gold" />
                      占星四元素 × 三模式能量分佈
                    </div>
                    <div className="space-y-2">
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
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      {(
                        [
                          ["開創", modalityBalance.開創, "啟動破局"],
                          ["固定", modalityBalance.固定, "深耕堅守"],
                          ["變動", modalityBalance.變動, "靈活轉向"],
                        ] as const
                      ).map(([m, pct, desc]) => (
                        <div key={m} className="surface-card rounded-xl p-2 border border-[var(--border-subtle)]">
                          <div className="text-[11px] font-bold tone-gold">{m}星座</div>
                          <div className="text-sm font-mono font-extrabold">{pct}%</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{desc}</div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">{chart.dominantElementNote}</p>
                  </div>

                  <div className="lg:col-span-6 surface-elevated rounded-2xl p-4 space-y-3.5">
                    <div className="font-serif-editorial font-bold text-sm flex items-center gap-2">
                      <Compass className="w-4 h-4 tone-indigo" />
                      晝夜宗派・本命月相・半球重心
                    </div>
                    <div className="surface-card rounded-xl p-3 space-y-1 text-xs border border-[var(--border-subtle)]">
                      <div className="font-bold tone-gold">{deep.sect.label}</div>
                      <div className="flex flex-wrap gap-1.5 text-[10.5px] py-0.5">
                        <span className="px-2 py-0.5 rounded-full pill-gold font-semibold">{deep.sect.sectLight}</span>
                        <span className="px-2 py-0.5 rounded-full pill-jade font-semibold">{deep.sect.beneficOfSect}</span>
                        <span className="px-2 py-0.5 rounded-full pill-cinnabar font-semibold">{deep.sect.maleficContrary}</span>
                      </div>
                      <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">{deep.sect.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="surface-card rounded-xl p-2.5 space-y-1 border border-[var(--border-subtle)]">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="tone-cinnabar">東半球 {deep.hemispheres.eastPct}%</span>
                          <span className="tone-indigo">西半球 {deep.hemispheres.westPct}%</span>
                        </div>
                        <div className="h-2 rounded-full bar-track overflow-hidden flex">
                          <div className="bg-[#a62c22] h-full" style={{ width: `${deep.hemispheres.eastPct}%` }} />
                          <div className="bg-[#254f7a] h-full" style={{ width: `${deep.hemispheres.westPct}%` }} />
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">自主掌舵 vs 合作借力</div>
                      </div>
                      <div className="surface-card rounded-xl p-2.5 space-y-1 border border-[var(--border-subtle)]">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="tone-gold">南半球 {deep.hemispheres.southPct}%</span>
                          <span className="tone-jade">北半球 {deep.hemispheres.northPct}%</span>
                        </div>
                        <div className="h-2 rounded-full bar-track overflow-hidden flex">
                          <div className="bg-[#8c5a14] h-full" style={{ width: `${deep.hemispheres.southPct}%` }} />
                          <div className="bg-[#1b664f] h-full" style={{ width: `${deep.hemispheres.northPct}%` }} />
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">公眾舞台 vs 底層深耕</div>
                      </div>
                    </div>
                    <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                      {deep.hemispheres.verdict}
                    </p>
                  </div>
                </div>

                {/* Classical Ptolemaic Essential Dignities (廟旺陷落) × Mutual Reception × Hellenistic Lots (福點/精神點) */}
                {(() => {
                  const classicalAudit = evaluateClassicalAstroDignities(chart);
                  return (
                    <div className="surface-elevated rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                          <Award className="w-4 h-4 tone-gold" />
                          古典七政先天尊貴度（廟旺陷落）× 希臘福點與精神點
                        </div>
                        <span className="tag-metric">{classicalAudit.sect}</span>
                      </div>

                      {/* 7 Classical Planets Dignity Strip */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {classicalAudit.dignities.map((d) => {
                          const pillCls =
                            d.tone === "jade"
                              ? "pill-jade"
                              : d.tone === "gold"
                              ? "pill-gold"
                              : d.tone === "cinnabar"
                              ? "pill-cinnabar"
                              : "pill-indigo";
                          return (
                            <div
                              key={d.key}
                              className="surface-card rounded-xl p-2.5 border border-[var(--border-subtle)] space-y-1 text-xs"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-[var(--text-main)]">
                                  {d.symbol} {d.name} · {d.sign}
                                </span>
                                <span className={`tag-slip font-bold ${pillCls}`}>
                                  {d.status.split(" ")[0]}
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                                {d.plainMeaning}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {classicalAudit.mutualReceptions.length > 0 && (
                        <div className="editorial-callout callout-jade text-xs space-y-1">
                          <strong className="tone-jade block">✦ 檢出古典「入廟互容」成格（Mutual Reception）</strong>
                          {classicalAudit.mutualReceptions.map((mr) => (
                            <p key={mr} className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                              {mr}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Hellenistic Lot of Fortune & Lot of Spirit */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {[classicalAudit.lotOfFortune, classicalAudit.lotOfSpirit].map((lot, idx) => (
                          <div
                            key={lot.nameEn}
                            className={`editorial-callout ${idx === 0 ? "callout-gold" : "callout-indigo"} space-y-1`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <strong className={idx === 0 ? "tone-gold" : "tone-indigo"}>
                                {idx === 0 ? "⊗ " : "⊙ "}
                                {lot.name}
                              </strong>
                              <span className="tag-metric">
                                {lot.sign} {lot.degreeInSign}° · 第 {lot.house} 宮
                              </span>
                            </div>
                            <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                              {lot.meaning}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 2: Classical Essential Dignities, Planetary Joys & Mutual Receptions */}
            {deskTab === "dignities" && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-gold)]">
                    <div className="font-bold tone-gold">命主星（Chart Ruler）與最終定位核心</div>
                    <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                      {deep.chartRuler.summary}
                      {deep.finalDispositor
                        ? ` 全盤最終定位星為【${deep.finalDispositor}】，掌握整張星盤的資源調度權。`
                        : " 全盤無單一入廟主星，屬於多核心分散運作、重視靈活整合的星盤結構。"}
                    </p>
                  </div>
                  <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-jade)]">
                    <div className="font-bold tone-jade">
                      古典行星互容（Mutual Reception · {deep.mutualReceptions.length} 組）
                    </div>
                    {deep.mutualReceptions.length > 0 ? (
                      <div className="space-y-1.5">
                        {deep.mutualReceptions.map((mr) => (
                          <div key={mr.label} className="text-[11.5px] leading-relaxed">
                            <span className="font-bold tone-cinnabar">{mr.label}：</span>
                            {mr.insight}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                        本命七大古典行星間無入廟互容，各行星按其定位星鏈依序運作；可優先放大下方尊貴分數為正值（+3 以上）的優勢星體。
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {deep.dignities.map((d) => {
                    const pObj = chart.planets.find((p) => p.key === d.key);
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => {
                          if (pObj) setSelectedPlanet(pObj);
                        }}
                        className="text-left surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-editorial font-bold text-sm">
                            {d.symbol} {d.name} · {d.sign.replace("座", "")}（{d.house}宮）
                          </span>
                          <span
                            className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold ${
                              d.score >= 3
                                ? "pill-jade"
                                : d.score < 0
                                ? "pill-cinnabar"
                                : "pill-gold"
                            }`}
                          >
                            {d.statusTag} {d.score >= 0 ? `+${d.score}` : d.score}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 text-[10px]">
                          <span className={`px-1.5 py-0.5 rounded font-semibold ${d.inSect ? "pill-indigo" : "surface-card text-[var(--text-muted)]"}`}>
                            {d.sectLabel}
                          </span>
                          <span className="px-1.5 py-0.5 rounded surface-card text-[var(--text-muted)]">
                            定位星：{PLANET_SYMBOL[d.dispositor]}{PLANET_ZH_NAME[d.dispositor]}
                          </span>
                          {d.inJoy && (
                            <span className="px-1.5 py-0.5 rounded pill-gold font-bold">✦ 喜樂宮</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{d.plainComment}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Aspect Patterns + Interactive Ptolemaic Aspect Matrix Grid + Aspect List */}
            {deskTab === "patterns" && (
              <div className="space-y-4 text-xs">
                {/* Detected Chart Patterns (Grand Trine, T-Square, Stellium) */}
                {deep.patterns.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {deep.patterns.map((pat, idx) => (
                      <div
                        key={idx}
                        className={`rounded-2xl p-3.5 space-y-1.5 border ${
                          pat.tone === "harmony"
                            ? "surface-elevated border-[var(--accent-jade)]/45"
                            : pat.tone === "tension"
                            ? "surface-elevated border-[var(--accent-cinnabar)]/45"
                            : "antique-frame border-[var(--accent-gold)]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-serif-editorial font-bold text-sm tone-gold">
                            ✦ {pat.type}
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {pat.planets.map((pl) => (
                              <span key={pl} className="text-[10px] px-1.5 py-0.5 rounded-full pill-indigo font-bold">
                                {pl}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="font-bold text-[var(--text-main)]">{pat.headline}</div>
                        <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">{pat.advice}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Classical Ptolemaic Triangular Aspect Matrix Grid */}
                <div className="surface-elevated rounded-2xl p-3.5 sm:p-4 space-y-2.5 overflow-x-auto">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                      <Grid3X3 className="w-4 h-4 tone-indigo" />
                      古典占星相位矩陣表（點擊相位符號即時高亮天文儀弦線）
                    </div>
                    <span className="text-[10.5px] text-[var(--text-muted)]">
                      ☌合 · △拱 · ⚹六分 · □刑 · ☍沖
                    </span>
                  </div>
                  <div className="min-w-[440px]">
                    <table className="w-full border-collapse text-center text-[11px]">
                      <tbody>
                        {chart.planets.slice(0, 10).map((rowP, rIdx) => (
                          <tr key={rowP.key}>
                            <td className="p-1 font-bold text-left whitespace-nowrap w-14 text-[var(--text-main)]">
                              {rowP.symbol} {rowP.name.replace("℞", "")}
                            </td>
                            {chart.planets.slice(0, 10).map((colP, cIdx) => {
                              if (cIdx > rIdx) {
                                return <td key={colP.key} className="p-1" />;
                              }
                              if (cIdx === rIdx) {
                                return (
                                  <td
                                    key={colP.key}
                                    className="p-1 rounded bg-[var(--accent-gold-bg)] font-bold tone-gold"
                                  >
                                    {rowP.symbol}
                                  </td>
                                );
                              }
                              const asp = findPairAspect(chart.aspects, rowP, colP);
                              const aspIdx = asp ? chart.aspects.indexOf(asp) : -1;
                              const meta = asp ? ASPECT_SHORT_GLYPH[asp.type] : null;
                              const isActive = aspIdx >= 0 && focusedAspectIdx === aspIdx;
                              return (
                                <td key={colP.key} className="p-0.5">
                                  {asp && meta ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAspectFilter("all");
                                        setFocusedAspectIdx(isActive ? null : aspIdx);
                                        setSelectedPlanet(rowP);
                                      }}
                                      title={`${asp.planetA} ${asp.type} ${asp.planetB}（容許度 ${asp.orb}°）`}
                                      className={`w-full py-1 rounded-md font-bold cursor-pointer transition-all border ${
                                        isActive
                                          ? "btn-imperial border-transparent scale-105"
                                          : "surface-card border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                                      }`}
                                    >
                                      <span className={isActive ? "" : meta.tone}>{meta.glyph}</span>
                                      <span className="block text-[8.5px] opacity-75 leading-none">{asp.orb}°</span>
                                    </button>
                                  ) : (
                                    <div className="h-7 rounded-md bg-[var(--bg-card)]/40 border border-[var(--border-subtle)]/35" />
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Clickable Aspect Detail Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {chart.aspects.slice(0, 12).map((asp: NatalAspect, i: number) => {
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
            )}

            {/* TAB 4: Hellenistic Lots (Arabic Parts) + Persian 75-Year Firdaria Timeline */}
            {deskTab === "lots_firdaria" && (
              <div className="space-y-5 text-xs">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="font-serif-editorial font-bold text-sm tone-gold">
                      希臘古典阿拉伯點（Hellenistic Lots · 依晝夜宗派自動校正公式）
                    </div>
                    <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-semibold">
                      {deep.sect.type === "diurnal" ? "日生盤公式" : "夜生盤反轉公式"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {deep.lots.map((lot) => (
                      <div key={lot.key} className="antique-frame rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-editorial font-bold text-sm tone-cinnabar">
                            {lot.symbol} {lot.name}
                          </span>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                            {lot.signSymbol} {lot.sign} {lot.degree}° · 第 {lot.house} 宮
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-[var(--text-muted)]">公式：{lot.formula}</div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">{lot.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 75-Year Firdaria Planetary Periods Timeline */}
                <div className="surface-elevated rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                        <Clock className="w-4 h-4 tone-indigo" />
                        波斯古典法達星限大運（Firdaria · 75 年行星輪值週期）
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {deep.firdaria.sectLabel}｜當前主限：
                        <strong className="tone-cinnabar">
                          {deep.firdaria.currentMajor.symbol} {deep.firdaria.currentMajor.zhName}（{deep.firdaria.currentMajor.startAge}–{deep.firdaria.currentMajor.endAge} 歲）
                        </strong>
                        {deep.firdaria.currentSub && (
                          <>
                            {" "}× 次限：
                            <strong className="tone-gold">
                              {deep.firdaria.currentSub.symbol} {deep.firdaria.currentSub.zhName}
                            </strong>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {deep.firdaria.timeline.map((item) => (
                      <div
                        key={`${item.planet}-${item.startAge}`}
                        className={`rounded-xl p-2.5 space-y-1 border transition-all ${
                          item.isCurrent
                            ? "antique-frame border-[var(--accent-cinnabar)] shadow-sm"
                            : "surface-card border-[var(--border-subtle)] opacity-85"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs">
                            {item.symbol} {item.zhName}大限（{item.years}年）
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                              item.isCurrent ? "pill-cinnabar" : "surface-elevated text-[var(--text-muted)]"
                            }`}
                          >
                            {item.startAge}–{item.endAge} 歲
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[var(--text-muted)] leading-snug">{item.theme}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Classical Hellenistic Annual Profections & Vedic 27 Nakshatra */}
            {deskTab === "timing" && (
              <div className="space-y-4">
                {(annualProfection || vedicNakshatra) ? (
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
                ) : (
                  <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                    完成完整生辰排盤後將顯示希臘歲運與印度月宿詳解
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Classical Western Canon Section: 36 Hellenistic Decans (Tarot Resonance) × 15 Medieval Behenian Fixed Stars */}
      {(() => {
        const classics = analyzeAstroClassics({
          planets: chart.planets,
          ascendantSign: chart.ascendantSign,
          ascendantDegree: chart.ascendantDegree,
        });
        const decanCards = [
          classics.sunDecan ? { role: "太陽主旬（靈魂主軸）", decan: classics.sunDecan, tone: "pill-gold" } : null,
          classics.moonDecan ? { role: "月亮主旬（內在潛能）", decan: classics.moonDecan, tone: "pill-indigo" } : null,
          classics.ascDecan ? { role: "上升主旬（外顯氣場）", decan: classics.ascDecan, tone: "pill-jade" } : null,
        ].filter(Boolean) as Array<{ role: string; decan: NonNullable<typeof classics.sunDecan>; tone: string }>;

        if (decanCards.length === 0 && classics.fixedStarHits.length === 0) return null;

        return (
          <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                  <Star className="w-4 h-4 tone-gold shrink-0" />
                  古典占星原典：36 黃道十度區間（Decans × 塔羅共振）× 《Picatrix》15 顆貝赫尼亞恆星
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  依據你 NASA VSOP87 真黃道經度精準檢索希臘化 36 旬度（每 10° 一旬，對接黃金黎明小阿爾克那 2–10）與中世紀 15 顆皇家恆星合相（容許度 ≤ 2.2°）。
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                {classics.fixedStarHits.length > 0
                  ? `偵測到 ${classics.fixedStarHits.length} 組恆星合相`
                  : "三軸旬度已定位"}
              </span>
            </div>

            {/* 36 Decans (Sun / Moon / ASC) */}
            <MotionStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {decanCards.map(({ role, decan, tone }) => (
                <MotionStaggerItem key={role}>
                  <div className="surface-card card-interactive rounded-xl p-4 border border-[var(--border-subtle)] space-y-2.5 h-full">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${tone}`}>
                        {role}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)]">
                        {decan.startLon}°–{decan.endLon}°
                      </span>
                    </div>
                    <div className="font-serif-editorial font-extrabold text-sm sm:text-[15px] text-[var(--text-main)] tracking-wide">
                      {decan.signZh}第 {decan.decanNum} 旬 · 「{decan.titleZh}」
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                      <span className="px-2 py-0.5 rounded surface-elevated font-semibold">
                        迦勒底主星：{decan.chaldeanRulerZh}
                      </span>
                      <span className="px-2 py-0.5 rounded pill-cinnabar font-bold">
                        塔羅共振：{decan.tarotCardZh}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--text-muted)] font-serif-editorial tracking-wide leading-relaxed">
                      《Picatrix》星象意象：{decan.classicalImagery}
                    </p>
                    <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/92">
                      {decan.modernTrait}
                    </p>
                  </div>
                </MotionStaggerItem>
              ))}
            </MotionStaggerGrid>

            {/* 15 Medieval Behenian Fixed Stars Conjunctions */}
            {classics.fixedStarHits.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="text-xs font-serif-editorial font-bold tone-gold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  本命星體 × 中世紀《Picatrix》貝赫尼亞恆星精準合相
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {classics.fixedStarHits.map((hit) => (
                    <div
                      key={`${hit.planetName}-${hit.star.id}`}
                      className="surface-elevated rounded-xl p-3 border border-[var(--accent-gold)]/35 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[var(--text-main)]">
                          {hit.planetName} ☌ {hit.star.nameZh} ({hit.star.nameEn})
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded pill-gold font-bold">
                          誤差 {hit.orbDeg}° · {hit.star.constellationZh}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold tone-cinnabar">
                        ✦ {hit.star.classicalBlessing}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-main)]/90">
                        {hit.star.modernGuidance}
                      </p>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        托勒密星性：{hit.star.nature} ｜ 《Picatrix》對應聖石：{hit.star.picatrixStone} ｜ 對應香草：{hit.star.picatrixHerb}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-[11.5px] surface-elevated rounded-xl px-3.5 py-2.5 text-[var(--text-muted)]">
                ✦ 已掃描全部 15 顆中世紀貝赫尼亞皇家恆星（畢宿五、天狼星、軒轅十四、角宿一、心宿二、織女星、北落師門等，容許度 ≤ 2.2°）：本命主軸星體以純淨行星相位與上方三軸黃道旬度（Decans）主導表現。
              </div>
            )}

            {/* Vedic Jyotish 120-Year Vimshottari Mahadasha Timeline */}
            {vedicNakshatra && (() => {
              const targetYr = new Date().getFullYear();
              const birthYr = targetYr - (annualProfection?.age ?? 30);
              const dasha = calculateVimshottariTimeline({
                siderealMoonDeg: vedicNakshatra.siderealMoonDeg,
                birthYear: birthYr,
                targetYear: targetYr,
              });
              const cur = dasha.currentMahadasha;
              return (
                <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm font-serif-editorial font-bold tone-indigo flex items-center gap-1.5">
                      <Orbit className="w-4 h-4" />
                      印度吠陀《BPHS》120 年九大行星大運（Vimshottari Mahadasha）
                    </div>
                    <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                      當下主運：{cur.planet.nameZh}大運 × {dasha.currentAntardashaPlanet.nameZh}小運
                    </span>
                  </div>

                  {/* Active Mahadasha Card */}
                  <div className="surface-card rounded-xl p-3.5 border border-[var(--accent-indigo)]/35 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-serif-editorial font-extrabold text-sm text-[var(--text-main)]">
                        {cur.planet.nameZh}（{cur.planet.sanskrit}）大運 · {cur.startAge}–{cur.endAge} 歲（{Math.round(cur.startYear)}–{Math.round(cur.endYear)}）
                      </span>
                      <span className="text-[10.5px] font-mono text-[var(--text-muted)]">
                        出生第 {dasha.birthNakshatraIndex} 宿起運（{dasha.birthRuler.nameZh}）
                      </span>
                    </div>
                    <div className="font-semibold tone-indigo">✦ 主軸課題：{cur.planet.coreTheme}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="surface-elevated rounded-lg p-2.5">
                        <strong className="tone-jade">▸ 事業財富紅利：</strong>
                        {cur.planet.careerWealth}
                      </div>
                      <div className="surface-elevated rounded-lg p-2.5">
                        <strong className="tone-cinnabar">▸ 週期風控提醒：</strong>
                        {cur.planet.cautionNote}
                      </div>
                    </div>
                  </div>

                  {/* Visual 9-Planet 120-Year Dasha Strip */}
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                    {dasha.periods.map((p) => (
                      <div
                        key={`${p.planet.id}-${p.startAge}`}
                        className={`rounded-lg p-2 text-center border text-[10px] transition-all ${
                          p.isCurrent
                            ? "pill-gold border-[var(--accent-gold)] shadow-xs font-extrabold"
                            : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        <div className="truncate font-bold">{p.planet.nameZh.split("（")[0]}</div>
                        <div className="font-mono text-[9.5px] opacity-85">
                          {p.startAge}-{p.endAge}歲
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </section>
        );
      })()}
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ZiWeiPalaceView, ZiWeiResult } from "@/lib/types";
import type { PlanTier } from "@/lib/entitlements";
import { InfoExplainer } from "@/components/common/InfoExplainer";
import { PaywallGate } from "@/components/common/PaywallGate";
import { TermExplain } from "@/components/common/TermExplain";
import { ZIWEI_STAR_PLAIN } from "@/lib/plainGuides";
import { ZIWEI_PALACES_DB, ZIWEI_PATTERNS_DB, ZIWEI_STARS_DB } from "@/lib/data/ziweiStarsDB";
import { matchZiWeiClassicalVerses } from "@/lib/data/ziweiClassicsCanonDB";
import { computeZiWeiFlyingSiHua } from "@/lib/data/ziweiSiHuaFeiXingDB";
import {
  explainBrightnessPlain,
  getStarContextualReading,
  synthesizePalaceReading,
} from "@/lib/data/ziweiSynthesisDB";
import {
  buildZiWeiSixDomainsV2,
  ZIWEI_STAR_SIX_ARENAS_DB,
  type SixDomainId,
} from "@/lib/data/ziweiSixDomainsDB";
import { MotionStaggerGrid, MotionStaggerItem } from "@/components/common/MotionPrimitives";
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Eye,
  Grid2x2,
  Layers,
  List,
  MessageCircle,
  Orbit,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  X,
} from "lucide-react";

const BENEFIC_MINOR_SET = new Set(["左輔", "右弼", "文昌", "文曲", "天魁", "天鉞", "祿存", "天馬"]);
const MALEFIC_MINOR_SET = new Set(["擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"]);

const PALACE_MEANING: Record<string, string> = {
  命宮: "核心性格、思維底色與人生主軸",
  兄弟宮: "手足、核心合夥人與現金流儲備",
  夫妻宮: "伴侶互動模式、合作關係與情感需求",
  子女宮: "晚輩、投資合夥與創意延伸",
  財帛宮: "賺錢方式、理財習慣與現金流動",
  疾厄宮: "體質傾向、內在壓力與情緒暗面",
  遷移宮: "外在形象、出外發展與貴人機遇",
  僕役宮: "團隊、客戶群、下屬與廣義人脈",
  官祿宮: "事業發展、工作風格與社會地位",
  田宅宮: "不動產、資產沉澱與居家環境",
  福德宮: "精神享受、抗壓心態與決策格局",
  父母宮: "長輩、主管、法規與文書合約緣",
};

const SHORT_PALACE_NAME: Record<string, string> = {
  命宮: "命宮",
  兄弟宮: "兄弟",
  夫妻宮: "夫妻",
  子女宮: "子女",
  財帛宮: "財帛",
  疾厄宮: "疾厄",
  遷移宮: "遷移",
  僕役宮: "僕役",
  官祿宮: "官祿",
  田宅宮: "田宅",
  福德宮: "福德",
  父母宮: "父母",
};

// Exact clockwise 12-palace cycle matching iztro index order
const CLOCKWISE_SINGLE = ["命", "父", "福", "田", "官", "僕", "遷", "疾", "財", "子", "夫", "兄"];

const SIHUA_BADGE: Record<string, string> = {
  祿: "bg-[#1b664f] text-[#fdf6e8]",
  權: "bg-[#8c5a14] text-[#fdf6e8]",
  科: "bg-[#254f7a] text-[#fdf6e8]",
  忌: "bg-[#a62c22] text-[#fdf6e8]",
};

/**
 * Inner-border anchor coordinates (in 0..100 SVG space) for each Earthly Branch on the 4x4 grid.
 * Lines stay strictly inside the 2x2 center palace [25..75] x [25..75] without covering outer stars!
 */
const BRANCH_ANCHOR: Record<string, { x: number; y: number }> = {
  巳: { x: 25, y: 25 },
  午: { x: 37.5, y: 25 },
  未: { x: 62.5, y: 25 },
  申: { x: 75, y: 25 },
  辰: { x: 25, y: 37.5 },
  酉: { x: 75, y: 37.5 },
  卯: { x: 25, y: 62.5 },
  戌: { x: 75, y: 62.5 },
  寅: { x: 25, y: 75 },
  丑: { x: 37.5, y: 75 },
  子: { x: 62.5, y: 75 },
  亥: { x: 75, y: 75 },
};

const POPULAR_PALACE_ORDER = [
  "命宮",
  "財帛宮",
  "官祿宮",
  "夫妻宮",
  "遷移宮",
  "福德宮",
  "田宅宮",
  "疾厄宮",
  "僕役宮",
  "子女宮",
  "兄弟宮",
  "父母宮",
];

function normalizePalaceKey(name: string): string {
  return name.endsWith("宮") ? name : `${name}宮`;
}

function shortPalaceLabel(name: string): string {
  const norm = normalizePalaceKey(name);
  return SHORT_PALACE_NAME[norm] || name.replace(/宮$/, "");
}

type LayerMode = "natal" | "decadal" | "yearly";
type DeepStudioTab = "six_domains" | "flying_timing" | "classics";
type FlyingScope = "ming" | "decadal" | "yearly";

export function ZiWeiGrid({
  ziwei,
  tier,
  onUpgradeClick,
}: {
  ziwei: ZiWeiResult;
  tier: PlanTier;
  onUpgradeClick: () => void;
}) {
  const mingIdx = ziwei.palaces.find((p) => normalizePalaceKey(p.name) === "命宮")?.index ?? 0;
  const [activeIdx, setActiveIdx] = useState<number>(mingIdx);
  const [mobileView, setMobileView] = useState<"grid" | "cards">("grid");
  const [layerMode, setLayerMode] = useState<LayerMode>("natal");
  const [studioTab, setStudioTab] = useState<DeepStudioTab>("six_domains");
  const [flyingScope, setFlyingScope] = useState<FlyingScope>("ming");
  const [classicFilter, setClassicFilter] = useState<string>("全部");
  const [selectedPatternName, setSelectedPatternName] = useState<string | null>(null);
  const [showAdjectivesOnGrid, setShowAdjectivesOnGrid] = useState<boolean>(false);
  const [showAllAdjectives, setShowAllAdjectives] = useState<boolean>(false);
  const [inspectedAdjStar, setInspectedAdjStar] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setInspectedAdjStar(null);
  }, [activeIdx]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  const byBranch = useMemo(
    () => new Map<string, ZiWeiPalaceView>(ziwei.palaces.map((p) => [p.earthlyBranch, p])),
    [ziwei.palaces]
  );

  // Locate Decadal & Yearly Ming Palace indices for authentic 三代疊宮 overlays
  const decadalMingIdx = useMemo(() => {
    const found = ziwei.palaces.find(
      (p) => normalizePalaceKey(p.name) === normalizePalaceKey(ziwei.targetYearInfo.decadalPalace)
    );
    return found ? found.index : mingIdx;
  }, [ziwei.palaces, ziwei.targetYearInfo.decadalPalace, mingIdx]);

  const yearlyMingIdx = useMemo(() => {
    const found = ziwei.palaces.find(
      (p) => normalizePalaceKey(p.name) === normalizePalaceKey(ziwei.targetYearInfo.yearlyPalace)
    );
    return found ? found.index : mingIdx;
  }, [ziwei.palaces, ziwei.targetYearInfo.yearlyPalace, mingIdx]);

  // Parse Yearly Mutagens (e.g. "天同化祿" -> { star: "天同", mutagen: "祿" })
  const yearlyMutagenMap = useMemo(() => {
    const m = new Map<string, "祿" | "權" | "科" | "忌">();
    for (const raw of ziwei.targetYearInfo.yearlyMutagens) {
      const match = raw.match(/^(.+?)化([祿權科忌])$/);
      if (match) m.set(match[1], match[2] as "祿" | "權" | "科" | "忌");
    }
    return m;
  }, [ziwei.targetYearInfo.yearlyMutagens]);

  const activePalace = ziwei.palaces[activeIdx] || ziwei.palaces[0];
  const sanFangIndices = activePalace.sanFangIndices;
  const sanFangSet = useMemo(() => new Set(sanFangIndices), [sanFangIndices]);
  const oppIdx = sanFangIndices[1];
  const trine1Idx = sanFangIndices[2];
  const trine2Idx = sanFangIndices[3];

  // Contextual evidence-weighted synthesis for the active palace
  const activeSynthesis = useMemo(
    () => synthesizePalaceReading(ziwei.palaces, activePalace.index),
    [ziwei.palaces, activePalace.index]
  );

  // Six-Domain Life Synthesis Dossier (事業/財富/感情/遷移/福德/田宅 — Topic-Pure V2)
  const sixDomains = useMemo(() => buildZiWeiSixDomainsV2(ziwei), [ziwei]);

  // Matched Classical Verses (《全書・骨髓賦／太微賦》× 倪海廈《天紀》)
  const canonMatch = useMemo(() => matchZiWeiClassicalVerses(ziwei.palaces), [ziwei.palaces]);

  // Three-Scope Northern-School Flying SiHua (本命宮干 / 大限宮干 / 流年干)
  const flyingTriad = useMemo(() => {
    const decP = ziwei.palaces[decadalMingIdx] || ziwei.palaces[mingIdx];
    const decFly = computeZiWeiFlyingSiHua(
      ziwei.palaces,
      `大限命宮干（${decP.heavenlyStem}${decP.earthlyBranch}・${normalizePalaceKey(decP.name)}）`,
      decP.name,
      decP.heavenlyStem
    );
    return {
      ming: ziwei.flyingSiHua?.mingPalace || null,
      decadal: decFly,
      yearly: ziwei.flyingSiHua?.yearly || null,
    };
  }, [ziwei.palaces, ziwei.flyingSiHua, decadalMingIdx, mingIdx]);

  const orderedQuickPalaces = useMemo(() => {
    const matched = POPULAR_PALACE_ORDER.map((normName) =>
      ziwei.palaces.find((p) => normalizePalaceKey(p.name) === normName)
    ).filter((p): p is ZiWeiPalaceView => Boolean(p));
    const matchedIdx = new Set(matched.map((p) => p.index));
    const rest = ziwei.palaces.filter((p) => !matchedIdx.has(p.index));
    return [...matched, ...rest];
  }, [ziwei.palaces]);

  const matchedPatternInfo = useMemo(() => {
    if (!selectedPatternName) return null;
    return (
      ZIWEI_PATTERNS_DB.find(
        (pt) =>
          pt.name === selectedPatternName ||
          selectedPatternName.includes(pt.name.replace("格", "")) ||
          pt.name.includes(selectedPatternName.replace("格", ""))
      ) || null
    );
  }, [selectedPatternName]);

  const handleStepPalace = (delta: number) => {
    const len = ziwei.palaces.length;
    setActiveIdx((prev) => (prev + delta + len) % len);
  };

  const jumpToStar = (starName: string) => {
    const found = ziwei.palaces.find(
      (p) =>
        p.majorStars.some((s) => !s.borrowed && s.name === starName) ||
        p.minorStars.some((s) => s.name === starName)
    );
    if (found) setActiveIdx(found.index);
  };

  const jumpToPalaceAndFocus = (idx: number) => {
    setActiveIdx(idx);
    const chartEl = document.getElementById("ziwei-chart-stage");
    if (chartEl) {
      chartEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  // Compute SVG SanFang SiZheng lines inside center 2x2 box
  const sanFangLines = useMemo(() => {
    const selfP = ziwei.palaces[sanFangIndices[0]];
    const oppP = ziwei.palaces[oppIdx];
    const t1P = ziwei.palaces[trine1Idx];
    const t2P = ziwei.palaces[trine2Idx];
    if (!selfP || !oppP || !t1P || !t2P) return null;
    const aSelf = BRANCH_ANCHOR[selfP.earthlyBranch];
    const aOpp = BRANCH_ANCHOR[oppP.earthlyBranch];
    const aT1 = BRANCH_ANCHOR[t1P.earthlyBranch];
    const aT2 = BRANCH_ANCHOR[t2P.earthlyBranch];
    if (!aSelf || !aOpp || !aT1 || !aT2) return null;
    return { aSelf, aOpp, aT1, aT2 };
  }, [ziwei.palaces, sanFangIndices, oppIdx, trine1Idx, trine2Idx]);

  // Helper for Decadal / Yearly overlay badge on each palace
  const getOverlayRole = (pIdx: number): { label: string; tone: string } | null => {
    if (layerMode === "decadal") {
      const offset = (pIdx - decadalMingIdx + 12) % 12;
      const role = CLOCKWISE_SINGLE[offset];
      return {
        label: `限${role}`,
        tone: offset === 0 ? "bg-[#8c5a14] text-[#fdf6e8]" : "pill-gold",
      };
    }
    if (layerMode === "yearly") {
      const offset = (pIdx - yearlyMingIdx + 12) % 12;
      const role = CLOCKWISE_SINGLE[offset];
      return {
        label: `流${role}`,
        tone: offset === 0 ? "bg-[#1b664f] text-[#fdf6e8]" : "pill-jade",
      };
    }
    return null;
  };

  const renderGridCell = (p: ZiWeiPalaceView) => {
    const isSelected = p.index === activeIdx;
    const isOpp = p.index === oppIdx;
    const isTrine = p.index === trine1Idx || p.index === trine2Idx;
    const isYearly = p.index === yearlyMingIdx;
    const isDecadal = p.index === decadalMingIdx;
    const overlay = getOverlayRole(p.index);

    return (
      <button
        key={p.earthlyBranch}
        type="button"
        onClick={() => setActiveIdx(p.index)}
        className={`relative min-w-0 overflow-hidden text-left rounded-lg sm:rounded-xl p-1 sm:p-2 xl:p-2.5 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[100px] sm:min-h-[124px] xl:min-h-[132px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] active:scale-[0.98] ${
          isSelected
            ? "bg-[var(--accent-cinnabar-bg)] border-[var(--accent-cinnabar)] palace-active-glow z-10"
            : isOpp
            ? "bg-[var(--accent-gold-bg)] border-[var(--accent-gold)]/90 border-dashed"
            : isTrine
            ? "bg-[var(--accent-cyan-bg)] border-[var(--accent-cyan)]/75"
            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/65"
        }`}
      >
        {/* Top Section: Major & Minor Stars */}
        <div className="space-y-0.5 sm:space-y-1 min-w-0">
          {/* Major Stars */}
          <div className="flex flex-wrap gap-0.5 sm:gap-1 min-w-0">
            {p.majorStars.map((st) => {
              const isBright = st.brightness === "廟" || st.brightness === "旺";
              const isDim = st.brightness === "不" || st.brightness === "陷";
              const yMut = !st.borrowed && layerMode === "yearly" ? yearlyMutagenMap.get(st.name) : undefined;
              return (
                <span
                  key={st.name}
                  className={`inline-flex items-center max-w-full text-[9.5px] sm:text-[11px] leading-tight px-1 sm:px-1.5 py-[1px] sm:py-0.5 rounded ${
                    st.borrowed
                      ? "border border-dashed border-[var(--accent-cyan)] tone-indigo bg-transparent font-bold"
                      : isBright
                      ? "pill-cinnabar font-extrabold"
                      : isDim
                      ? "pill-cinnabar font-semibold opacity-80"
                      : "pill-cinnabar font-bold"
                  }`}
                >
                  <span className="truncate">{st.name}</span>
                  {st.brightness && (
                    <span
                      className={`text-[7.5px] sm:text-[9.5px] ml-[1px] sm:ml-0.5 shrink-0 ${
                        isBright ? "tone-gold font-extrabold" : "opacity-75"
                      }`}
                    >
                      {st.brightness}
                    </span>
                  )}
                  {st.mutagen && (
                    <span
                      className={`ml-[1.5px] sm:ml-0.5 px-[2.5px] sm:px-1 rounded text-[7.5px] sm:text-[9.5px] leading-tight font-extrabold shrink-0 ${
                        SIHUA_BADGE[st.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                      }`}
                    >
                      {st.mutagen}
                    </span>
                  )}
                  {yMut && (
                    <span
                      className={`ml-[1.5px] px-[2.5px] rounded text-[7.5px] sm:text-[8.5px] leading-tight font-extrabold shrink-0 ring-1 ring-white/60 ${
                        SIHUA_BADGE[yMut]
                      }`}
                      title={`流年化${yMut}`}
                    >
                      流{yMut}
                    </span>
                  )}
                  {st.borrowed && (
                    <span className="text-[7.5px] sm:text-[8.5px] ml-[1px] opacity-80 shrink-0">借</span>
                  )}
                </span>
              );
            })}
          </div>

          {/* Minor Stars: Color-Coded Benefics (Jade) vs Malefics (Cinnabar) + Brightness */}
          {p.minorStars.length > 0 && (
            <div className="flex flex-wrap gap-x-1 gap-y-0.5 leading-tight">
              {p.minorStars.map((st, i) => {
                const yMut = layerMode === "yearly" ? yearlyMutagenMap.get(st.name) : undefined;
                const isBen = BENEFIC_MINOR_SET.has(st.name);
                const isMal = MALEFIC_MINOR_SET.has(st.name);
                const starTone = isMal
                  ? "tone-cinnabar font-semibold"
                  : isBen
                  ? "tone-jade font-semibold"
                  : "text-[var(--text-muted)]";
                return (
                  <span
                    key={st.name}
                    className={`text-[8.5px] sm:text-[9.5px] ${starTone} ${
                      i >= 3 && !yMut && !isMal ? "hidden sm:inline" : "inline"
                    }`}
                  >
                    {st.name}
                    {st.brightness && (
                      <span className="text-[7.5px] sm:text-[8.5px] opacity-80">{st.brightness}</span>
                    )}
                    {st.mutagen && (
                      <strong
                        className={`ml-[1px] px-[2px] rounded text-[8px] ${
                          SIHUA_BADGE[st.mutagen] || "tone-gold"
                        }`}
                      >
                        {st.mutagen}
                      </strong>
                    )}
                    {yMut && (
                      <strong
                        className={`ml-[1px] px-[2px] rounded text-[7.5px] ${SIHUA_BADGE[yMut]}`}
                      >
                        流{yMut}
                      </strong>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {/* Optional Adjective Stars Overlay on 4x4 Grid */}
          {showAdjectivesOnGrid && p.adjectiveStars.length > 0 && (
            <div className="hidden sm:flex flex-wrap gap-x-1 gap-y-0 leading-tight pt-0.5 border-t border-[var(--border-subtle)]/45">
              {p.adjectiveStars.slice(0, 4).map((adj) => (
                <span key={adj} className="text-[8.5px] text-[var(--text-muted)] opacity-85">
                  {adj}
                </span>
              ))}
              {p.adjectiveStars.length > 4 && (
                <span className="text-[8px] text-[var(--text-muted)] opacity-65">
                  +{p.adjectiveStars.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section: Age Range, Overlay Badge, Palace Name & Stem-Branch */}
        <div className="pt-1 sm:pt-1.5 mt-1 sm:mt-1.5 border-t border-[var(--border-subtle)]/80 space-y-0.5">
          <div className="flex items-center justify-between gap-0.5 text-[8.5px] sm:text-[9.5px] font-mono text-[var(--text-muted)] leading-none">
            <span>
              {p.decadalRange[0]}–{p.decadalRange[1]}
              <span className="hidden sm:inline">歲</span>
            </span>
            <div className="flex items-center gap-0.5">
              {overlay ? (
                <span className={`px-1 py-[0.5px] rounded font-sans font-extrabold text-[8px] sm:text-[9px] ${overlay.tone}`}>
                  {overlay.label}
                </span>
              ) : (
                <>
                  {isYearly && (
                    <span className="px-1 rounded bg-[#1b664f]/20 tone-jade font-sans font-bold text-[8px] sm:text-[8.5px]">
                      流
                    </span>
                  )}
                  {isDecadal && (
                    <span className="px-1 rounded bg-[#8c5a14]/20 tone-gold font-sans font-bold text-[8px] sm:text-[8.5px]">
                      限
                    </span>
                  )}
                </>
              )}
              {isOpp && (
                <span className="px-1 rounded pill-gold font-sans font-bold text-[8px] sm:text-[8.5px]">
                  對
                </span>
              )}
              {isTrine && (
                <span className="px-1 rounded pill-indigo font-sans font-bold text-[8px] sm:text-[8.5px]">
                  合
                </span>
              )}
            </div>
          </div>

          <div className="flex items-end justify-between gap-0.5 leading-none">
            <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
              <span className="text-[10.5px] sm:text-[11.5px] font-extrabold truncate">
                <span className="sm:hidden">{shortPalaceLabel(p.name)}</span>
                <span className="hidden sm:inline">{normalizePalaceKey(p.name)}</span>
              </span>
              {p.isBodyPalace && (
                <span className="text-[8px] sm:text-[8.5px] px-1 py-[0.5px] rounded seal-stamp font-bold shrink-0">
                  身
                </span>
              )}
              {p.isEmptyPalace && (
                <span className="hidden sm:inline text-[8.5px] px-1 rounded pill-indigo shrink-0">
                  空
                </span>
              )}
            </div>
            <span className="text-[9.5px] sm:text-[10.5px] font-mono font-bold tone-gold shrink-0">
              {p.heavenlyStem}
              {p.earthlyBranch}
            </span>
          </div>
        </div>
      </button>
    );
  };

  const renderMobileCard = (p: ZiWeiPalaceView) => {
    const isSelected = p.index === activeIdx;
    const isOpp = p.index === oppIdx;
    const isTrine = p.index === trine1Idx || p.index === trine2Idx;
    const overlay = getOverlayRole(p.index);

    return (
      <button
        key={p.earthlyBranch}
        type="button"
        onClick={() => {
          setActiveIdx(p.index);
          setSheetOpen(true);
        }}
        className={`text-left rounded-xl p-3 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[124px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] active:scale-[0.98] ${
          isSelected
            ? "bg-[var(--accent-cinnabar-bg)] border-[var(--accent-cinnabar)] palace-active-glow"
            : isOpp
            ? "bg-[var(--accent-gold-bg)] border-[var(--accent-gold)]/80 border-dashed"
            : isTrine
            ? "bg-[var(--accent-cyan-bg)] border-[var(--accent-cyan)]/65"
            : "surface-elevated border-[var(--border-subtle)]"
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="font-serif-editorial text-sm font-bold flex items-center gap-1">
              {normalizePalaceKey(p.name)}
              {p.isBodyPalace && (
                <span className="text-[9px] px-1 rounded seal-stamp font-bold">身</span>
              )}
              {overlay && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded font-sans font-bold ${overlay.tone}`}>
                  {overlay.label}
                </span>
              )}
            </span>
            <span className="text-[11px] font-mono font-bold tone-gold">
              {p.heavenlyStem}
              {p.earthlyBranch}
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {p.majorStars.map((st) => (
              <span
                key={st.name}
                className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.5 rounded ${
                  st.borrowed
                    ? "border border-dashed border-[var(--accent-cyan)] tone-indigo"
                    : "pill-cinnabar"
                }`}
              >
                {st.name}
                {st.brightness && <span className="text-[9.5px] opacity-80 ml-0.5">{st.brightness}</span>}
                {st.mutagen && (
                  <span
                    className={`ml-0.5 px-1 rounded text-[9.5px] font-extrabold ${
                      SIHUA_BADGE[st.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                    }`}
                  >
                    {st.mutagen}
                  </span>
                )}
                {st.borrowed && <span className="text-[9px] ml-0.5 opacity-80">借</span>}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {p.minorStars.slice(0, 4).map((st) => (
              <span key={st.name} className="text-[10px] text-[var(--text-muted)]">
                {st.name}
                {st.mutagen ? <strong className="tone-gold">[{st.mutagen}]</strong> : null}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px]">
          <span className="font-mono text-[var(--text-muted)]">
            {p.decadalRange[0]}–{p.decadalRange[1]}歲大限
          </span>
          <span className="font-bold">
            {isSelected ? (
              <span className="tone-cinnabar">● 本宮</span>
            ) : isOpp ? (
              <span className="tone-gold">↔ 對宮</span>
            ) : isTrine ? (
              <span className="tone-indigo">△ 三合</span>
            ) : (
              <span className="text-[var(--text-muted)]">點看詳解 ▸</span>
            )}
          </span>
        </div>
      </button>
    );
  };

  const renderPalaceInspectorContent = (isSheet: boolean) => {
    const activeDecadalRole = CLOCKWISE_SINGLE[(activePalace.index - decadalMingIdx + 12) % 12];
    const activeYearlyRole = CLOCKWISE_SINGLE[(activePalace.index - yearlyMingIdx + 12) % 12];
    const activePalaceFly = computeZiWeiFlyingSiHua(
      ziwei.palaces,
      `${normalizePalaceKey(activePalace.name)}干`,
      activePalace.name,
      activePalace.heavenlyStem
    );
    const activeAdjInfo = inspectedAdjStar ? ZIWEI_STARS_DB[inspectedAdjStar] : null;

    const verdictToneCls =
      activeSynthesis.tone === "jade"
        ? "pill-jade"
        : activeSynthesis.tone === "cinnabar"
        ? "pill-cinnabar"
        : activeSynthesis.tone === "indigo"
        ? "pill-indigo"
        : "pill-gold";

    return (
      <div className="space-y-3">
        {/* Header with Prev / Next Palace Navigation */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-serif-editorial text-base sm:text-lg font-extrabold tone-cinnabar">
                {normalizePalaceKey(activePalace.name)}（{activePalace.heavenlyStem}
                {activePalace.earthlyBranch}）
              </span>
              {activePalace.isBodyPalace && (
                <span className="text-[10px] px-1.5 py-0.5 rounded seal-stamp font-bold">身宮</span>
              )}
              <span className={`tag-slip font-bold text-[10px] ${verdictToneCls}`}>
                {activeSynthesis.headline}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--text-muted)] mt-1">
              <span>{activePalace.decadalRange[0]}–{activePalace.decadalRange[1]}歲大限</span>
              <span>·</span>
              <span className="tone-gold font-semibold">
                大限{activeDecadalRole} / 流年{activeYearlyRole}
              </span>
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              主掌：{ZIWEI_PALACES_DB[normalizePalaceKey(activePalace.name)]?.domain || PALACE_MEANING[normalizePalaceKey(activePalace.name)]}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleStepPalace(-1)}
              aria-label="上一宮"
              className="w-7 h-7 rounded-lg surface-elevated flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStepPalace(1)}
              aria-label="下一宮"
              className="w-7 h-7 rounded-lg surface-elevated flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {isSheet && (
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="關閉宮位抽屜"
                className="w-7 h-7 rounded-lg pill-cinnabar flex items-center justify-center cursor-pointer ml-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive SanFang SiZheng Quick-Jump Chips */}
        <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
          <span className="text-[var(--text-muted)] font-semibold inline-flex items-center gap-0.5 mr-0.5">
            <TermExplain term="三方四正" className="font-bold tone-gold" />：
          </span>
          {sanFangIndices.map((idx, pos) => {
            const target = ziwei.palaces[idx];
            if (!target) return null;
            const role = pos === 0 ? "本宮" : pos === 1 ? "對宮" : "三合";
            return (
              <button
                key={target.name}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-2 py-0.5 rounded-full font-bold transition-all cursor-pointer active:scale-95 ${
                  pos === 0 ? "btn-imperial" : pos === 1 ? "pill-gold" : "pill-indigo"
                }`}
              >
                {role}·{shortPalaceLabel(target.name)}
              </button>
            );
          })}
        </div>

        {/* ① PLAIN-LANGUAGE ONE-GLANCE SUMMARY (白話秒懂這一宮) */}
        <div className="editorial-callout callout-gold space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <strong className="text-[11px] tone-gold flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" />
              白話看懂【{normalizePalaceKey(activePalace.name)}】
            </strong>
            <TermExplain term="廟旺落陷" className="text-[10px] tone-indigo font-semibold" />
          </div>
          <p className="text-[12px] leading-[1.75] text-[var(--text-main)]/95">
            {activeSynthesis.plainSummary}
          </p>
        </div>

        {/* ② Domain-Tailored Major Stars Interpretation + Plain Brightness Badge */}
        {activePalace.majorStars.length > 0 && (
          <div className="space-y-2">
            {activePalace.majorStars.map((st) => {
              const starClassic = ZIWEI_STARS_DB[st.name];
              const palNorm = normalizePalaceKey(activePalace.name);
              const arenaMap: Partial<Record<string, SixDomainId>> = {
                官祿宮: "career",
                財帛宮: "wealth",
                夫妻宮: "love",
                遷移宮: "migration",
                福德宮: "mind",
                田宅宮: "assets",
              };
              const arenaKey = arenaMap[palNorm];
              const domainReading =
                (arenaKey && ZIWEI_STAR_SIX_ARENAS_DB[st.name]?.[arenaKey]) ||
                getStarContextualReading(st.name, activePalace.name);
              const brightInfo = explainBrightnessPlain(st.brightness);
              const brightCls =
                brightInfo?.tone === "jade"
                  ? "pill-jade"
                  : brightInfo?.tone === "cinnabar"
                  ? "pill-cinnabar"
                  : "pill-gold";
              return (
                <div
                  key={st.name}
                  className="text-xs leading-relaxed text-[var(--text-main)]/92 surface-elevated rounded-xl px-3 py-2.5 space-y-1.5 border border-[var(--border-subtle)]/70"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="font-serif-editorial text-sm tone-cinnabar">
                        ★ {st.name}
                        {st.brightness ? `（${st.brightness}）` : ""}
                        {st.borrowed ? "・借星" : ""}
                      </strong>
                      {brightInfo && (
                        <span
                          className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${brightCls}`}
                          title={brightInfo.plain}
                        >
                          {brightInfo.short}
                        </span>
                      )}
                      {st.mutagen && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold ${
                            SIHUA_BADGE[st.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                          }`}
                        >
                          生年化{st.mutagen}
                        </span>
                      )}
                    </div>
                    {starClassic && (
                      <span className="text-[9.5px] text-[var(--text-muted)]">
                        {starClassic.huaQi.split("（")[0]}
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] leading-[1.74]">
                    {domainReading ||
                      starClassic?.mingTrait ||
                      ZIWEI_STAR_PLAIN[st.name] ||
                      "核心主星能量進駐，主導本宮特質。"}
                  </p>
                  {st.mutagen && starClassic && (
                    <div className="text-[10.5px] tone-indigo pt-1 border-t border-[var(--border-subtle)]/60">
                      <strong>白話四化提醒：</strong>
                      {starClassic.siHuaNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ③ Native Auxiliary, Malefic & Adjective Stars Breakdown (100% 66-Star Coverage) */}
        {(activeSynthesis.nativeBenefics.length > 0 ||
          activeSynthesis.nativeMalefics.length > 0 ||
          activeSynthesis.nativeAdjectives.length > 0) && (
          <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold text-[11px] tone-gold">
                本宮吉輔・六煞・雜曜白話拆解
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">
                吉輔 {activeSynthesis.nativeBenefics.length} · 六煞 {activeSynthesis.nativeMalefics.length} · 雜曜 {activeSynthesis.nativeAdjectives.length}
              </span>
            </div>

            {activeSynthesis.nativeBenefics.length > 0 && (
              <div className="space-y-1">
                {activeSynthesis.nativeBenefics.map((b) => (
                  <div
                    key={b.name}
                    className="rounded-lg px-2.5 py-1.5 bg-[var(--accent-jade)]/8 border border-[var(--accent-jade)]/22 text-[11px] leading-relaxed"
                  >
                    <strong className="tone-jade">
                      ✦ {b.name}
                      {b.brightness ? `(${b.brightness})` : ""}
                      {b.mutagen ? `・生年化${b.mutagen}` : ""}：
                    </strong>
                    <span className="text-[var(--text-main)]/92">{b.plainNote}</span>
                  </div>
                ))}
              </div>
            )}

            {activeSynthesis.nativeMalefics.length > 0 && (
              <div className="space-y-1">
                {activeSynthesis.nativeMalefics.map((m) => (
                  <div
                    key={m.name}
                    className="rounded-lg px-2.5 py-1.5 bg-[var(--accent-cinnabar)]/7 border border-[var(--accent-cinnabar)]/20 text-[11px] leading-relaxed"
                  >
                    <strong className="tone-cinnabar">
                      ⚡ {m.name}
                      {m.brightness ? `(${m.brightness})` : ""}：
                    </strong>
                    <span className="text-[var(--text-main)]/92">{m.plainNote}</span>
                  </div>
                ))}
              </div>
            )}

            {activeSynthesis.nativeAdjectives.length > 0 && (
              <div className="space-y-1.5 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[var(--text-muted)] font-semibold">
                    本宮雜曜（點擊任一星看白話說明）：
                  </span>
                  {activeSynthesis.nativeAdjectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setShowAllAdjectives((v) => !v)}
                      className="text-[10px] tone-indigo font-bold hover:underline cursor-pointer"
                    >
                      {showAllAdjectives ? "收合列表 ▴" : "展開全部 ▾"}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {activeSynthesis.nativeAdjectives.map((a) => {
                    const isPicked = inspectedAdjStar === a.name;
                    return (
                      <button
                        key={a.name}
                        type="button"
                        onClick={() => setInspectedAdjStar(isPicked ? null : a.name)}
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold cursor-pointer transition-all border ${
                          isPicked
                            ? "btn-imperial border-transparent"
                            : "surface-card border-[var(--border-subtle)] text-[var(--text-main)] hover:border-[var(--accent-gold)]"
                        }`}
                      >
                        {a.name}
                      </button>
                    );
                  })}
                </div>

                {activeAdjInfo && !showAllAdjectives && (
                  <div className="rounded-lg px-2.5 py-2 surface-card border border-[var(--accent-gold)]/45 text-[11px] leading-relaxed space-y-0.5 animate-scroll-reveal">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="tone-cinnabar">
                        {activeAdjInfo.name} · {activeAdjInfo.huaQi}
                      </strong>
                      <button
                        type="button"
                        onClick={() => setInspectedAdjStar(null)}
                        className="text-[10px] text-[var(--text-muted)] cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-[var(--text-main)]/92">{activeAdjInfo.mingTrait}</p>
                    <p className="text-[10.5px] text-[var(--text-muted)]">{activeAdjInfo.siHuaNote}</p>
                  </div>
                )}

                {showAllAdjectives && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                    {activeSynthesis.nativeAdjectives.map((a) => {
                      const info = ZIWEI_STARS_DB[a.name];
                      if (!info) return null;
                      return (
                        <div
                          key={a.name}
                          className="text-[10.5px] surface-card rounded-lg px-2.5 py-1.5 border border-[var(--border-subtle)]/70 leading-relaxed space-y-0.5"
                        >
                          <div className="font-bold text-[var(--text-main)]">
                            {info.name}
                            <span className="text-[9.5px] font-normal text-[var(--text-muted)] ml-1">
                              {info.huaQi.split("・")[0]}
                            </span>
                          </div>
                          <p className="text-[var(--text-muted)]">{info.mingTrait}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ④ Evidence-Weighted Balanced Synthesis (優勢 vs 提醒 + 夾宮 + 白話行動建議) */}
        <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-bold text-[11px] tone-gold flex items-center gap-1">
              <Scale className="w-3.5 h-3.5" />
              三方四正 × 夾宮平衡檢核
            </span>
            {activeSynthesis.clamps.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {activeSynthesis.clamps.map((cl) => (
                  <span
                    key={cl.label}
                    className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold ${
                      cl.isPositive ? "pill-jade" : "pill-cinnabar"
                    }`}
                  >
                    {cl.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5 text-[11px] leading-[1.68]">
            <div className="text-[var(--text-main)]/92">
              <strong className="tone-jade">✦ 優勢籌碼：</strong>
              {activeSynthesis.strengths[0]}
            </div>
            <div className="text-[var(--text-main)]/92">
              <strong className="tone-cinnabar">▸ 避坑提醒：</strong>
              {activeSynthesis.watchouts[0]}
            </div>
            <div className="rounded-lg px-2.5 py-1.5 surface-card border-l-2 border-[var(--accent-cyan)] text-[11.5px] text-[var(--text-main)]">
              <strong className="tone-indigo">▸ 白話怎麼做最好：</strong>
              {activeSynthesis.actionCue}
            </div>
          </div>
        </div>

        {/* ⑤ Interactive Palace-Stem Flying SiHua (本宮宮干四化飛星落宮追蹤) */}
        {activePalaceFly && (
          <div className="rounded-xl p-2.5 surface-elevated border border-[var(--border-subtle)] space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <strong className="text-[10.5px] tone-cinnabar inline-flex items-center gap-1">
                <span>✦ {shortPalaceLabel(activePalace.name)}干【{activePalace.heavenlyStem}】</span>
                <TermExplain term="飛星四化" className="font-bold tone-cinnabar" />
                <span className="font-normal text-[var(--text-muted)]">（{activePalaceFly.formula}）</span>
              </strong>
              <span className="text-[9.5px] text-[var(--text-muted)]">點擊跳宮</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {activePalaceFly.traces.map((tr) => {
                const badgeCls =
                  tr.sihua === "化祿"
                    ? "pill-jade"
                    : tr.sihua === "化權"
                    ? "pill-gold"
                    : tr.sihua === "化科"
                    ? "pill-indigo"
                    : "pill-cinnabar";
                return (
                  <button
                    key={`pal-${tr.sihua}-${tr.star}`}
                    type="button"
                    onClick={() => {
                      const target = ziwei.palaces.find((p) => p.name === tr.targetPalace);
                      if (target) setActiveIdx(target.index);
                    }}
                    className="rounded-lg px-2 py-1.5 surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-left cursor-pointer transition-all active:scale-[0.98] space-y-0.5"
                    title={`${tr.classicalCue} — ${tr.actionTip}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`tag-slip ${badgeCls} text-[9.5px] font-bold`}>
                        {tr.sihua.slice(1)}·{tr.star}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[var(--text-main)]">
                        →{tr.targetPalaceShort}
                      </span>
                    </div>
                    <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                      {tr.isSelfTransform ? "本宮自化" : tr.clashPalace ? `沖${tr.clashPalace}` : tr.classicalCue}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Semi-circle Radial Gauge math for Center Palace Pressure Score (0..100)
  const pressure = Math.min(100, Math.max(0, ziwei.targetYearInfo.pressureScore));
  const gaugeRadius = 38;
  const gaugeCirc = Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc * (1 - pressure / 100);
  const gaugeColor = pressure >= 68 ? "#a62c22" : pressure >= 45 ? "#b07d24" : "#1b664f";

  const activeFlyingData =
    flyingScope === "decadal"
      ? flyingTriad.decadal
      : flyingScope === "yearly"
      ? flyingTriad.yearly
      : flyingTriad.ming;

  const classicCategories = useMemo(() => {
    const cats = Array.from(new Set(canonMatch.matched.map((v) => v.category)));
    return ["全部", ...cats];
  }, [canonMatch.matched]);

  const filteredVerses = useMemo(() => {
    if (classicFilter === "全部") return canonMatch.matched;
    return canonMatch.matched.filter((v) => v.category === classicFilter);
  }, [canonMatch.matched, classicFilter]);

  return (
    <div className="space-y-4">
      <InfoExplainer
        title="「三代疊宮 × 分宮星曜語境 × 飛星四化」紫微看盤導覽"
        summary="點擊十二宮任一格，右側即時展開該宮專屬的「分宮星曜解讀 × 雙星化學反應 × 三方夾宮平衡 × 本宮飛星落宮」；不再千篇一律重複文字！"
        details={[
          "頂部可一鍵切換「本命原局 / 大限疊宮 / 流年疊宮」，星盤即時疊加限命、流命與流年四化標記。",
          "點擊「格局金章」展開《紫微斗數全書》成格條件與實戰策論；點擊「生年四化」或「流年四化」直接跳轉落宮。",
          "星盤下方整合「六大人生專論」、「三代飛星四化與化忌風險閥」、「《全書》古賦原典」三大深研工作台，分類清晰零重複。",
        ]}
      />

      {/* COMPACT ZERO-DUPLICATION MASTHEAD: Core Identity + 3-Layer Switcher + Patterns + Natal SiHua */}
      <div className="antique-frame rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-sm font-serif-editorial font-extrabold tone-cinnabar">
              <Layers className="w-4 h-4 tone-gold" />
              紫微十二宮星儀（{ziwei.fiveElementsClass}）
            </div>
            <span className="tag-metric text-[10.5px]">
              命主{ziwei.soulMaster} · 身主{ziwei.bodyMaster} · 身宮{ziwei.shenPalaceName}
            </span>
          </div>

          {/* 3-Generation Layer Switcher */}
          <div className="inline-flex rounded-xl p-0.5 surface-elevated border border-[var(--border-strong)]/55 text-[11px]">
            {(
              [
                ["natal", "本命原局"],
                ["decadal", "大限疊宮"],
                ["yearly", `${ziwei.targetYearInfo.year}流年疊宮`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setLayerMode(k);
                  if (k === "decadal") setActiveIdx(decadalMingIdx);
                  else if (k === "yearly") setActiveIdx(yearlyMingIdx);
                  else setActiveIdx(mingIdx);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                  layerMode === k ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Unified Row: Pattern Badges + Natal SiHua 4-Chip Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]/75">
          <div className="flex flex-wrap items-center gap-1.5">
            {ziwei.patternBadges.map((b) => {
              const isOpen = selectedPatternName === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedPatternName(isOpen ? null : b)}
                  className={`text-[10.5px] px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                    isOpen ? "btn-imperial shadow-xs" : "pill-gold hover:border-[var(--border-strong)]"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {b}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
            <span className="text-[var(--text-muted)] font-semibold mr-0.5 hidden sm:inline">生年四化：</span>
            {ziwei.siHuaSummary.map((s) => (
              <button
                key={`${s.mutagen}-${s.star}`}
                type="button"
                onClick={() => {
                  const target = ziwei.palaces.find((p) => p.name === s.palace);
                  if (target) setActiveIdx(target.index);
                }}
                className="px-2 py-0.5 rounded-lg surface-elevated hover:border-[var(--border-strong)] flex items-center gap-1 cursor-pointer active:scale-95 border border-[var(--border-subtle)]"
                title={`點擊跳至${normalizePalaceKey(s.palace)}`}
              >
                <span
                  className={`px-1 rounded text-[9.5px] font-extrabold ${
                    SIHUA_BADGE[s.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                  }`}
                >
                  {s.mutagen}
                </span>
                <span className="font-bold">{s.star}</span>
                <span className="text-[9.5px] text-[var(--text-muted)]">{shortPalaceLabel(s.palace)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Classical Pattern Drawer */}
        {selectedPatternName && (
          <div className="surface-elevated rounded-xl p-3 border-l-3 border-[var(--accent-cinnabar)] text-xs space-y-1 animate-scroll-reveal">
            <div className="flex items-center justify-between gap-2">
              <strong className="font-serif-editorial text-sm tone-cinnabar">
                格局詳解：{selectedPatternName}
              </strong>
              <button
                type="button"
                onClick={() => setSelectedPatternName(null)}
                className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                收合 ✕
              </button>
            </div>
            {matchedPatternInfo ? (
              <>
                <div className="text-[11px] text-[var(--text-muted)]">
                  <strong>成格條件：</strong>
                  {matchedPatternInfo.condition}
                </div>
                <p className="leading-relaxed">{matchedPatternInfo.meaning}</p>
                <div className="text-[11px] tone-jade font-medium">
                  <strong>▸ 實戰策略：</strong>
                  {matchedPatternInfo.advice}
                </div>
              </>
            ) : (
              <p className="leading-relaxed text-[var(--text-muted)]">
                此格局由命宮三方四正星群會照構成，代表你具備鮮明的核心天賦結構，建議點擊星盤命宮、官祿與財帛宮交互對照。
              </p>
            )}
          </div>
        )}
      </div>

      {/* PRIMARY MASTER-DETAIL SPLIT WORKBENCH: 4x4 Chart (Left 7 cols) + Live Sticky Palace Decoder (Right 5 cols) */}
      <div id="ziwei-chart-stage" className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN (7 cols): Quick-Jump Rail + 4x4 Square Chart */}
        <div className="xl:col-span-7 space-y-2.5 min-w-0">
          {/* Quick-Jump 12-Palace Rail + Mobile View Toggles */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar snap-x min-w-0">
              {orderedQuickPalaces.map((p) => {
                const isSel = p.index === activeIdx;
                const isSF = sanFangSet.has(p.index) && !isSel;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setActiveIdx(p.index)}
                    className={`snap-start shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all cursor-pointer flex items-center gap-1 border active:scale-95 ${
                      isSel
                        ? "btn-imperial border-transparent shadow-xs"
                        : isSF
                        ? "pill-indigo"
                        : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <span>{shortPalaceLabel(p.name)}</span>
                    {p.isBodyPalace && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e57c6c] inline-block" title="身宮" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowAdjectivesOnGrid((v) => !v)}
                className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-all cursor-pointer ${
                  showAdjectivesOnGrid
                    ? "btn-imperial border-transparent"
                    : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="於十二宮方盤上切換顯示或隱藏雜曜"
              >
                <Eye className="w-3 h-3" />
                {showAdjectivesOnGrid ? "雜曜已顯示" : "顯示雜曜"}
              </button>
              <div className="md:hidden flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="text-[10.5px] px-2 py-1 rounded-lg pill-cinnabar font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Expand className="w-3 h-3" />
                詳解
              </button>
              <div className="inline-flex rounded-lg p-0.5 surface-elevated text-[10.5px] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setMobileView("grid")}
                  className={`px-1.5 py-0.5 rounded cursor-pointer ${
                    mobileView === "grid" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
                  }`}
                  aria-label="傳統方盤"
                >
                  <Grid2x2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView("cards")}
                  className={`px-1.5 py-0.5 rounded cursor-pointer ${
                    mobileView === "cards" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
                  }`}
                  aria-label="卡片列表"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </div>
          </div>

          {/* VIEW A: Zero-Horizontal-Scroll 4x4 Traditional Square Chart */}
          <div
            className={`${
              mobileView === "cards" ? "hidden md:block" : "block"
            } antique-frame rounded-2xl p-1.5 sm:p-3`}
          >
            <div className="relative">
              {/* Animated SanFang SiZheng Vector Overlay strictly inside Center 2x2 Palace */}
              {sanFangLines && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                  aria-hidden="true"
                >
                  <line
                    x1={sanFangLines.aSelf.x}
                    y1={sanFangLines.aSelf.y}
                    x2={sanFangLines.aOpp.x}
                    y2={sanFangLines.aOpp.y}
                    stroke="var(--accent-cinnabar)"
                    strokeWidth="0.7"
                    strokeOpacity="0.46"
                    className="sanfang-line"
                  />
                  <polygon
                    points={`${sanFangLines.aSelf.x},${sanFangLines.aSelf.y} ${sanFangLines.aT1.x},${sanFangLines.aT1.y} ${sanFangLines.aT2.x},${sanFangLines.aT2.y}`}
                    fill="var(--accent-cyan)"
                    fillOpacity="0.06"
                    stroke="var(--accent-cyan)"
                    strokeWidth="0.55"
                    strokeOpacity="0.42"
                    strokeDasharray="1.8 1.4"
                  />
                  {[sanFangLines.aSelf, sanFangLines.aOpp, sanFangLines.aT1, sanFangLines.aT2].map(
                    (pt, i) => (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r={i === 0 ? 1.45 : 1.0}
                        fill={
                          i === 0
                            ? "var(--accent-cinnabar)"
                            : i === 1
                            ? "var(--accent-gold)"
                            : "var(--accent-cyan)"
                        }
                        fillOpacity="0.88"
                      />
                    )
                  )}
                </svg>
              )}

              {/* True 4x4 Classical 12-Palace Grid */}
              <div className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-1 sm:gap-2">
                {["巳", "午", "未", "申"].map((br) => {
                  const p = byBranch.get(br);
                  return p ? renderGridCell(p) : null;
                })}

                {byBranch.get("辰") && renderGridCell(byBranch.get("辰")!)}

                {/* Center 2x2 Palace: Classical Medallion with Radial Pressure Gauge */}
                <div className="col-span-2 row-span-2 surface-card rounded-lg sm:rounded-xl p-2 sm:p-3.5 flex flex-col justify-between gap-1.5 sm:gap-2 border border-[var(--accent-gold)]/55 relative z-10 overflow-hidden">
                  <span className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--accent-gold)]/45 rounded-tl-xs" />
                  <span className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[var(--accent-gold)]/45 rounded-tr-xs" />
                  <span className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[var(--accent-gold)]/45 rounded-bl-xs" />
                  <span className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[var(--accent-gold)]/45 rounded-br-xs" />

                  <div className="flex items-start justify-between gap-1.5">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[10px] sm:text-xs tone-gold font-bold flex items-center gap-1">
                        <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span className="truncate">
                          中宮 · {layerMode === "natal" ? "本命原局" : layerMode === "decadal" ? "大限疊宮" : `${ziwei.targetYearInfo.year}流年`}
                        </span>
                      </div>
                      <div className="text-[9px] sm:text-[11px] text-[var(--text-muted)] truncate">
                        {ziwei.lunarDate}
                      </div>
                      <div className="hidden sm:block text-[10.5px] text-[var(--text-muted)] truncate">
                        干支：{ziwei.chineseDate}
                      </div>
                      <div className="text-[9.5px] sm:text-[11px] leading-snug pt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                        <span>
                          大限：<strong className="tone-gold">{ziwei.targetYearInfo.decadalPalace}</strong>
                        </span>
                        <span>
                          流年：<strong className="tone-cinnabar">{ziwei.targetYearInfo.yearlyPalace}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Desktop / Tablet Semi-Circle Pressure Gauge SVG */}
                    <div className="hidden sm:flex flex-col items-center shrink-0">
                      <svg viewBox="0 0 96 56" className="w-[84px] h-[50px] select-none" aria-label="流年壓力儀表盤">
                        <path
                          d="M 10 48 A 38 38 0 0 1 86 48"
                          fill="none"
                          stroke="var(--bg-track)"
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 10 48 A 38 38 0 0 1 86 48"
                          fill="none"
                          stroke={gaugeColor}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={gaugeCirc}
                          strokeDashoffset={gaugeOffset}
                          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)" }}
                        />
                        <text x="48" y="40" textAnchor="middle" fontSize="14" fontFamily="monospace" fontWeight="bold" fill={gaugeColor}>
                          {pressure}
                        </text>
                        <text x="48" y="52" textAnchor="middle" fontSize="8" fill="var(--text-muted)">
                          流年壓力
                        </text>
                      </svg>
                    </div>
                  </div>

                  {/* Mobile Compact Pressure Bar */}
                  <div className="sm:hidden space-y-1">
                    <div className="flex justify-between items-center text-[9px]">
                      <span className="text-[var(--text-muted)]">{ziwei.targetYearInfo.year}壓力</span>
                      <span className={`font-mono font-extrabold ${pressure >= 65 ? "tone-cinnabar" : "tone-jade"}`}>
                        {pressure}/100
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bar-track overflow-hidden">
                      <div
                        className="h-full rounded-full animate-bar-reveal"
                        style={{ width: `${pressure}%`, backgroundColor: gaugeColor }}
                      />
                    </div>
                  </div>

                  {/* Clickable Yearly Mutagens Pills */}
                  <div className="space-y-1">
                    <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] font-semibold">
                      {ziwei.targetYearInfo.year} 流年四化（點擊跳宮）：
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {ziwei.targetYearInfo.yearlyMutagens.map((raw) => {
                        const match = raw.match(/^(.+?)化([祿權科忌])$/);
                        const star = match?.[1] || raw;
                        const mut = match?.[2] || "";
                        return (
                          <button
                            key={raw}
                            type="button"
                            onClick={() => jumpToStar(star)}
                            className="text-[8.5px] sm:text-[10px] px-1.5 py-0.5 rounded surface-elevated hover:border-[var(--border-strong)] font-semibold flex items-center gap-0.5 cursor-pointer active:scale-95"
                          >
                            <span>{star}</span>
                            {mut && (
                              <span
                                className={`px-1 rounded text-[8px] sm:text-[8.5px] font-extrabold ${
                                  SIHUA_BADGE[mut] || "bg-[#a62c22] text-[#fdf6e8]"
                                }`}
                              >
                                {mut}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Quick Trigger to Open Palace Bottom Sheet */}
                  <button
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    className="md:hidden w-full py-1 px-1.5 rounded-md pill-cinnabar text-[10px] font-bold text-center cursor-pointer active:scale-95 truncate"
                  >
                    詳看【{shortPalaceLabel(activePalace.name)}】▸
                  </button>

                  <div className="hidden md:flex items-center justify-between text-[10.5px] px-2 py-1 rounded-lg surface-elevated text-[var(--text-muted)]">
                    <span className="truncate">
                      身宮 <strong className="tone-gold">{ziwei.shenPalaceName}</strong>（35歲後重心）
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const shen = ziwei.palaces.find((p) => p.isBodyPalace);
                        if (shen) setActiveIdx(shen.index);
                      }}
                      className="tone-cinnabar font-bold hover:underline cursor-pointer shrink-0 ml-2"
                    >
                      定位身宮 ▸
                    </button>
                  </div>
                </div>

                {byBranch.get("酉") && renderGridCell(byBranch.get("酉")!)}
                {byBranch.get("卯") && renderGridCell(byBranch.get("卯")!)}
                {byBranch.get("戌") && renderGridCell(byBranch.get("戌")!)}

                {["寅", "丑", "子", "亥"].map((br) => {
                  const p = byBranch.get(br);
                  return p ? renderGridCell(p) : null;
                })}
              </div>
            </div>

            {/* Compact Legend Bar under 4x4 Chart */}
            <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)] px-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-cinnabar)] inline-block" />
                  本宮
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm border border-dashed border-[var(--accent-gold)] inline-block" />
                  對宮
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-cyan-bg)] border border-[var(--accent-cyan)] inline-block" />
                  三合
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-1 rounded bg-[#1b664f] text-[#fdf6e8] font-bold">祿</span>
                  <span className="px-1 rounded bg-[#8c5a14] text-[#fdf6e8] font-bold">權</span>
                  <span className="px-1 rounded bg-[#254f7a] text-[#fdf6e8] font-bold">科</span>
                  <span className="px-1 rounded bg-[#a62c22] text-[#fdf6e8] font-bold">忌</span>
                </span>
                <span className="flex items-center gap-1.5 pl-1 border-l border-[var(--border-subtle)]">
                  <span className="tone-jade font-bold">■ 吉輔</span>
                  <span className="tone-cinnabar font-bold">■ 六煞</span>
                </span>
              </div>
              <span className="hidden sm:inline">點擊十二宮即時同步右側深度解析</span>
            </div>
          </div>

          {/* VIEW B: Mobile 2-Column Large Cards */}
          {mobileView === "cards" && (
            <div className="md:hidden grid grid-cols-2 gap-2.5">
              {ziwei.palaces.map((p) => renderMobileCard(p))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Sticky Live Contextual Palace Inspector */}
        <div className="xl:col-span-5 xl:sticky xl:top-20 surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/55 transition-colors duration-200 min-w-0">
          <div key={`inline-inner-${activePalace.index}`} className="animate-scroll-reveal">
            {renderPalaceInspectorContent(false)}
          </div>
        </div>
      </div>

      {/* UNIFIED 3-TAB DEEP ZIWEI RESEARCH WORKBENCH (Zero Redundancy, Clean IA) */}
      <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2">
              <Orbit className="w-4 h-4 tone-cinnabar" />
              紫微深研工作台
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              整合六大人生面向專論、三代飛星四化軌跡與《全書》實盤命中原典，互補不重複。
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl p-1 surface-elevated border border-[var(--border-subtle)] text-xs gap-1">
            <button
              type="button"
              onClick={() => setStudioTab("six_domains")}
              className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                studioTab === "six_domains"
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              六大人生專論
            </button>
            <button
              type="button"
              onClick={() => setStudioTab("flying_timing")}
              className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                studioTab === "flying_timing"
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              飛星四化 × 風險閥
              {ziwei.huaJiAlerts.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/15">
                  {ziwei.huaJiAlerts.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setStudioTab("classics")}
              className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                studioTab === "classics"
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              《全書》古賦原典
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/15">
                {canonMatch.matched.length}
              </span>
            </button>
          </div>
        </div>

        {/* STUDIO TAB 1: Six Life Domains Thematic Synthesis (Topic-Pure V2) */}
        {studioTab === "six_domains" && (
          <MotionStaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {sixDomains.map((d) => {
              const badgeTone =
                d.tone === "jade"
                  ? "pill-jade"
                  : d.tone === "cinnabar"
                  ? "pill-cinnabar"
                  : d.tone === "indigo"
                  ? "pill-indigo"
                  : "pill-gold";
              return (
                <MotionStaggerItem key={d.id}>
                  <article className="surface-card card-interactive rounded-xl p-4 border border-[var(--border-subtle)] space-y-2.5 h-full flex flex-col justify-between text-xs">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-serif-editorial font-extrabold text-sm text-[var(--text-main)]">
                            {d.label}
                            <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                              · {d.palaceName}
                            </span>
                          </div>
                          <div className="text-[11px] tone-cinnabar font-bold mt-0.5">
                            {d.starsLabel}
                          </div>
                        </div>
                        <span className={`tag-slip text-[9.5px] font-bold shrink-0 ${badgeTone}`}>
                          {d.headline}
                        </span>
                      </div>

                      {d.signalBadges.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {d.signalBadges.map((sig) => (
                            <span
                              key={sig}
                              className="text-[9.5px] px-1.5 py-0.5 rounded-md surface-elevated border border-[var(--border-subtle)] text-[var(--text-muted)] font-semibold"
                            >
                              {sig}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="text-[11.5px] leading-[1.72] text-[var(--text-main)]/92">
                        {d.summary}
                      </p>

                      <div className="space-y-1.5 text-[11px] pt-1 border-t border-[var(--border-subtle)]/70">
                        <div className="rounded-lg px-2.5 py-1.5 bg-[var(--accent-jade)]/8 border border-[var(--accent-jade)]/18 leading-relaxed text-[var(--text-main)]/92">
                          <strong className="tone-jade">✦ 優勢：</strong>
                          {d.strength}
                        </div>
                        <div className="rounded-lg px-2.5 py-1.5 bg-[var(--accent-cinnabar)]/6 border border-[var(--accent-cinnabar)]/18 leading-relaxed text-[var(--text-main)]/92">
                          <strong className="tone-cinnabar">▸ 留意：</strong>
                          {d.watchout}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[var(--border-subtle)]/70 space-y-1.5">
                      <p className="text-[11px] leading-relaxed tone-indigo font-medium">
                        ▸ {d.action}
                      </p>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => jumpToPalaceAndFocus(d.palaceIndex)}
                          className="text-[10.5px] font-bold tone-cinnabar hover:underline cursor-pointer"
                        >
                          定位{d.palaceName} ▸
                        </button>
                      </div>
                    </div>
                  </article>
                </MotionStaggerItem>
              );
            })}
          </MotionStaggerGrid>
        )}

        {/* STUDIO TAB 2: Unified Northern-School Flying SiHua (本命/大限/流年) + Hua Ji Alerts & Empty Palaces */}
        {studioTab === "flying_timing" && (
          <div className="space-y-4">
            {/* 3-Scope Flying-Star SiHua Tracer */}
            <div className="surface-card rounded-xl p-4 border border-[var(--border-subtle)] space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="section-kicker tone-cinnabar">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cinnabar)]" />
                  北派飛星四化三代追蹤（點擊卡片直接跳宮）
                </div>
                <div className="inline-flex rounded-lg p-0.5 surface-elevated border border-[var(--border-subtle)] text-[11px]">
                  {(
                    [
                      ["ming", "本命宮干飛星"],
                      ["decadal", "大限宮干飛星"],
                      ["yearly", `${ziwei.targetYearInfo.year}流年干飛星`],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setFlyingScope(k)}
                      className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-all ${
                        flyingScope === k
                          ? "btn-imperial shadow-xs"
                          : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {activeFlyingData && (
                <>
                  <div className="text-[11.5px] text-[var(--text-main)]/92 leading-relaxed">
                    {activeFlyingData.summary}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {activeFlyingData.traces.map((tr) => {
                      const toneCls =
                        tr.sihua === "化祿"
                          ? "callout-jade"
                          : tr.sihua === "化權"
                          ? "callout-gold"
                          : tr.sihua === "化科"
                          ? "callout-indigo"
                          : "callout-cinnabar";
                      const badgeCls =
                        tr.sihua === "化祿"
                          ? "pill-jade"
                          : tr.sihua === "化權"
                          ? "pill-gold"
                          : tr.sihua === "化科"
                          ? "pill-indigo"
                          : "pill-cinnabar";
                      return (
                        <button
                          key={`${flyingScope}-${tr.sihua}-${tr.star}`}
                          type="button"
                          onClick={() => {
                            const target = ziwei.palaces.find((p) => p.name === tr.targetPalace);
                            if (target) jumpToPalaceAndFocus(target.index);
                          }}
                          className={`editorial-callout ${toneCls} text-left space-y-1.5 cursor-pointer hover:border-[var(--border-strong)] transition-all active:scale-[0.99]`}
                        >
                          <div className="flex items-center justify-between gap-1 flex-wrap">
                            <span className={`tag-slip ${badgeCls} text-[10px] font-bold`}>
                              {tr.sihua} · {tr.star}
                            </span>
                            <span className="font-mono text-[10.5px] font-bold text-[var(--text-main)]">
                              → {tr.targetPalaceShort}
                              {tr.isSelfTransform ? "（自化）" : tr.clashPalace ? ` 沖${tr.clashPalace}` : ""}
                            </span>
                          </div>
                          <div className="font-bold text-[11px] text-[var(--text-main)] leading-snug">
                            {tr.classicalCue}
                          </div>
                          <p className="text-[10.5px] leading-[1.6] text-[var(--text-muted)]">
                            {tr.actionTip}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Hua Ji Chong Alerts & Empty Palaces (Commercial Pro Gate) */}
            <PaywallGate
              tier={tier}
              feature="ziwei_huaji_alerts"
              title="解鎖本命 × 大限 × 流年「化忌疊沖」年度風險警報"
              description="提前辨識今年最容易出狀況的宮位軸線與空宮借星折算影響，讓你在關鍵決策前做好避險準備。"
              bullets={[
                "自動偵測雙化忌疊沖與流年引動本命化忌軸線",
                "量化年度時空壓力指數（0–100）與具體行動建議",
                "完整列出十二宮空宮借星清單與 70% 能量調整標記",
              ]}
              onUpgradeClick={onUpgradeClick}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="surface-card rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                  <h5 className="font-bold text-sm flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 tone-cinnabar" />
                    化忌疊沖與年度風險閥檢測
                  </h5>
                  {ziwei.huaJiAlerts.map((a, i) => (
                    <div key={i} className="surface-elevated rounded-xl p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10.5px] px-2 py-0.5 rounded font-bold ${
                            a.level === "高壓" ? "pill-cinnabar" : "pill-ochre"
                          }`}
                        >
                          {a.level}
                        </span>
                        <span className="text-[10.5px] text-[var(--text-muted)]">{a.basis}</span>
                      </div>
                      <p className="text-xs leading-relaxed">{a.description}</p>
                    </div>
                  ))}
                </div>

                <div className="surface-card rounded-xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
                  <h5 className="font-bold text-sm">空宮借對宮主星清單（70% 能量折算規則）</h5>
                  {ziwei.emptyPalaces.length > 0 ? (
                    <div className="space-y-2">
                      {ziwei.emptyPalaces.map((ep) => {
                        const targetP = ziwei.palaces.find((p) => p.name === ep.palace);
                        return (
                          <button
                            key={ep.palace}
                            type="button"
                            onClick={() => targetP && jumpToPalaceAndFocus(targetP.index)}
                            className="w-full surface-elevated hover:border-[var(--accent-gold)] border border-transparent rounded-xl p-3 flex items-center justify-between text-xs gap-2 cursor-pointer transition-all"
                          >
                            <div className="text-left">
                              <strong className="tone-indigo">{normalizePalaceKey(ep.palace)}</strong>
                              <span className="text-[var(--text-muted)] ml-1.5">
                                借對宮【{normalizePalaceKey(ep.borrowedFrom)}】
                              </span>
                            </div>
                            <span className="font-semibold text-right">{ep.stars.join(" · ")}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">
                      本命盤十二宮皆有主星進駐，無空宮借星現象。
                    </p>
                  )}
                </div>
              </div>
            </PaywallGate>
          </div>
        )}

        {/* STUDIO TAB 3: Classical Verses (《全書・骨髓賦／太微賦》× 倪海廈《天紀》) */}
        {studioTab === "classics" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-muted)]">
                依據命宮主星（{canonMatch.mingStars.join("、") || "空宮借星"}）與三方四正星群，自 36 條《骨髓賦／太微賦／天紀》精準檢索：
              </span>
              <div className="flex flex-wrap gap-1">
                {classicCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setClassicFilter(cat)}
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold cursor-pointer transition-all ${
                      classicFilter === cat
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredVerses.length > 0 ? (
              <MotionStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredVerses.slice(0, 6).map((v) => (
                  <MotionStaggerItem key={v.id}>
                    <article className="surface-card card-interactive rounded-xl p-4 border border-[var(--border-subtle)] space-y-2.5 h-full flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-serif-editorial font-extrabold text-sm sm:text-[15px] text-[var(--text-main)] tracking-wide">
                            {v.name}
                          </span>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                              v.category === "定貴局"
                                ? "pill-gold"
                                : v.category === "定富局"
                                ? "pill-jade"
                                : v.category === "定才藝與異途"
                                ? "pill-indigo"
                                : "pill-cinnabar"
                            }`}
                          >
                            {v.category}
                          </span>
                        </div>
                        <blockquote className="text-xs px-3 py-2 rounded-lg surface-elevated border-l-3 border-[var(--accent-gold)] text-[var(--text-main)]/95">
                          「{v.originalVerse}」
                        </blockquote>
                        <p className="text-xs leading-[1.78] text-[var(--text-main)]/90">
                          {v.plainMeaning}
                        </p>
                      </div>
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11.5px] px-3 py-2 rounded-lg surface-elevated leading-relaxed">
                          <strong className="tone-jade">▸ 現代應用：</strong>
                          {v.modernAdvice}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] tracking-wide">
                          典籍出處：{v.sourceBook}
                        </div>
                      </div>
                    </article>
                  </MotionStaggerItem>
                ))}
              </MotionStaggerGrid>
            ) : (
              <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                此分類暫無命中原典，請切換「全部」檢視完整命中古賦。
              </p>
            )}
          </div>
        )}
      </section>

      {/* Mobile Native-Style Bottom Sheet Drawer (Portaled directly to document.body) */}
      {mounted &&
        sheetOpen &&
        createPortal(
          <div
            className={`${
              typeof document !== "undefined" && document.querySelector(".theme-ink")
                ? "theme-ink"
                : ""
            } fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4`}
            onClick={() => setSheetOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="紫微宮位詳解抽屜"
          >
            <div
              className="w-full sm:max-w-xl max-h-[84vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl surface-card text-[var(--text-main)] p-4 sm:p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] border-t-2 sm:border-2 border-[var(--accent-gold)] shadow-2xl animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-3 sm:hidden" />
              {renderPalaceInspectorContent(true)}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

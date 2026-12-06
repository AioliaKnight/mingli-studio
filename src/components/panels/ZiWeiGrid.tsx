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
import { MotionStaggerGrid, MotionStaggerItem } from "@/components/common/MotionPrimitives";
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Grid2x2,
  Layers,
  List,
  Sparkles,
  X,
} from "lucide-react";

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

// Exact clockwise 12-palace cycle matching iztro index order (卯→辰→巳→午...)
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
  const [selectedPatternName, setSelectedPatternName] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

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
  const sanFangSet = new Set(sanFangIndices);
  const oppIdx = sanFangIndices[1];
  const trine1Idx = sanFangIndices[2];
  const trine2Idx = sanFangIndices[3];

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
        className={`relative min-w-0 overflow-hidden text-left rounded-lg sm:rounded-xl p-1 sm:p-2.5 md:p-3 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[100px] sm:min-h-[128px] md:min-h-[140px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] active:scale-[0.98] ${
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
                  className={`inline-flex items-center max-w-full text-[9.5px] sm:text-xs leading-tight px-1 sm:px-1.5 py-[1px] sm:py-0.5 rounded ${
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
                      className={`text-[7.5px] sm:text-[10px] ml-[1px] sm:ml-0.5 shrink-0 ${
                        isBright ? "tone-gold font-extrabold" : "opacity-75"
                      }`}
                    >
                      {st.brightness}
                    </span>
                  )}
                  {st.mutagen && (
                    <span
                      className={`ml-[1.5px] sm:ml-0.5 px-[2.5px] sm:px-1 rounded text-[7.5px] sm:text-[10px] leading-tight font-extrabold shrink-0 ${
                        SIHUA_BADGE[st.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                      }`}
                    >
                      {st.mutagen}
                    </span>
                  )}
                  {yMut && (
                    <span
                      className={`ml-[1.5px] px-[2.5px] rounded text-[7.5px] sm:text-[9px] leading-tight font-extrabold shrink-0 ring-1 ring-white/60 ${
                        SIHUA_BADGE[yMut]
                      }`}
                      title={`流年化${yMut}`}
                    >
                      流{yMut}
                    </span>
                  )}
                  {st.borrowed && (
                    <span className="text-[7.5px] sm:text-[9px] ml-[1px] opacity-80 shrink-0">借</span>
                  )}
                </span>
              );
            })}
          </div>

          {/* Minor Stars (compact 2 on mobile, up to 4 on sm+) */}
          {p.minorStars.length > 0 && (
            <div className="flex flex-wrap gap-x-1 gap-y-0 leading-tight">
              {p.minorStars.slice(0, 4).map((st, i) => {
                const yMut = layerMode === "yearly" ? yearlyMutagenMap.get(st.name) : undefined;
                return (
                  <span
                    key={st.name}
                    className={`text-[8.5px] sm:text-[10px] text-[var(--text-muted)] ${
                      i >= 2 && !yMut ? "hidden sm:inline" : "inline"
                    }`}
                  >
                    {st.name}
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
              {p.minorStars.length > 2 && (
                <span className="sm:hidden text-[8px] text-[var(--text-muted)] opacity-75">
                  +{p.minorStars.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section: Age Range, Overlay Badge (本命/大限/流年), Palace Name & Stem-Branch */}
        <div className="pt-1 sm:pt-2 mt-1 sm:mt-2 border-t border-[var(--border-subtle)]/80 space-y-0.5">
          <div className="flex items-center justify-between gap-0.5 text-[8.5px] sm:text-[10px] font-mono text-[var(--text-muted)] leading-none">
            <span>
              {p.decadalRange[0]}–{p.decadalRange[1]}
              <span className="hidden sm:inline">歲</span>
            </span>
            <div className="flex items-center gap-0.5">
              {overlay ? (
                <span className={`px-1 py-[0.5px] rounded font-sans font-extrabold text-[8px] sm:text-[9.5px] ${overlay.tone}`}>
                  {overlay.label}
                </span>
              ) : (
                <>
                  {isYearly && (
                    <span className="px-1 rounded bg-[#1b664f]/20 tone-jade font-sans font-bold text-[8px] sm:text-[9px]">
                      流
                    </span>
                  )}
                  {isDecadal && (
                    <span className="px-1 rounded bg-[#8c5a14]/20 tone-gold font-sans font-bold text-[8px] sm:text-[9px]">
                      限
                    </span>
                  )}
                </>
              )}
              {isOpp && (
                <span className="px-1 rounded pill-gold font-sans font-bold text-[8px] sm:text-[9px]">
                  對
                </span>
              )}
              {isTrine && (
                <span className="px-1 rounded pill-indigo font-sans font-bold text-[8px] sm:text-[9px]">
                  合
                </span>
              )}
            </div>
          </div>

          <div className="flex items-end justify-between gap-0.5 leading-none">
            <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
              <span className="text-[10.5px] sm:text-xs font-extrabold truncate">
                <span className="sm:hidden">{shortPalaceLabel(p.name)}</span>
                <span className="hidden sm:inline">{normalizePalaceKey(p.name)}</span>
              </span>
              {p.isBodyPalace && (
                <span className="text-[8px] sm:text-[9px] px-1 py-[0.5px] rounded seal-stamp font-bold shrink-0">
                  身
                </span>
              )}
              {p.isEmptyPalace && (
                <span className="hidden sm:inline text-[9px] px-1 rounded pill-indigo shrink-0">
                  空
                </span>
              )}
            </div>
            <span className="text-[9.5px] sm:text-[11px] font-mono font-bold tone-gold shrink-0">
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
    const notedSubStars = [
      ...activePalace.minorStars.map((s) => s.name),
      ...activePalace.adjectiveStars,
    ]
      .filter((name, idx, arr) => arr.indexOf(name) === idx && Boolean(ZIWEI_STARS_DB[name]))
      .slice(0, 6);

    return (
      <div className="space-y-3">
        {/* Header with Prev / Next Palace Navigation */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-serif-editorial text-base sm:text-lg font-extrabold tone-cinnabar">
                {normalizePalaceKey(activePalace.name)}（{activePalace.heavenlyStem}
                {activePalace.earthlyBranch}）
              </span>
              {activePalace.isBodyPalace && (
                <span className="text-[10px] px-1.5 py-0.5 rounded seal-stamp font-bold">身宮</span>
              )}
              <span className="tag-metric">
                {activePalace.decadalRange[0]}–{activePalace.decadalRange[1]} 歲大限
              </span>
              <span className="tag-slip pill-gold font-bold">
                大限{activeDecadalRole}宮 · 流年{activeYearlyRole}宮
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
              className="w-8 h-8 rounded-lg surface-elevated flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStepPalace(1)}
              aria-label="下一宮"
              className="w-8 h-8 rounded-lg surface-elevated flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {isSheet && (
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="關閉宮位抽屜"
                className="w-8 h-8 rounded-lg pill-cinnabar flex items-center justify-center cursor-pointer ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive SanFang SiZheng Quick-Jump Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-[var(--text-muted)] font-semibold inline-flex items-center gap-1">
            <TermExplain term="三方四正" className="font-bold tone-gold" />
            <span>跳轉：</span>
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

        {/* Classical Note */}
        {ZIWEI_PALACES_DB[normalizePalaceKey(activePalace.name)]?.sanFangNote && (
          <div className="editorial-callout callout-gold text-xs leading-relaxed">
            <strong className="tone-gold">典籍解宮：</strong>
            {ZIWEI_PALACES_DB[normalizePalaceKey(activePalace.name)].sanFangNote}
          </div>
        )}

        {/* Interactive Palace-Stem Flying SiHua (本宮宮干四化飛星落宮追蹤) */}
        {activePalaceFly && (
          <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <strong className="text-[11px] tone-cinnabar">
                ✦ {normalizePalaceKey(activePalace.name)}干【{activePalace.heavenlyStem}】飛星四化（{activePalaceFly.formula}）
              </strong>
              <span className="tag-metric text-[10px]">點選飛化跳轉目標宮</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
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
                    <div className="text-[10px] text-[var(--text-muted)] truncate">
                      {tr.isSelfTransform ? "本宮自化" : tr.clashPalace ? `沖${tr.clashPalace}` : tr.classicalCue}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty Palace or Minor/Adjective Star Tags */}
        {activePalace.isEmptyPalace ? (
          <p className="text-xs px-3 py-2 rounded-xl pill-indigo leading-relaxed">
            ⚡ 此宮無主星（空宮），已借對宮【{activePalace.borrowedFrom}】主星（
            {activePalace.majorStars.map((s) => s.name).join("、")}），能量按 70% 折算，象徵高度環境可塑性。
          </p>
        ) : (
          (() => {
            const subTags = [
              ...activePalace.minorStars.map((s) => `${s.name}${s.mutagen ? `[${s.mutagen}]` : ""}`),
              ...activePalace.adjectiveStars,
            ].slice(0, 10);
            if (subTags.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[var(--text-muted)]">輔雜曜：</span>
                {subTags.map((label) => (
                  <span key={label} className="text-[11px] px-2 py-0.5 rounded-md surface-elevated">
                    {label}
                  </span>
                ))}
              </div>
            );
          })()
        )}

        {/* Major Stars Deep Interpretation */}
        {activePalace.majorStars.length > 0 && (
          <div className="space-y-2">
            {activePalace.majorStars.map((st) => {
              const starClassic = ZIWEI_STARS_DB[st.name];
              return (
                <div
                  key={st.name}
                  className="text-xs leading-relaxed text-[var(--text-main)]/92 surface-elevated rounded-xl px-3.5 py-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <strong className="font-serif-editorial text-sm tone-cinnabar">
                        ★ {st.name}
                        {st.brightness ? `（${st.brightness}）` : ""}
                        {st.borrowed ? "・對宮借星" : ""}
                      </strong>
                      {st.mutagen && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                            SIHUA_BADGE[st.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                          }`}
                        >
                          生年化{st.mutagen}
                        </span>
                      )}
                    </div>
                    {starClassic && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-semibold">
                        {starClassic.element} · {starClassic.huaQi}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-[1.75]">
                    {starClassic
                      ? `${starClassic.mingTrait} ${starClassic.careerWealth}`
                      : ZIWEI_STAR_PLAIN[st.name] || "核心主星能量進駐，主導本宮特質。"}
                  </p>
                  {starClassic && (
                    <div className="text-[11px] tone-indigo pt-1 border-t border-[var(--border-subtle)]/60">
                      <strong>四化要訣：</strong>
                      {starClassic.siHuaNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Minor & Malefic Stars Classical Notes */}
        {notedSubStars.length > 0 && (
          <div className="space-y-1.5 pt-1 border-t border-[var(--border-subtle)]/70">
            <div className="text-[11px] font-bold tone-gold">本宮輔煞星典籍精解（六吉・六煞・祿馬・雜曜）</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {notedSubStars.map((name) => {
                const info = ZIWEI_STARS_DB[name];
                if (!info) return null;
                const badgeClass =
                  info.tier === "六煞"
                    ? "pill-cinnabar"
                    : info.tier === "六吉" || info.tier === "祿馬"
                    ? "pill-jade"
                    : "pill-gold";
                return (
                  <div
                    key={name}
                    className="text-[11px] surface-elevated rounded-lg px-2.5 py-2 leading-relaxed space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <strong className="text-[var(--text-main)]">
                        {info.name}
                        <span className="text-[10px] font-normal text-[var(--text-muted)] ml-1">
                          {info.huaQi}
                        </span>
                      </strong>
                      <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold shrink-0 ${badgeClass}`}>
                        {info.tier}
                      </span>
                    </div>
                    <p className="text-[var(--text-muted)]">{info.mingTrait}</p>
                  </div>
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
  const gaugeCirc = Math.PI * gaugeRadius; // half-circle arc length
  const gaugeOffset = gaugeCirc * (1 - pressure / 100);
  const gaugeColor = pressure >= 68 ? "#a62c22" : pressure >= 45 ? "#b07d24" : "#1b664f";

  return (
    <div className="space-y-4 sm:space-y-5">
      <InfoExplainer
        title="進階「三代疊宮（本命／大限／流年）× 紫微十二宮星儀」用法"
        summary="除了本命盤，現在可直接一鍵切換「大限疊宮」與「流年疊宮」，系統會即時在十二宮疊加「限命／流命／流財／流官」與流年四化星！"
        details={[
          "點擊上方任一「格局金章」（如陽梁昌祿、日照雷門）可展開《紫微斗數全書》成格條件與實戰心法。",
          "點擊十二宮任一格，中宮自動以流光虛線繪出「對宮＋三合」聯動三角；點選流年四化晶片可直接跳轉該星所在宮位。",
          "手機版支援「傳統方盤（一屏免橫滑）」與「十二宮卡片」一鍵切換，搭配底部滑升抽屜與 12 宮快選膠囊，單手就能完整看盤。",
        ]}
      />

      {/* Top Pattern Badges (Now Interactive!) & Color-Coded Si Hua Strip */}
      <div className="antique-frame rounded-2xl p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs tone-gold font-bold">
            <Layers className="w-4 h-4" />
            紫微斗數十二宮星儀（{ziwei.fiveElementsClass}）
          </div>
          <span className="tag-metric">
            命主{ziwei.soulMaster} · 身主{ziwei.bodyMaster} · 身宮{ziwei.shenPalaceName}
          </span>
        </div>

        {/* Clickable Pattern Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {ziwei.patternBadges.map((b) => {
            const isOpen = selectedPatternName === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedPatternName(isOpen ? null : b)}
                className={`text-[11px] px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                  isOpen ? "btn-imperial shadow-xs" : "pill-gold hover:border-[var(--border-strong)]"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {b}
              </button>
            );
          })}
          <span className="text-[10.5px] text-[var(--text-muted)] ml-1">點擊格局看典籍詳解</span>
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
                此格局由命宮三方四正星群會照構成，代表你具備鮮明的核心天賦結構，建議結合下方命宮與官祿、財帛三方合參。
              </p>
            )}
          </div>
        )}

        {/* Clickable Natal SiHua 4-Chip Strip */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 text-[11px] pt-1 border-t border-[var(--border-subtle)]/70">
          {ziwei.siHuaSummary.map((s) => (
            <button
              key={`${s.mutagen}-${s.star}`}
              type="button"
              onClick={() => {
                const target = ziwei.palaces.find((p) => p.name === s.palace);
                if (target) setActiveIdx(target.index);
              }}
              className="px-2 py-1 rounded-lg surface-elevated hover:border-[var(--border-strong)] flex items-center justify-between sm:justify-start gap-1.5 cursor-pointer active:scale-95"
            >
              <span className="flex items-center gap-1 font-bold">
                <span
                  className={`px-1 py-0.2 rounded text-[10px] font-extrabold ${
                    SIHUA_BADGE[s.mutagen] || "bg-[#a62c22] text-[#fdf6e8]"
                  }`}
                >
                  {s.mutagen}
                </span>
                <span>{s.star}</span>
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">{shortPalaceLabel(s.palace)}</span>
            </button>
          ))}
        </div>

        {/* Northern-School Flying-Star SiHua (北派飛星四化・祿權科忌落宮軌跡) */}
        {ziwei.flyingSiHua && (() => {
          const activeFly =
            layerMode === "yearly" && ziwei.flyingSiHua?.yearly
              ? ziwei.flyingSiHua.yearly
              : ziwei.flyingSiHua?.mingPalace;
          if (!activeFly) return null;
          return (
            <div className="pt-3 border-t border-[var(--border-subtle)]/75 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="section-kicker tone-cinnabar">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cinnabar)]" />
                  北派飛星四化實算 · {activeFly.sourceLabel}（{activeFly.formula}）
                </div>
                <span className="tag-slip text-[10px] text-[var(--text-muted)]">
                  點擊卡片直接高亮目標宮位
                </span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                {activeFly.summary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {activeFly.traces.map((tr) => {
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
                      key={`${tr.sihua}-${tr.star}`}
                      type="button"
                      onClick={() => {
                        const target = ziwei.palaces.find((p) => p.name === tr.targetPalace);
                        if (target) setActiveIdx(target.index);
                      }}
                      className={`editorial-callout ${toneCls} text-left space-y-1 cursor-pointer hover:border-[var(--border-strong)] transition-all active:scale-[0.99]`}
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
                      <p className="text-[10.5px] leading-[1.6] text-[var(--text-muted)] line-clamp-2">
                        {tr.actionTip}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Control Strip: 3-Layer Perspective Switcher (本命/大限/流年) + Mobile View Switcher + 12-Palace Thumb Rail */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* 3-Generation Layer Switcher */}
          <div className="inline-flex rounded-xl p-0.5 surface-card border border-[var(--border-strong)]/60 text-[11px]">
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
                className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer active:scale-95 ${
                  layerMode === k ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="md:hidden text-[11px] px-2.5 py-1.5 rounded-lg pill-cinnabar font-bold flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Expand className="w-3 h-3" />
              全頁詳解
            </button>

            <div className="md:hidden inline-flex rounded-lg p-0.5 surface-elevated text-[11px] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setMobileView("grid")}
                className={`px-2 py-1 rounded-md flex items-center gap-1 cursor-pointer ${
                  mobileView === "grid" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
                }`}
              >
                <Grid2x2 className="w-3 h-3" />
                方盤
              </button>
              <button
                type="button"
                onClick={() => setMobileView("cards")}
                className={`px-2 py-1 rounded-md flex items-center gap-1 cursor-pointer ${
                  mobileView === "cards" ? "btn-imperial font-bold" : "text-[var(--text-muted)]"
                }`}
              >
                <List className="w-3 h-3" />
                卡片
              </button>
            </div>
          </div>
        </div>

        {/* 12-Palace Thumb Quick-Jump Horizontal Rail */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar snap-x">
          {orderedQuickPalaces.map((p) => {
            const isSel = p.index === activeIdx;
            const isSF = sanFangSet.has(p.index) && !isSel;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => setActiveIdx(p.index)}
                className={`snap-start shrink-0 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 border active:scale-95 ${
                  isSel
                    ? "btn-imperial border-transparent shadow-sm"
                    : isSF
                    ? "pill-indigo"
                    : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)]"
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
      </div>

      {/* VIEW A: Zero-Horizontal-Scroll 4x4 Traditional Square Chart */}
      <div
        className={`${
          mobileView === "cards" ? "hidden md:block" : "block"
        } antique-frame rounded-2xl p-1.5 sm:p-3.5 md:p-5`}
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
          <div className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-1 sm:gap-2.5">
            {["巳", "午", "未", "申"].map((br) => {
              const p = byBranch.get(br);
              return p ? renderGridCell(p) : null;
            })}

            {byBranch.get("辰") && renderGridCell(byBranch.get("辰")!)}

            {/* Center 2x2 Palace: Classical Medallion with Corner Filigree + Radial Pressure Gauge */}
            <div className="col-span-2 row-span-2 surface-card rounded-lg sm:rounded-xl p-2 sm:p-4 flex flex-col justify-between gap-1.5 sm:gap-2.5 border border-[var(--accent-gold)]/55 relative z-10 overflow-hidden">
              {/* Subtle Antique Brass Corner Brackets */}
              <span className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--accent-gold)]/45 rounded-tl-xs" />
              <span className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[var(--accent-gold)]/45 rounded-tr-xs" />
              <span className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[var(--accent-gold)]/45 rounded-bl-xs" />
              <span className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[var(--accent-gold)]/45 rounded-br-xs" />

              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] sm:text-xs tone-gold font-bold flex items-center gap-1">
                    <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span className="truncate">
                      中宮 · {layerMode === "natal" ? "本命原局" : layerMode === "decadal" ? "大限疊宮" : `${ziwei.targetYearInfo.year}流年`}
                    </span>
                  </div>
                  <div className="text-[9.5px] sm:text-xs text-[var(--text-muted)] truncate">
                    {ziwei.fiveElementsClass} · {ziwei.lunarDate}
                  </div>
                  <div className="hidden sm:block text-[11px] text-[var(--text-muted)] truncate">
                    干支：{ziwei.chineseDate}
                  </div>
                  <div className="text-[10px] sm:text-xs leading-snug pt-0.5 flex flex-col sm:flex-row sm:gap-2">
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
                  <svg viewBox="0 0 96 56" className="w-[92px] h-[54px] select-none" aria-label="流年壓力儀表盤">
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
                <div className="flex justify-between items-center text-[9.5px]">
                  <span className="text-[var(--text-muted)]">{ziwei.targetYearInfo.year}流年壓力</span>
                  <span
                    className={`font-mono font-extrabold ${
                      pressure >= 65 ? "tone-cinnabar" : "tone-jade"
                    }`}
                  >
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
                <div className="text-[9px] sm:text-[10.5px] text-[var(--text-muted)] font-semibold">
                  {ziwei.targetYearInfo.year} 流年四化（點擊星曜跳宮）：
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
                        className="text-[8.5px] sm:text-[10.5px] px-1.5 py-0.5 rounded surface-elevated hover:border-[var(--border-strong)] font-semibold flex items-center gap-0.5 cursor-pointer active:scale-95"
                      >
                        <span>{star}</span>
                        {mut && (
                          <span
                            className={`px-1 rounded text-[8px] sm:text-[9px] font-extrabold ${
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

              <div className="hidden md:flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg surface-elevated text-[var(--text-muted)]">
                <span>
                  身宮落入 <strong className="tone-gold">{ziwei.shenPalaceName}</strong>（35 歲後人生重心）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const shen = ziwei.palaces.find((p) => p.isBodyPalace);
                    if (shen) setActiveIdx(shen.index);
                  }}
                  className="tone-cinnabar font-bold hover:underline cursor-pointer shrink-0 ml-2"
                >
                  跳至身宮 ▸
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
        <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)] px-1">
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
          </div>
          <span className="hidden sm:inline">支援本命／大限／流年三代疊宮即時切換</span>
        </div>
      </div>

      {/* VIEW B: Mobile 2-Column Large Cards */}
      {mobileView === "cards" && (
        <div className="md:hidden grid grid-cols-2 gap-2.5">
          {ziwei.palaces.map((p) => renderMobileCard(p))}
        </div>
      )}

      {/* Inline Focused Palace Inspector Card (Smooth update without outer remount flash) */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/55 transition-colors duration-200">
        <div key={`inline-inner-${activePalace.index}`} className="animate-scroll-reveal">
          {renderPalaceInspectorContent(false)}
        </div>
      </div>

      {/* Classical ZiWei DouShu Canon Matcher: 《紫微斗數全書・骨髓賦／太微賦》× 倪海廈《天紀》 */}
      {(() => {
        const canonMatch = matchZiWeiClassicalVerses(ziwei.palaces);
        if (canonMatch.matched.length === 0) return null;
        return (
          <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial font-bold text-sm sm:text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4 tone-gold shrink-0" />
                  《紫微斗數全書・骨髓賦／太微賦》× 倪海廈《天紀》實盤命中原典
                </h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  依據你命宮主星（{canonMatch.mingStars.join("、") || "空宮借星"}）與三方四正星曜結構，自動檢索 36 條古籍定富貴貧雜原典。
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                命中 {canonMatch.matched.length} 條古賦
              </span>
            </div>

            <MotionStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {canonMatch.matched.slice(0, 6).map((v) => (
                <MotionStaggerItem key={v.id}>
                  <article className="surface-card card-interactive rounded-xl p-4 border border-[var(--border-subtle)] space-y-2.5 h-full flex flex-col justify-between">
                    <div className="space-y-2.5">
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
                      <p className="text-xs sm:text-[13px] leading-[1.8] text-[var(--text-main)]/90">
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
          </section>
        );
      })()}

      {/* Mobile Native-Style Bottom Sheet Drawer (Portaled directly to document.body so fixed positioning is NEVER trapped!) */}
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

      {/* Hua Ji Chong Alerts (Commercial Pro Gate) */}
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
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 tone-cinnabar" />
              化忌疊沖與年度風險閥檢測
            </h4>
            {ziwei.huaJiAlerts.map((a, i) => (
              <div key={i} className="surface-elevated rounded-xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                      a.level === "高壓" ? "pill-cinnabar" : "pill-ochre"
                    }`}
                  >
                    {a.level}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">{a.basis}</span>
                </div>
                <p className="text-xs leading-relaxed">{a.description}</p>
              </div>
            ))}
          </div>

          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="font-bold text-sm">空宮借對宮主星清單（能量降階 70% 規則）</h4>
            {ziwei.emptyPalaces.length > 0 ? (
              <div className="space-y-2">
                {ziwei.emptyPalaces.map((ep) => (
                  <div
                    key={ep.palace}
                    className="surface-elevated rounded-xl p-3 flex items-center justify-between text-xs gap-2"
                  >
                    <div>
                      <strong className="tone-indigo">{ep.palace}</strong>
                      <span className="text-[var(--text-muted)] ml-1.5">借對宮【{ep.borrowedFrom}】</span>
                    </div>
                    <span className="font-semibold text-right">{ep.stars.join(" · ")}</span>
                  </div>
                ))}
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
  );
}

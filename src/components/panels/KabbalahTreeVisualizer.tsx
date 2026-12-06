"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Sparkles,
  Zap,
  Compass,
  Layers,
  Flame,
  Eye,
  EyeOff,
  Box,
  Grid,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  BookOpen,
  ArrowRight,
  Palette,
  Hash,
  Gem,
} from "lucide-react";
import {
  analyzeKabbalahSpread,
  COLOR_SCALES_META,
  HERMETIC_THREE_VEILS,
  KABBALAH_22_PATHS,
  KABBALAH_SVG_HEIGHT,
  KABBALAH_SVG_WIDTH,
  LIGHTNING_FLASH_SEQUENCE,
  PATH_BY_NUMBER,
  SEPHIROTH_10_NODES,
  SEPHIROTH_MAP,
  SEPHIROTH_NODES,
  SERPENT_OF_WISDOM_NODES,
  THREE_NEGATIVE_VEILS,
  type ColorScaleKey,
  type ColorScaleSwatch,
  type KabbalahPathDef,
  type SephirahId,
  type SephirahNode,
} from "@/lib/data/kabbalahTreeDB";
import {
  calculateHebrewGematria,
  SACRED_GEMATRIA_LEXICON,
} from "@/lib/engines/kabbalahGematriaEngine";
import { getTarotArtworkPath } from "@/lib/data/tarot78DB";
import type { DrawnTarotCard } from "@/lib/types";
import { AppDialog } from "@/components/common/AppDialog";
import type { KabbalahPathLabelMode } from "./KabbalahTree3DCanvas";

const KabbalahTree3DCanvas = dynamic(
  () => import("./KabbalahTree3DCanvas").then((m) => m.KabbalahTree3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[560px] sm:h-[640px] rounded-2xl border border-[var(--accent-gold)]/35 bg-[#0c0a1e] flex flex-col items-center justify-center gap-2 text-amber-200/85">
        <div className="w-8 h-8 rounded-full border-2 border-amber-300/30 border-t-amber-300 animate-spin" />
        <div className="text-xs font-bold">正在啟動 3D WebGL 卡巴拉星際光柱⋯</div>
      </div>
    ),
  },
);

interface KabbalahTreeVisualizerProps {
  cards: DrawnTarotCard[];
}

const LIGHTNING_POLYLINE_2D = LIGHTNING_FLASH_SEQUENCE.map((id) => {
  const n = SEPHIROTH_MAP[id];
  return `${n.x},${n.y}`;
}).join(" ");

const SERPENT_POLYLINE_2D = SERPENT_OF_WISDOM_NODES.map((id) => {
  const n = SEPHIROTH_MAP[id];
  return `${n.x},${n.y}`;
}).join(" ");

function isDarkHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 146;
}

/** Deterministic SVG fleck coordinates inside a unit circle (no Math.random hydration mismatch) */
const FLECK_POINTS: Array<[number, number, number]> = [
  [-0.55, -0.45, 2.2],
  [0.48, -0.52, 2.0],
  [-0.12, -0.72, 1.8],
  [0.68, -0.1, 2.1],
  [-0.72, 0.08, 1.9],
  [0.18, 0.66, 2.2],
  [-0.46, 0.56, 2.0],
  [0.52, 0.44, 1.9],
  [-0.24, 0.22, 1.6],
  [0.28, -0.22, 1.7],
  [-0.64, -0.22, 1.6],
  [0.36, 0.2, 1.5],
];

/** CSS Swatch Preview Circle supporting solid, quartered 4-element Malkuth, rayed, and flecked Liber 777 styles */
function LiberSwatchDot({
  swatch,
  sizeClass = "w-3.5 h-3.5",
  overrideHex,
}: {
  swatch: ColorScaleSwatch;
  sizeClass?: string;
  overrideHex?: string;
}) {
  if (overrideHex) {
    return (
      <span
        className={`${sizeClass} rounded-full border border-white/50 shrink-0 shadow-2xs`}
        style={{ backgroundColor: overrideHex }}
      />
    );
  }
  const eff = swatch.effect;
  if (eff?.type === "quartered") {
    const [citrine, olive, russet, black] = eff.colors;
    return (
      <span
        className={`${sizeClass} rounded-full border border-amber-300/80 shrink-0 shadow-2xs`}
        style={{
          background: `conic-gradient(from -45deg, ${citrine} 0deg 90deg, ${olive} 90deg 180deg, ${black} 180deg 270deg, ${russet} 270deg 360deg)`,
        }}
        title={swatch.label}
      />
    );
  }
  if (eff?.type === "rayed") {
    const rayCol = eff.colors[0] || "#FACC15";
    return (
      <span
        className={`${sizeClass} rounded-full border border-white/50 shrink-0 shadow-2xs`}
        style={{
          background: `repeating-conic-gradient(${swatch.hex} 0deg 20deg, ${rayCol} 20deg 30deg)`,
        }}
        title={swatch.label}
      />
    );
  }
  if (eff?.type === "flecked") {
    const f0 = eff.colors[0] || "#FACC15";
    const f1 = eff.colors[1] || f0;
    return (
      <span
        className={`${sizeClass} rounded-full border border-white/50 shrink-0 shadow-2xs`}
        style={{
          backgroundColor: swatch.hex,
          backgroundImage: `radial-gradient(${f0} 22%, transparent 25%), radial-gradient(${f1} 22%, transparent 25%)`,
          backgroundSize: "6px 6px",
          backgroundPosition: "0 0, 3px 3px",
        }}
        title={swatch.label}
      />
    );
  }
  return (
    <span
      className={`${sizeClass} rounded-full border border-white/50 shrink-0 shadow-2xs`}
      style={{ backgroundColor: swatch.hex }}
      title={swatch.label}
    />
  );
}

type ModalInspectTarget =
  | { kind: "sphere"; id: SephirahId }
  | { kind: "path"; pathNumber: number }
  | null;

const GEMATRIA_PRESETS = [
  { label: "קבלה 卡巴拉 (137)", value: "קבלה" },
  { label: "אור 光 (207)", value: "אור" },
  { label: "אהבה 愛 (13)", value: "אהבה" },
  { label: "יהוה 四字神名 (26)", value: "יהוה" },
  { label: "חסד 慈悲 (72)", value: "חסד" },
  { label: "מלכות 王國 (496)", value: "מלכות" },
  { label: "כתר 王冠 (620)", value: "כתר" },
  { label: "נחש 智慧之蛇 (358)", value: "נחש" },
  { label: "תיקון 修復 (566)", value: "תיקון" },
];

export function KabbalahTreeVisualizer({ cards }: KabbalahTreeVisualizerProps) {
  const report = useMemo(() => analyzeKabbalahSpread(cards), [cards]);

  const [renderMode, setRenderMode] = useState<"3d" | "2d">("3d");
  const [flowMode, setFlowMode] = useState<"lightning" | "serpent">(report.flowRoute.mode);
  const [colorScale, setColorScale] = useState<ColorScaleKey>("queen");
  const [pathLabelMode, setPathLabelMode] = useState<KabbalahPathLabelMode>("tarot");
  const [showThreeVeils, setShowThreeVeils] = useState(false);
  const [qliphothMode, setQliphothMode] = useState(false);

  const [modalTarget, setModalTarget] = useState<ModalInspectTarget>(null);
  const [gematriaModalOpen, setGematriaModalOpen] = useState(false);
  const [gematriaInput, setGematriaInput] = useState("קבלה");
  const [directoryTab, setDirectoryTab] = useState<"spheres" | "paths">("spheres");

  const gematriaResult = useMemo(
    () => calculateHebrewGematria(gematriaInput),
    [gematriaInput],
  );

  const visibleSpheres: SephirahNode[] = showThreeVeils ? SEPHIROTH_NODES : SEPHIROTH_10_NODES;

  const selectedSphereId: SephirahId | null =
    modalTarget?.kind === "sphere" ? modalTarget.id : null;
  const selectedPathNumber: number | null =
    modalTarget?.kind === "path" ? modalTarget.pathNumber : null;

  const inspectedSphere: SephirahNode | null = selectedSphereId
    ? SEPHIROTH_MAP[selectedSphereId]
    : null;
  const inspectedPath: KabbalahPathDef | null = selectedPathNumber
    ? PATH_BY_NUMBER[selectedPathNumber] || null
    : null;

  const connectedPathsForSphere = useMemo(() => {
    if (!inspectedSphere) return [];
    if (inspectedSphere.id === "daath") {
      return KABBALAH_22_PATHS.filter((p) => p.pathNumber === 13 || p.pathNumber === 14);
    }
    return KABBALAH_22_PATHS.filter(
      (p) => p.from === inspectedSphere.id || p.to === inspectedSphere.id,
    );
  }, [inspectedSphere]);

  const handleStepModal = (delta: -1 | 1) => {
    if (!modalTarget) return;
    if (modalTarget.kind === "sphere") {
      const list = visibleSpheres;
      const idx = list.findIndex((s) => s.id === modalTarget.id);
      if (idx === -1) return;
      const next = list[(idx + delta + list.length) % list.length];
      setModalTarget({ kind: "sphere", id: next.id });
    } else {
      const list = KABBALAH_22_PATHS;
      const idx = list.findIndex((p) => p.pathNumber === modalTarget.pathNumber);
      if (idx === -1) return;
      const next = list[(idx + delta + list.length) % list.length];
      setModalTarget({ kind: "path", pathNumber: next.pathNumber });
    }
  };

  const modalIndexLabel = useMemo(() => {
    if (!modalTarget) return "";
    if (modalTarget.kind === "sphere") {
      const idx = visibleSpheres.findIndex((s) => s.id === modalTarget.id);
      return `第 ${idx + 1} / ${visibleSpheres.length} 質點`;
    }
    const idx = KABBALAH_22_PATHS.findIndex((p) => p.pathNumber === modalTarget.pathNumber);
    return `第 ${idx + 1} / 22 條路徑`;
  }, [modalTarget, visibleSpheres]);

  const phasePillClass =
    report.lurianic.phase === "shevirah"
      ? "pill-cinnabar"
      : report.lurianic.phase === "tzimtzum"
      ? "pill-indigo"
      : "pill-jade";

  const activeScaleMeta =
    COLOR_SCALES_META.find((c) => c.key === colorScale) || COLOR_SCALES_META[1];

  return (
    <div className="space-y-4">
      {/* Top Lurianic Kabbalah 3-Phase Diagnostic Banner */}
      <div className="surface-elevated rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 tone-gold shrink-0" />
            <span className="font-serif-editorial font-bold text-sm sm:text-base">
              卡巴拉生命之樹 × Liber 777 四界色階 × 盧里亞修復（3D／2D 雙引擎）
            </span>
          </div>
          <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${phasePillClass}`}>
            {report.lurianic.phaseTitle} · {report.lurianic.hebrewTerm}
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-[var(--text-main)]/90 leading-relaxed">
          {report.lurianic.summary}
        </p>
        <div className="text-xs text-[var(--text-muted)] flex items-start gap-2 pt-0.5">
          <Sparkles className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--text-main)]">盧里亞 Tikkun 行動指引：</strong>
            {report.lurianic.actionGuide}
          </span>
        </div>
      </div>

      {/* Unified Sleek Control Deck */}
      <div className="surface-card rounded-2xl p-3 border border-[var(--border-subtle)] space-y-2.5">
        {/* Row 1: Render Engine + Flow + Advanced Overlays + Gematria Lab */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setRenderMode("3d")}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                renderMode === "3d"
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D 星際光柱
            </button>
            <button
              type="button"
              onClick={() => setRenderMode("2d")}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                renderMode === "2d"
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              2D 聖典圖譜
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFlowMode("lightning")}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                flowMode === "lightning"
                  ? "pill-gold border border-[var(--accent-gold)]"
                  : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              ⚡ 閃電之徑 (1→10)
            </button>
            <button
              type="button"
              onClick={() => setFlowMode("serpent")}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                flowMode === "serpent"
                  ? "pill-jade border border-[var(--accent-jade)]"
                  : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              🐍 智慧之蛇 (32→12)
            </button>
            <button
              type="button"
              onClick={() => setShowThreeVeils((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                showThreeVeils
                  ? "pill-indigo border border-violet-400/70"
                  : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
              title="展開無極三幕（Ain/Ain Soph/Ain Soph Aur）與三層赫密斯帷幕（含隱秘知識 Da'at）"
            >
              {showThreeVeils ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              三層紗＋Da&apos;at
            </button>
            <button
              type="button"
              onClick={() => setQliphothMode((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                qliphothMode
                  ? "pill-cinnabar border border-rose-500/70"
                  : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
              title="切換逆樹陰影（Qliphoth Tree of Death）透視各質點失衡殼層"
            >
              <ShieldAlert className="w-3 h-3" />
              逆樹陰影
            </button>
            <button
              type="button"
              onClick={() => setGematriaModalOpen(true)}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 pill-gold border border-[var(--accent-gold)]/70 hover:opacity-90 transition-opacity"
            >
              <Hash className="w-3 h-3" />
              Gematria 數秘實驗室
            </button>
          </div>
        </div>

        {/* Row 2: Liber 777 Four Color Scales Switcher + Path Badge Display Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]/70 text-[10.5px]">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[var(--text-muted)] font-semibold inline-flex items-center gap-1 mr-0.5">
              <Palette className="w-3 h-3 tone-gold" />
              Liber 777 四界色階：
            </span>
            {COLOR_SCALES_META.map((sc) => (
              <button
                key={sc.key}
                type="button"
                onClick={() => {
                  setQliphothMode(false);
                  setColorScale(sc.key);
                }}
                title={`${sc.enLabel} (${sc.worldLabel}) — 同步套用於全部 10 質點與 22 條路徑`}
                className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  !qliphothMode && colorScale === sc.key
                    ? "pill-gold border border-[var(--accent-gold)]/70"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {sc.zhLabel}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)] font-semibold hidden sm:inline">路徑標示：</span>
            {(
              [
                ["tarot", "塔羅+字母"],
                ["path", "路徑+字母"],
                ["letter", "希伯來文"],
                ["clean", "極簡"],
              ] as const
            ).map(([mode, lbl]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPathLabelMode(mode)}
                className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                  pathLabelMode === mode
                    ? "pill-indigo"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Grid: 3D/2D Hero Stage (Left 7 cols) + Quick-Jump & Telemetry (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: 3D WebGL Canvas OR 2D Authentic Liber 777 Precision SVG */}
        <div className="lg:col-span-7 space-y-3">
          {renderMode === "3d" ? (
            <KabbalahTree3DCanvas
              report={report}
              flowMode={flowMode}
              colorScale={colorScale}
              showThreeVeils={showThreeVeils}
              qliphothMode={qliphothMode}
              pathLabelMode={pathLabelMode}
              selectedSphereId={selectedSphereId}
              selectedPathNumber={selectedPathNumber}
              onSelectSphere={(id) => setModalTarget({ kind: "sphere", id })}
              onSelectPath={(pathNumber) => setModalTarget({ kind: "path", pathNumber })}
              onFallbackTo2D={() => setRenderMode("2d")}
            />
          ) : (
            <div
              className={`relative rounded-2xl border p-3 sm:p-4 overflow-hidden transition-colors ${
                qliphothMode
                  ? "bg-gradient-to-b from-[#1a0810] via-[#13060c] to-[#0a0408] border-rose-500/40"
                  : "surface-card border-[var(--border-subtle)]"
              }`}
            >
              {/* 2D Active Color Scale Indicator */}
              <div className="flex items-center justify-between gap-2 mb-2 px-1">
                <span
                  className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
                    qliphothMode ? "pill-cinnabar" : "pill-gold"
                  }`}
                >
                  {qliphothMode
                    ? "逆樹陰影 Qliphoth（2D 聖典圖譜）"
                    : `Liber 777 · ${activeScaleMeta.zhLabel}（${activeScaleMeta.worldLabel}）`}
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  含 Malkuth 四元素分割與 Empress 星點色階
                </span>
              </div>

              <div className="relative mx-auto max-w-[490px]">
                <svg
                  viewBox={`0 ${showThreeVeils ? -28 : 0} ${KABBALAH_SVG_WIDTH} ${
                    showThreeVeils ? KABBALAH_SVG_HEIGHT + 28 : KABBALAH_SVG_HEIGHT
                  }`}
                  className="w-full h-auto select-none overflow-visible"
                  role="img"
                  aria-label="卡巴拉生命之樹 Liber 777 四界色階聖典圖譜"
                >
                  <defs>
                    <filter id="kabbalahGlow2d" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="3.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Specular Crystal Sheen (inspired by mdnm/kaabalah visual renderer) */}
                    <radialGradient id="crystalSpecular2d" cx="32%" cy="28%" r="68%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
                      <stop offset="35%" stopColor="#ffffff" stopOpacity="0.12" />
                      <stop offset="78%" stopColor="#000000" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                    </radialGradient>
                    <linearGradient id="lightningGrad2d" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={qliphothMode ? "#fb7185" : "#f5d78e"} />
                      <stop offset="50%" stopColor={qliphothMode ? "#e11d48" : "#d9922c"} />
                      <stop offset="100%" stopColor={qliphothMode ? "#9f1239" : "#b8453a"} />
                    </linearGradient>
                    <linearGradient id="serpentGrad2d" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="50%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#f5d78e" />
                    </linearGradient>
                    {/* ClipPaths for Quartered Malkuth & Flecked/Rayed Empress Spheres */}
                    {visibleSpheres.map((node) => {
                      const r = node.isHidden
                        ? 23
                        : node.id === "tiphareth" || node.id === "kether"
                        ? 29
                        : 26;
                      return (
                        <clipPath key={`clip-${node.id}`} id={`sphere-clip-${node.id}`}>
                          <circle cx="0" cy="0" r={r} />
                        </clipPath>
                      );
                    })}
                  </defs>

                  {/* Optional Three Veils of Negative Existence Arcs above Kether */}
                  {showThreeVeils && (
                    <g opacity="0.72">
                      <path
                        d="M 188 8 A 44 16 0 0 1 272 8"
                        fill="none"
                        stroke="#d97706"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M 166 1 A 66 22 0 0 1 294 1"
                        fill="none"
                        stroke="#b45309"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <text
                        x="230"
                        y="-15"
                        textAnchor="middle"
                        fontSize="8.2"
                        fontWeight="700"
                        fill="var(--accent-gold)"
                      >
                        0 Ain · 00 Ain Soph · 000 Ain Soph Aur
                      </text>
                    </g>
                  )}

                  {/* Three Pillar Headers + Soft Pillar Guide Lines — dynamically aligned to SEPHIROTH_MAP */}
                  <g opacity={qliphothMode ? "0.65" : "0.52"}>
                    <line
                      x1={SEPHIROTH_MAP.binah.x}
                      y1="26"
                      x2={SEPHIROTH_MAP.hod.x}
                      y2={SEPHIROTH_MAP.hod.y + 44}
                      stroke={qliphothMode ? "#f43f5e" : "var(--accent-cinnabar)"}
                      strokeDasharray="3 6"
                      strokeWidth="1"
                    />
                    <line
                      x1={SEPHIROTH_MAP.kether.x}
                      y1="26"
                      x2={SEPHIROTH_MAP.malkuth.x}
                      y2={SEPHIROTH_MAP.malkuth.y + 38}
                      stroke={qliphothMode ? "#fb7185" : "var(--accent-gold)"}
                      strokeDasharray="3 6"
                      strokeWidth="1"
                    />
                    <line
                      x1={SEPHIROTH_MAP.chokhmah.x}
                      y1="26"
                      x2={SEPHIROTH_MAP.netzach.x}
                      y2={SEPHIROTH_MAP.netzach.y + 44}
                      stroke={qliphothMode ? "#c084fc" : "var(--accent-jade)"}
                      strokeDasharray="3 6"
                      strokeWidth="1"
                    />
                    <text
                      x={SEPHIROTH_MAP.binah.x}
                      y="19"
                      textAnchor="middle"
                      fontSize="9.8"
                      fontWeight="700"
                      fill={qliphothMode ? "#fda4af" : "var(--text-muted)"}
                    >
                      嚴厲左柱 Boaz
                    </text>
                    <text
                      x={SEPHIROTH_MAP.kether.x}
                      y="19"
                      textAnchor="middle"
                      fontSize="9.8"
                      fontWeight="700"
                      fill={qliphothMode ? "#fde047" : "var(--accent-gold)"}
                    >
                      平衡中柱 Shekhinah
                    </text>
                    <text
                      x={SEPHIROTH_MAP.chokhmah.x}
                      y="19"
                      textAnchor="middle"
                      fontSize="9.8"
                      fontWeight="700"
                      fill={qliphothMode ? "#e9d5ff" : "var(--text-muted)"}
                    >
                      慈悲右柱 Jachin
                    </text>
                  </g>

                  {/* Optional 3 Hermetic Veils */}
                  {showThreeVeils &&
                    HERMETIC_THREE_VEILS.map((veil) => (
                      <g key={veil.id}>
                        <line
                          x1="22"
                          y1={veil.y}
                          x2={KABBALAH_SVG_WIDTH - 22}
                          y2={veil.y}
                          stroke={veil.strokeColor}
                          strokeWidth="1.6"
                          strokeDasharray="6 4"
                          opacity="0.72"
                        />
                        <rect
                          x="22"
                          y={veil.y - 16}
                          width={veil.id === "abyss" ? 136 : 114}
                          height="14"
                          rx="7"
                          fill={qliphothMode ? "#1f0b14" : "var(--bg-card)"}
                          stroke={veil.strokeColor}
                          strokeWidth="0.9"
                          opacity="0.92"
                        />
                        <text
                          x="28"
                          y={veil.y - 6.5}
                          fontSize="8.2"
                          fontWeight="700"
                          fill={veil.strokeColor}
                        >
                          {veil.order}. {veil.name}
                        </text>
                      </g>
                    ))}

                  {/* Animated Lightning Flash (1→10) or Authentic Serpent of Wisdom (32→12) */}
                  <motion.polyline
                    key={flowMode}
                    points={flowMode === "lightning" ? LIGHTNING_POLYLINE_2D : SERPENT_POLYLINE_2D}
                    fill="none"
                    stroke={flowMode === "lightning" ? "url(#lightningGrad2d)" : "url(#serpentGrad2d)"}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="8 6"
                    opacity="0.58"
                    initial={{ pathLength: 0, opacity: 0.15 }}
                    animate={{ pathLength: 1, opacity: 0.58 }}
                    transition={{ duration: 1.4, ease: "easeInOut" }}
                  />

                  {/* Layer 1: All 22 Hebrew Path Lines tinted by active Liber 777 Scale */}
                  {KABBALAH_22_PATHS.map((p) => {
                    const a = SEPHIROTH_MAP[p.from];
                    const b = SEPHIROTH_MAP[p.to];
                    const isActive = report.activePaths.includes(p.pathNumber);
                    const isSelected = selectedPathNumber === p.pathNumber;
                    const pSwatch = p.fourScales[colorScale];

                    return (
                      <g
                        key={`line-${p.pathNumber}`}
                        className="cursor-pointer"
                        onClick={() => setModalTarget({ kind: "path", pathNumber: p.pathNumber })}
                      >
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke="transparent"
                          strokeWidth="16"
                        />
                        {/* Subtle contrast casing for light-colored Liber 777 paths (Yellow/Silver/White) */}
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={qliphothMode ? "#3b0a17" : "#4a3f30"}
                          strokeWidth={isSelected ? "6.2" : isActive ? "5.2" : "3.2"}
                          strokeOpacity={isActive || isSelected ? 0.45 : 0.24}
                          strokeLinecap="round"
                        />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={
                            isSelected
                              ? "#fbbf24"
                              : qliphothMode
                              ? isActive
                                ? "#f43f5e"
                                : "#7f1d1d"
                              : pSwatch.hex
                          }
                          strokeWidth={isSelected ? "4.2" : isActive ? "3.5" : "2.1"}
                          strokeOpacity={isActive || isSelected ? 0.98 : 0.72}
                          strokeLinecap="round"
                          filter={isActive || isSelected ? "url(#kabbalahGlow2d)" : undefined}
                        />
                      </g>
                    );
                  })}

                  {/* Layer 2: Collision-Free 22 Path Pill Badges */}
                  {KABBALAH_22_PATHS.map((p) => {
                    const a = SEPHIROTH_MAP[p.from];
                    const b = SEPHIROTH_MAP[p.to];
                    const isActive = report.activePaths.includes(p.pathNumber);
                    const isSelected = selectedPathNumber === p.pathNumber;
                    if (pathLabelMode === "clean" && !isActive && !isSelected) return null;

                    const mx = a.x + (b.x - a.x) * p.labelT;
                    const my = a.y + (b.y - a.y) * p.labelT;
                    const badgeLabel =
                      pathLabelMode === "tarot"
                        ? `${p.majorNumber} ${p.hebrewLetter}`
                        : pathLabelMode === "path"
                        ? `${p.pathNumber} ${p.hebrewLetter}`
                        : p.hebrewLetter;
                    const pillWidth = pathLabelMode === "letter" ? 20 : 34;

                    return (
                      <g
                        key={`badge-${p.pathNumber}`}
                        transform={`translate(${mx}, ${my})`}
                        className="cursor-pointer"
                        onClick={() => setModalTarget({ kind: "path", pathNumber: p.pathNumber })}
                      >
                        <title>
                          {`路徑 ${p.pathNumber} (${p.hebrewLetter} ${p.letterName}) ↔ #${p.majorNumber} ${p.tarotZhName} · ${p.fourScales[colorScale].label}`}
                        </title>
                        <rect
                          x={-pillWidth / 2}
                          y="-9"
                          width={pillWidth}
                          height="18"
                          rx="9"
                          fill={
                            isSelected
                              ? "#fbbf24"
                              : isActive
                              ? qliphothMode
                                ? "#e11d48"
                                : "var(--accent-cinnabar)"
                              : qliphothMode
                              ? "#220a14"
                              : "var(--bg-card)"
                          }
                          stroke={
                            isSelected
                              ? "#ffffff"
                              : isActive
                              ? "#fcf8ef"
                              : qliphothMode
                              ? "#be123c"
                              : "var(--accent-gold)"
                          }
                          strokeWidth={isActive || isSelected ? "1.5" : "0.95"}
                        />
                        <text
                          y="3.3"
                          textAnchor="middle"
                          fontSize="8.8"
                          fontWeight="800"
                          fill={
                            isSelected
                              ? "#111827"
                              : isActive
                              ? "#fcf8ef"
                              : qliphothMode
                              ? "#fecdd3"
                              : "var(--text-main)"
                          }
                        >
                          {badgeLabel}
                        </text>
                      </g>
                    );
                  })}

                  {/* Layer 3: 10 Authentic Liber 777 Colored Sephiroth + Conditional Hidden Da'at */}
                  {visibleSpheres.map((node) => {
                    const hitCount = report.activeSpheres[node.id] || 0;
                    const isActive = hitCount > 0;
                    const isSelected = selectedSphereId === node.id;
                    const radius = node.isHidden
                      ? 23
                      : node.id === "tiphareth" || node.id === "kether"
                      ? 29
                      : 26;

                    const swatch = node.fourScales[colorScale];
                    const fillHex = qliphothMode
                      ? isActive
                        ? "#581022"
                        : "#260b14"
                      : swatch.hex;
                    const isQuartered = !qliphothMode && swatch.effect?.type === "quartered";
                    const isRayed = !qliphothMode && swatch.effect?.type === "rayed";
                    const isFlecked = !qliphothMode && swatch.effect?.type === "flecked";
                    // Quartered Malkuth & dark spheres use crisp white text with subtle halo stroke for 100% legibility!
                    const darkFill =
                      qliphothMode || isQuartered || isRayed || isDarkHex(fillHex);

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        className="cursor-pointer"
                        onClick={() => setModalTarget({ kind: "sphere", id: node.id })}
                      >
                        <title>
                          {node.isHidden
                            ? `隱秘知識 Da'at（${swatch.label} · Gematria=${node.hebrewGematria}）— 點擊查看詳解`
                            : `第 ${node.number} 質點 · ${node.zhName} ${node.name}（${swatch.label} · Gematria=${node.hebrewGematria}）— 點擊查看詳解`}
                        </title>

                        {/* Active / Selected Outer Aura Ring */}
                        {(isActive || isSelected || node.isHidden) && (
                          <circle
                            r={radius + 6}
                            fill="none"
                            stroke={
                              node.isHidden
                                ? "#8b5cf6"
                                : qliphothMode
                                ? "#fb7185"
                                : isSelected
                                ? "#f59e0b"
                                : "var(--accent-cinnabar)"
                            }
                            strokeWidth={isSelected ? "2.6" : "2"}
                            strokeDasharray={node.isHidden ? "4 3" : undefined}
                            opacity="0.8"
                            filter="url(#kabbalahGlow2d)"
                          />
                        )}

                        {/* Sphere Surface Group clipped to exact circle */}
                        <g
                          clipPath={`url(#sphere-clip-${node.id})`}
                          opacity={isActive || isSelected || node.isHidden ? 1 : 0.88}
                        >
                          {/* Base Fill */}
                          <circle r={radius} fill={fillHex} />

                          {/* Authentic Malkuth 4-Element Diagonal Quartering (Queen & Emperor Scale) */}
                          {isQuartered && swatch.effect && (
                            <>
                              {/* Top Triangle — Citrine (Air) */}
                              <polygon
                                points={`0,0 ${-radius},${-radius} ${radius},${-radius}`}
                                fill={swatch.effect.colors[0]}
                              />
                              {/* Right Triangle — Olive (Water) */}
                              <polygon
                                points={`0,0 ${radius},${-radius} ${radius},${radius}`}
                                fill={swatch.effect.colors[1]}
                              />
                              {/* Left Triangle — Russet (Fire) */}
                              <polygon
                                points={`0,0 ${-radius},${-radius} ${-radius},${radius}`}
                                fill={swatch.effect.colors[2]}
                              />
                              {/* Bottom Triangle — Black (Earth) */}
                              <polygon
                                points={`0,0 ${-radius},${radius} ${radius},${radius}`}
                                fill={swatch.effect.colors[3]}
                              />
                              {/* Emperor Scale: Flecked with Gold */}
                              {swatch.effect.fleckColor &&
                                FLECK_POINTS.map(([fx, fy, fr], i) => (
                                  <circle
                                    key={i}
                                    cx={fx * radius}
                                    cy={fy * radius}
                                    r={fr}
                                    fill={swatch.effect!.fleckColor}
                                    opacity="0.92"
                                  />
                                ))}
                            </>
                          )}

                          {/* Authentic Malkuth Empress Scale: Black Rayed Yellow */}
                          {isRayed && swatch.effect && (
                            <g opacity="0.82">
                              {Array.from({ length: 12 }, (_, idx) => {
                                const a1 = (idx * 30 * Math.PI) / 180;
                                const a2 = ((idx * 30 + 10) * Math.PI) / 180;
                                return (
                                  <polygon
                                    key={idx}
                                    points={`0,0 ${(Math.cos(a1) * radius * 1.2).toFixed(1)},${(Math.sin(a1) * radius * 1.2).toFixed(1)} ${(Math.cos(a2) * radius * 1.2).toFixed(1)},${(Math.sin(a2) * radius * 1.2).toFixed(1)}`}
                                    fill={swatch.effect!.colors[idx % swatch.effect!.colors.length]}
                                  />
                                );
                              })}
                            </g>
                          )}

                          {/* Authentic Empress Scale Multi-Color Crystalline Flecks */}
                          {isFlecked && swatch.effect && (
                            <g opacity="0.9">
                              {FLECK_POINTS.map(([fx, fy, fr], i) => (
                                <circle
                                  key={i}
                                  cx={fx * radius}
                                  cy={fy * radius}
                                  r={fr}
                                  fill={swatch.effect!.colors[i % swatch.effect!.colors.length]}
                                />
                              ))}
                            </g>
                          )}

                          {/* Multi-stop Specular Crystal Glass Overlay */}
                          <circle r={radius} fill="url(#crystalSpecular2d)" />
                        </g>

                        {/* Crisp Outer Ring Border */}
                        <circle
                          r={radius}
                          fill="none"
                          stroke={
                            node.isHidden
                              ? "#c4b5fd"
                              : isSelected
                              ? "#fbbf24"
                              : isActive
                              ? qliphothMode
                                ? "#fb7185"
                                : "#f59e0b"
                              : qliphothMode
                              ? "#9f1239"
                              : "#786548"
                          }
                          strokeWidth={isSelected ? "2.8" : isActive ? "2.4" : "1.5"}
                          strokeDasharray={node.isHidden ? "4 2.5" : undefined}
                        />

                        {/* High-Contrast Text with Subtle Halo for Quartered/Rayed Spheres */}
                        <text
                          y="-9"
                          textAnchor="middle"
                          fontSize="8.8"
                          fontWeight="800"
                          fill={darkFill ? "#fef08a" : "#4a3824"}
                          paintOrder="stroke"
                          stroke={isQuartered || isRayed ? "rgba(0,0,0,0.68)" : "none"}
                          strokeWidth={isQuartered || isRayed ? "2.2" : "0"}
                        >
                          {node.isHidden ? "✦" : node.number}
                        </text>
                        <text
                          y="3"
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="800"
                          fill={darkFill ? "#ffffff" : "#1c150c"}
                          paintOrder="stroke"
                          stroke={isQuartered || isRayed ? "rgba(0,0,0,0.72)" : "none"}
                          strokeWidth={isQuartered || isRayed ? "2.6" : "0"}
                        >
                          {node.zhName}
                        </text>
                        <text
                          y="14.5"
                          textAnchor="middle"
                          fontSize={node.name.length >= 8 ? "8.1" : "8.7"}
                          fontWeight="700"
                          fill={darkFill ? "#f6e7cb" : "#3b2c1a"}
                          paintOrder="stroke"
                          stroke={isQuartered || isRayed ? "rgba(0,0,0,0.72)" : "none"}
                          strokeWidth={isQuartered || isRayed ? "2.2" : "0"}
                        >
                          {node.name}
                        </text>

                        {hitCount > 0 && (
                          <g transform={`translate(${radius - 3}, ${-radius + 3})`}>
                            <circle
                              r="8.5"
                              fill={qliphothMode ? "#f43f5e" : "var(--accent-cinnabar)"}
                              stroke="#fcf8ef"
                              strokeWidth="1.4"
                            />
                            <text
                              y="3.2"
                              textAnchor="middle"
                              fontSize="9"
                              fontWeight="800"
                              fill="#fcf8ef"
                            >
                              {hitCount}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* 3 Negative Existence Veils + 3 Hermetic Veils Summary Cards when enabled */}
          {showThreeVeils && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">
                {THREE_NEGATIVE_VEILS.map((nv) => (
                  <div
                    key={nv.id}
                    className="surface-elevated rounded-xl p-2.5 space-y-0.5 border border-[var(--accent-gold)]/45"
                  >
                    <div className="flex items-center justify-between font-bold tone-gold">
                      <span>
                        {nv.zeroCode} · {nv.name}
                      </span>
                      <span className="font-mono text-[10px]">
                        {nv.hebrew} = {nv.gematria}
                      </span>
                    </div>
                    <div className="font-semibold text-[var(--text-main)]">{nv.zhName}</div>
                    <p className="text-[var(--text-muted)] leading-snug">{nv.meaning}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">
                {HERMETIC_THREE_VEILS.map((v) => (
                  <div
                    key={v.id}
                    className="surface-elevated rounded-xl p-2.5 space-y-1 border-l-3"
                    style={{ borderColor: v.strokeColor }}
                  >
                    <div className="font-bold" style={{ color: v.strokeColor }}>
                      {v.zhName}
                    </div>
                    <p className="text-[var(--text-muted)] leading-snug">{v.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Energy Flow Verdict + Spread Gematria Signature */}
          <div className="surface-elevated rounded-xl px-3.5 py-2.5 text-[11.5px] space-y-2 border border-[var(--border-subtle)]">
            <div className="flex items-start gap-2">
              <Zap className="w-4 h-4 tone-gold shrink-0 mt-0.5" />
              <div>
                <span className="font-bold tone-gold">{report.flowRoute.label}：</span>
                <span className="text-[var(--text-main)]/90">{report.flowRoute.summary}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]/70">
              <div className="text-[11px] text-[var(--text-muted)]">
                <strong className="text-[var(--text-main)]">✦ 本局希伯來數秘簽章：</strong>
                {report.gematriaSignature.litLetters.length > 0 ? (
                  <>
                    點亮字母{" "}
                    <span className="font-mono font-bold tone-gold">
                      {report.gematriaSignature.litLetters.join(" + ")}
                    </span>{" "}
                    ＝ <strong>{report.gematriaSignature.pathLettersSum}</strong>
                  </>
                ) : (
                  <>
                    點亮質點總值 <strong>{report.gematriaSignature.activeSpheresSum}</strong>
                  </>
                )}
                （單數根 <strong>{report.gematriaSignature.combinedRoot}</strong>
                {report.gematriaSignature.primaryResonance
                  ? ` · 共振「${report.gematriaSignature.primaryResonance.zhName} ${report.gematriaSignature.primaryResonance.hebrew}=${report.gematriaSignature.primaryResonance.standard}」`
                  : ""}
                ）
              </div>
              <button
                type="button"
                onClick={() => {
                  if (report.gematriaSignature.litLetters.length > 0) {
                    setGematriaInput(report.gematriaSignature.litLetters.join(""));
                  }
                  setGematriaModalOpen(true);
                }}
                className="text-[10.5px] px-2.5 py-1 rounded-lg pill-indigo font-bold cursor-pointer hover:opacity-90 shrink-0"
              >
                深入解析數秘 →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Quick-Jump Encyclopedia Chips + Four Worlds + Three Pillars */}
        <div className="lg:col-span-5 space-y-3">
          {/* Quick-Jump Zero-Scroll Explorer Card */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/40 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-xs sm:text-sm flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 tone-gold" />
                點選質點／路徑開啟彈窗詳解
              </div>
              <div className="flex items-center gap-1 p-0.5 rounded-lg surface-elevated text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setDirectoryTab("spheres")}
                  className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                    directoryTab === "spheres"
                      ? "btn-imperial"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {showThreeVeils ? "10質點+Da'at" : "10質點"}
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryTab("paths")}
                  className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                    directoryTab === "paths"
                      ? "btn-imperial"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  22希伯來徑
                </button>
              </div>
            </div>

            {directoryTab === "spheres" ? (
              <div className="grid grid-cols-2 gap-1.5">
                {visibleSpheres.map((s) => {
                  const hit = report.activeSpheres[s.id] || 0;
                  const swatch = s.fourScales[colorScale];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setModalTarget({ kind: "sphere", id: s.id })}
                      className={`text-left px-2.5 py-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-1.5 hover:border-[var(--accent-gold)] ${
                        hit > 0
                          ? "surface-elevated border-[var(--accent-gold)]/65 shadow-2xs"
                          : "surface-elevated/60 border-[var(--border-subtle)]"
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <LiberSwatchDot
                          swatch={swatch}
                          sizeClass="w-3.5 h-3.5"
                          overrideHex={qliphothMode ? "#e11d48" : undefined}
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[var(--text-main)] truncate">
                            {s.isHidden ? "✦" : `${s.number}.`} {s.zhName} {s.name}
                          </div>
                          <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                            {qliphothMode
                              ? s.qliphothName.split("（")[0]
                              : `${s.hebrew} · G=${s.hebrewGematria}`}
                          </div>
                        </div>
                      </div>
                      {hit > 0 && (
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-full pill-cinnabar font-extrabold shrink-0">
                          {hit}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 max-h-[268px] overflow-y-auto pr-1">
                {KABBALAH_22_PATHS.map((p) => {
                  const isActive = report.activePaths.includes(p.pathNumber);
                  return (
                    <button
                      key={p.pathNumber}
                      type="button"
                      onClick={() => setModalTarget({ kind: "path", pathNumber: p.pathNumber })}
                      className={`text-left px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-1.5 hover:border-[var(--accent-gold)] ${
                        isActive
                          ? "surface-elevated border-[var(--accent-cinnabar)]/70"
                          : "surface-elevated/60 border-[var(--border-subtle)]"
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-1.5">
                        <LiberSwatchDot swatch={p.fourScales[colorScale]} sizeClass="w-2.5 h-2.5" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[var(--text-main)] truncate">
                            #{p.majorNumber} {p.tarotZhName} · {p.hebrewLetter}
                          </div>
                          <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                            徑 {p.pathNumber} · {p.astroAttribution.split("·")[0]}
                          </div>
                        </div>
                      </div>
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-[var(--accent-cinnabar)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="text-[10.5px] text-[var(--text-muted)] pt-0.5">
              💡 嚴格對照 Liber 777（open_777 / liber777json）132 組四界色階，包含王國 Malkuth 四元素分割與皇后界星點／放射色紋。
            </div>
          </div>

          {/* Four Worlds (Atziluth / Briah / Yetzirah / Assiah) */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
            <div className="font-serif-editorial font-bold text-xs sm:text-sm flex items-center gap-1.5">
              <Flame className="w-4 h-4 tone-cinnabar" />
              卡巴拉四世界（Four Worlds · YHVH 顯化層級）
            </div>
            <div className="space-y-2">
              {report.worldCounts.map(({ world, count, pct }) => (
                <div key={world.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[var(--text-main)]">
                      {world.zhName} {world.name}{" "}
                      <span className="text-[10px] font-normal text-[var(--text-muted)]">
                        {world.hebrewLetter} · {world.suitLabel}
                      </span>
                    </span>
                    <span className="font-bold tone-gold">
                      {count} 張 ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bar-track overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }}
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-cinnabar)]"
                    />
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">{world.practicalLens}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Three Pillars Balance */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2">
            <div className="font-serif-editorial font-bold text-xs sm:text-sm flex items-center gap-1.5">
              <Layers className="w-4 h-4 tone-indigo" />
              生命之樹三支柱平衡（Three Pillars）
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {report.pillarCounts.map((p) => (
                <div key={p.key} className="surface-elevated rounded-xl p-2 space-y-0.5">
                  <div className="text-[10px] text-[var(--text-muted)] font-semibold">
                    {p.label.split("（")[0]}
                  </div>
                  <div className="font-serif-editorial font-extrabold text-base tone-gold">
                    {p.pct}%
                  </div>
                  <div className="text-[9.5px] text-[var(--text-muted)]">{p.count} 權重</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-main)]/90 pt-0.5">
              {report.dominantPillarVerdict}
            </p>
          </div>
        </div>
      </div>

      {/* Zero-Scroll AppDialog Popup Modal for Any Sephirah or 22 Hebrew Path */}
      <AppDialog
        open={modalTarget !== null}
        onOpenChange={(open) => {
          if (!open) setModalTarget(null);
        }}
        title={
          inspectedPath
            ? `路徑 ${inspectedPath.pathNumber} · ${inspectedPath.hebrewLetter} ${inspectedPath.letterName} ↔ ${inspectedPath.tarotRoman}. ${inspectedPath.tarotZhName}`
            : inspectedSphere
            ? `${inspectedSphere.isHidden ? "隱秘門戶" : `第 ${inspectedSphere.number} 質點`} · ${inspectedSphere.zhName} ${inspectedSphere.name} (${inspectedSphere.hebrew})`
            : "生命之樹詳解"
        }
        description={
          inspectedPath
            ? `${inspectedPath.wisdomTitle} · ${inspectedPath.astroAttribution}`
            : inspectedSphere
            ? `${inspectedSphere.pillarLabel} · ${inspectedSphere.planetOrElement} · Gematria = ${inspectedSphere.hebrewGematria}`
            : undefined
        }
        icon={<Compass className="w-4 h-4 text-amber-50" />}
        maxWidthClass="sm:max-w-2xl"
        footer={
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleStepModal(-1)}
              className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {modalTarget?.kind === "path" ? "上一路徑" : "上一質點"}
            </button>
            <span className="text-[11px] font-bold text-[var(--text-muted)]">
              {modalIndexLabel}
            </span>
            <button
              type="button"
              onClick={() => handleStepModal(1)}
              className="px-3 py-1.5 rounded-xl surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              {modalTarget?.kind === "path" ? "下一路徑" : "下一質點"}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      >
        {inspectedPath ? (
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <img
                src={getTarotArtworkPath(inspectedPath.cardId)}
                alt={inspectedPath.tarotZhName}
                className="w-24 sm:w-28 aspect-[2/3] rounded-xl object-cover border-2 border-[var(--accent-gold)]/70 shadow-md shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-cinnabar font-bold">
                    大阿爾克那 #{inspectedPath.majorNumber} · {inspectedPath.tarotName}
                  </span>
                  <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                    路徑 {inspectedPath.pathNumber}
                  </span>
                  <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
                    {inspectedPath.letterType}
                  </span>
                  <span className="text-[10.5px] px-2.5 py-0.5 rounded-full surface-elevated border border-[var(--border-subtle)] font-mono font-bold">
                    Gematria = {inspectedPath.gematria} · 三角數 {inspectedPath.mysticNumber}
                  </span>
                </div>

                <div className="font-serif-editorial font-extrabold text-base text-[var(--text-main)]">
                  希伯來字母：{inspectedPath.hebrewLetter} {inspectedPath.letterName}（原意：
                  {inspectedPath.letterMeaning}）
                </div>

                <div className="text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text-main)]">占星／元素歸屬：</strong>
                  {inspectedPath.astroAttribution}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">連接質點：</span>
                  <button
                    type="button"
                    onClick={() => setModalTarget({ kind: "sphere", id: inspectedPath.from })}
                    className="px-2.5 py-1 rounded-lg surface-elevated border border-[var(--accent-gold)]/50 hover:border-[var(--accent-gold)] text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    {SEPHIROTH_MAP[inspectedPath.from].number}.{" "}
                    {SEPHIROTH_MAP[inspectedPath.from].zhName}{" "}
                    {SEPHIROTH_MAP[inspectedPath.from].name}
                  </button>
                  <ArrowRight className="w-3.5 h-3.5 tone-gold" />
                  <button
                    type="button"
                    onClick={() => setModalTarget({ kind: "sphere", id: inspectedPath.to })}
                    className="px-2.5 py-1 rounded-lg surface-elevated border border-[var(--accent-gold)]/50 hover:border-[var(--accent-gold)] text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    {SEPHIROTH_MAP[inspectedPath.to].number}.{" "}
                    {SEPHIROTH_MAP[inspectedPath.to].zhName}{" "}
                    {SEPHIROTH_MAP[inspectedPath.to].name}
                  </button>
                </div>
              </div>
            </div>

            {report.pathCardMap[inspectedPath.pathNumber] ? (
              <div className="rounded-xl px-3.5 py-2.5 pill-cinnabar text-xs font-bold">
                ✦ 本局牌陣點亮此路徑：{report.pathCardMap[inspectedPath.pathNumber].positionLabel} —{" "}
                {report.pathCardMap[inspectedPath.pathNumber].name}
                {report.pathCardMap[inspectedPath.pathNumber].isReversed ? "（逆位）" : "（正位）"}
              </div>
            ) : (
              <div className="rounded-xl px-3.5 py-2 surface-elevated text-[11px] text-[var(--text-muted)]">
                此路徑本局未直接抽中，可作為串聯「{SEPHIROTH_MAP[inspectedPath.from].zhName}」與「
                {SEPHIROTH_MAP[inspectedPath.to].zhName}」之修煉橋樑參考。
              </div>
            )}

            {/* Full 4-Scale Liber 777 Grid for Paths (Cols XV–XVIII) */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 tone-gold" />
                Liber 777 路徑四界色階（Col XV–XVIII）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
                {COLOR_SCALES_META.map((sc) => {
                  const sw = inspectedPath.fourScales[sc.key];
                  return (
                    <div
                      key={sc.key}
                      className="surface-elevated rounded-xl p-2 space-y-1 border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center gap-1.5">
                        <LiberSwatchDot swatch={sw} sizeClass="w-3.5 h-3.5" />
                        <span className="font-bold text-[var(--text-main)]">{sc.zhLabel}</span>
                      </div>
                      <div className="text-[9.5px] text-[var(--text-muted)] leading-tight">
                        {sw.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
              <div className="text-[10.5px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                <Gem className="w-3 h-3 tone-gold" />
                對應寶石 × 聖香（Col XL / XLII）
              </div>
              <div className="text-[11.5px] font-bold text-[var(--text-main)]">
                {inspectedPath.preciousStone} ｜ {inspectedPath.perfume}
              </div>
            </div>

            <div className="surface-elevated rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold tone-gold">
                路徑核心啟示 × 靈性潛能（Col XLV：{inspectedPath.magicalPower}）
              </div>
              <p className="text-xs sm:text-[13px] text-[var(--text-main)] leading-relaxed">
                {inspectedPath.keyPhrase}
              </p>
              <div className="text-xs text-[var(--text-muted)] italic pt-1 border-t border-[var(--border-subtle)]">
                ✦ 肯定語：「{inspectedPath.affirmation}」
              </div>
            </div>

            <div className="surface-elevated rounded-2xl p-3.5 border-l-3 border-[var(--accent-jade)] space-y-1">
              <div className="text-xs font-extrabold tone-jade">盧里亞 Tikkun 靈光修復實踐</div>
              <p className="text-xs sm:text-[13px] text-[var(--text-main)]/95 leading-relaxed">
                {inspectedPath.lurianicTikkun}
              </p>
            </div>
          </div>
        ) : inspectedSphere ? (
          <div className="p-5 space-y-4">
            <div className="surface-elevated rounded-2xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10.5px] px-2.5 py-0.5 rounded-full pill-gold font-bold">
                  {inspectedSphere.world.toUpperCase()} · {inspectedSphere.tarotGroup}
                </span>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full surface-card border border-[var(--border-subtle)] font-mono font-bold">
                  {inspectedSphere.hebrew} = {inspectedSphere.hebrewGematria}
                </span>
                {inspectedSphere.mysticNumber > 0 && (
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full pill-indigo font-mono font-bold">
                    神秘三角數 T({inspectedSphere.number}) = {inspectedSphere.mysticNumber}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-[13.5px] text-[var(--text-main)] leading-relaxed font-medium">
                {inspectedSphere.essence}
              </p>
              <div className="text-[11.5px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]/70">
                <strong className="tone-gold">✦ 靈性異象（Liber 777 Col XLV）：</strong>
                {inspectedSphere.spiritualExperience}
              </div>
            </div>

            {(report.sphereCardMap[inspectedSphere.id]?.length || 0) > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {report.sphereCardMap[inspectedSphere.id]!.map((lbl) => (
                  <span
                    key={lbl}
                    className="text-[11px] px-2.5 py-1 rounded-full pill-cinnabar font-bold"
                  >
                    ✦ {lbl}
                  </span>
                ))}
              </div>
            )}

            {/* Liber 777 Four Color Scales Grid with Authentic Quartered/Flecked/Rayed Swatches */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 tone-gold" />
                Liber 777 四世界色階（Col XV–XVIII）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
                {COLOR_SCALES_META.map((sc) => {
                  const sw = inspectedSphere.fourScales[sc.key];
                  return (
                    <div
                      key={sc.key}
                      className="surface-elevated rounded-xl p-2 space-y-1 border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center gap-1.5">
                        <LiberSwatchDot swatch={sw} sizeClass="w-4 h-4" />
                        <span className="font-bold text-[var(--text-main)]">{sc.zhLabel}</span>
                      </div>
                      <div className="text-[9.5px] text-[var(--text-muted)] leading-tight">
                        {sw.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">神聖名（Divine Name）</div>
                <div className="font-bold text-[var(--text-main)]">{inspectedSphere.divineName}</div>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">大天使 × 天使階級</div>
                <div className="font-bold text-[var(--text-main)]">
                  {inspectedSphere.archangel} · {inspectedSphere.angelicChoir}
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">五層靈魂 × 脈輪身體（Col CXVIII）</div>
                <div className="font-bold text-[var(--text-main)]">
                  {inspectedSphere.soulLevel}
                </div>
                <div className="text-[10.5px] text-[var(--text-muted)]">
                  {inspectedSphere.chakraAndBody}
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">盧里亞面相 × 易經橋接（Col XLVI）</div>
                <div className="font-bold tone-gold">{inspectedSphere.partzuf}</div>
                <div className="text-[10.5px] text-[var(--text-muted)]">
                  易經對照：{inspectedSphere.ichingBridge}
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">寶石 × 薰香 × 行星金屬</div>
                <div className="font-bold text-[var(--text-main)]">
                  {inspectedSphere.preciousStone}
                </div>
                <div className="text-[10.5px] text-[var(--text-muted)]">
                  香：{inspectedSphere.perfume} ｜ 金屬：{inspectedSphere.planetaryMetal}
                </div>
              </div>
              <div className="surface-elevated rounded-xl p-3 space-y-0.5">
                <div className="text-[10.5px] text-[var(--text-muted)]">植物 × 神獸 × 象徵法器</div>
                <div className="font-bold text-[var(--text-main)]">
                  {inspectedSphere.sacredPlant} · {inspectedSphere.symbolicAnimal}
                </div>
                <div className="text-[10.5px] text-[var(--text-muted)]">
                  法器：{inspectedSphere.magicalWeapon}
                </div>
              </div>
            </div>

            <div className="surface-elevated rounded-xl px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="tone-jade">顯化美德：</strong>
                {inspectedSphere.virtue}
              </span>
              <span>
                <strong className="tone-cinnabar">失衡盲點：</strong>
                {inspectedSphere.vice}
              </span>
            </div>

            <div className="surface-elevated rounded-2xl p-3.5 border-l-3 border-[var(--accent-jade)] space-y-1">
              <div className="text-xs font-extrabold tone-jade">盧里亞卡巴拉註解</div>
              <p className="text-xs sm:text-[13px] text-[var(--text-main)]/95 leading-relaxed">
                {inspectedSphere.lurianicNote}
              </p>
            </div>

            <div className="surface-elevated rounded-2xl p-3.5 border-l-3 border-rose-500/80 space-y-1">
              <div className="text-xs font-extrabold text-rose-500 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                逆樹殼層陰影（Qliphoth · Col VIII）：{inspectedSphere.qliphothName}
              </div>
              <p className="text-xs text-[var(--text-main)]/90 leading-relaxed">
                {inspectedSphere.qliphothShadow}
              </p>
            </div>

            {connectedPathsForSphere.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[var(--text-muted)]">
                  與此質點相連之希伯來路徑（共 {connectedPathsForSphere.length} 條，點擊切換）：
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {connectedPathsForSphere.map((p) => {
                    const otherId = p.from === inspectedSphere.id ? p.to : p.from;
                    const otherNode = SEPHIROTH_MAP[otherId];
                    const isActive = report.activePaths.includes(p.pathNumber);
                    return (
                      <button
                        key={p.pathNumber}
                        type="button"
                        onClick={() => setModalTarget({ kind: "path", pathNumber: p.pathNumber })}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors hover:border-[var(--accent-gold)] ${
                          isActive
                            ? "pill-cinnabar border-[var(--accent-cinnabar)]"
                            : "surface-elevated border-[var(--border-subtle)] text-[var(--text-main)]"
                        }`}
                      >
                        徑 {p.pathNumber} {p.hebrewLetter} · #{p.majorNumber} {p.tarotZhName} →{" "}
                        {otherNode.zhName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </AppDialog>

      {/* Interactive Hebrew Gematria & Temurah Lab Modal */}
      <AppDialog
        open={gematriaModalOpen}
        onOpenChange={setGematriaModalOpen}
        title="卡巴拉希伯來數秘 × Temurah 實驗室"
        description="支援 Mispar Hechrachi（標準值）、Mispar Gadol（尾字母大值）、Mispar Katan（縮減根）、Siduri 序數與 Atbash 鏡像密文"
        icon={<Hash className="w-4 h-4 text-amber-50" />}
        maxWidthClass="sm:max-w-2xl"
      >
        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={gematriaInput}
                onChange={(e) => setGematriaInput(e.target.value)}
                placeholder="輸入希伯來詞（如 קבלה、אור）或任意整數（如 72、137、496）"
                className="flex-1 rounded-xl px-3.5 py-2.5 text-sm font-mono surface-elevated border border-[var(--border-strong)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/50"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GEMATRIA_PRESETS.map((pr) => (
                <button
                  key={pr.value}
                  type="button"
                  onClick={() => setGematriaInput(pr.value)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                    gematriaInput === pr.value
                      ? "pill-gold border border-[var(--accent-gold)]"
                      : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="surface-elevated rounded-xl p-2.5 border border-[var(--accent-gold)]/45">
              <div className="text-[10px] text-[var(--text-muted)]">標準值 Hechrachi</div>
              <div className="font-mono font-extrabold text-xl tone-gold">
                {gematriaResult.standard}
              </div>
            </div>
            <div className="surface-elevated rounded-xl p-2.5 border border-[var(--border-subtle)]">
              <div className="text-[10px] text-[var(--text-muted)]">尾字母大值 Gadol</div>
              <div className="font-mono font-extrabold text-xl text-[var(--text-main)]">
                {gematriaResult.gadol}
              </div>
            </div>
            <div className="surface-elevated rounded-xl p-2.5 border border-[var(--border-subtle)]">
              <div className="text-[10px] text-[var(--text-muted)]">縮減值 Katan / 根</div>
              <div className="font-mono font-extrabold text-xl tone-indigo">
                {gematriaResult.katan} / {gematriaResult.digitalRoot}
              </div>
            </div>
            <div className="surface-elevated rounded-xl p-2.5 border border-[var(--border-subtle)]">
              <div className="text-[10px] text-[var(--text-muted)]">Atbash 鏡像密文</div>
              <div className="font-mono font-extrabold text-base tone-jade truncate">
                {gematriaResult.atbash || "—"}
              </div>
              {gematriaResult.atbashStandard > 0 && (
                <div className="text-[9.5px] text-[var(--text-muted)]">
                  值 = {gematriaResult.atbashStandard}
                </div>
              )}
            </div>
          </div>

          {gematriaResult.breakdown.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                逐字拆解（希伯來由右至左書寫，此處依輸入序顯示）：
              </div>
              <div className="flex flex-wrap gap-1.5">
                {gematriaResult.breakdown.map((b, idx) => (
                  <div
                    key={`${b.char}-${idx}`}
                    className="px-2.5 py-1.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-center min-w-[54px]"
                  >
                    <div className="font-mono text-base font-extrabold tone-gold">{b.char}</div>
                    <div className="text-[9.5px] text-[var(--text-muted)]">{b.name}</div>
                    <div className="text-[10px] font-mono font-bold text-[var(--text-main)]">
                      {b.standard}
                      {b.gadol !== b.standard ? ` (${b.gadol})` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {gematriaResult.resonances.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold tone-gold">✦ 聖典數秘共振詞條</div>
              <div className="space-y-1.5">
                {gematriaResult.resonances.map((r) => (
                  <div
                    key={`${r.hebrew}-${r.standard}`}
                    className="surface-elevated rounded-xl p-3 border border-[var(--border-subtle)] flex items-start justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-[var(--text-main)]">
                        {r.hebrew} · {r.transliteration}（{r.zhName}）＝{" "}
                        <span className="font-mono tone-gold">{r.standard}</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {r.meaning}
                      </p>
                    </div>
                    {r.linkedSephirahId && (
                      <button
                        type="button"
                        onClick={() => {
                          setGematriaModalOpen(false);
                          setModalTarget({
                            kind: "sphere",
                            id: r.linkedSephirahId as SephirahId,
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg pill-indigo text-[10.5px] font-bold cursor-pointer shrink-0"
                      >
                        看質點 →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-[10.5px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
            內建 {SACRED_GEMATRIA_LEXICON.length} 組經程式數學核對的卡巴拉聖典詞條（涵蓋無極三幕 0/00/000、十質點與盧里亞核心詞彙），演算法對齊 GitHub 開源庫 avi-perl/Hebrew 與 yellis/Gematria。
          </div>
        </div>
      </AppDialog>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Compass, Eye, Flame, Layers, Sparkles, Zap } from "lucide-react";
import { getTarotArtworkPath } from "@/lib/data/tarot78DB";
import {
  analyzeSpreadKabbalah,
  HERMETIC_THREE_VEILS,
  KABBALAH_22_PATHS,
  LURIANIC_CORE_CONCEPTS,
  SEPHIROTH_10_NODES,
  SEPHIROTH_MAP,
  type SephirahId,
} from "@/lib/data/kabbalahTreeDB";
import type { DrawnTarotCard } from "@/lib/types";

interface KabbalahTreeVisualizerProps {
  cards: DrawnTarotCard[];
}

type PathLabelMode = "tarot_hebrew" | "path_tarot" | "path_hebrew";

const LIGHTNING_ORDER: SephirahId[] = [
  "kether",
  "chokhmah",
  "binah",
  "chesed",
  "geburah",
  "tiphareth",
  "netzach",
  "hod",
  "yesod",
  "malkuth",
];

const PHASE_BADGE_STYLE = {
  tzimtzum: "pill-indigo",
  shevirah: "pill-cinnabar",
  tikkun: "pill-jade",
} as const;

export function KabbalahTreeVisualizer({ cards }: KabbalahTreeVisualizerProps) {
  const report = useMemo(() => analyzeSpreadKabbalah(cards), [cards]);

  const defaultSphere: SephirahId = useMemo(() => {
    return report.activeSphereIds[0] || "tiphareth";
  }, [report.activeSphereIds]);

  const [selectedSphere, setSelectedSphere] = useState<SephirahId>(defaultSphere);
  const [selectedPathNum, setSelectedPathNum] = useState<number | null>(
    report.activePathNumbers[0] ?? null
  );
  const [routeOverlay, setRouteOverlay] = useState<"auto" | "lightning" | "serpent" | "off">("auto");
  const [pathLabelMode, setPathLabelMode] = useState<PathLabelMode>("tarot_hebrew");
  const [showThreeVeils, setShowThreeVeils] = useState(false);
  const [showLurianicGlossary, setShowLurianicGlossary] = useState(false);

  const activeRouteMode =
    routeOverlay === "auto" ? report.flowRoute.key : routeOverlay === "off" ? null : routeOverlay;

  const activeSphereSet = useMemo(() => new Set(report.activeSphereIds), [report.activeSphereIds]);
  const activePathSet = useMemo(() => new Set(report.activePathNumbers), [report.activePathNumbers]);

  const lightningPoints = useMemo(() => {
    const seq = activeRouteMode === "serpent" ? [...LIGHTNING_ORDER].reverse() : LIGHTNING_ORDER;
    return seq.map((id) => `${SEPHIROTH_MAP[id].x},${SEPHIROTH_MAP[id].y}`).join(" ");
  }, [activeRouteMode]);

  const inspectedSphere = SEPHIROTH_MAP[selectedSphere] || SEPHIROTH_MAP.tiphareth;
  const inspectedPath = selectedPathNum
    ? KABBALAH_22_PATHS.find((p) => p.pathNumber === selectedPathNum) || null
    : null;

  const formatPathBadge = (p: (typeof KABBALAH_22_PATHS)[number]) => {
    if (pathLabelMode === "path_tarot") return `${p.pathNumber}·${p.majorNumber}`;
    if (pathLabelMode === "path_hebrew") return `${p.pathNumber}${p.hebrewLetter}`;
    return `${p.majorNumber} ${p.hebrewLetter}`;
  };

  return (
    <div className="space-y-4">
      {/* Top Lurianic Kabbalah Cosmic Diagnosis Banner */}
      <div className="rounded-2xl p-4 antique-frame space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 tone-gold shrink-0" />
            <span className="font-serif-editorial font-bold text-sm tone-gold">
              盧里亞卡巴拉（Lurianic Kabbalah）× 生命之樹盤面診斷
            </span>
          </div>
          <span
            className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
              PHASE_BADGE_STYLE[report.lurianicDiagnosis.phase]
            }`}
          >
            {report.lurianicDiagnosis.phaseTitle} · {report.lurianicDiagnosis.phaseHebrew}
          </span>
        </div>

        <div className="font-serif-editorial font-bold text-sm text-[var(--text-main)]">
          ✦ {report.lurianicDiagnosis.headline}
        </div>
        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
          {report.lurianicDiagnosis.explanation}
        </p>

        <div className="surface-card rounded-xl p-3 border-l-3 border-[var(--accent-jade)] space-y-1">
          <div className="text-[11px] font-bold tone-jade">
            正念修復行動（Kavanah &amp; Tikkun）
          </div>
          <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]">
            {report.lurianicDiagnosis.kavanahAction}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
            <span className="text-[var(--text-muted)] font-semibold">啟動神聖面相（Partzufim）：</span>
            {report.lurianicDiagnosis.activePartzufim.map((p) => (
              <span key={p} className="px-2 py-0.5 rounded-full pill-gold font-semibold">
                {p}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowLurianicGlossary((v) => !v)}
            className="text-[11px] font-bold tone-indigo hover:underline cursor-pointer"
          >
            {showLurianicGlossary ? "收合盧里亞四大心法 ▲" : "展開盧里亞四大心法 ▼"}
          </button>
        </div>

        {showLurianicGlossary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] animate-tab-enter">
            {LURIANIC_CORE_CONCEPTS.map((c) => (
              <div key={c.key} className="surface-elevated rounded-xl p-2.5 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-[11.5px] tone-gold">{c.zhTitle}</span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">
                    {c.term} · {c.hebrew}
                  </span>
                </div>
                <p className="text-[10.5px] text-[var(--text-main)]/85 leading-relaxed">{c.summary}</p>
                <p className="text-[10.5px] tone-indigo leading-relaxed">▸ 塔羅應用：{c.tarotApplication}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: Interactive Pure 10-Sephiroth × 22-Path Tree SVG + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive SVG Tree of Life (460 x 660 — Full English Names, All 22 Path/Tarot Badges, Optional 3 Veils) */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-3.5 sm:p-4 border border-[var(--border-subtle)] space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                <Compass className="w-4 h-4 tone-gold" />
                互動生命之樹（10 質點 × 22 塔羅路徑）
              </div>
              <div className="text-[10.5px] text-[var(--text-muted)] mt-0.5">
                點選任一質點或路徑牌號，即時檢視對應塔羅大牌（0–21）、32 智慧路徑編號（11–32）與希伯來字母
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowThreeVeils((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all border ${
                showThreeVeils
                  ? "pill-indigo border-[var(--accent-cyan)]/50"
                  : "surface-elevated border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
              title="切換顯示完整三層赫密斯帷幕（深淵之紗・帕羅凱特聖殿之紗・凱謝特彩虹之紗）"
            >
              <Eye className="w-3 h-3" />
              {showThreeVeils ? "已顯示三層紗" : "進階：三層紗"}
            </button>
          </div>

          {/* Dual Compact Control Strips: Path Badge Mode & Energy Flow Mode */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[var(--text-muted)] font-semibold">路徑標示：</span>
              {(
                [
                  ["tarot_hebrew", "塔羅號 0–21 + 希伯來"],
                  ["path_tarot", "雙號 11–32 / 0–21"],
                  ["path_hebrew", "路徑 11–32 + 希伯來"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPathLabelMode(k)}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                    pathLabelMode === k
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[var(--text-muted)] font-semibold">流向：</span>
              {(
                [
                  ["auto", "自動"],
                  ["lightning", "閃電降"],
                  ["serpent", "蛇徑升"],
                  ["off", "關"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setRouteOverlay(k)}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                    routeOverlay === k
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl bg-[radial-gradient(circle_at_50%_18%,rgba(214,174,96,0.11),rgba(24,18,13,0.025)_72%)] border border-[var(--border-subtle)] p-2">
            <svg
              viewBox="0 0 460 664"
              className="w-full max-w-[440px] mx-auto h-auto select-none"
              role="img"
              aria-label="卡巴拉生命之樹互動圖譜"
            >
              <defs>
                <filter id="kabbalahGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Three Pillars Subtle Guidelines */}
              <g opacity="0.22" stroke="var(--accent-gold)" strokeDasharray="3 5" strokeWidth="1">
                <line x1="88" y1="95" x2="88" y2="500" />
                <line x1="230" y1="22" x2="230" y2="646" />
                <line x1="372" y1="95" x2="372" y2="500" />
              </g>
              <g fill="var(--text-muted)" fontSize="10" fontWeight="600" textAnchor="middle" opacity="0.78">
                <text x="88" y="514">嚴厲左柱 · Severity</text>
                <text x="230" y="658">平衡中柱 · Equilibrium</text>
                <text x="372" y="514">慈悲右柱 · Mercy</text>
              </g>

              {/* Optional Complete Three Hermetic Veils (深淵之紗・帕羅凱特聖殿之紗・凱謝特彩虹之紗) */}
              {showThreeVeils && (
                <g>
                  {HERMETIC_THREE_VEILS.map((veil) => {
                    const shortZh =
                      veil.id === "abyss"
                        ? "深淵之紗"
                        : veil.id === "paroketh"
                        ? "帕羅凱特紗"
                        : "凱謝特虹紗";
                    return (
                      <g key={veil.id}>
                        <path
                          d={`M 20 ${veil.y} Q 230 ${veil.y - 16} 440 ${veil.y}`}
                          fill="none"
                          stroke={veil.strokeColor}
                          strokeWidth="1.6"
                          strokeDasharray="6 4"
                          opacity="0.72"
                        />
                        <rect
                          x="392"
                          y={veil.y - 15}
                          width="64"
                          height="24"
                          rx="7"
                          fill="var(--bg-card)"
                          fillOpacity="0.95"
                          stroke={veil.strokeColor}
                          strokeWidth="1"
                        />
                        <text
                          x="424"
                          y={veil.y - 5}
                          textAnchor="middle"
                          fontSize="8"
                          fontWeight="800"
                          fill={veil.strokeColor}
                        >
                          {shortZh}
                        </text>
                        <text
                          x="424"
                          y={veil.y + 5}
                          textAnchor="middle"
                          fontSize="7"
                          fontWeight="600"
                          fill="var(--text-muted)"
                        >
                          {veil.nameEn.replace("Veil of ", "")}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}

              {/* 22 Golden Dawn Paths (Lines first so badges & spheres layer cleanly on top) */}
              {KABBALAH_22_PATHS.map((p) => {
                const a = SEPHIROTH_MAP[p.from];
                const b = SEPHIROTH_MAP[p.to];
                const isActive = activePathSet.has(p.pathNumber);
                const isSel = selectedPathNum === p.pathNumber;

                return (
                  <g
                    key={`line-${p.pathNumber}`}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedPathNum(p.pathNumber);
                      setSelectedSphere(p.to);
                    }}
                  >
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="transparent"
                      strokeWidth="12"
                    />
                    <motion.line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={
                        isSel
                          ? "var(--accent-cinnabar)"
                          : isActive
                          ? "var(--accent-gold)"
                          : "var(--border-strong)"
                      }
                      strokeWidth={isSel ? 3.4 : isActive ? 2.6 : 1.2}
                      strokeOpacity={isActive || isSel ? 0.95 : 0.4}
                      filter={isActive || isSel ? "url(#kabbalahGlow)" : undefined}
                      initial={isActive ? { pathLength: 0, opacity: 0.3 } : false}
                      animate={{ pathLength: 1, opacity: isActive || isSel ? 0.95 : 0.4 }}
                      transition={{ duration: 0.85, ease: "easeOut" }}
                    />
                  </g>
                );
              })}

              {/* Lightning Flash / Serpent of Wisdom Animated Flow Route */}
              {activeRouteMode && (
                <motion.polyline
                  key={activeRouteMode}
                  points={lightningPoints}
                  fill="none"
                  stroke={activeRouteMode === "lightning" ? "#d49b27" : "#1b664f"}
                  strokeWidth="1.9"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.68"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.68 }}
                  transition={{ duration: 1.4, ease: "easeInOut" }}
                  pointerEvents="none"
                />
              )}

              {/* ALL 22 Path Number / Tarot Major Number + Hebrew Letter Badges (Zero Overlap!) */}
              {KABBALAH_22_PATHS.map((p) => {
                const a = SEPHIROTH_MAP[p.from];
                const b = SEPHIROTH_MAP[p.to];
                const isActive = activePathSet.has(p.pathNumber);
                const isSel = selectedPathNum === p.pathNumber;
                const bx = a.x + (b.x - a.x) * p.labelT;
                const by = a.y + (b.y - a.y) * p.labelT;
                const badgeText = formatPathBadge(p);
                const pillW = pathLabelMode === "path_tarot" ? 38 : 34;

                return (
                  <g
                    key={`badge-${p.pathNumber}`}
                    transform={`translate(${bx}, ${by})`}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedPathNum(p.pathNumber);
                      setSelectedSphere(p.to);
                    }}
                  >
                    <title>
                      {`路徑 ${p.pathNumber} · 塔羅 ${p.tarotRoman} ${p.tarotZhName}（#${p.majorNumber}）· ${p.hebrewLetter} ${p.letterName}`}
                    </title>
                    <rect
                      x={-pillW / 2}
                      y={-9}
                      width={pillW}
                      height={18}
                      rx={9}
                      fill={
                        isSel
                          ? "var(--accent-cinnabar)"
                          : isActive
                          ? "var(--accent-gold)"
                          : "var(--bg-card)"
                      }
                      fillOpacity={isSel || isActive ? 0.98 : 0.94}
                      stroke={
                        isSel
                          ? "#fcf8ef"
                          : isActive
                          ? "#fcf8ef"
                          : "var(--border-strong)"
                      }
                      strokeWidth={isSel || isActive ? 1.4 : 0.9}
                    />
                    <text
                      y="3.3"
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="800"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={
                        isSel || isActive ? "#fcf8ef" : "var(--text-main)"
                      }
                    >
                      {badgeText}
                    </text>
                  </g>
                );
              })}

              {/* 10 Canonical Sephiroth (Full English Names — Zero Truncation, Pure 10-Sphere Tree) */}
              {SEPHIROTH_10_NODES.map((node) => {
                const isActive = activeSphereSet.has(node.id);
                const isSel = selectedSphere === node.id && selectedPathNum === null;
                const hitCount = report.sphereCardMap[node.id]?.length || 0;
                const radius = 31;
                const darkFill =
                  isActive &&
                  ["binah", "geburah", "chesed", "netzach", "hod", "yesod", "malkuth"].includes(
                    node.id
                  );

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedPathNum(null);
                      setSelectedSphere(node.id);
                    }}
                  >
                    <title>{`第 ${node.number} 質點 · ${node.zhName} ${node.name} (${node.hebrew})`}</title>
                    {isActive && (
                      <motion.circle
                        r={radius + 6}
                        fill="none"
                        stroke="var(--accent-gold)"
                        strokeWidth="1.6"
                        initial={{ scale: 0.9, opacity: 0.65 }}
                        animate={{ scale: [0.96, 1.1, 0.96], opacity: [0.55, 0.2, 0.55] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                    <circle
                      r={radius}
                      fill={isActive ? node.colorHex : "var(--bg-card-elevated)"}
                      fillOpacity={isActive ? 0.95 : 0.98}
                      stroke={
                        isSel
                          ? "var(--accent-cinnabar)"
                          : isActive
                          ? "var(--accent-gold)"
                          : "var(--border-strong)"
                      }
                      strokeWidth={isSel ? 3.2 : isActive ? 2.3 : 1.4}
                    />
                    {/* Sephirah Number */}
                    <text
                      y="-14"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={darkFill ? "#f6e7cb" : isActive ? "#5b4428" : "var(--text-muted)"}
                    >
                      {node.number}
                    </text>
                    {/* Chinese Name */}
                    <text
                      y="0"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="800"
                      fill={darkFill ? "#fcf8ef" : isActive ? "#1f160e" : "var(--text-main)"}
                    >
                      {node.zhName}
                    </text>
                    {/* Full English Name (100% Complete, Never Truncated) */}
                    <text
                      y="13"
                      textAnchor="middle"
                      fontSize={node.name.length >= 8 ? "8.3" : "9"}
                      fontWeight="700"
                      fill={darkFill ? "#f6e7cb" : isActive ? "#4a3824" : "var(--text-muted)"}
                    >
                      {node.name}
                    </text>

                    {hitCount > 0 && (
                      <g transform={`translate(${radius - 3}, ${-radius + 3})`}>
                        <circle r="8.5" fill="var(--accent-cinnabar)" stroke="#fcf8ef" strokeWidth="1.4" />
                        <text y="3.2" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fcf8ef">
                          {hitCount}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {showThreeVeils && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">
              {HERMETIC_THREE_VEILS.map((v) => (
                <div
                  key={v.id}
                  className="surface-elevated rounded-xl p-2.5 space-y-0.5 border-l-2"
                  style={{ borderColor: v.strokeColor }}
                >
                  <div className="font-bold" style={{ color: v.strokeColor }}>
                    {v.zhName}
                  </div>
                  <p className="text-[var(--text-muted)] leading-snug">{v.meaning}</p>
                </div>
              ))}
            </div>
          )}

          <div className="surface-elevated rounded-xl px-3 py-2 text-[11px] flex items-start gap-2">
            <Zap className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
            <div>
              <span className="font-bold tone-gold">{report.flowRoute.label}：</span>
              <span className="text-[var(--text-main)]/90">{report.flowRoute.summary}</span>
            </div>
          </div>
        </div>

        {/* Right: Active Node / Path Inspector (with Tarot Card Thumbnail!) + Four Worlds & Three Pillars */}
        <div className="lg:col-span-5 space-y-3">
          {/* Selected Path or Sephirah Card */}
          <motion.div
            key={inspectedPath ? `path-${inspectedPath.pathNumber}` : `sphere-${inspectedSphere.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/45 space-y-2.5"
          >
            {inspectedPath ? (
              <>
                <div className="flex items-start gap-3">
                  <img
                    src={getTarotArtworkPath(inspectedPath.cardId)}
                    alt={inspectedPath.tarotZhName}
                    className="w-16 aspect-[2/3] rounded-lg object-cover border border-[var(--accent-gold)]/70 shrink-0 shadow-sm"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-cinnabar font-bold">
                        塔羅 #{inspectedPath.majorNumber}（{inspectedPath.tarotRoman}. {inspectedPath.tarotZhName}）
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                        路徑 {inspectedPath.pathNumber}
                      </span>
                    </div>
                    <div className="font-serif-editorial font-bold text-sm text-[var(--text-main)]">
                      {inspectedPath.hebrewLetter} {inspectedPath.letterName}（{inspectedPath.letterMeaning}）
                    </div>
                    <div className="text-[11px] tone-indigo font-semibold">
                      連接：{SEPHIROTH_MAP[inspectedPath.from].zhName} {SEPHIROTH_MAP[inspectedPath.from].name} ↔{" "}
                      {SEPHIROTH_MAP[inspectedPath.to].zhName} {SEPHIROTH_MAP[inspectedPath.to].name}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-bold tone-gold">{inspectedPath.keyPhrase}</div>
                <p className="text-[11.5px] text-[var(--text-main)]/90 leading-relaxed">
                  肯定語：{inspectedPath.affirmation}
                </p>
                <div className="surface-elevated rounded-xl p-2.5 text-[11px] leading-relaxed">
                  <strong className="tone-jade">盧里亞 Tikkun 修復心法：</strong>
                  {inspectedPath.lurianicTikkun}
                </div>
                {report.pathCardMap[inspectedPath.pathNumber] ? (
                  <div className="text-[11px] font-semibold tone-cinnabar">
                    ✦ 本局點亮此路徑：{report.pathCardMap[inspectedPath.pathNumber].positionLabel} —{" "}
                    {report.pathCardMap[inspectedPath.pathNumber].cardName}
                    {report.pathCardMap[inspectedPath.pathNumber].isReversed ? "（逆位）" : "（正位）"}
                  </div>
                ) : (
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    此路徑本局未直接抽中，可作連接兩端質點之意識橋樑參考。
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm tone-gold">
                    第 {inspectedSphere.number} 質點 · {inspectedSphere.zhName} {inspectedSphere.name}{" "}
                    <span className="text-xs font-mono text-[var(--text-muted)]">{inspectedSphere.hebrew}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                    {inspectedSphere.pillarLabel} · {inspectedSphere.planetOrElement}
                  </span>
                </div>
                <p className="text-[11.5px] text-[var(--text-main)]/90 leading-relaxed">
                  {inspectedSphere.essence}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
                  <div className="surface-elevated rounded-lg p-2">
                    <span className="text-[var(--text-muted)]">神聖名／大天使：</span>
                    <strong className="text-[var(--text-main)]">
                      {inspectedSphere.divineName} · {inspectedSphere.archangel}
                    </strong>
                  </div>
                  <div className="surface-elevated rounded-lg p-2">
                    <span className="text-[var(--text-muted)]">盧里亞面相：</span>
                    <strong className="tone-gold">{inspectedSphere.partzuf}</strong>
                  </div>
                </div>
                <div className="surface-elevated rounded-xl p-2.5 text-[11px] leading-relaxed">
                  <strong className="tone-jade">盧里亞卡巴拉註解：</strong>
                  {inspectedSphere.lurianicNote}
                </div>
                {(report.sphereCardMap[inspectedSphere.id]?.length || 0) > 0 ? (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {report.sphereCardMap[inspectedSphere.id]!.map((lbl) => (
                      <span key={lbl} className="text-[10px] px-2 py-0.5 rounded-full pill-cinnabar font-semibold">
                        ✦ {lbl}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    對應牌組：{inspectedSphere.tarotGroup}（本局未直接落於此質點，可作潛在平衡參考）
                  </div>
                )}
              </>
            )}
          </motion.div>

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
    </div>
  );
}

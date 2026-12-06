"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Compass, Flame, Layers, Sparkles, Zap } from "lucide-react";
import {
  analyzeSpreadKabbalah,
  KABBALAH_22_PATHS,
  LURIANIC_CORE_CONCEPTS,
  SEPHIROTH_MAP,
  SEPHIROTH_NODES,
  type SephirahId,
} from "@/lib/data/kabbalahTreeDB";
import type { DrawnTarotCard } from "@/lib/types";

interface KabbalahTreeVisualizerProps {
  cards: DrawnTarotCard[];
}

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

      {/* Main Split: Interactive Tree of Life SVG + Node/Path Inspector & 4 Worlds / 3 Pillars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive SVG Tree of Life */}
        <div className="lg:col-span-6 surface-card rounded-2xl p-3.5 sm:p-4 border border-[var(--border-subtle)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-serif-editorial font-bold text-sm flex items-center gap-1.5">
                <Compass className="w-4 h-4 tone-gold" />
                互動生命之樹（10 質點 × 22 路徑）
              </div>
              <div className="text-[10.5px] text-[var(--text-muted)]">
                點擊金色高亮質點或路徑，查看對應希伯來字母、大天使與修復指引
              </div>
            </div>
            <div className="flex items-center gap-1">
              {(
                [
                  ["auto", "自動流向"],
                  ["lightning", "閃電降"],
                  ["serpent", "蛇徑升"],
                  ["off", "隱藏"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setRouteOverlay(k)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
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

          <div className="relative rounded-2xl bg-[radial-gradient(circle_at_50%_20%,rgba(214,174,96,0.12),rgba(24,18,13,0.03)_70%)] border border-[var(--border-subtle)] p-2">
            <svg
              viewBox="0 0 360 520"
              className="w-full max-w-[360px] mx-auto h-auto select-none"
              role="img"
              aria-label="卡巴拉生命之樹互動圖譜"
            >
              <defs>
                <filter id="kabbalahGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Three Pillars Subtle Guidelines */}
              <g opacity="0.22" stroke="var(--accent-gold)" strokeDasharray="3 5" strokeWidth="1">
                <line x1="66" y1="88" x2="66" y2="366" />
                <line x1="180" y1="24" x2="180" y2="500" />
                <line x1="294" y1="88" x2="294" y2="366" />
              </g>
              <g fill="var(--text-muted)" fontSize="9.5" textAnchor="middle" opacity="0.72">
                <text x="66" y="384">嚴厲左柱</text>
                <text x="180" y="513">平衡中柱</text>
                <text x="294" y="384">慈悲右柱</text>
              </g>

              {/* 22 Golden Dawn Paths */}
              {KABBALAH_22_PATHS.map((p) => {
                const a = SEPHIROTH_MAP[p.from];
                const b = SEPHIROTH_MAP[p.to];
                const isActive = activePathSet.has(p.pathNumber);
                const isSel = selectedPathNum === p.pathNumber;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;

                return (
                  <g
                    key={p.pathNumber}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedPathNum(p.pathNumber);
                      setSelectedSphere(p.to);
                    }}
                  >
                    {/* Invisible wide hit area */}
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
                      strokeWidth={isSel ? 3.4 : isActive ? 2.6 : 1.15}
                      strokeOpacity={isActive || isSel ? 0.95 : 0.35}
                      filter={isActive || isSel ? "url(#kabbalahGlow)" : undefined}
                      initial={isActive ? { pathLength: 0, opacity: 0.3 } : false}
                      animate={{ pathLength: 1, opacity: isActive || isSel ? 0.95 : 0.35 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                    {(isActive || isSel) && (
                      <g transform={`translate(${mx}, ${my})`}>
                        <circle
                          r="9.5"
                          fill={isSel ? "var(--accent-cinnabar)" : "var(--bg-card)"}
                          stroke="var(--accent-gold)"
                          strokeWidth="1.2"
                        />
                        <text
                          y="3.5"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill={isSel ? "#fcf8ef" : "var(--accent-gold)"}
                        >
                          {p.hebrewLetter}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Lightning Flash / Serpent of Wisdom Animated Flow Route */}
              {activeRouteMode && (
                <motion.polyline
                  key={activeRouteMode}
                  points={lightningPoints}
                  fill="none"
                  stroke={activeRouteMode === "lightning" ? "#d49b27" : "#2d8659"}
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.72"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.72 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  pointerEvents="none"
                />
              )}

              {/* 10 Sephiroth + Hidden Da'at */}
              {SEPHIROTH_NODES.map((node) => {
                const isActive = activeSphereSet.has(node.id);
                const isSel = selectedSphere === node.id && selectedPathNum === null;
                const hitCount = report.sphereCardMap[node.id]?.length || 0;
                const radius = node.isHidden ? 17 : 22;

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
                    {isActive && (
                      <motion.circle
                        r={radius + 6}
                        fill="none"
                        stroke="var(--accent-gold)"
                        strokeWidth="1.5"
                        initial={{ scale: 0.88, opacity: 0.65 }}
                        animate={{ scale: [0.95, 1.12, 0.95], opacity: [0.55, 0.2, 0.55] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                    <circle
                      r={radius}
                      fill={isActive ? node.colorHex : "var(--bg-card-elevated)"}
                      fillOpacity={isActive ? 0.94 : node.isHidden ? 0.65 : 0.96}
                      stroke={
                        isSel
                          ? "var(--accent-cinnabar)"
                          : isActive
                          ? "var(--accent-gold)"
                          : "var(--border-strong)"
                      }
                      strokeWidth={isSel ? 3 : isActive ? 2.2 : 1.3}
                      strokeDasharray={node.isHidden ? "3 2" : undefined}
                    />
                    <text
                      y="-2"
                      textAnchor="middle"
                      fontSize={node.isHidden ? "9" : "10.5"}
                      fontWeight="800"
                      fill={
                        isActive && ["binah", "geburah", "chesed", "netzach", "hod", "yesod", "malkuth"].includes(node.id)
                          ? "#fcf8ef"
                          : isActive
                          ? "#1f160e"
                          : "var(--text-main)"
                      }
                    >
                      {node.zhName}
                    </text>
                    <text
                      y="10"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="600"
                      fill={
                        isActive && ["binah", "geburah", "chesed", "netzach", "hod", "yesod", "malkuth"].includes(node.id)
                          ? "#f6e7cb"
                          : isActive
                          ? "#4a3824"
                          : "var(--text-muted)"
                      }
                    >
                      {node.isHidden ? "Da'at" : `${node.number}·${node.name.slice(0, 4)}`}
                    </text>
                    {hitCount > 0 && (
                      <g transform={`translate(${radius - 2}, ${-radius + 2})`}>
                        <circle r="7.5" fill="var(--accent-cinnabar)" stroke="#fcf8ef" strokeWidth="1.2" />
                        <text y="3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fcf8ef">
                          {hitCount}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="surface-elevated rounded-xl px-3 py-2 text-[11px] flex items-start gap-2">
            <Zap className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
            <div>
              <span className="font-bold tone-gold">{report.flowRoute.label}：</span>
              <span className="text-[var(--text-main)]/90">{report.flowRoute.summary}</span>
            </div>
          </div>
        </div>

        {/* Right: Active Node / Path Inspector + Four Worlds & Three Pillars */}
        <div className="lg:col-span-6 space-y-3">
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm tone-cinnabar">
                    路徑 {inspectedPath.pathNumber} · {inspectedPath.hebrewLetter} {inspectedPath.letterName}（{inspectedPath.letterMeaning}）
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                    {SEPHIROTH_MAP[inspectedPath.from].zhName} ↔ {SEPHIROTH_MAP[inspectedPath.to].zhName}
                  </span>
                </div>
                <div className="text-xs font-bold tone-gold">{inspectedPath.keyPhrase}</div>
                <p className="text-[11.5px] text-[var(--text-main)]/90 leading-relaxed">
                  肯定語：{inspectedPath.affirmation}
                </p>
                <div className="surface-elevated rounded-xl p-2.5 text-[11px] leading-relaxed">
                  <strong className="tone-jade">盧里亞 Tikkun 修復心法：</strong>
                  {inspectedPath.lurianicTikkun}
                </div>
                {report.pathCardMap[inspectedPath.pathNumber] && (
                  <div className="text-[11px] font-semibold tone-indigo">
                    ✦ 本局點亮此路徑：{report.pathCardMap[inspectedPath.pathNumber].positionLabel} —{" "}
                    {report.pathCardMap[inspectedPath.pathNumber].cardName}
                    {report.pathCardMap[inspectedPath.pathNumber].isReversed ? "（逆位）" : "（正位）"}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-serif-editorial font-bold text-sm tone-gold">
                    {inspectedSphere.isHidden
                      ? `隱秘深淵 · ${inspectedSphere.zhName} ${inspectedSphere.name}`
                      : `第 ${inspectedSphere.number} 質點 · ${inspectedSphere.zhName} ${inspectedSphere.name}`}{" "}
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

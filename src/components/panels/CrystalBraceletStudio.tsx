"use client";

import React, { useMemo, useState } from "react";
import {
  Gem,
  Sparkles,
  Download,
  RotateCcw,
  Check,
  Ruler,
  Layers,
} from "lucide-react";
import type { ElementName } from "@/lib/types";
import { RUNE_BY_ID, WUXING_THEME_COLORS } from "@/lib/engines/bindruneEngine";
import {
  buildBraceletSpecCardSvg,
  computeBraceletBeadCount,
  CRYSTAL_BY_ID,
  CRYSTAL_CATALOG_15,
  generateBraceletBeads,
  type BraceletPattern,
  type SpacerMetal,
} from "@/lib/engines/crystalBraceletEngine";

interface CrystalBraceletStudioProps {
  userName?: string;
  baziXiYong?: ElementName[];
  baziWeakElements?: ElementName[];
}

const ALL_FIVE_ELEMENTS: ElementName[] = ["木", "火", "土", "金", "水"];

const PATTERN_OPTIONS: Array<{ id: BraceletPattern; label: string }> = [
  { id: "crown", label: "主石星冠" },
  { id: "alternating", label: "雙色交替" },
  { id: "gradient", label: "漸層流轉" },
  { id: "minimal", label: "極簡點金" },
];

const CHARM_RUNE_OPTIONS: Array<{ id: string | null; label: string }> = [
  { id: "kenaz", label: "ᚲ 補火" },
  { id: "berkano", label: "ᛒ 補木" },
  { id: "algiz", label: "ᛉ 護盾" },
  { id: "fehu", label: "ᚠ 招財" },
  { id: "othala", label: "ᛟ 補土" },
  { id: "tiwaz", label: "ᛏ 補金" },
  { id: "laguz", label: "ᛚ 補水" },
  { id: null, label: "無吊墜" },
];

export function CrystalBraceletStudio({
  userName,
  baziXiYong,
  baziWeakElements,
}: CrystalBraceletStudioProps) {
  const initialTargets = useMemo<ElementName[]>(() => {
    const merged = Array.from(
      new Set([...(baziXiYong || []), ...(baziWeakElements || [])]),
    ).slice(0, 2);
    return merged.length > 0 ? merged : ["火", "木"];
  }, [baziXiYong, baziWeakElements]);

  const [targetElements, setTargetElements] = useState<ElementName[]>(initialTargets);
  const [wristCm, setWristCm] = useState<number>(15.5);
  const [beadMm, setBeadMm] = useState<number>(8);
  const [pattern, setPattern] = useState<BraceletPattern>("crown");
  const [spacerMetal, setSpacerMetal] = useState<SpacerMetal>("gold_18k");

  const initialCount = computeBraceletBeadCount(15.5, 8);
  const initialDesign = useMemo(
    () =>
      generateBraceletBeads({
        targetElements: initialTargets,
        beadCount: initialCount,
        pattern: "crown",
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [beads, setBeads] = useState<string[]>(initialDesign.beads);
  const [charmRuneId, setCharmRuneId] = useState<string | null>(initialDesign.recommendedCharmRuneId);
  const [selectedBeadIdx, setSelectedBeadIdx] = useState<number>(0);
  const [catalogFilter, setCatalogFilter] = useState<ElementName | "全部">("全部");
  const [flashMsg, setFlashMsg] = useState<string | null>(null);

  const regenerate = (
    nextEls: ElementName[],
    nextWrist: number,
    nextMm: number,
    nextPat: BraceletPattern,
  ) => {
    const cnt = computeBraceletBeadCount(nextWrist, nextMm);
    const res = generateBraceletBeads({
      targetElements: nextEls,
      beadCount: cnt,
      pattern: nextPat,
    });
    setBeads(res.beads);
    setCharmRuneId(res.recommendedCharmRuneId);
    setSelectedBeadIdx(0);
  };

  const handleToggleElement = (el: ElementName) => {
    const exists = targetElements.includes(el);
    const next = exists
      ? targetElements.length > 1
        ? targetElements.filter((e) => e !== el)
        : targetElements
      : [...targetElements, el].slice(-3);
    setTargetElements(next);
    regenerate(next, wristCm, beadMm, pattern);
  };

  const handleSwapSelectedBead = (crystalId: string) => {
    setBeads((prev) => prev.map((id, i) => (i === selectedBeadIdx ? crystalId : id)));
  };

  // Tally current bead counts for boutique recipe summary
  const beadRecipe = useMemo(() => {
    const map: Record<string, number> = {};
    for (const id of beads) map[id] = (map[id] || 0) + 1;
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({ crystal: CRYSTAL_BY_ID[id], count }))
      .filter((x) => Boolean(x.crystal));
  }, [beads]);

  const focusedCrystal = CRYSTAL_BY_ID[beads[selectedBeadIdx] || beads[0]] || CRYSTAL_CATALOG_15[0];

  const handleDownloadSpecCard = () => {
    const svgStr = buildBraceletSpecCardSvg({
      beads,
      wristCm,
      beadMm,
      spacerMetal,
      charmRuneId,
      targetElements,
      userName,
    });
    const img = new Image();
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1200, 1200);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `mingli-crystal-bracelet-${targetElements.join("-")}-${beadMm}mm.png`;
        a.click();
        setFlashMsg("已下載 1200×1200 水晶訂製規格卡 PNG（可直接給水晶店配珠）");
        setTimeout(() => setFlashMsg(null), 2800);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // SVG Bracelet coordinates (420x420)
  const cx = 210;
  const cy = 196;
  const ringR = 132;
  const beadR = Math.min(22, Math.max(12, (Math.PI * ringR) / Math.max(beads.length, 1) - 2.2));
  const spacerHex =
    spacerMetal === "gold_18k"
      ? "#eab308"
      : spacerMetal === "silver_925"
      ? "#cbd5e1"
      : "#3f3f46";

  const filteredCatalog = useMemo(() => {
    if (catalogFilter === "全部") return CRYSTAL_CATALOG_15;
    return CRYSTAL_CATALOG_15.filter((c) => c.wuxing === catalogFilter);
  }, [catalogFilter]);

  const activeCharmRune = charmRuneId ? RUNE_BY_ID[charmRuneId] : null;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="surface-elevated rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/45 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2">
              <Gem className="w-4 h-4 tone-gold shrink-0" />
              中西合璧・五行能量水晶手串工坊（BaZi × Liber 777 聖石 × 盧恩銀飾）
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              依你的八字缺補五行與卡巴拉 Liber 777 寶石對應自動配珠，點選圓環上任一顆珠子即可即時替換，並匯出 1200×1200 水晶訂製規格卡。
            </p>
          </div>
          {baziXiYong && baziXiYong.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setTargetElements(initialTargets);
                regenerate(initialTargets, wristCm, beadMm, pattern);
              }}
              className="px-3 py-1.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              依我八字喜用（{initialTargets.join("、")}）配串
            </button>
          )}
        </div>

        {/* Five Element Target Selector */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-[11px] font-bold text-[var(--text-muted)] mr-0.5">
            手串補強五行：
          </span>
          {ALL_FIVE_ELEMENTS.map((el) => {
            const active = targetElements.includes(el);
            const isBaZiNeed =
              (baziXiYong || []).includes(el) || (baziWeakElements || []).includes(el);
            return (
              <button
                key={el}
                type="button"
                onClick={() => handleToggleElement(el)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer transition-all inline-flex items-center gap-1 border ${
                  active
                    ? "pill-gold border-[var(--accent-gold)] shadow-2xs"
                    : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: WUXING_THEME_COLORS[el].primary }}
                />
                補{el}
                {isBaZiNeed && (
                  <span className="text-[9px] px-1 rounded bg-[var(--accent-cinnabar)]/15 tone-cinnabar">
                    命盤喜補
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive 3D-Shaded Circular Crystal Bracelet Preview */}
        <div className="lg:col-span-6 surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-serif-editorial font-bold text-sm tone-gold">
              ✦ 點選任一水晶珠即可單顆微調（共 {beads.length} 顆 · {beadMm}mm）
            </span>
            <button
              type="button"
              onClick={() => regenerate(targetElements, wristCm, beadMm, pattern)}
              className="text-[11px] px-2 py-1 rounded-lg surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              重排
            </button>
          </div>

          <div
            className="rounded-2xl border border-[var(--accent-gold)]/30 p-3 flex items-center justify-center"
            style={{
              background:
                "radial-gradient(ellipse at 50% 45%, #1c1830 0%, #100e1c 65%, #090812 100%)",
            }}
          >
            <svg viewBox="0 0 420 420" className="w-full max-w-[380px] h-auto select-none">
              <defs>
                {CRYSTAL_CATALOG_15.map((c) => (
                  <radialGradient key={c.id} id={`ui-bead-${c.id}`} cx="32%" cy="28%" r="68%">
                    <stop offset="0%" stopColor={c.highlightHex} />
                    <stop offset="48%" stopColor={c.midHex} />
                    <stop offset="100%" stopColor={c.deepHex} />
                  </radialGradient>
                ))}
                <filter id="beadShadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.55" />
                </filter>
              </defs>

              {/* Soft cord guide */}
              <circle
                cx={cx}
                cy={cy}
                r={ringR}
                fill="none"
                stroke="rgba(253, 224, 71, 0.22)"
                strokeWidth="2.5"
              />

              {/* Center Info Readout */}
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="16"
                fontWeight="800"
                fill="#fde68a"
              >
                補{targetElements.join("・")}能量串
              </text>
              <text
                x={cx}
                y={cy + 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#cbd5e1"
              >
                手圍 {wristCm} cm · {beadMm}mm × {beads.length} 顆
              </text>
              <text
                x={cx}
                y={cy + 30}
                textAnchor="middle"
                fontSize="9.5"
                fill="#94a3b8"
              >
                已選第 #{selectedBeadIdx + 1} 顆：{focusedCrystal.nameZh}
              </text>

              {/* Individual Clickable Crystal Beads */}
              {beads.map((id, idx) => {
                const angle = (idx * 2 * Math.PI) / beads.length - Math.PI / 2;
                const bx = cx + Math.cos(angle) * ringR;
                const by = cy + Math.sin(angle) * ringR;
                const isSel = idx === selectedBeadIdx;

                const spAngle = ((idx + 0.5) * 2 * Math.PI) / beads.length - Math.PI / 2;
                const sx = cx + Math.cos(spAngle) * ringR;
                const sy = cy + Math.sin(spAngle) * ringR;
                const showSpacer =
                  idx === 0 || idx === beads.length - 1 || idx === Math.floor(beads.length / 2);

                return (
                  <g key={`bead-${idx}`}>
                    {showSpacer && (
                      <circle
                        cx={sx}
                        cy={sy}
                        r="4.2"
                        fill={spacerHex}
                        stroke="#fff"
                        strokeWidth="0.8"
                      />
                    )}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedBeadIdx(idx)}
                      filter="url(#beadShadow)"
                    >
                      <title>{`第 ${idx + 1} 顆：${CRYSTAL_BY_ID[id]?.nameZh}（點擊選取並替換）`}</title>
                      {isSel && (
                        <circle
                          cx={bx}
                          cy={by}
                          r={beadR + 4.5}
                          fill="none"
                          stroke="#fde047"
                          strokeWidth="2.2"
                          strokeDasharray="4 2.5"
                        />
                      )}
                      <circle
                        cx={bx}
                        cy={by}
                        r={beadR}
                        fill={`url(#ui-bead-${id})`}
                        stroke={isSel ? "#ffffff" : "rgba(255,255,255,0.28)"}
                        strokeWidth={isSel ? "1.8" : "1"}
                      />
                      {/* Glossy crystal catchlight */}
                      <ellipse
                        cx={bx - beadR * 0.28}
                        cy={by - beadR * 0.3}
                        rx={beadR * 0.24}
                        ry={beadR * 0.14}
                        fill="#ffffff"
                        opacity="0.56"
                        transform={`rotate(-28 ${bx - beadR * 0.28} ${by - beadR * 0.3})`}
                      />
                    </g>
                  </g>
                );
              })}

              {/* Optional Hanging Nordic Rune Silver/Gold Talisman Charm */}
              {activeCharmRune && (
                <g transform={`translate(${cx}, ${cy + ringR + beadR + 24})`}>
                  <line x1="0" y1="-22" x2="0" y2="-11" stroke={spacerHex} strokeWidth="2.2" />
                  <circle cx="0" cy="0" r="16" fill="#161422" stroke={spacerHex} strokeWidth="2.2" />
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="800"
                    fill={spacerHex}
                  >
                    {activeCharmRune.glyph}
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Sizing, Pattern, Metal & Charm Controls */}
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="surface-elevated rounded-xl p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[var(--text-muted)] flex items-center gap-1">
                    <Ruler className="w-3 h-3 tone-gold" /> 淨手圍
                  </span>
                  <span className="font-mono font-bold tone-gold">{wristCm.toFixed(1)} cm</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={19}
                  step={0.5}
                  value={wristCm}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setWristCm(v);
                    regenerate(targetElements, v, beadMm, pattern);
                  }}
                  className="w-full accent-[var(--accent-gold)] cursor-pointer"
                />
              </div>

              <div className="surface-elevated rounded-xl p-2.5 space-y-1.5">
                <div className="text-[11px] font-bold text-[var(--text-muted)]">水晶珠徑（mm）</div>
                <div className="grid grid-cols-3 gap-1">
                  {[6, 8, 10].map((mm) => (
                    <button
                      key={mm}
                      type="button"
                      onClick={() => {
                        setBeadMm(mm);
                        regenerate(targetElements, wristCm, mm, pattern);
                      }}
                      className={`py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        beadMm === mm ? "btn-imperial" : "surface-card text-[var(--text-muted)]"
                      }`}
                    >
                      {mm}mm
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="text-[10.5px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                  <Layers className="w-3 h-3 tone-gold" /> 排列樣式
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {PATTERN_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPattern(p.id);
                        regenerate(targetElements, wristCm, beadMm, p.id);
                      }}
                      className={`py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer border ${
                        pattern === p.id
                          ? "pill-gold border-[var(--accent-gold)]"
                          : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[10.5px] font-bold text-[var(--text-muted)]">金屬隔珠材質</div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ["gold_18k", "18K金"],
                      ["silver_925", "925銀"],
                      ["obsidian_ring", "黑瑪瑙"],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSpacerMetal(id)}
                      className={`py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer border ${
                        spacerMetal === id
                          ? "pill-indigo border-[var(--accent-indigo)]"
                          : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Nordic Rune Charm Selector */}
            <div className="space-y-1">
              <div className="text-[10.5px] font-bold text-[var(--text-muted)]">
                中西融合・搭配北歐盧恩吊墜（可選）
              </div>
              <div className="flex flex-wrap gap-1">
                {CHARM_RUNE_OPTIONS.map((ch) => (
                  <button
                    key={ch.id ?? "none"}
                    type="button"
                    onClick={() => setCharmRuneId(ch.id)}
                    className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer border ${
                      charmRuneId === ch.id
                        ? "pill-jade border-[var(--accent-jade)]"
                        : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSpecCard}
              className="w-full py-2.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              下載 1200×1200 水晶訂製規格卡 PNG（可直接給水晶店製作）
            </button>

            {flashMsg && (
              <div className="rounded-xl px-3 py-2 pill-jade text-xs font-bold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {flashMsg}
              </div>
            )}
          </div>
        </div>

        {/* Right: Focused Bead Detail + Boutique Shopping Recipe + 15-Crystal Picker */}
        <div className="lg:col-span-6 space-y-3">
          {/* Current Recipe Breakdown */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/40 space-y-2.5">
            <div className="font-serif-editorial font-bold text-sm text-[var(--text-main)]">
              本串能量配珠清單（淨手圍 {wristCm} cm · {beadMm}mm × {beads.length} 顆）
            </div>
            <div className="space-y-1.5">
              {beadRecipe.map(({ crystal, count }) => (
                <div
                  key={crystal.id}
                  className="surface-elevated rounded-xl px-3 py-2 border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border border-white/40 shadow-xs"
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${crystal.highlightHex}, ${crystal.midHex} 55%, ${crystal.deepHex})`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-[var(--text-main)]">
                          {crystal.nameZh}
                        </span>
                        <span
                          className="text-[9.5px] px-1.5 py-0.5 rounded-full font-bold text-white"
                          style={{
                            backgroundColor:
                              crystal.wuxing === "金"
                                ? "#64748b"
                                : WUXING_THEME_COLORS[crystal.wuxing].primary,
                          }}
                        >
                          補{crystal.wuxing}
                        </span>
                        <span className="text-[10px] tone-indigo font-semibold truncate">
                          {crystal.kabbalahLink}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[var(--text-muted)] truncate">
                        {crystal.blessing}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold tone-gold shrink-0">
                    × {count} 顆
                  </span>
                </div>
              ))}
            </div>
            <div className="surface-elevated rounded-xl p-2.5 text-[11px] text-[var(--text-main)]/90 leading-relaxed">
              <strong className="tone-jade">✦ 目前選中第 #{selectedBeadIdx + 1} 顆（{focusedCrystal.nameZh}）：</strong>
              {focusedCrystal.wearTip} 點擊下方任一水晶即可即時替換這顆珠子！
            </div>
          </div>

          {/* 15 Verified Crystals Interactive Picker */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-xs sm:text-sm">
                點擊替換第 #{selectedBeadIdx + 1} 顆水晶（15 種五行 × Liber 777 聖石）
              </div>
              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                {(["全部", "木", "火", "土", "金", "水"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCatalogFilter(f)}
                    className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                      catalogFilter === f
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {f === "全部" ? "全部" : `補${f}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {filteredCatalog.map((c) => {
                const isActive = beads[selectedBeadIdx] === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSwapSelectedBead(c.id)}
                    className={`text-left p-2 rounded-xl border cursor-pointer transition-all flex items-center gap-2 ${
                      isActive
                        ? "pill-gold border-[var(--accent-gold)] shadow-xs"
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/60"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border border-white/40 shadow-2xs"
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${c.highlightHex}, ${c.midHex} 55%, ${c.deepHex})`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[var(--text-main)] truncate">
                        {c.nameZh}
                      </div>
                      <div
                        className="text-[9px] font-bold"
                        style={{
                          color:
                            c.wuxing === "金"
                              ? "#64748b"
                              : WUXING_THEME_COLORS[c.wuxing].primary,
                        }}
                      >
                        補{c.wuxing} · {c.blessing.split("、")[0]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

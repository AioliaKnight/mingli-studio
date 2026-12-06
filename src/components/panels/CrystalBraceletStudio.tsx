"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { WUXING_THEME_COLORS } from "@/lib/engines/bindruneEngine";
import {
  computeBraceletBeadCount,
  CRYSTAL_BY_ID,
  CRYSTAL_CATALOG_15,
  generateBraceletBeads,
  type BraceletPattern,
  type CrystalDef,
  type SpacerMetal,
} from "@/lib/engines/crystalBraceletEngine";
import {
  drawPhotorealisticBead,
  renderBraceletSpecCardDataUrl,
  renderBraceletToCanvas,
  type BeadHitPoint,
  type BraceletTrayTheme,
} from "@/lib/engines/crystalBraceletRenderer";

/** Photorealistic mini Retina mineral bead swatch for recipe & 15-crystal catalog */
function MineralBeadSwatch({ crystal, size = 28 }: { crystal: CrystalDef; size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    cvs.width = Math.round(size * dpr);
    cvs.height = Math.round(size * dpr);
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    drawPhotorealisticBead(ctx, crystal, size / 2, size / 2, size * 0.43, {
      seed: 313 + crystal.id.charCodeAt(0) * 19 + crystal.id.length * 7,
      trayTheme: "travertine",
      drawShadow: true,
    });
  }, [crystal, size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size }}
      className="shrink-0 block"
      aria-hidden="true"
    />
  );
}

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
  const [hoveredBeadIdx, setHoveredBeadIdx] = useState<number | null>(null);
  const [trayTheme, setTrayTheme] = useState<BraceletTrayTheme>("travertine");
  const [catalogFilter, setCatalogFilter] = useState<ElementName | "全部">("全部");
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitPointsRef = useRef<BeadHitPoint[]>([]);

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
    const pngUrl = renderBraceletSpecCardDataUrl({
      beads,
      wristCm,
      beadMm,
      spacerMetal,
      charmRuneId,
      targetElements,
      trayTheme,
      userName,
    });
    if (!pngUrl) return;
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `mingli-crystal-bracelet-${targetElements.join("-")}-${beadMm}mm.png`;
    a.click();
    setFlashMsg("已下載 1200×1200 寫實水晶訂製規格卡 PNG（可直接給水晶店配珠）");
    setTimeout(() => setFlashMsg(null), 2800);
  };

  // Render Photorealistic High-DPI Retina Crystal Bracelet Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const logicalSize = 460;
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    canvas.width = logicalSize * dpr;
    canvas.height = logicalSize * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hitPointsRef.current = renderBraceletToCanvas(ctx, logicalSize, logicalSize, {
      beads,
      wristCm,
      beadMm,
      spacerMetal,
      charmRuneId,
      targetElements,
      trayTheme,
      selectedBeadIdx,
      hoveredBeadIdx,
      showCenterCaption: true,
    });
  }, [
    beads,
    wristCm,
    beadMm,
    spacerMetal,
    charmRuneId,
    targetElements,
    trayTheme,
    selectedBeadIdx,
    hoveredBeadIdx,
  ]);

  const findHitBead = (e: React.MouseEvent<HTMLCanvasElement>): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 460;
    const y = ((e.clientY - rect.top) / rect.height) * 460;
    for (const pt of hitPointsRef.current) {
      if (Math.hypot(x - pt.x, y - pt.y) <= pt.r + 4) return pt.index;
    }
    return null;
  };

  const filteredCatalog = useMemo(() => {
    if (catalogFilter === "全部") return CRYSTAL_CATALOG_15;
    return CRYSTAL_CATALOG_15.filter((c) => c.wuxing === catalogFilter);
  }, [catalogFilter]);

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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-serif-editorial font-bold text-sm tone-gold">
              ✦ 點選任一水晶珠即時微調（{beads.length} 顆 · {beadMm}mm）
            </span>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg surface-elevated text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setTrayTheme("travertine")}
                  className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                    trayTheme === "travertine"
                      ? "btn-imperial"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  溫潤大理石盤
                </button>
                <button
                  type="button"
                  onClick={() => setTrayTheme("velvet")}
                  className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                    trayTheme === "velvet"
                      ? "btn-imperial"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  暗夜絲絨盤
                </button>
              </div>
              <button
                type="button"
                onClick={() => regenerate(targetElements, wristCm, beadMm, pattern)}
                className="text-[11px] px-2 py-1 rounded-lg surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                重排
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl overflow-hidden border border-[var(--accent-gold)]/35 shadow-inner flex items-center justify-center transition-colors ${
              trayTheme === "velvet" ? "bg-[#07070c]" : "bg-[#dfd2be]"
            }`}
          >
            <canvas
              ref={canvasRef}
              onClick={(e) => {
                const hit = findHitBead(e);
                if (hit !== null) setSelectedBeadIdx(hit);
              }}
              onMouseMove={(e) => setHoveredBeadIdx(findHitBead(e))}
              onMouseLeave={() => setHoveredBeadIdx(null)}
              className={`w-full aspect-square block select-none ${
                hoveredBeadIdx !== null ? "cursor-pointer" : "cursor-default"
              }`}
              aria-label="寫實天然五行水晶手串互動預覽"
            />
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
                    <MineralBeadSwatch crystal={crystal} size={30} />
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
                    <MineralBeadSwatch crystal={c} size={30} />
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

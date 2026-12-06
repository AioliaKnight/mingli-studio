"use client";

import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Download,
  Wand2,
  ShieldAlert,
  Layers,
  Palette,
  Frame,
  Eye,
  RotateCcw,
  Check,
  X,
  Smartphone,
  Type,
} from "lucide-react";
import type { BirthRuneProfile, ElementName } from "@/lib/types";
import { ELDER_FUTHARK_24 } from "@/lib/engines/runesEngine";
import {
  BINDRUNE_PRESETS,
  BINDRUNE_RUNE_META,
  buildBindruneSvgString,
  buildLockscreenWallpaperSvgString,
  evaluateCustomBindrune,
  recommendBindruneForElements,
  transliterateToElderFuthark,
  WUXING_THEME_COLORS,
  type BindruneFrame,
  type BindruneLayout,
  type BindruneStyle,
} from "@/lib/engines/bindruneEngine";

interface BindruneStudioProps {
  userName?: string;
  birthRune?: BirthRuneProfile;
  baziXiYong?: ElementName[];
  baziWeakElements?: ElementName[];
}

const ALL_FIVE_ELEMENTS: ElementName[] = ["木", "火", "土", "金", "水"];

const LAYOUT_OPTIONS: Array<{ id: BindruneLayout; label: string; desc: string }> = [
  { id: "mirrored", label: "左右鏡像對稱", desc: "最受歡迎對稱刺青" },
  { id: "stave", label: "古典中軸共柱", desc: "正統北歐 Bandrúnir" },
  { id: "stacked", label: "脊椎／前臂長柱", desc: "極簡細長微刺青" },
  { id: "shield", label: "維京羅盤圓盾", desc: "放射對稱護盾陣" },
];

const STYLE_OPTIONS: Array<{ id: BindruneStyle; label: string }> = [
  { id: "tattoo_black", label: "極簡黑墨刺青" },
  { id: "tattoo_cinnabar", label: "朱砂紅墨微刺青" },
  { id: "nordic_gold", label: "曜石燙金護符" },
  { id: "carved_stone", label: "手刻古石羊皮" },
  { id: "astral_glow", label: "五行靈光漸層" },
];

const FRAME_OPTIONS: Array<{ id: BindruneFrame; label: string }> = [
  { id: "none", label: "無框純線稿" },
  { id: "sacred_circle", label: "神聖雙環" },
  { id: "futhark_ring", label: "24符文外圈" },
  { id: "wuxing_seal", label: "東西五行印" },
];

type PreviewBackdrop = "canvas" | "skin_forearm" | "skin_wrist" | "skin_collar" | "skin_nape";

export function BindruneStudio({
  userName,
  birthRune,
  baziXiYong,
  baziWeakElements,
}: BindruneStudioProps) {
  // Initial target elements: prefer BaZi XiYong or weakest elements, default Wood + Fire
  const initialTargets = useMemo<ElementName[]>(() => {
    const merged = Array.from(
      new Set([...(baziXiYong || []), ...(baziWeakElements || [])]),
    ).slice(0, 2);
    return merged.length > 0 ? merged : ["火", "木"];
  }, [baziXiYong, baziWeakElements]);

  const [targetElements, setTargetElements] = useState<ElementName[]>(initialTargets);
  const [includeBirthRune, setIncludeBirthRune] = useState(false);

  const initialRec = useMemo(
    () =>
      recommendBindruneForElements({
        targetElements: initialTargets,
        birthRuneId: birthRune?.rune.id,
        includeBirthRune: false,
        userName,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [selectedRuneIds, setSelectedRuneIds] = useState<string[]>(initialRec.runeIds);
  const [activeTitle, setActiveTitle] = useState<string>(initialRec.title);
  const [activeRationale, setActiveRationale] = useState<string>(initialRec.eastWestRationale);
  const [activeMantra, setActiveMantra] = useState<string>(initialRec.mantra);
  const [activePlacement, setActivePlacement] = useState<string>(initialRec.tattooPlacement);

  const [layout, setLayout] = useState<BindruneLayout>("mirrored");
  const [style, setStyle] = useState<BindruneStyle>("nordic_gold");
  const [frame, setFrame] = useState<BindruneFrame>("futhark_ring");
  const [strokeWidth, setStrokeWidth] = useState<number>(4.2);
  const [previewBackdrop, setPreviewBackdrop] = useState<PreviewBackdrop>("canvas");
  const [skinInkMode, setSkinInkMode] = useState<"tattoo_black" | "tattoo_cinnabar">("tattoo_black");
  const [skinScale, setSkinScale] = useState<"sm" | "md" | "lg">("md");
  const [latinNameInput, setLatinNameInput] = useState<string>("Leo");
  const [pickerFilter, setPickerFilter] = useState<ElementName | "全部">("全部");
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const customEval = useMemo(() => evaluateCustomBindrune(selectedRuneIds), [selectedRuneIds]);
  const nameTranslit = useMemo(() => transliterateToElderFuthark(latinNameInput), [latinNameInput]);

  const primaryAccentHex = useMemo(() => {
    const el = targetElements[0] || customEval.elements[0] || "火";
    return WUXING_THEME_COLORS[el]?.primary || "#f59e0b";
  }, [targetElements, customEval.elements]);

  const svgMarkup = useMemo(
    () =>
      buildBindruneSvgString({
        runeIds: selectedRuneIds,
        layout,
        style: previewBackdrop !== "canvas" ? skinInkMode : style,
        frame,
        strokeWidth,
        accentHex: primaryAccentHex,
        transparentBg: previewBackdrop !== "canvas",
      }),
    [selectedRuneIds, layout, style, skinInkMode, frame, strokeWidth, primaryAccentHex, previewBackdrop],
  );

  const applyElementsRecommendation = (
    els: ElementName[],
    useBirth = includeBirthRune,
  ) => {
    const safeEls = els.length > 0 ? els : (["火", "木"] as ElementName[]);
    setTargetElements(safeEls);
    const rec = recommendBindruneForElements({
      targetElements: safeEls,
      birthRuneId: birthRune?.rune.id,
      includeBirthRune: useBirth,
      userName,
    });
    setSelectedRuneIds(rec.runeIds);
    setActiveTitle(rec.title);
    setActiveRationale(rec.eastWestRationale);
    setActiveMantra(rec.mantra);
    setActivePlacement(rec.tattooPlacement);
  };

  const handleToggleTargetElement = (el: ElementName) => {
    const exists = targetElements.includes(el);
    let next: ElementName[];
    if (exists) {
      next = targetElements.length > 1 ? targetElements.filter((e) => e !== el) : targetElements;
    } else {
      next = [...targetElements, el].slice(-3);
    }
    applyElementsRecommendation(next, includeBirthRune);
  };

  const handleToggleRune = (runeId: string) => {
    setSelectedRuneIds((prev) => {
      if (prev.includes(runeId)) {
        return prev.length > 1 ? prev.filter((id) => id !== runeId) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), runeId];
      }
      return [...prev, runeId];
    });
    setActiveTitle("自訂盧恩組合祝福印");
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = BINDRUNE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTargetElements(preset.targetElements);
    setSelectedRuneIds(preset.runeIds);
    setLayout(preset.recommendedLayout);
    setActiveTitle(preset.title);
    setActiveRationale(`${preset.subtitle}：結合 ${preset.runeIds.map((id) => BINDRUNE_RUNE_META[id]?.blessingDomain.split("・")[0]).join(" ＋ ")}，專為現代護符與微刺青比例微調。`);
    setActiveMantra(preset.blessingMantra);
    setActivePlacement(`推薦刺青／配戴位置：${preset.tattooSpot}`);
  };

  const triggerFlash = (msg: string) => {
    setDownloadToast(msg);
    setTimeout(() => setDownloadToast(null), 2600);
  };

  const handleDownloadSvg = (transparent: boolean) => {
    const rawSvg = buildBindruneSvgString({
      runeIds: selectedRuneIds,
      layout,
      style: transparent ? "tattoo_black" : style,
      frame,
      strokeWidth,
      accentHex: primaryAccentHex,
      transparentBg: transparent,
    });
    const blob = new Blob([rawSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mingli-bindrune-${selectedRuneIds.join("-")}${transparent ? "-stencil" : ""}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    triggerFlash(transparent ? "已下載刺青師專用透明向量 SVG" : "已下載護符向量 SVG");
  };

  const handleDownloadPng = (transparent: boolean) => {
    const rawSvg = buildBindruneSvgString({
      runeIds: selectedRuneIds,
      layout,
      style: transparent ? "tattoo_black" : style,
      frame,
      strokeWidth,
      accentHex: primaryAccentHex,
      transparentBg: transparent,
    });
    const img = new Image();
    const svgBlob = new Blob([rawSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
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
        a.download = `mingli-bindrune-${selectedRuneIds.join("-")}${transparent ? "-tattoo-1200px" : "-talisman-1200px"}.png`;
        a.click();
        triggerFlash(transparent ? "已匯出 1200×1200 透明底刺青稿 PNG" : "已匯出 1200×1200 高清護符桌布 PNG");
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleDownloadWallpaper = () => {
    const wpSvg = buildLockscreenWallpaperSvgString({
      runeIds: selectedRuneIds,
      layout,
      style,
      frame,
      strokeWidth,
      accentHex: primaryAccentHex,
      title: activeTitle,
      mantra: activeMantra,
      targetElements,
      nameRunesText: nameTranslit.runicText || undefined,
      latinName: latinNameInput.trim() || undefined,
    });
    const img = new Image();
    const svgBlob = new Blob([wpSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1080, 1920);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `mingli-lockscreen-9x16-${selectedRuneIds.join("-")}.png`;
        a.click();
        triggerFlash("已匯出 1080×1920 手機開運鎖屏桌布（含朱砂五行印章）");
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleFuseNameWithBazi = () => {
    const rec = recommendBindruneForElements({
      targetElements,
      birthRuneId: birthRune?.rune.id,
      includeBirthRune,
      userName,
    });
    const nameKeyRune = nameTranslit.auspiciousUniqueIds.find((id) => !rec.runeIds.includes(id));
    const fused = nameKeyRune ? [nameKeyRune, ...rec.runeIds.slice(0, 2)] : rec.runeIds;
    setSelectedRuneIds(fused);
    setActiveTitle(`${latinNameInput.trim() || "個人"}・${rec.title}`);
    setActiveRationale(
      `將英文名／祝福字「${latinNameInput.trim()}」（古符文 ${nameTranslit.runicText}）的首選吉符與八字喜補五行【${targetElements.join("、")}】共鑄為獨一無二的個人專屬刺青印記。`,
    );
    triggerFlash(`已融合「${latinNameInput.trim()}」古符文與八字補${targetElements.join("、")}配方`);
  };

  const filteredPickerRunes = useMemo(() => {
    if (pickerFilter === "全部") return ELDER_FUTHARK_24;
    return ELDER_FUTHARK_24.filter((r) => BINDRUNE_RUNE_META[r.id]?.wuxing === pickerFilter);
  }, [pickerFilter]);

  return (
    <div className="space-y-4">
      {/* Top East × West BaZi-to-Bindrune Banner */}
      <div className="surface-elevated rounded-2xl p-4 sm:p-5 border border-[var(--accent-gold)]/45 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2">
              <Wand2 className="w-4 h-4 tone-gold shrink-0" />
              中西合璧・盧恩組合祝福印記 × 刺青圖騰工坊（Bindrune Atelier）
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              結合東方八字缺補五行（喜用神）與北歐古弗薩克合體符文（Bandrúnir），將 2–4 個祝福符文融鑄為單一幾何刺青／護符圖騰。
            </p>
          </div>
          {baziXiYong && baziXiYong.length > 0 && (
            <button
              type="button"
              onClick={() => applyElementsRecommendation(initialTargets, includeBirthRune)}
              className="px-3 py-1.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              依我八字喜用（{initialTargets.join("、")}）一鍵配符
            </button>
          )}
        </div>

        {/* Interactive Five-Element Selector (e.g. 缺火 + 缺木!) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--text-muted)] mr-0.5">
              欲補足之五行（可複選 1–3 項）：
            </span>
            {ALL_FIVE_ELEMENTS.map((el) => {
              const active = targetElements.includes(el);
              const isBaZiNeed =
                (baziXiYong || []).includes(el) || (baziWeakElements || []).includes(el);
              return (
                <button
                  key={el}
                  type="button"
                  onClick={() => handleToggleTargetElement(el)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer transition-all inline-flex items-center gap-1 border ${
                    active
                      ? "pill-gold border-[var(--accent-gold)] shadow-2xs"
                      : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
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

          {birthRune && (
            <button
              type="button"
              onClick={() => {
                const nextFlag = !includeBirthRune;
                setIncludeBirthRune(nextFlag);
                applyElementsRecommendation(targetElements, nextFlag);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer border transition-colors ${
                includeBirthRune
                  ? "pill-indigo border-[var(--accent-indigo)]"
                  : "surface-card border-[var(--border-subtle)] text-[var(--text-muted)]"
              }`}
            >
              {includeBirthRune ? "✓ 已融入" : "+ 融入"}本命符 {birthRune.rune.glyph} {birthRune.rune.nameEn}
            </button>
          )}
        </div>
      </div>

      {/* Main Split Studio: Left Live Vector Canvas & Tattoo Preview (6 cols) | Right Controls & Picker (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Live Bindrune Canvas + Style / Layout / Export */}
        <div className="lg:col-span-6 space-y-3">
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-3">
            {/* Preview Mode Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-sm tone-gold truncate">
                ✦ {activeTitle}
              </div>
              <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg surface-elevated text-[10.5px]">
                {(
                  [
                    ["canvas", "畫布"],
                    ["skin_forearm", "前臂"],
                    ["skin_wrist", "手腕"],
                    ["skin_collar", "鎖骨"],
                    ["skin_nape", "後頸"],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewBackdrop(mode)}
                    className={`px-2 py-1 rounded-md font-bold cursor-pointer inline-flex items-center gap-1 ${
                      previewBackdrop === mode
                        ? "btn-imperial"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {mode !== "canvas" && <Eye className="w-3 h-3" />}
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Vector Stage */}
            <div
              className={`relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] flex items-center justify-center min-h-[360px] sm:min-h-[420px] transition-colors ${
                previewBackdrop !== "canvas"
                  ? "bg-[#181414]"
                  : style === "nordic_gold"
                  ? "bg-[#08080e]"
                  : style === "astral_glow"
                  ? "bg-[#060713]"
                  : style === "carved_stone"
                  ? "bg-[#e1d4be]"
                  : "bg-[#f3ece0]"
              }`}
            >
              {previewBackdrop === "canvas" ? (
                <div
                  className="w-full max-w-[440px] aspect-square mx-auto [&_svg]:w-full [&_svg]:h-full [&_svg]:block"
                  dangerouslySetInnerHTML={{ __html: svgMarkup }}
                />
              ) : (
                /* Editorial Studio Chiaroscuro Anatomical Skin Try-On Stage */
                <div className="relative w-full h-[390px] sm:h-[420px] flex items-center justify-center overflow-hidden bg-[#181414]">
                  {/* Sculpted Studio-Lit Anatomical Silhouette Backdrop */}
                  <svg
                    viewBox="0 0 600 440"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="studioBgGrad" cx="46%" cy="38%" r="72%">
                        <stop offset="0%" stopColor="#2c2421" />
                        <stop offset="65%" stopColor="#191514" />
                        <stop offset="100%" stopColor="#0f0c0c" />
                      </radialGradient>
                      <linearGradient id="skinLightArm" x1="15%" y1="15%" x2="88%" y2="85%">
                        <stop offset="0%" stopColor="#c59c7e" />
                        <stop offset="32%" stopColor="#e5c4a8" />
                        <stop offset="56%" stopColor="#edd1b8" />
                        <stop offset="82%" stopColor="#cba385" />
                        <stop offset="100%" stopColor="#9c7358" />
                      </linearGradient>
                      <radialGradient id="skinLightTorso" cx="48%" cy="34%" r="64%">
                        <stop offset="0%" stopColor="#f0d5be" />
                        <stop offset="48%" stopColor="#e1bca0" />
                        <stop offset="82%" stopColor="#be9477" />
                        <stop offset="100%" stopColor="#8d654d" />
                      </radialGradient>
                      <linearGradient id="clavicleShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#7a4e36" stopOpacity="0.42" />
                        <stop offset="50%" stopColor="#f8e3cf" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#8c5f44" stopOpacity="0.22" />
                      </linearGradient>
                      <filter id="skinSoftBlur" x="-15%" y="-15%" width="130%" height="130%">
                        <feGaussianBlur stdDeviation="8" />
                      </filter>
                      <filter id="skinMicroGrain">
                        <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="3" stitchTiles="stitch" />
                        <feColorMatrix type="saturate" values="0" />
                      </filter>
                      <pattern id="skinGrainPat" width="120" height="120" patternUnits="userSpaceOnUse">
                        <rect width="120" height="120" filter="url(#skinMicroGrain)" />
                      </pattern>
                    </defs>

                    <rect width="600" height="440" fill="url(#studioBgGrad)" />

                    {previewBackdrop === "skin_forearm" && (
                      <g>
                        {/* Cast drop shadow behind sculpted inner forearm */}
                        <path
                          d="M -40,295 C 120,250 280,190 480,108 L 630,52 L 660,185 C 460,268 295,338 95,435 L -40,460 Z"
                          fill="#090707"
                          opacity="0.58"
                          filter="url(#skinSoftBlur)"
                        />
                        {/* Sculpted diagonal inner forearm */}
                        <path
                          d="M -30,275 C 130,228 290,168 475,92 L 620,38 L 650,165 C 460,248 300,315 110,412 L -30,442 Z"
                          fill="url(#skinLightArm)"
                        />
                        {/* Soft specular skin highlight ridge */}
                        <path
                          d="M 20,318 C 175,260 330,196 540,108"
                          fill="none"
                          stroke="#fff1e2"
                          strokeWidth="36"
                          strokeLinecap="round"
                          opacity="0.22"
                          filter="url(#skinSoftBlur)"
                        />
                        {/* Subtle inner muscle contour shadow */}
                        <path
                          d="M 45,382 C 210,320 380,250 590,162"
                          fill="none"
                          stroke="#6e452e"
                          strokeWidth="22"
                          opacity="0.24"
                          filter="url(#skinSoftBlur)"
                        />
                      </g>
                    )}

                    {previewBackdrop === "skin_wrist" && (
                      <g>
                        <path
                          d="M 162,450 C 168,350 182,250 188,165 C 192,110 175,55 190,-10 L 410,-10 C 424,55 408,112 414,168 C 420,250 432,350 438,450 Z"
                          fill="#090707"
                          opacity="0.52"
                          filter="url(#skinSoftBlur)"
                        />
                        <path
                          d="M 172,450 C 178,348 192,248 198,162 C 202,108 186,52 200,-10 L 400,-10 C 414,52 398,108 402,162 C 408,248 422,348 428,450 Z"
                          fill="url(#skinLightTorso)"
                        />
                        {/* Delicate horizontal wrist creases at top */}
                        <path d="M 218,106 Q 300,118 382,106" fill="none" stroke="#996c52" strokeWidth="1.4" opacity="0.34" />
                        <path d="M 224,119 Q 300,128 376,119" fill="none" stroke="#996c52" strokeWidth="1.0" opacity="0.24" />
                        {/* Flexor tendon subtle vertical highlights */}
                        <path d="M 284,128 L 280,390" fill="none" stroke="#fff2e4" strokeWidth="14" opacity="0.18" filter="url(#skinSoftBlur)" />
                        <path d="M 316,128 L 320,390" fill="none" stroke="#85583f" strokeWidth="10" opacity="0.15" filter="url(#skinSoftBlur)" />
                      </g>
                    )}

                    {previewBackdrop === "skin_collar" && (
                      <g>
                        {/* Graceful neck + collarbone + décolletage studio silhouette */}
                        <path
                          d="M 188,-10 C 194,62 184,112 135,142 C 74,178 15,204 -20,235 L -20,450 L 620,450 L 620,235 C 585,204 526,178 465,142 C 416,112 406,62 412,-10 Z"
                          fill="url(#skinLightTorso)"
                        />
                        {/* Suprasternal notch hollow shadow */}
                        <ellipse cx="300" cy="146" rx="34" ry="22" fill="#7c5038" opacity="0.32" filter="url(#skinSoftBlur)" />
                        {/* Left & right sculpted clavicle ridge highlight + under-clavicle shadow */}
                        <path d="M 65,186 Q 178,154 274,158" fill="none" stroke="url(#clavicleShadow)" strokeWidth="20" strokeLinecap="round" filter="url(#skinSoftBlur)" />
                        <path d="M 535,186 Q 422,154 326,158" fill="none" stroke="url(#clavicleShadow)" strokeWidth="20" strokeLinecap="round" filter="url(#skinSoftBlur)" />
                        <path d="M 80,180 Q 182,150 272,155" fill="none" stroke="#fff3e6" strokeWidth="5.5" opacity="0.44" filter="url(#skinSoftBlur)" />
                        <path d="M 520,180 Q 418,150 328,155" fill="none" stroke="#fff3e6" strokeWidth="5.5" opacity="0.44" filter="url(#skinSoftBlur)" />
                        {/* Minimalist black silk drape hint along bottom corners */}
                        <path d="M -20,360 Q 120,348 210,450 L -20,450 Z" fill="#131012" opacity="0.88" />
                        <path d="M 620,360 Q 480,348 390,450 L 620,450 Z" fill="#131012" opacity="0.88" />
                      </g>
                    )}

                    {previewBackdrop === "skin_nape" && (
                      <g>
                        {/* Back of neck & shoulders editorial silhouette */}
                        <path
                          d="M 192,-10 C 196,74 185,126 115,158 C 46,188 10,206 -20,242 L -20,450 L 620,450 L 620,242 C 590,206 554,188 485,158 C 415,126 404,74 408,-10 Z"
                          fill="url(#skinLightTorso)"
                        />
                        {/* Soft updo hair shadow at upper neck */}
                        <path d="M 160,-15 Q 300,72 440,-15 Z" fill="#181210" opacity="0.72" filter="url(#skinSoftBlur)" />
                        {/* Delicate cervical spine center valley */}
                        <path d="M 300,82 L 300,425" fill="none" stroke="#7c5038" strokeWidth="20" opacity="0.22" filter="url(#skinSoftBlur)" />
                        <path d="M 248,175 Q 230,275 245,380" fill="none" stroke="#fff0e0" strokeWidth="24" opacity="0.16" filter="url(#skinSoftBlur)" />
                        <path d="M 352,175 Q 370,275 355,380" fill="none" stroke="#fff0e0" strokeWidth="24" opacity="0.16" filter="url(#skinSoftBlur)" />
                      </g>
                    )}

                    {/* Subtle organic skin pore texture overlay */}
                    <rect width="600" height="440" fill="url(#skinGrainPat)" opacity="0.06" />
                    {/* Editorial soft studio vignette */}
                    <rect width="600" height="440" fill="none" stroke="#000000" strokeWidth="48" opacity="0.22" filter="url(#skinSoftBlur)" />
                  </svg>

                  {/* Top Controls: Ink Mode + Tattoo Scale */}
                  <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 bg-black/55 backdrop-blur-md p-1 rounded-xl text-[10px]">
                      {(
                        [
                          ["sm", "微細"],
                          ["md", "標準"],
                          ["lg", "大圖"],
                        ] as const
                      ).map(([sz, lbl]) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSkinScale(sz)}
                          className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                            skinScale === sz
                              ? "bg-amber-200/90 text-slate-950"
                              : "text-slate-200 hover:bg-white/10"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 bg-black/55 backdrop-blur-md p-1 rounded-xl text-[10px]">
                      <button
                        type="button"
                        onClick={() => setSkinInkMode("tattoo_black")}
                        className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                          skinInkMode === "tattoo_black"
                            ? "bg-white text-slate-950"
                            : "text-slate-200 hover:bg-white/10"
                        }`}
                      >
                        純黑墨
                      </button>
                      <button
                        type="button"
                        onClick={() => setSkinInkMode("tattoo_cinnabar")}
                        className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                          skinInkMode === "tattoo_cinnabar"
                            ? "bg-rose-700 text-white"
                            : "text-rose-200 hover:bg-white/10"
                        }`}
                      >
                        朱砂紅墨
                      </button>
                    </div>
                  </div>

                  {/* Tattoo Ink Organically Blended Into Skin Contour */}
                  <div
                    className="relative z-[2] transition-all duration-300 [&_svg]:w-full [&_svg]:h-full [&_svg]:block"
                    style={{
                      width:
                        previewBackdrop === "skin_wrist"
                          ? skinScale === "sm"
                            ? 116
                            : skinScale === "lg"
                            ? 168
                            : 142
                          : previewBackdrop === "skin_collar"
                          ? skinScale === "sm"
                            ? 108
                            : skinScale === "lg"
                            ? 162
                            : 134
                          : previewBackdrop === "skin_nape"
                          ? skinScale === "sm"
                            ? 130
                            : skinScale === "lg"
                            ? 200
                            : 168
                          : skinScale === "sm"
                          ? 148
                          : skinScale === "lg"
                          ? 228
                          : 192,
                      height:
                        previewBackdrop === "skin_wrist"
                          ? skinScale === "sm"
                            ? 116
                            : skinScale === "lg"
                            ? 168
                            : 142
                          : previewBackdrop === "skin_collar"
                          ? skinScale === "sm"
                            ? 108
                            : skinScale === "lg"
                            ? 162
                            : 134
                          : previewBackdrop === "skin_nape"
                          ? skinScale === "sm"
                            ? 130
                            : skinScale === "lg"
                            ? 200
                            : 168
                          : skinScale === "sm"
                          ? 148
                          : skinScale === "lg"
                          ? 228
                          : 192,
                      transform:
                        previewBackdrop === "skin_forearm"
                          ? "translate(-6px, 8px) rotate(-22deg)"
                          : previewBackdrop === "skin_collar"
                          ? "translate(68px, 30px) rotate(6deg)"
                          : previewBackdrop === "skin_wrist"
                          ? "translate(0px, 28px)"
                          : "translate(0px, 24px)",
                      mixBlendMode: "multiply",
                      opacity: skinInkMode === "tattoo_cinnabar" ? 0.84 : 0.8,
                      filter: "blur(0.22px) contrast(1.06)",
                    }}
                    dangerouslySetInnerHTML={{ __html: svgMarkup }}
                  />

                  <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between text-[10.5px] px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md text-amber-100 border border-white/10">
                    <span>
                      {previewBackdrop === "skin_wrist"
                        ? "手腕內側細線微刺青比例（建議 3.5–4.5 cm）"
                        : previewBackdrop === "skin_collar"
                        ? "鎖骨下緣優雅微刺青比例（建議 4–6 cm・朱砂紅墨超熱門）"
                        : previewBackdrop === "skin_nape"
                        ? "後頸／脊椎中線直柱比例（建議 6–9 cm）"
                        : "前臂內側中軸刺青比例（建議 7–10 cm）"}
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {selectedRuneIds.map((id) => ELDER_FUTHARK_24.find((r) => r.id === id)?.glyph).join(" ")}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Layout / Style / Frame / Stroke Controls */}
            <div className="space-y-2.5 pt-1">
              <div className="space-y-1">
                <div className="text-[10.5px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                  <Layers className="w-3 h-3 tone-gold" />
                  構圖結構（決定圖騰幾何形狀）
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {LAYOUT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLayout(opt.id)}
                      className={`px-2 py-1.5 rounded-xl text-left border cursor-pointer transition-all ${
                        layout === opt.id
                          ? "pill-gold border-[var(--accent-gold)]"
                          : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      <div className="text-[11px] font-bold">{opt.label}</div>
                      <div className="text-[9.5px] opacity-80">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <div className="text-[10.5px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                    <Palette className="w-3 h-3 tone-gold" />
                    視覺風格
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {STYLE_OPTIONS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setPreviewBackdrop("canvas");
                          setStyle(st.id);
                        }}
                        className={`px-2 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer border transition-colors ${
                          previewBackdrop === "canvas" && style === st.id
                            ? "pill-indigo border-[var(--accent-indigo)]"
                            : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10.5px] font-bold text-[var(--text-muted)] flex items-center gap-1">
                    <Frame className="w-3 h-3 tone-gold" />
                    護符外框
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {FRAME_OPTIONS.map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => setFrame(fr.id)}
                        className={`px-2 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer border transition-colors ${
                          frame === fr.id
                            ? "pill-jade border-[var(--accent-jade)]"
                            : "surface-elevated border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {fr.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stroke Weight Slider */}
              <div className="flex items-center gap-3 surface-elevated rounded-xl px-3 py-2 text-xs">
                <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                  刺青線條粗細
                </span>
                <input
                  type="range"
                  min={2.2}
                  max={8.0}
                  step={0.2}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                  className="flex-1 accent-[var(--accent-gold)] cursor-pointer"
                />
                <span className="font-mono text-[11px] font-bold tone-gold w-12 text-right">
                  {strokeWidth.toFixed(1)}px
                </span>
              </div>
            </div>

            {/* Export / Download Bar (4 Formats incl. 9:16 Lockscreen Wallpaper!) */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadSvg(true)}
                className="px-3 py-2 rounded-xl btn-imperial text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                刺青師向量 SVG
              </button>
              <button
                type="button"
                onClick={handleDownloadWallpaper}
                className="px-3 py-2 rounded-xl pill-gold border border-[var(--accent-gold)] text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                <Smartphone className="w-3.5 h-3.5" />
                9:16 手機開運鎖屏桌布
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPng(true)}
                className="px-3 py-2 rounded-xl pill-indigo border border-[var(--accent-indigo)]/60 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                透明底刺青 PNG
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPng(false)}
                className="px-3 py-2 rounded-xl surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                方形護符 PNG
              </button>
            </div>

            {downloadToast && (
              <div className="rounded-xl px-3 py-2 pill-jade text-xs font-bold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                {downloadToast}
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Composition Interpretation + 6 Presets + 24 Rune Customizer */}
        <div className="lg:col-span-6 space-y-3">
          {/* Active Formula & East-West Explanation */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--accent-gold)]/40 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-sm text-[var(--text-main)]">
                目前合體符文配方（{selectedRuneIds.length} / 4 符）
              </div>
              <button
                type="button"
                onClick={() => applyElementsRecommendation(targetElements, includeBirthRune)}
                className="text-[11px] px-2 py-1 rounded-lg surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                重配推薦組合
              </button>
            </div>

            {/* Active Rune Chips */}
            <div className="space-y-1.5">
              {customEval.blessingLines.map(({ rune, meta }) => (
                <div
                  key={rune.id}
                  className="surface-elevated rounded-xl px-3 py-2 border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#161224] text-amber-200 border border-amber-300/40 flex items-center justify-center text-lg font-bold shrink-0">
                      {rune.glyph}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-[var(--text-main)]">
                          {rune.nameEn} · {rune.nameZh.split("（")[0]}
                        </span>
                        <span
                          className="text-[9.5px] px-1.5 py-0.5 rounded-full font-bold text-white"
                          style={{
                            backgroundColor:
                              meta.wuxing === "金"
                                ? "#64748b"
                                : WUXING_THEME_COLORS[meta.wuxing].primary,
                          }}
                        >
                          補{meta.wuxing}
                        </span>
                        <span className="text-[10px] tone-gold font-semibold">
                          {meta.blessingDomain}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {meta.blessingPhrase}
                      </p>
                    </div>
                  </div>
                  {selectedRuneIds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleToggleRune(rune.id)}
                      title="移除此符文"
                      className="p-1 rounded-lg hover:bg-[var(--accent-cinnabar)]/15 text-[var(--text-muted)] hover:tone-cinnabar cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Tattoo Safety Caution if any high-tension rune was manually added */}
            {customEval.cautions.length > 0 && (
              <div className="rounded-xl p-3 border border-rose-500/50 bg-rose-500/10 space-y-1 text-[11px] text-rose-700 dark:text-rose-200">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  刺青祝福安全提醒
                </div>
                {customEval.cautions.map((c, i) => (
                  <p key={i} className="leading-relaxed">
                    {c}
                  </p>
                ))}
              </div>
            )}

            <div className="surface-elevated rounded-xl p-3 space-y-1.5 text-[11.5px] leading-relaxed">
              <div>
                <strong className="tone-gold">中西合璧原理：</strong>
                <span className="text-[var(--text-main)]/90">{activeRationale}</span>
              </div>
              <div className="text-[var(--text-muted)]">
                <strong className="text-[var(--text-main)]">✦ 祝禱心咒：</strong>「{activeMantra}」
              </div>
              <div className="text-[11px] tone-jade font-medium">{activePlacement}</div>
            </div>
          </div>

          {/* Name-to-Elder-Futhark Transliterator (fbosch/rune-converter) */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-xs sm:text-sm flex items-center gap-1.5">
                <Type className="w-4 h-4 tone-indigo" />
                英文名／拼音轉北歐古符文刻石（同步刻入鎖屏桌布）
              </div>
              <button
                type="button"
                onClick={handleFuseNameWithBazi}
                disabled={nameTranslit.auspiciousUniqueIds.length === 0}
                className="px-2.5 py-1 rounded-lg pill-indigo text-[10.5px] font-bold cursor-pointer hover:opacity-90 disabled:opacity-40"
              >
                ✦ 融入組合刺青
              </button>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={latinNameInput}
                onChange={(e) => setLatinNameInput(e.target.value)}
                placeholder="輸入英文名、漢語拼音或祝福詞（如 Leo, YuXuan, LOVE）"
                className="flex-1 rounded-xl px-3 py-2 text-xs font-mono surface-elevated border border-[var(--border-strong)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/50"
              />
              <div className="px-3 py-2 rounded-xl bg-[#131024] border border-amber-300/35 text-amber-200 font-mono text-base font-bold tracking-[0.22em] text-center min-w-[120px]">
                {nameTranslit.runicText || "—"}
              </div>
            </div>
            {nameTranslit.items.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {nameTranslit.items.slice(0, 10).map((it, idx) => (
                  <span
                    key={`${it.rune.id}-${idx}`}
                    className="text-[10px] px-2 py-0.5 rounded-lg surface-elevated border border-[var(--border-subtle)]"
                    title={it.meta.blessingPhrase}
                  >
                    <strong className="tone-gold">{it.rune.glyph}</strong> {it.sourceChars.toUpperCase()}→{it.rune.nameEn}（補{it.meta.wuxing}）
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 6 Curated Popular Tattoo & Blessing Presets */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
            <div className="font-serif-editorial font-bold text-xs sm:text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 tone-gold" />
              熱門祝福刺青配方一鍵套用
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {BINDRUNE_PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => handleApplyPreset(pr.id)}
                  className="text-left p-2.5 rounded-xl surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] cursor-pointer transition-all space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[var(--text-main)]">{pr.title}</span>
                    <span className="font-mono text-xs tone-gold font-bold">
                      {pr.runeIds.map((id) => ELDER_FUTHARK_24.find((r) => r.id === id)?.glyph).join("")}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate">{pr.subtitle}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 24 Elder Futhark Custom Rune Picker */}
          <div className="surface-card rounded-2xl p-4 border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-serif-editorial font-bold text-xs sm:text-sm">
                自由疊加 24 古弗薩克符文（最多 4 符）
              </div>
              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                {(["全部", "木", "火", "土", "金", "水"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPickerFilter(f)}
                    className={`px-2 py-0.5 rounded-md font-bold cursor-pointer ${
                      pickerFilter === f
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {f === "全部" ? "全部" : `補${f}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
              {filteredPickerRunes.map((r) => {
                const meta = BINDRUNE_RUNE_META[r.id];
                const isSelected = selectedRuneIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleToggleRune(r.id)}
                    title={`${r.glyph} ${r.nameEn}（補${meta.wuxing}・${meta.blessingDomain}）`}
                    className={`p-1.5 rounded-xl border text-center cursor-pointer transition-all relative ${
                      isSelected
                        ? "pill-gold border-[var(--accent-gold)] shadow-xs"
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/60"
                    }`}
                  >
                    {!meta.isAuspiciousForTattoo && (
                      <span
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500"
                        title="高張力符文（刺青慎選）"
                      />
                    )}
                    <div className="text-lg font-bold leading-none">{r.glyph}</div>
                    <div className="text-[9.5px] font-bold truncate mt-1">{r.nameEn}</div>
                    <div
                      className="text-[8.5px] font-bold"
                      style={{
                        color:
                          meta.wuxing === "金"
                            ? "#64748b"
                            : WUXING_THEME_COLORS[meta.wuxing].primary,
                      }}
                    >
                      補{meta.wuxing}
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

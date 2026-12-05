"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FengShuiAnnualPalace, FengShuiProfile } from "@/lib/types";
import {
  CheckCircle2,
  Compass,
  Crosshair,
  HelpCircle,
  LocateFixed,
  Lock,
  Navigation,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";

/**
 * 24 Authentic Feng Shui Mountains (二十四山 — 15° per mountain, 0° = 子正北)
 */
const TWENTY_FOUR_MOUNTAINS: {
  name: string;
  deg: number;
  dir: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  element: string;
}[] = [
  { name: "子", deg: 0, dir: "正北", element: "水" },
  { name: "癸", deg: 15, dir: "正北", element: "水" },
  { name: "丑", deg: 30, dir: "東北", element: "土" },
  { name: "艮", deg: 45, dir: "東北", element: "土" },
  { name: "寅", deg: 60, dir: "東北", element: "木" },
  { name: "甲", deg: 75, dir: "正東", element: "木" },
  { name: "卯", deg: 90, dir: "正東", element: "木" },
  { name: "乙", deg: 105, dir: "正東", element: "木" },
  { name: "辰", deg: 120, dir: "東南", element: "土" },
  { name: "巽", deg: 135, dir: "東南", element: "木" },
  { name: "巳", deg: 150, dir: "東南", element: "火" },
  { name: "丙", deg: 165, dir: "正南", element: "火" },
  { name: "午", deg: 180, dir: "正南", element: "火" },
  { name: "丁", deg: 195, dir: "正南", element: "火" },
  { name: "未", deg: 210, dir: "西南", element: "土" },
  { name: "坤", deg: 225, dir: "西南", element: "土" },
  { name: "申", deg: 240, dir: "西南", element: "金" },
  { name: "庚", deg: 255, dir: "正西", element: "金" },
  { name: "酉", deg: 270, dir: "正西", element: "金" },
  { name: "辛", deg: 285, dir: "正西", element: "金" },
  { name: "戌", deg: 300, dir: "西北", element: "土" },
  { name: "乾", deg: 315, dir: "西北", element: "金" },
  { name: "亥", deg: 330, dir: "西北", element: "水" },
  { name: "壬", deg: 345, dir: "正北", element: "水" },
];

/**
 * Later Heaven Bagua 8 Sectors (後天八卦 — 45° each, North=0° clockwise)
 */
const BAGUA_SECTORS: {
  dir: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  centerDeg: number;
  gua: string;
  trigram: string;
  palaceShort: string;
}[] = [
  { dir: "正北", centerDeg: 0, gua: "坎", trigram: "☵", palaceShort: "坎一" },
  { dir: "東北", centerDeg: 45, gua: "艮", trigram: "☶", palaceShort: "艮八" },
  { dir: "正東", centerDeg: 90, gua: "震", trigram: "☳", palaceShort: "震三" },
  { dir: "東南", centerDeg: 135, gua: "巽", trigram: "☴", palaceShort: "巽四" },
  { dir: "正南", centerDeg: 180, gua: "離", trigram: "☲", palaceShort: "離九" },
  { dir: "西南", centerDeg: 225, gua: "坤", trigram: "☷", palaceShort: "坤二" },
  { dir: "正西", centerDeg: 270, gua: "兌", trigram: "☱", palaceShort: "兌七" },
  { dir: "西北", centerDeg: 315, gua: "乾", trigram: "☰", palaceShort: "乾六" },
];

export const DIRECTION_TO_DEG: Record<FengShuiAnnualPalace["direction"], number> = {
  正北: 0,
  東北: 45,
  正東: 90,
  東南: 135,
  正南: 180,
  西南: 225,
  正西: 270,
  西北: 315,
  中宮: 0,
};

function normDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

function getMountainFromHeading(heading: number) {
  const idx = Math.floor(normDeg(heading + 7.5) / 15) % 24;
  return TWENTY_FOUR_MOUNTAINS[idx];
}

function describeRingWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDegClockwiseFromNorth: number,
  endDegClockwiseFromNorth: number
) {
  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const s = toRad(startDegClockwiseFromNorth);
  const e = toRad(endDegClockwiseFromNorth);
  const x1 = cx + rOuter * Math.cos(s);
  const y1 = cy + rOuter * Math.sin(s);
  const x2 = cx + rOuter * Math.cos(e);
  const y2 = cy + rOuter * Math.sin(e);
  const x3 = cx + rInner * Math.cos(e);
  const y3 = cy + rInner * Math.sin(e);
  const x4 = cx + rInner * Math.cos(s);
  const y4 = cy + rInner * Math.sin(s);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

type SensorStatus = "idle" | "calibrating" | "live" | "simulated" | "denied";

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

export function FengShuiLuopan({
  fengShui,
  selectedDirection,
  onSelectDirection,
}: {
  fengShui: FengShuiProfile;
  selectedDirection: FengShuiAnnualPalace["direction"];
  onSelectDirection: (dir: FengShuiAnnualPalace["direction"]) => void;
}) {
  // Default heading aims straight at the year's #9 Prosperity direction so first view immediately shines!
  const initialProsperityDir =
    (fengShui.palaces.find((p) => p.starNumber === 9)?.direction as
      | Exclude<FengShuiAnnualPalace["direction"], "中宮">
      | undefined) || "東南";
  const initialDeg = DIRECTION_TO_DEG[selectedDirection] ?? DIRECTION_TO_DEG[initialProsperityDir];

  const [heading, setHeading] = useState<number>(initialDeg);
  const [visualAngle, setVisualAngle] = useState<number>(-initialDeg);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>("idle");
  const [sensorNote, setSensorNote] = useState<string>(
    "支援 iOS／Android 手機磁力計實景定位；桌面版可直接拖曳羅盤或點選下方一鍵對準方位。"
  );
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showCompassModal, setShowCompassModal] = useState(false);
  const [modalTab, setModalTab] = useState<"sensor" | "guide">("sensor");
  const [mounted, setMounted] = useState(false);

  const dialContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ pointerAngle: number; startHeading: number } | null>(null);
  const visualAngleRef = useRef<number>(-initialDeg);
  const lastDirRef = useRef<FengShuiAnnualPalace["direction"]>(selectedDirection);
  const sensorReceivedRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!showCompassModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCompassModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [showCompassModal]);

  // Smooth shortest-arc rotation update (prevents 359° -> 0° spin-around!)
  const applyHeading = useCallback(
    (nextDeg: number, syncParent = true) => {
      const normalized = normDeg(nextDeg);
      setHeading(normalized);

      const targetRot = -normalized;
      const currentRot = visualAngleRef.current;
      const delta = ((((targetRot - currentRot) % 360) + 540) % 360) - 180;
      const nextVisual = currentRot + delta;
      visualAngleRef.current = nextVisual;
      setVisualAngle(nextVisual);

      const mountain = getMountainFromHeading(normalized);
      if (syncParent && mountain.dir !== lastDirRef.current) {
        lastDirRef.current = mountain.dir;
        onSelectDirection(mountain.dir);
        // Subtle tactile feedback on supported mobile devices when entering prosperity star!
        const hitPalace = fengShui.palaces.find((p) => p.direction === mountain.dir);
        if (
          hitPalace &&
          (hitPalace.personalMatch === "雙吉疊旺（年度首選）" || hitPalace.starNumber === 9) &&
          typeof navigator !== "undefined" &&
          typeof navigator.vibrate === "function"
        ) {
          try {
            navigator.vibrate(18);
          } catch {
            // ignore unsupported vibration
          }
        }
      }
    },
    [fengShui.palaces, onSelectDirection]
  );

  // Sync when user clicks a Lo Shu 3x3 palace externally (while not in live sensor mode)
  useEffect(() => {
    if (sensorStatus === "live" || selectedDirection === "中宮") return;
    if (selectedDirection !== lastDirRef.current) {
      lastDirRef.current = selectedDirection;
      applyHeading(DIRECTION_TO_DEG[selectedDirection], false);
    }
  }, [selectedDirection, sensorStatus, applyHeading]);

  // Live Mobile Compass Orientation Listener (iOS Safari webkitCompassHeading + Android deviceorientationabsolute)
  useEffect(() => {
    if (sensorStatus !== "calibrating" && sensorStatus !== "live") return;
    sensorReceivedRef.current = false;

    const handleOrientation = (ev: Event) => {
      const e = ev as IOSDeviceOrientationEvent;
      let nextHeading: number | null = null;

      if (typeof e.webkitCompassHeading === "number" && Number.isFinite(e.webkitCompassHeading)) {
        // iOS Safari provides true magnetic clockwise heading directly (0 = North, 90 = East)
        nextHeading = e.webkitCompassHeading;
        if (typeof e.webkitCompassAccuracy === "number") {
          setAccuracy(Math.round(e.webkitCompassAccuracy));
        }
      } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        // Standard / Android Chrome: alpha is counter-clockwise from north
        const screenAngle =
          typeof window !== "undefined" && window.screen?.orientation?.angle
            ? window.screen.orientation.angle
            : 0;
        nextHeading = normDeg(360 - e.alpha + screenAngle);
      }

      if (nextHeading !== null && !isLocked) {
        if (!sensorReceivedRef.current) {
          sensorReceivedRef.current = true;
          setSensorStatus("live");
          setShowCompassModal(false);
          setSensorNote("手機實景羅盤已鎖定磁北！平握手機緩慢轉身，頂端紅線即顯示您正前方之八卦方位與流年飛星。");
        }
        // Gentle low-pass smoothing to remove micro-jitter
        const cur = normDeg(-visualAngleRef.current);
        const diff = ((((nextHeading - cur) % 360) + 540) % 360) - 180;
        const smoothed = normDeg(cur + diff * 0.28);
        applyHeading(smoothed, true);
      }
    };

    window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    window.addEventListener("deviceorientation", handleOrientation, true);

    // Fallback timeout if device has no magnetometer (e.g. Desktop browser)
    const fallbackTimer = window.setTimeout(() => {
      if (!sensorReceivedRef.current) {
        setSensorStatus("simulated");
        setSensorNote(
          "偵測為桌面或無磁力計裝置，已自動切換為「互動模擬羅盤」：可直接拖曳羅盤、滑動角度尺或點擊一鍵對準旺方。"
        );
      }
    }, 1400);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("deviceorientationabsolute", handleOrientation, true);
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [sensorStatus, applyHeading, isLocked]);

  const requestMobileCompass = async () => {
    if (sensorStatus === "live" || sensorStatus === "calibrating") {
      setSensorStatus("idle");
      setSensorNote("已暫停手機感測器，切換回手動拖曳／一鍵對準模式。");
      return;
    }

    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSensorStatus("simulated");
      setSensorNote("目前瀏覽器不支援磁力計感測，已啟用「互動模擬羅盤」供您拖曳對準方位。");
      return;
    }

    try {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof DOE.requestPermission === "function") {
        // iOS 13+ Safari requires explicit permission prompt inside click handler
        const perm = await DOE.requestPermission();
        if (perm !== "granted") {
          setSensorStatus("denied");
          setSensorNote("未取得裝置方向權限（請於 iOS Safari 允許「動作與方向存取」），目前維持互動模擬模式。");
          return;
        }
      }
      setSensorStatus("calibrating");
      setSensorNote("正在校準手機磁力計（若數值不動可將手機呈 ∞ 字型輕晃兩次）...");
    } catch {
      setSensorStatus("simulated");
      setSensorNote("目前環境無法啟用實景磁力計（需 HTTPS 手機瀏覽器），已啟用互動模擬轉盤模式。");
    }
  };

  // Interactive mouse / touch drag rotation on the Luopan SVG
  const getPointerAngle = (clientX: number, clientY: number) => {
    const rect = dialContainerRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handleOpenCompassModal = () => {
    if (sensorStatus === "live" || sensorStatus === "calibrating") {
      setSensorStatus("idle");
      setIsLocked(false);
      setSensorNote("已暫停手機感測器，切換回手動拖曳／一鍵對準模式。");
      return;
    }
    setModalTab("sensor");
    setShowCompassModal(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sensorStatus === "live" || isLocked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerAngle: getPointerAngle(e.clientX, e.clientY),
      startHeading: heading,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const curPtr = getPointerAngle(e.clientX, e.clientY);
    const delta = curPtr - dragStartRef.current.pointerAngle;
    // Turning dial clockwise reduces the heading under top sighting line
    applyHeading(dragStartRef.current.startHeading - delta, true);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const facingMountain = useMemo(() => getMountainFromHeading(heading), [heading]);
  const sittingMountain = useMemo(() => getMountainFromHeading(heading + 180), [heading]);

  const palaceByDir = useMemo(() => {
    const m = new Map<FengShuiAnnualPalace["direction"], FengShuiAnnualPalace>();
    for (const p of fengShui.palaces) m.set(p.direction, p);
    return m;
  }, [fengShui.palaces]);

  const facingPalace = palaceByDir.get(facingMountain.dir) || fengShui.palaces[0];

  const isTopAuspicious =
    facingPalace.personalMatch === "雙吉疊旺（年度首選）" ||
    facingPalace.starNumber === 9 ||
    facingPalace.starNumber === 8;
  const isDanger = facingPalace.nature === "凶煞須化";

  // Key annual star directions for one-tap aiming
  const dirStar9 = fengShui.palaces.find((p) => p.starNumber === 9)?.direction || "東南";
  const dirStar8 = fengShui.palaces.find((p) => p.starNumber === 8)?.direction || "正東";
  const dirStar4 = fengShui.palaces.find((p) => p.starNumber === 4)?.direction || "東北";
  const dirStar5 = fengShui.palaces.find((p) => p.starNumber === 5)?.direction || "正南";

  const quickAim = (dir: FengShuiAnnualPalace["direction"]) => {
    if (sensorStatus === "live") setSensorStatus("idle");
    setIsLocked(false);
    applyHeading(DIRECTION_TO_DEG[dir], true);
  };

  // Luopan SVG geometry (420x420)
  const cx = 210;
  const cy = 210;

  return (
    <div className="space-y-4">
      {/* Top Sensor Action Bar + Live Telemetry HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCompassModal}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
              sensorStatus === "live"
                ? "pill-jade shadow-sm"
                : "btn-imperial shadow-sm"
            }`}
          >
            {sensorStatus === "live" ? (
              <LocateFixed className="w-3.5 h-3.5 animate-pulse" />
            ) : (
              <Smartphone className="w-3.5 h-3.5" />
            )}
            {sensorStatus === "live"
              ? "實景羅盤感測中（點擊暫停）"
              : sensorStatus === "calibrating"
              ? "校準磁力計中..."
              : "啟動手機實景羅盤"}
          </button>

          <button
            type="button"
            onClick={() => setIsLocked((v) => !v)}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer border transition-all active:scale-95 ${
              isLocked
                ? "pill-cinnabar border-[var(--accent-cinnabar)]"
                : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
            title="鎖定當前朝向讀數方便閱讀化解建議"
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5 tone-gold" />}
            {isLocked ? "已鎖定讀數" : "鎖定方位"}
          </button>

          <button
            type="button"
            onClick={() => quickAim("正北")}
            className="px-2.5 py-2 rounded-xl text-xs surface-elevated font-semibold flex items-center gap-1 cursor-pointer hover:border-[var(--border-strong)] border border-[var(--border-subtle)] active:scale-95"
            title="歸零正北 0°"
          >
            <RotateCcw className="w-3.5 h-3.5 tone-gold" />
            歸北 0°
          </button>

          <button
            type="button"
            onClick={() => {
              setModalTab("guide");
              setShowCompassModal(true);
            }}
            className="px-2.5 py-2 rounded-xl text-xs surface-elevated font-semibold flex items-center gap-1 cursor-pointer hover:border-[var(--border-strong)] border border-[var(--border-subtle)] active:scale-95"
            title="查看羅盤五層圖層白話說明"
          >
            <HelpCircle className="w-3.5 h-3.5 tone-indigo" />
            羅盤說明
          </button>
        </div>

        <span
          className={`text-[11px] px-2.5 py-1 rounded-full font-bold ${
            isLocked
              ? "pill-cinnabar"
              : sensorStatus === "live"
              ? "pill-jade"
              : sensorStatus === "denied"
              ? "pill-cinnabar"
              : "pill-gold"
          }`}
        >
          {isLocked
            ? `🔒 已鎖定 ${Math.round(heading)}°（${facingMountain.name}山）`
            : sensorStatus === "live"
            ? `✦ 實時磁北已連線${accuracy !== null ? ` (±${accuracy}°)` : ""}`
            : sensorStatus === "simulated"
            ? "互動模擬轉盤模式（可拖曳旋轉）"
            : sensorStatus === "denied"
            ? "未授權感測器・互動模擬模式"
            : "點擊啟動手機實景，或直接拖曳羅盤"}
        </span>
      </div>

      {/* Live Sighting Telemetry Ribbon */}
      <div
        className={`rounded-2xl p-3.5 sm:p-4 border transition-all duration-300 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center ${
          isDanger
            ? "border-[var(--accent-cinnabar)] bg-[var(--accent-cinnabar-bg)]"
            : isTopAuspicious
            ? "border-[var(--accent-jade)] bg-[var(--accent-jade-bg)]"
            : "surface-elevated border-[var(--border-strong)]/60"
        }`}
      >
        <div className="sm:col-span-5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl seal-stamp flex flex-col items-center justify-center shrink-0">
            <span className="font-mono font-extrabold text-sm leading-none">
              {Math.round(heading)}°
            </span>
            <span className="text-[9px] opacity-90 mt-0.5">{facingMountain.dir}</span>
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)] font-semibold flex items-center gap-1">
              <Navigation className="w-3 h-3 tone-cinnabar" />
              坐向即時讀數（手機頂端所指）
            </div>
            <div className="font-serif-editorial font-extrabold text-sm sm:text-base truncate">
              坐【{sittingMountain.name}山·{sittingMountain.dir}】向【{facingMountain.name}山·{facingMountain.dir}】
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              二十四山：<strong className="tone-gold">{facingMountain.name}山（{facingMountain.element}行）</strong>｜{facingPalace.palaceName}
            </div>
          </div>
        </div>

        <div className="sm:col-span-7 flex flex-col sm:items-end gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-serif-editorial font-bold tone-cinnabar">
              {facingPalace.starName}（{facingPalace.starElement}行）
            </span>
            <span
              className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                isDanger ? "pill-cinnabar" : isTopAuspicious ? "pill-jade" : "pill-gold"
              }`}
            >
              {isDanger ? (
                <ShieldAlert className="w-3 h-3" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              {isDanger
                ? `⚠ 對準年度凶煞方・${facingPalace.personalMatch}`
                : isTopAuspicious
                ? `✦ 鎖定吉旺方位・${facingPalace.personalMatch}`
                : facingPalace.personalMatch}
            </span>
          </div>
          <p className="text-[11.5px] text-[var(--text-main)]/90 sm:text-right leading-relaxed">
            {facingPalace.theme} — {facingPalace.remedy}
          </p>
        </div>
      </div>

      {/* Main Imperial Brass Luopan Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 luopan-stage-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-subtle)] flex flex-col items-center gap-3.5">
          {/* Fixed Top Sighting Pointer Arrow */}
          <div className="flex flex-col items-center -mb-2 z-20 pointer-events-none">
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full seal-stamp tracking-widest shadow">
              向山朝向 · {Math.round(heading)}° {facingMountain.dir}（{facingMountain.name}）
            </span>
            <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[9px] border-l-transparent border-r-transparent border-t-[var(--accent-cinnabar)] mt-0.5" />
          </div>

          {/* Rotating Multi-Ring Luopan SVG Container */}
          <div
            ref={dialContainerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full max-w-[360px] sm:max-w-[400px] aspect-square rounded-full select-none touch-none ${
              sensorStatus === "live"
                ? "cursor-default"
                : isDragging
                ? "cursor-grabbing"
                : "cursor-grab"
            } ${
              isDanger
                ? "luopan-stage-warning"
                : isTopAuspicious
                ? "luopan-stage-auspicious"
                : "shadow-2xl"
            }`}
            role="img"
            aria-label="玄空九宮飛星與後天八卦互動羅盤"
          >
            {/* Fixed Red Crosshair Overlay (紅線天心十道 — stays locked to device axis) */}
            <svg
              viewBox="0 0 420 420"
              className="absolute inset-0 w-full h-full z-20 pointer-events-none"
            >
              {/* Vertical sighting red thread */}
              <line
                x1="210"
                y1="6"
                x2="210"
                y2="164"
                stroke="#c9362b"
                strokeWidth="1.6"
                strokeDasharray="4 2"
                opacity="0.92"
              />
              <line
                x1="210"
                y1="256"
                x2="210"
                y2="414"
                stroke="#c9362b"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.55"
              />
              {/* Horizontal sighting red thread */}
              <line
                x1="6"
                y1="210"
                x2="164"
                y2="210"
                stroke="#c9362b"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                opacity="0.5"
              />
              <line
                x1="256"
                y1="210"
                x2="414"
                y2="210"
                stroke="#c9362b"
                strokeWidth="1.1"
                strokeDasharray="3 3"
                opacity="0.5"
              />
              {/* Top Lubber Sighting Needle Tip */}
              <polygon points="210,12 204,24 216,24" fill="#c9362b" stroke="#fcf4e3" strokeWidth="1" />
              {/* Always-Upright Center Pool Readout (天池中宮) */}
              <text
                x="210"
                y="196"
                textAnchor="middle"
                fontSize="9.5"
                fill="#c9a86a"
                letterSpacing="1.5"
              >
                {fengShui.targetYear} 中宮
              </text>
              <text
                x="210"
                y="215"
                textAnchor="middle"
                fontSize="15"
                fontWeight="bold"
                fill="#f6dfb0"
              >
                {fengShui.centerStarName.slice(0, 4)}
              </text>
              <text
                x="210"
                y="233"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="bold"
                fill="#8de4c3"
              >
                {fengShui.kuaName} · {fengShui.lifeGroup}
              </text>
            </svg>

            {/* Spinning Antique Brass & Obsidian Luopan Dial */}
            <svg
              viewBox="0 0 420 420"
              className="w-full h-full will-change-transform"
              style={{
                transform: `rotate(${visualAngle.toFixed(2)}deg)`,
                transition: isDragging
                  ? "none"
                  : sensorStatus === "live"
                  ? "transform 110ms linear"
                  : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <defs>
                <radialGradient id="luopanObsidian" cx="50%" cy="45%" r="54%">
                  <stop offset="0%" stopColor="#352c22" />
                  <stop offset="68%" stopColor="#1e1812" />
                  <stop offset="100%" stopColor="#130f0b" />
                </radialGradient>
                <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e8c882" />
                  <stop offset="50%" stopColor="#b98a3e" />
                  <stop offset="100%" stopColor="#f0d598" />
                </linearGradient>
              </defs>

              {/* Base Brass Frame & Obsidian Plate */}
              <circle cx={cx} cy={cy} r="206" fill="url(#luopanObsidian)" stroke="url(#brassRim)" strokeWidth="4.5" />
              <circle cx={cx} cy={cy} r="196" fill="none" stroke="#d8b46a" strokeOpacity="0.45" strokeWidth="1" />

              {/* Ring 1: 72 Fine Degree Ticks + Cardinal Numerals */}
              {Array.from({ length: 72 }, (_, idx) => {
                const deg = idx * 5;
                const rad = ((deg - 90) * Math.PI) / 180;
                const isMajor = deg % 45 === 0;
                const isMed = deg % 15 === 0;
                const r1 = isMajor ? 186 : isMed ? 190 : 193;
                const r2 = 196;
                return (
                  <line
                    key={`tk-${deg}`}
                    x1={cx + r1 * Math.cos(rad)}
                    y1={cy + r1 * Math.sin(rad)}
                    x2={cx + r2 * Math.cos(rad)}
                    y2={cy + r2 * Math.sin(rad)}
                    stroke={isMajor ? "#f2d694" : "#c49c54"}
                    strokeWidth={isMajor ? 1.8 : isMed ? 1.1 : 0.7}
                    strokeOpacity={isMajor ? 0.95 : 0.6}
                  />
                );
              })}

              {/* Ring 2 & 3 & 4: 8 Bagua Colored Sectors (clickable!) */}
              {BAGUA_SECTORS.map((sec) => {
                const pal = palaceByDir.get(sec.dir);
                const startD = sec.centerDeg - 22.5;
                const endD = sec.centerDeg + 22.5;
                const isFacing = facingMountain.dir === sec.dir;
                const isDoubleGood = pal?.personalMatch === "雙吉疊旺（年度首選）";
                const isStarTop = pal?.starNumber === 9 || pal?.starNumber === 8;
                const isBad = pal?.nature === "凶煞須化";

                const wedgeFill = isBad
                  ? "rgba(166, 44, 34, 0.30)"
                  : isDoubleGood
                  ? "rgba(27, 102, 79, 0.36)"
                  : isStarTop
                  ? "rgba(201, 154, 73, 0.24)"
                  : "rgba(255, 245, 224, 0.04)";

                const midRad = ((sec.centerDeg - 90) * Math.PI) / 180;
                const baguaX = cx + 132 * Math.cos(midRad);
                const baguaY = cy + 132 * Math.sin(midRad);
                const starX = cx + 92 * Math.cos(midRad);
                const starY = cy + 92 * Math.sin(midRad);
                const dirX = cx + 114 * Math.cos(midRad);
                const dirY = cy + 114 * Math.sin(midRad);

                return (
                  <g
                    key={sec.dir}
                    className="cursor-pointer"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      quickAim(sec.dir);
                    }}
                  >
                    <path
                      d={describeRingWedge(cx, cy, 64, 154, startD, endD)}
                      fill={wedgeFill}
                      stroke={isFacing ? "#f5d996" : "#b89048"}
                      strokeWidth={isFacing ? 1.8 : 0.85}
                      strokeOpacity={isFacing ? 0.95 : 0.45}
                    />
                    {/* Bagua Trigram & Gua Name */}
                    <g transform={`translate(${baguaX.toFixed(1)}, ${baguaY.toFixed(1)}) rotate(${sec.centerDeg})`}>
                      <text
                        x="0"
                        y="-2"
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="bold"
                        fill={isBad ? "#f4978e" : isDoubleGood || isStarTop ? "#8de4c3" : "#f3dca7"}
                      >
                        {sec.trigram} {sec.gua}
                      </text>
                    </g>
                    {/* Direction label */}
                    <g transform={`translate(${dirX.toFixed(1)}, ${dirY.toFixed(1)}) rotate(${sec.centerDeg})`}>
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="600"
                        fill="#e6d3ad"
                        fillOpacity="0.88"
                      >
                        {sec.dir}
                      </text>
                    </g>
                    {/* Annual Flying Star Short Label */}
                    {pal && (
                      <g transform={`translate(${starX.toFixed(1)}, ${starY.toFixed(1)}) rotate(${sec.centerDeg})`}>
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="bold"
                          fill={isBad ? "#ff8a80" : isStarTop ? "#ffd97d" : "#d8c7a6"}
                        >
                          {pal.starName.slice(0, 2)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Ring 2: 24 Mountains (二十四山 Ring: r=154..184) */}
              <circle cx={cx} cy={cy} r="184" fill="none" stroke="#d4ad63" strokeOpacity="0.45" strokeWidth="0.9" />
              <circle cx={cx} cy={cy} r="154" fill="none" stroke="#d4ad63" strokeOpacity="0.6" strokeWidth="1.1" />
              {TWENTY_FOUR_MOUNTAINS.map((mt) => {
                const rad = ((mt.deg - 90) * Math.PI) / 180;
                const x = cx + 169 * Math.cos(rad);
                const y = cy + 169 * Math.sin(rad);
                const isActiveMt = facingMountain.name === mt.name;
                // Separator tick at mt.deg - 7.5
                const sepRad = ((mt.deg - 7.5 - 90) * Math.PI) / 180;
                return (
                  <g key={`mt-${mt.name}`}>
                    <line
                      x1={cx + 154 * Math.cos(sepRad)}
                      y1={cy + 154 * Math.sin(sepRad)}
                      x2={cx + 184 * Math.cos(sepRad)}
                      y2={cy + 184 * Math.sin(sepRad)}
                      stroke="#c99f53"
                      strokeOpacity="0.32"
                      strokeWidth="0.7"
                    />
                    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${mt.deg})`}>
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fontSize={isActiveMt ? "12" : "10.5"}
                        fontWeight="bold"
                        fill={isActiveMt ? "#ffdf85" : "#e5cea0"}
                      >
                        {mt.name}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Inner Divider Rings */}
              <circle cx={cx} cy={cy} r="106" fill="none" stroke="#d4ad63" strokeOpacity="0.38" strokeWidth="0.85" />
              <circle cx={cx} cy={cy} r="64" fill="#17120d" stroke="url(#brassRim)" strokeWidth="2.2" />

              {/* Ring 5: 天池太極中宮 (Center Pool Halo) */}
              <g className="luopan-taiji-orbit">
                <circle
                  cx={cx}
                  cy={cy}
                  r="55"
                  fill="none"
                  stroke="#e8c882"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              </g>
            </svg>
          </div>

          {/* 360° Fine Azimuth Scrubber + Color Legend */}
          <div className="w-full max-w-[400px] space-y-2.5">
            {/* Compact Color Ring Legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10.5px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1b664f]" />
                翡翠＝雙吉疊旺
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#c99a49]" />
                泥金＝九紫／八白旺星
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#a62c22]" />
                硃砂＝五黃／二黑避煞
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1 font-semibold">
                <Crosshair className="w-3 h-3 tone-gold" />
                精調羅盤方位角（0°–359°）
              </span>
              <span className="font-mono font-bold tone-gold">
                {Math.round(heading)}° · {facingMountain.name}山
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              disabled={isLocked}
              value={Math.round(heading)}
              onChange={(e) => {
                if (sensorStatus === "live") setSensorStatus("idle");
                applyHeading(Number(e.target.value), true);
              }}
              aria-label="調整羅盤方位角"
              className="w-full luopan-slider cursor-pointer disabled:opacity-45"
            />
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed text-center">
              {sensorNote}
            </p>
          </div>
        </div>

        {/* Right Column: One-Tap Target Aiming + Synchronized Live Palace Action Dossier */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="surface-card rounded-2xl p-4 space-y-2.5 border border-[var(--border-subtle)]">
            <div className="text-xs font-bold tone-gold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              一鍵對準 {fengShui.targetYear} 年度四大關鍵方位
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickAim(dirStar9)}
                className={`text-left rounded-xl p-2.5 cursor-pointer border transition-all active:scale-95 ${
                  facingMountain.dir === dirStar9
                    ? "pill-jade border-[var(--accent-jade)] shadow-xs"
                    : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-[10px] opacity-80">九紫當令大旺</div>
                <div className="font-bold mt-0.5">{dirStar9}（{DIRECTION_TO_DEG[dirStar9]}°）</div>
              </button>

              <button
                type="button"
                onClick={() => quickAim(dirStar8)}
                className={`text-left rounded-xl p-2.5 cursor-pointer border transition-all active:scale-95 ${
                  facingMountain.dir === dirStar8
                    ? "pill-gold border-[var(--accent-gold)] shadow-xs"
                    : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-[10px] opacity-80">八白正財財庫</div>
                <div className="font-bold mt-0.5">{dirStar8}（{DIRECTION_TO_DEG[dirStar8]}°）</div>
              </button>

              <button
                type="button"
                onClick={() => quickAim(dirStar4)}
                className={`text-left rounded-xl p-2.5 cursor-pointer border transition-all active:scale-95 ${
                  facingMountain.dir === dirStar4
                    ? "pill-indigo border-[var(--accent-cyan)] shadow-xs"
                    : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-[10px] opacity-80">四綠文昌智慧</div>
                <div className="font-bold mt-0.5">{dirStar4}（{DIRECTION_TO_DEG[dirStar4]}°）</div>
              </button>

              <button
                type="button"
                onClick={() => quickAim(dirStar5)}
                className={`text-left rounded-xl p-2.5 cursor-pointer border transition-all active:scale-95 ${
                  facingMountain.dir === dirStar5
                    ? "pill-cinnabar border-[var(--accent-cinnabar)] shadow-xs"
                    : "surface-elevated border-transparent hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-[10px] opacity-80">五黃避煞檢視</div>
                <div className="font-bold mt-0.5">{dirStar5}（{DIRECTION_TO_DEG[dirStar5]}°）</div>
              </button>
            </div>
          </div>

          {/* Live Facing Palace Deep Breakdown Card */}
          <div className="surface-card rounded-2xl p-4 space-y-3 border border-[var(--border-strong)]/60">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  羅盤鎖定方位：{facingPalace.direction} · {facingPalace.palaceName} · {facingMountain.name}山
                </div>
                <div className="font-serif-editorial font-extrabold text-base tone-cinnabar">
                  {facingPalace.starName}（{facingPalace.starElement}行）
                </div>
              </div>
              <span
                className={`text-[10.5px] px-2.5 py-1 rounded-full font-bold ${
                  isDanger ? "pill-cinnabar" : isTopAuspicious ? "pill-jade" : "pill-gold"
                }`}
              >
                {facingPalace.personalMatch}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="surface-elevated rounded-xl p-2.5">
                <div className="font-bold tone-gold mb-0.5">流年飛星主象</div>
                <p className="leading-relaxed text-[var(--text-main)]/92">{facingPalace.theme}</p>
              </div>
              <div className="surface-elevated rounded-xl p-2.5">
                <div className="font-bold tone-indigo mb-0.5">本命 {fengShui.kuaName}（{fengShui.lifeGroup}）對照</div>
                <p className="leading-relaxed text-[var(--text-main)]/92">{facingPalace.personalNote}</p>
              </div>
              <div className="rounded-xl p-2.5 border border-[var(--accent-jade)]/45 bg-[var(--accent-jade-bg)]">
                <div className="font-bold tone-jade mb-0.5">實戰空間擺設與化解心法</div>
                <p className="leading-relaxed text-[var(--text-main)]/95">{facingPalace.remedy}</p>
              </div>
            </div>

            {/* Personal 4 Auspicious BaZhai Directions Strip */}
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                本命 {fengShui.kuaName} 四大終身吉方（點擊快速對準）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fengShui.bestDirections.map((bd) => (
                  <button
                    key={bd.direction}
                    type="button"
                    onClick={() => quickAim(bd.direction as FengShuiAnnualPalace["direction"])}
                    className={`text-[10.5px] px-2 py-1 rounded-lg cursor-pointer font-semibold transition-colors ${
                      facingMountain.dir === bd.direction
                        ? "btn-imperial"
                        : "surface-elevated text-[var(--text-main)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {bd.direction} · {bd.label.split("（")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portaled Interactive Mobile Compass Activation & Five-Ring Guide Modal */}
      {mounted &&
        showCompassModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/72 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowCompassModal(false)}
            role="dialog"
            aria-modal="true"
            aria-label="實景手機羅盤啟動與使用指南"
          >
            <div
              className="surface-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-[var(--border-strong)] animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl seal-stamp flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="font-serif-editorial font-extrabold text-base">
                      實景手機羅盤 × 八卦圖層引導
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      iOS / Android 磁力計實景定坐向・桌面版支援互動模擬
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompassModal(false)}
                  className="p-2 rounded-xl surface-elevated cursor-pointer active:scale-95"
                  aria-label="關閉羅盤引導視窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Sub-Tabs */}
              <div className="px-5 pt-3 flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setModalTab("sensor")}
                  className={`flex-1 py-2 rounded-xl font-bold cursor-pointer transition-all ${
                    modalTab === "sensor"
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  📱 實景感測啟動步驟
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab("guide")}
                  className={`flex-1 py-2 rounded-xl font-bold cursor-pointer transition-all ${
                    modalTab === "guide"
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  🧭 五層羅盤白話圖鑑
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-4 max-h-[68vh] overflow-y-auto text-xs">
                {modalTab === "sensor" ? (
                  <>
                    <div className="space-y-2.5">
                      {[
                        {
                          step: "①",
                          title: "水平持握手機・遠離磁鐵金屬",
                          desc: "請將手機螢幕朝上平放掌心，避開磁吸車架、金屬桌面或筆電喇叭，以免磁力計偏移。",
                        },
                        {
                          step: "②",
                          title: "空中輕畫 ∞ 字型 2 次快速校準",
                          desc: "啟動後若指針略有跳動，持手機在空中緩慢畫兩次「8」字，即可把磁北誤差校準至 ±5° 內。",
                        },
                        {
                          step: "③",
                          title: "頂端紅線對準大門／書桌朝向",
                          desc: "手機頂端紅線所指即為「向山（朝向）」、背後為「坐山」；對準理想位置後可按「鎖定方位」細讀化解建議。",
                        },
                      ].map((item) => (
                        <div
                          key={item.step}
                          className="surface-elevated rounded-xl p-3 flex items-start gap-2.5 border border-[var(--border-subtle)]"
                        >
                          <span className="font-serif-editorial font-extrabold text-sm tone-cinnabar shrink-0">
                            {item.step}
                          </span>
                          <div className="space-y-0.5">
                            <div className="font-bold text-[var(--text-main)]">{item.title}</div>
                            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {(sensorStatus === "simulated" || sensorStatus === "denied") && (
                      <div className="rounded-xl p-3 pill-gold leading-relaxed font-medium">
                        {sensorStatus === "denied"
                          ? "⚠ 未取得裝置方向權限：若使用 iPhone Safari，請至「設定 → Safari → 動作與方向存取」或重新整理後點擊「允許」。"
                          : "💡 偵測目前為桌面電腦或無磁力計裝置：您可直接關閉本視窗，使用滑鼠拖曳羅盤或點擊「一鍵對準旺方」完整體驗。"}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        type="button"
                        onClick={requestMobileCompass}
                        className="flex-1 py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-md active:scale-[0.98]"
                      >
                        <Smartphone className="w-4 h-4" />
                        {sensorStatus === "calibrating"
                          ? "正在連接手機磁力計..."
                          : "立即授權並啟動實景羅盤"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSensorStatus("simulated");
                          setShowCompassModal(false);
                        }}
                        className="py-2.5 px-4 rounded-xl surface-elevated font-bold text-xs cursor-pointer hover:border-[var(--border-strong)] border border-[var(--border-subtle)]"
                      >
                        改用模擬轉盤
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    {[
                      {
                        ring: "第一層（外圈）· 360° 黃銅刻度",
                        meaning: "標準地理磁北度數（0° 正北、90° 正東、180° 正南、270° 正西），精準鎖定建築與辦公桌夾角。",
                      },
                      {
                        ring: "第二層 · 二十四山（每山 15°）",
                        meaning: "傳統風水將八方再細分為 24 個 15° 山向（如正北為壬子癸、東南為辰巽巳），用來定精細坐向。",
                      },
                      {
                        ring: "第三層 · 後天八卦與吉凶色塊",
                        meaning: "坎北、離南、震東、兌西等八宮；翡翠色代表「雙吉疊旺首選」、泥金色代表「九紫／八白大旺」、硃砂紅代表「五黃／二黑避煞」。",
                      },
                      {
                        ring: "第四層 · 玄空流年九宮飛星",
                        meaning: `標示 ${fengShui.targetYear} 年飛入各宮的當令星曜（九紫喜慶、八白正財、四綠文昌、五黃煞方），每年立春自動換星。`,
                      },
                      {
                        ring: "第五層（中央天池）· 中宮與紅線天心十道",
                        meaning: `中央固定恆正顯示今年中宮星（${fengShui.centerStarName}）與您的本命八宅卦（${fengShui.kuaName}），十字紅線對應您當下的坐山與向山。`,
                      },
                    ].map((row) => (
                      <div
                        key={row.ring}
                        className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]"
                      >
                        <div className="font-bold tone-gold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0" />
                          {row.ring}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                          {row.meaning}
                        </p>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowCompassModal(false)}
                      className="w-full py-2.5 rounded-xl btn-imperial font-bold text-xs cursor-pointer"
                    >
                      我明白了，返回操作羅盤
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

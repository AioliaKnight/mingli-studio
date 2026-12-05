"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ElementName, FengShuiAnnualPalace, FengShuiProfile } from "@/lib/types";
import { TWENTY_FOUR_MOUNTAINS_DB as TWENTY_FOUR_MOUNTAINS } from "@/lib/data/fengShuiAndCyclesDB";
import {
  calculateDailyShichenSchedule,
  calculateLiveQimenBoard,
} from "@/lib/engines/qimenLiveEngine";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  HelpCircle,
  Layers,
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
 * Later Heaven Bagua 8 Sectors (後天八卦 — 45° each, North=0° clockwise)
 */
const BAGUA_SECTORS: {
  dir: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  shortDir: string;
  centerDeg: number;
  gua: string;
  trigram: string;
  palaceShort: string;
}[] = [
  { dir: "正北", shortDir: "北", centerDeg: 0, gua: "坎", trigram: "☵", palaceShort: "坎一" },
  { dir: "東北", shortDir: "東北", centerDeg: 45, gua: "艮", trigram: "☶", palaceShort: "艮八" },
  { dir: "正東", shortDir: "東", centerDeg: 90, gua: "震", trigram: "☳", palaceShort: "震三" },
  { dir: "東南", shortDir: "東南", centerDeg: 135, gua: "巽", trigram: "☴", palaceShort: "巽四" },
  { dir: "正南", shortDir: "南", centerDeg: 180, gua: "離", trigram: "☲", palaceShort: "離九" },
  { dir: "西南", shortDir: "西南", centerDeg: 225, gua: "坤", trigram: "☷", palaceShort: "坤二" },
  { dir: "正西", shortDir: "西", centerDeg: 270, gua: "兌", trigram: "☱", palaceShort: "兌七" },
  { dir: "西北", shortDir: "西北", centerDeg: 315, gua: "乾", trigram: "☰", palaceShort: "乾六" },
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

const SHICHEN_SAMPLE_HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22] as const;

function normDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

/**
 * Shortest signed angular difference in (-180, +180]
 * Eliminates the classic 359° <-> 0° spin-around glitch completely!
 */
function shortestDeltaDeg(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function getMountainFromHeading(heading: number) {
  const idx = Math.floor(normDeg(heading + 7.5) / 15) % 24;
  return TWENTY_FOUR_MOUNTAINS[idx];
}

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function sectorPath(cx: number, cy: number, rInner: number, rOuter: number, startDeg: number, endDeg: number) {
  const p1 = polarToXY(cx, cy, rOuter, startDeg);
  const p2 = polarToXY(cx, cy, rOuter, endDeg);
  const p3 = polarToXY(cx, cy, rInner, endDeg);
  const p4 = polarToXY(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

type SensorMode = "sim" | "requesting" | "live" | "denied" | "unsupported";
type LuopanLayerMode = "hybrid" | "fengshui" | "qimen";
type GridMode = "qimen" | "loshu";

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface DeviceOrientationConstructorWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

// Deterministic SSR fallback date so hydration never mismatches; replaced with live clock on mount
const SSR_FALLBACK_DATE = new Date(2026, 11, 6, 10, 30, 0);

export function FengShuiLuopan({
  fengShui,
  selectedDirection,
  onSelectDirection,
  xiYong = [],
  jiShen = [],
}: {
  fengShui: FengShuiProfile;
  selectedDirection: FengShuiAnnualPalace["direction"];
  onSelectDirection: (dir: FengShuiAnnualPalace["direction"]) => void;
  xiYong?: ElementName[];
  jiShen?: ElementName[];
}) {
  const initialDeg = DIRECTION_TO_DEG[selectedDirection] ?? 135;
  // heading is always normalized [0..359.99]; visualDeg is UNWRAPPED continuous degrees for shortest-arc rotation!
  const [heading, setHeading] = useState<number>(initialDeg);
  const [visualDeg, setVisualDeg] = useState<number>(initialDeg);
  const [sensorMode, setSensorMode] = useState<SensorMode>("sim");
  const [sensorHint, setSensorHint] = useState<string>("點擊啟動手機實景，或直接拖曳羅盤");
  const [compassAccuracy, setCompassAccuracy] = useState<number | null>(null);
  const [tiltState, setTiltState] = useState<{ x: number; y: number; isLevel: boolean }>({
    x: 0,
    y: 0,
    isLevel: true,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockFlashKey, setLockFlashKey] = useState(0);
  const [layerMode, setLayerMode] = useState<LuopanLayerMode>("hybrid");
  const [gridMode, setGridMode] = useState<GridMode>("qimen");
  const [showCompassModal, setShowCompassModal] = useState(false);
  const [modalTab, setModalTab] = useState<"sensor" | "guide">("sensor");
  const [mounted, setMounted] = useState(false);

  // Live clock + user-selected Shichen preview (null = live current hour)
  const [nowDate, setNowDate] = useState<Date>(SSR_FALLBACK_DATE);
  const [selectedShichenIdx, setSelectedShichenIdx] = useState<number | null>(null);

  const dialRef = useRef<HTMLDivElement | null>(null);
  const lastPointerAngleRef = useRef<number | null>(null);
  const lastDirRef = useRef<string>(selectedDirection);
  const visualDegRef = useRef<number>(initialDeg);
  const rawSensorDegRef = useRef<number | null>(null);
  const rawTiltRef = useRef<{ beta: number; gamma: number }>({ beta: 0, gamma: 0 });
  const lastHapticDirRef = useRef<string>("");
  const isLockedRef = useRef<boolean>(false);

  /**
   * Shortest-arc unwrapped setter: rotating 350° -> 10° always moves +20° smoothly across North!
   */
  const moveToTargetDeg = useCallback((targetRawDeg: number) => {
    const nextNorm = normDeg(targetRawDeg);
    const delta = shortestDeltaDeg(normDeg(visualDegRef.current), nextNorm);
    const nextVisual = visualDegRef.current + delta;
    visualDegRef.current = nextVisual;
    setVisualDeg(nextVisual);
    setHeading(nextNorm);
  }, []);

  useEffect(() => {
    setMounted(true);
    setNowDate(new Date());
    const timer = window.setInterval(() => {
      setNowDate(new Date());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    isLockedRef.current = isLocked;
  }, [isLocked]);

  // Compute today's 12-Shichen daily schedule + active Qimen 9-palace board
  const dailySchedule = useMemo(
    () => calculateDailyShichenSchedule(nowDate, xiYong, jiShen),
    [nowDate, xiYong, jiShen]
  );

  const activeShichenIdx = selectedShichenIdx ?? dailySchedule.currentShichenIndex;
  const isLiveNow = selectedShichenIdx === null || selectedShichenIdx === dailySchedule.currentShichenIndex;

  const activeQimenDate = useMemo(() => {
    if (isLiveNow) return nowDate;
    return new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate(),
      SHICHEN_SAMPLE_HOURS[activeShichenIdx] ?? 10,
      30,
      0
    );
  }, [nowDate, isLiveNow, activeShichenIdx]);

  const liveQimen = useMemo(() => calculateLiveQimenBoard(activeQimenDate), [activeQimenDate]);
  const activeSlot = dailySchedule.slots[activeShichenIdx] || dailySchedule.slots[0];

  // Lock body scroll & Esc close when modal open
  useEffect(() => {
    if (!showCompassModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCompassModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [showCompassModal]);

  const palaceByDir = useMemo(() => {
    const map = new Map<string, FengShuiAnnualPalace>();
    for (const p of fengShui.palaces) map.set(p.direction, p);
    return map;
  }, [fengShui.palaces]);

  // Sync external palace click -> rotate compass smoothly via shortest arc (when in sim mode and unlocked)
  useEffect(() => {
    if (sensorMode !== "live" && !isLocked && selectedDirection !== "中宮") {
      const target = DIRECTION_TO_DEG[selectedDirection];
      const currentFacing = getMountainFromHeading(heading).dir;
      if (currentFacing !== selectedDirection) {
        moveToTargetDeg(target);
      }
    }
  }, [selectedDirection, sensorMode, heading, isLocked, moveToTargetDeg]);

  const facingMountain = useMemo(() => getMountainFromHeading(heading), [heading]);
  const sittingMountain = useMemo(() => getMountainFromHeading(heading + 180), [heading]);
  const activePalace = palaceByDir.get(facingMountain.dir) || fengShui.palaces[0];
  const activeQimenPalace = liveQimen.byDirection[facingMountain.dir] || liveQimen.palaces[0];

  // Sync compass sector back to parent Lo Shu grid
  useEffect(() => {
    if (facingMountain.dir !== lastDirRef.current) {
      lastDirRef.current = facingMountain.dir;
      onSelectDirection(facingMountain.dir);
    }
  }, [facingMountain.dir, onSelectDirection]);

  // Subtle tactile haptic cue when live magnetometer locks onto an auspicious sector
  useEffect(() => {
    if (sensorMode === "live" && facingMountain.dir !== lastHapticDirRef.current) {
      lastHapticDirRef.current = facingMountain.dir;
      if (
        (activePalace?.personalMatch === "雙吉疊旺（年度首選）" ||
          activePalace?.starNumber === 9 ||
          activeQimenPalace?.rating === "大吉奇門") &&
        typeof navigator !== "undefined" &&
        "vibrate" in navigator
      ) {
        try {
          navigator.vibrate(15);
        } catch {}
      }
    }
  }, [sensorMode, facingMountain.dir, activePalace, activeQimenPalace]);

  /**
   * Mobile Sensor Engine v2.0:
   * - Zero React setState inside raw 60-120Hz sensor events
   * - Adaptive Oil-Compass Low-Pass Filter + Deadband (0.35°) inside requestAnimationFrame
   * - Automatic screen.orientation.angle compensation for Android
   * - Live Spirit-Level Tilt Telemetry (beta / gamma)
   */
  useEffect(() => {
    if (sensorMode !== "live") return;
    let receivedAnyReading = false;
    let rafId = 0;
    let lastCommittedVisual = visualDegRef.current;
    let lastTiltCommitTs = 0;

    const handleOrientation = (ev: Event) => {
      const e = ev as DeviceOrientationEventiOS;
      let rawDeg: number | null = null;
      if (typeof e.webkitCompassHeading === "number" && !Number.isNaN(e.webkitCompassHeading)) {
        rawDeg = normDeg(e.webkitCompassHeading);
        if (typeof e.webkitCompassAccuracy === "number") {
          setCompassAccuracy(Math.round(e.webkitCompassAccuracy));
        }
      } else if (typeof e.alpha === "number" && !Number.isNaN(e.alpha)) {
        const screenAngle =
          typeof window !== "undefined" && window.screen?.orientation?.angle
            ? window.screen.orientation.angle
            : 0;
        rawDeg = normDeg(360 - e.alpha + screenAngle);
      }
      if (rawDeg === null) return;
      receivedAnyReading = true;
      rawSensorDegRef.current = rawDeg;
      rawTiltRef.current = {
        beta: typeof e.beta === "number" && !Number.isNaN(e.beta) ? e.beta : 0,
        gamma: typeof e.gamma === "number" && !Number.isNaN(e.gamma) ? e.gamma : 0,
      };
    };

    const tick = (nowTs: number) => {
      if (!isLockedRef.current && rawSensorDegRef.current !== null) {
        const currentNorm = normDeg(visualDegRef.current);
        const delta = shortestDeltaDeg(currentNorm, rawSensorDegRef.current);
        const absDelta = Math.abs(delta);

        // Adaptive oil-compass damping with 0.35° micro-jitter deadband
        if (absDelta >= 0.35) {
          const alpha = absDelta < 4 ? 0.14 : absDelta < 25 ? 0.24 : 0.38;
          visualDegRef.current += delta * alpha;

          if (Math.abs(visualDegRef.current - lastCommittedVisual) >= 0.3) {
            lastCommittedVisual = visualDegRef.current;
            setVisualDeg(visualDegRef.current);
            setHeading(normDeg(visualDegRef.current));
          }
        }
      }

      // Update spirit-level bubble at ~15fps max to save mobile battery
      if (receivedAnyReading && nowTs - lastTiltCommitTs > 70) {
        lastTiltCommitTs = nowTs;
        const { beta, gamma } = rawTiltRef.current;
        const clampedX = Math.max(-9, Math.min(9, (gamma / 35) * 9));
        const clampedY = Math.max(-9, Math.min(9, (beta / 35) * 9));
        const isLevel = Math.abs(beta) <= 24 && Math.abs(gamma) <= 24;
        setTiltState({ x: Number(clampedX.toFixed(1)), y: Number(clampedY.toFixed(1)), isLevel });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const supportsAbsolute = "ondeviceorientationabsolute" in window;
    const evtName = supportsAbsolute ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(evtName, handleOrientation, true);
    rafId = window.requestAnimationFrame(tick);

    const fallbackTimer = window.setTimeout(() => {
      if (!receivedAnyReading) {
        setSensorMode("unsupported");
        setSensorHint("目前裝置未偵測到磁力計（常見於桌面瀏覽器），已啟用互動模擬轉盤。");
      }
    }, 2400);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(evtName, handleOrientation, true);
    };
  }, [sensorMode]);

  const requestMobileCompass = useCallback(async () => {
    if (typeof window === "undefined") return;
    setIsLocked(false);

    if (sensorMode === "live") {
      setSensorMode("sim");
      setSensorHint("已切回互動模擬轉盤（可拖曳羅盤或點選八方快選）");
      setShowCompassModal(false);
      return;
    }

    if (!("DeviceOrientationEvent" in window)) {
      setSensorMode("unsupported");
      setSensorHint("此瀏覽器不支援磁力計，請直接使用下方拖曳轉盤或手機瀏覽器開啟。");
      return;
    }

    setSensorMode("requesting");
    setSensorHint("正在請求手機方向感測器權限…");

    try {
      const DOE = window.DeviceOrientationEvent as unknown as DeviceOrientationConstructorWithPermission;
      if (typeof DOE.requestPermission === "function") {
        const res = await DOE.requestPermission();
        if (res === "granted") {
          setSensorMode("live");
          setSensorHint("油浸穩流磁力計已連線！平握手機緩慢轉動即可鎖定坐向。");
          setShowCompassModal(false);
        } else {
          setSensorMode("denied");
          setSensorHint("感測器權限未授予（可至 Safari 設定重啟），目前已保持互動模擬模式。");
        }
      } else {
        setSensorMode("live");
        setSensorHint("已啟動油浸穩流磁力計，請平握手機畫 ∞ 字校準。");
        setShowCompassModal(false);
      }
    } catch {
      setSensorMode("denied");
      setSensorHint("需透過 HTTPS 安全連線與手機瀏覽器授權感測器，已切換為互動模擬轉盤。");
    }
  }, [sensorMode]);

  // Continuous Incremental Pointer Drag Rotation (Infinite 360° wrapping, zero snap-back!)
  const getPointerAngle = (clientX: number, clientY: number) => {
    if (!dialRef.current) return 0;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked) return;
    if (sensorMode === "live") {
      setSensorMode("sim");
      setSensorHint("已切換手動拖曳微調模式");
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastPointerAngleRef.current = getPointerAngle(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || lastPointerAngleRef.current === null) return;
    const cur = getPointerAngle(e.clientX, e.clientY);
    const step = shortestDeltaDeg(lastPointerAngleRef.current, cur);
    lastPointerAngleRef.current = cur;
    visualDegRef.current -= step;
    setVisualDeg(visualDegRef.current);
    setHeading(normDeg(visualDegRef.current));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    setIsDragging(false);
    lastPointerAngleRef.current = null;
  };

  const aimAtDirection = useCallback(
    (dir: FengShuiAnnualPalace["direction"]) => {
      if (dir === "中宮") return;
      setIsLocked(false);
      if (sensorMode === "live") setSensorMode("sim");
      moveToTargetDeg(DIRECTION_TO_DEG[dir]);
      onSelectDirection(dir);
    },
    [sensorMode, onSelectDirection, moveToTargetDeg]
  );

  const handleSelectShichen = useCallback(
    (idx: number) => {
      setSelectedShichenIdx(idx);
      const slot = dailySchedule.slots[idx];
      if (slot) {
        aimAtDirection(slot.bestDirection);
      }
    },
    [dailySchedule.slots, aimAtDirection]
  );

  const toggleLock = useCallback(() => {
    setIsLocked((prev) => {
      const next = !prev;
      if (next) {
        setLockFlashKey((k) => k + 1);
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(12);
          } catch {}
        }
      }
      return next;
    });
  }, []);

  // Determine overall auspicious/warning aura combining active layer mode
  const isTopAuspicious =
    layerMode === "qimen"
      ? activeQimenPalace?.rating === "大吉奇門"
      : layerMode === "fengshui"
      ? activePalace?.personalMatch === "雙吉疊旺（年度首選）" || activePalace?.starNumber === 9
      : activePalace?.personalMatch === "雙吉疊旺（年度首選）" ||
        activeQimenPalace?.rating === "大吉奇門" ||
        activePalace?.starNumber === 9;

  const isWarning =
    layerMode === "qimen"
      ? activeQimenPalace?.rating === "凶門宜守"
      : activePalace?.nature === "凶煞須化";

  const auraClass = isWarning
    ? "luopan-aura-cinnabar"
    : isTopAuspicious
    ? "luopan-aura-jade"
    : "luopan-aura-gold";

  const quickTargets = useMemo(() => {
    const nineDir = fengShui.palaces.find((p) => p.starNumber === 9)?.direction || "東南";
    const eightDir = fengShui.palaces.find((p) => p.starNumber === 8)?.direction || "正東";
    const fourDir = fengShui.palaces.find((p) => p.starNumber === 4)?.direction || "東北";
    const fiveDir = fengShui.palaces.find((p) => p.starNumber === 5)?.direction || "正南";
    return [
      {
        label: `此時奇門${activeSlot.bestDoor}`,
        dir: liveQimen.bestDoorDirection,
        tone: "pill-indigo",
      },
      { label: "九紫當令大旺", dir: nineDir, tone: "pill-jade" },
      { label: "八白正財庫", dir: eightDir, tone: "pill-gold" },
      { label: "四綠文昌智慧", dir: fourDir, tone: "pill-gold" },
      { label: "五黃避煞檢視", dir: fiveDir, tone: "pill-cinnabar" },
    ];
  }, [fengShui.palaces, liveQimen.bestDoorDirection, activeSlot.bestDoor]);

  const cx = 200;
  const cy = 200;

  // Signal health label for mobile transparency
  const signalHealthLabel =
    sensorMode !== "live"
      ? "互動模擬模式"
      : !tiltState.isLevel
      ? "請放平手機"
      : compassAccuracy !== null && compassAccuracy > 20
      ? `請畫 ∞ 校準 (±${compassAccuracy}°)`
      : compassAccuracy !== null
      ? `實景穩流 ±${compassAccuracy}°`
      : "油浸穩流運行中";

  return (
    <div className="space-y-4">
      {/* ===================================================================== */}
      {/* 1. MOBILE-FIRST ACTION BAR + FULL-WIDTH 3-MODE LAYER SEGMENTED BAR    */}
      {/* ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        {/* Touch-friendly >=44px Action Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (sensorMode === "live") {
                requestMobileCompass();
              } else {
                setModalTab("sensor");
                setShowCompassModal(true);
              }
            }}
            className={`col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
              sensorMode === "live" ? "pill-jade ring-1 ring-[var(--accent-jade)]/45" : "btn-imperial"
            }`}
          >
            {sensorMode === "live" ? (
              <>
                <LocateFixed className="w-4 h-4 animate-pulse" />
                實景磁力計運行中（點此停用）
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                啟動手機實景羅盤
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleLock}
            className={`min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
              isLocked
                ? "pill-cinnabar ring-1 ring-[var(--accent-cinnabar)]/40 font-bold"
                : "surface-elevated hover:border-[var(--border-strong)]"
            }`}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            {isLocked ? "已鎖定讀數" : "鎖定方位"}
          </button>

          <div className="grid grid-cols-2 sm:flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIsLocked(false);
                if (sensorMode === "live") setSensorMode("sim");
                moveToTargetDeg(0);
              }}
              className="min-h-[44px] sm:min-h-[38px] px-2.5 sm:px-3 py-2 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              歸北
            </button>

            <button
              type="button"
              onClick={() => {
                setModalTab("guide");
                setShowCompassModal(true);
              }}
              className="min-h-[44px] sm:min-h-[38px] px-2.5 sm:px-3 py-2 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
            >
              <HelpCircle className="w-3.5 h-3.5 tone-indigo" />
              說明
            </button>
          </div>
        </div>

        {/* Evenly Spaced 3-Mode Segmented Layer Control */}
        <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11px]">
          {(
            [
              ["hybrid", "綜合全盤"],
              ["fengshui", "玄空飛星"],
              ["qimen", "奇門八門"],
            ] as const
          ).map(([mode, lbl]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setLayerMode(mode)}
              className={`min-h-[34px] sm:min-h-[30px] px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all text-center ${
                layerMode === mode
                  ? "btn-imperial shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. COMPACT LIVE TELEMETRY HUD BAR                                     */}
      {/* ===================================================================== */}
      <div
        className={`rounded-2xl p-3 sm:p-4 border transition-all duration-300 ${
          isWarning
            ? "bg-[var(--accent-cinnabar)]/8 border-[var(--accent-cinnabar)]/45"
            : isTopAuspicious
            ? "bg-[var(--accent-jade)]/8 border-[var(--accent-jade)]/45"
            : "surface-elevated border-[var(--border-subtle)]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <div
              className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-mono shadow-sm ${
                isWarning ? "btn-imperial" : isTopAuspicious ? "pill-jade" : "surface-card"
              }`}
            >
              <span className="text-base font-extrabold leading-none">{Math.round(heading)}°</span>
              <span className="text-[10px] font-sans font-bold mt-1">{facingMountain.dir}</span>
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10.5px] text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                <Navigation className="w-3 h-3 tone-cinnabar shrink-0" />
                <span>坐向即時讀數</span>
                <span className="px-1.5 py-0.2 rounded pill-indigo font-bold text-[9.5px]">
                  {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
                </span>
                {isLocked && (
                  <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-cinnabar font-bold">
                    🔒 已鎖定
                  </span>
                )}
              </div>
              <div className="font-serif-editorial font-extrabold text-[13.5px] sm:text-lg sm:tracking-wide leading-snug">
                坐【{sittingMountain.name}山・{sittingMountain.dir}】向【{facingMountain.name}山・{facingMountain.dir}】
              </div>
              <div className="text-[11px] text-[var(--text-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>
                  <strong className="tone-cinnabar">{facingMountain.name}山</strong>（{facingMountain.yuanLong}）
                </span>
                <span>｜</span>
                <span>
                  奇門 <strong className="tone-indigo">{activeQimenPalace.door}</strong>＋{activeQimenPalace.deity}
                </span>
              </div>
            </div>
          </div>

          <div className="sm:text-right space-y-1">
            <div className="inline-flex items-center gap-1.5 flex-wrap sm:justify-end">
              <span className="text-xs font-serif-editorial font-bold tone-cinnabar">
                {activePalace.starName}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  activeQimenPalace.rating === "大吉奇門" || activeQimenPalace.rating === "吉門利方"
                    ? "pill-jade"
                    : activeQimenPalace.rating === "凶門宜守"
                    ? "pill-cinnabar"
                    : "pill-gold"
                }`}
              >
                奇門{activeQimenPalace.door} · {activeQimenPalace.rating}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                  isWarning ? "pill-cinnabar" : isTopAuspicious ? "pill-jade" : "pill-gold"
                }`}
              >
                {isWarning ? (
                  <>
                    <ShieldAlert className="w-3 h-3" />
                    年度煞方
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    {activePalace.personalMatch.split("（")[0]}
                  </>
                )}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-main)]/90 max-w-md sm:ml-auto leading-snug line-clamp-2">
              {layerMode === "qimen"
                ? activeQimenPalace.plainAction
                : `${activePalace.theme} — ${activePalace.remedy}`}
            </p>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. HERO 6-RING ANIMATED LUOPAN STAGE (ABOVE THE FOLD ON MOBILE!)      */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-center">
        {/* Left/Center: Fluid-Damped GPU Brass Luopan + Spirit-Level + 8-Dir One-Thumb Snap Bar */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-3 luopan-stage-bg rounded-2xl p-3.5 sm:p-5 border border-[var(--border-subtle)] relative overflow-hidden">
          {/* Embedded Top Stage HUD: Layer Label + Real-Time Spirit-Level Bubble */}
          <div className="w-full flex items-center justify-between gap-2 text-[10.5px] z-10">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)] truncate">
              <Layers className="w-3 h-3 tone-gold shrink-0" />
              {layerMode === "hybrid"
                ? "六層全盤（飛星×奇門）"
                : layerMode === "qimen"
                ? "奇門八門×八神戰術盤"
                : "玄空九宮飛星×八宅盤"}
            </span>

            {/* Built-in Miniature Golden Spirit-Level + Signal Health Indicator */}
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full surface-card border border-[var(--border-subtle)] shrink-0">
              <div
                className={`relative w-5 h-5 rounded-full border flex items-center justify-center ${
                  tiltState.isLevel
                    ? "border-emerald-600/60 bg-emerald-500/10"
                    : "border-amber-600/70 bg-amber-500/15"
                }`}
                title="手機水平儀氣泡（水平持握準確度最高）"
              >
                <span className="w-2 h-2 rounded-full border border-current opacity-35" />
                <span
                  className={`absolute w-1.5 h-1.5 rounded-full transition-transform duration-100 ${
                    tiltState.isLevel ? "bg-emerald-600" : "bg-amber-600"
                  }`}
                  style={{ transform: `translate(${tiltState.x * 0.45}px, ${tiltState.y * 0.45}px)` }}
                />
              </div>
              <span
                className={`text-[10px] font-bold ${
                  sensorMode === "live" && !tiltState.isLevel
                    ? "tone-cinnabar"
                    : sensorMode === "live"
                    ? "tone-jade"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {signalHealthLabel}
              </span>
            </div>
          </div>

          {/* Interactive Brass Dial Surface */}
          <div
            key={lockFlashKey}
            ref={dialRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full max-w-[336px] sm:max-w-[368px] aspect-square select-none touch-none rounded-full p-2 ${
              lockFlashKey > 0 && isLocked ? "luopan-lock-flash" : ""
            } ${isLocked ? "cursor-not-allowed" : isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            aria-label="互動式天機八卦奇門實景羅盤，可單指拖曳旋轉對準方位"
          >
            {/* Dynamic Breathing Energy Halo */}
            <div className={`absolute -inset-2 rounded-full pointer-events-none ${auraClass}`} />

            {/* Subtle Rotating Celestial Radar Sweep */}
            <div className="absolute inset-2 rounded-full overflow-hidden pointer-events-none opacity-60">
              <div className="w-full h-full luopan-radar-sweep" />
            </div>

            {/* Floating Top Sighting Pill */}
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
              <div className="px-3 py-0.5 rounded-full btn-imperial text-[10.5px] font-bold shadow-md whitespace-nowrap tracking-wide">
                向山 {Math.round(heading)}° {facingMountain.dir}（{facingMountain.name}山・{activeQimenPalace.door}）
              </div>
              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[var(--accent-cinnabar)]" />
            </div>

            {/* GPU-Composited Rotating Brass & Obsidian 6-Ring Luopan SVG (UNWRAPPED continuous angle!) */}
            <svg
              viewBox="0 0 400 400"
              className="w-full h-full relative z-10 luopan-dial-gpu drop-shadow-[0_14px_28px_rgba(36,27,19,0.28)]"
              style={{
                transform: `rotate3d(0, 0, 1, ${-visualDeg.toFixed(2)}deg)`,
                transition:
                  isDragging || sensorMode === "live"
                    ? "none"
                    : "transform 640ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <defs>
                <radialGradient id="luopanObsidianV95" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="#2c221a" />
                  <stop offset="68%" stopColor="#1c150f" />
                  <stop offset="100%" stopColor="#120d09" />
                </radialGradient>
                <linearGradient id="luopanBrassBezelV95" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f3db9a" />
                  <stop offset="35%" stopColor="#c4943e" />
                  <stop offset="70%" stopColor="#8a5f1f" />
                  <stop offset="100%" stopColor="#eccf86" />
                </linearGradient>
                <radialGradient id="tianChiPoolV95" cx="50%" cy="40%" r="58%">
                  <stop offset="0%" stopColor="#35281c" />
                  <stop offset="100%" stopColor="#17110c" />
                </radialGradient>
              </defs>

              {/* Outer Imperial Brass Rim */}
              <circle cx={cx} cy={cy} r={198} fill="url(#luopanBrassBezelV95)" />
              <circle cx={cx} cy={cy} r={192} fill="url(#luopanObsidianV95)" stroke="#d9b263" strokeWidth="1.2" />

              {/* Ring 1: 72 Fine Degree Ticks */}
              {Array.from({ length: 72 }, (_, idx) => {
                const deg = idx * 5;
                const rad = ((deg - 90) * Math.PI) / 180;
                const isMajor = deg % 45 === 0;
                const isMed = deg % 15 === 0;
                const r1 = isMajor ? 182 : isMed ? 186 : 189;
                const r2 = 192;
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

              {/* Ring 2 & 3 & 4 & 5: 8 Colored Bagua × Flying Star × Qimen Sectors */}
              {BAGUA_SECTORS.map((sec) => {
                const pal = palaceByDir.get(sec.dir);
                const qm = liveQimen.byDirection[sec.dir];
                const startD = sec.centerDeg - 22.5;
                const endD = sec.centerDeg + 22.5;
                const isFacing = facingMountain.dir === sec.dir;

                const isDoubleGood = pal?.personalMatch === "雙吉疊旺（年度首選）";
                const isStarTop = pal?.starNumber === 9 || pal?.starNumber === 8;
                const isBadStar = pal?.nature === "凶煞須化";
                const isQimenBest = qm?.rating === "大吉奇門";
                const isQimenGood = qm?.rating === "吉門利方";
                const isQimenBad = qm?.rating === "凶門宜守";

                let wedgeFill = "rgba(255, 245, 224, 0.04)";
                if (layerMode === "qimen") {
                  wedgeFill = isQimenBest
                    ? "rgba(27, 102, 79, 0.42)"
                    : isQimenGood
                    ? "rgba(201, 154, 73, 0.28)"
                    : isQimenBad
                    ? "rgba(166, 44, 34, 0.30)"
                    : "rgba(59, 91, 132, 0.18)";
                } else {
                  wedgeFill = isBadStar
                    ? "rgba(166, 44, 34, 0.30)"
                    : isDoubleGood
                    ? "rgba(27, 102, 79, 0.38)"
                    : isStarTop
                    ? "rgba(201, 154, 73, 0.25)"
                    : "rgba(255, 245, 224, 0.04)";
                }

                const midRad = ((sec.centerDeg - 90) * Math.PI) / 180;
                const baguaX = cx + 136 * Math.cos(midRad);
                const baguaY = cy + 136 * Math.sin(midRad);
                const midInfoX = cx + 112 * Math.cos(midRad);
                const midInfoY = cy + 112 * Math.sin(midRad);
                const innerInfoX = cx + 84 * Math.cos(midRad);
                const innerInfoY = cy + 84 * Math.sin(midRad);

                return (
                  <g
                    key={sec.dir}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      aimAtDirection(sec.dir);
                    }}
                    className="cursor-pointer"
                  >
                    <path
                      d={sectorPath(cx, cy, 64, 156, startD, endD)}
                      fill={wedgeFill}
                      stroke={isFacing ? "#f5d78e" : "#b89048"}
                      strokeWidth={isFacing ? 1.8 : 0.7}
                      strokeOpacity={isFacing ? 1 : 0.5}
                    />
                    <text
                      x={baguaX}
                      y={baguaY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${sec.centerDeg}, ${baguaX}, ${baguaY})`}
                      fill={
                        (layerMode === "qimen" ? isQimenBad : isBadStar)
                          ? "#f6b2a6"
                          : (layerMode === "qimen" ? isQimenBest : isDoubleGood)
                          ? "#8be0ba"
                          : "#f5dea2"
                      }
                      fontSize="11.5"
                      fontWeight="800"
                    >
                      {sec.trigram} {sec.gua}
                    </text>

                    <text
                      x={midInfoX}
                      y={midInfoY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${sec.centerDeg}, ${midInfoX}, ${midInfoY})`}
                      fill={layerMode === "qimen" ? "#d5e4fa" : "#e3d3b4"}
                      fontSize="8.6"
                      fontWeight="700"
                    >
                      {layerMode === "qimen"
                        ? `${qm?.deity || ""}·${qm?.star || ""}`
                        : layerMode === "hybrid"
                        ? `${sec.dir}·${pal?.starName.slice(0, 2) || ""}`
                        : sec.dir}
                    </text>

                    <text
                      x={innerInfoX}
                      y={innerInfoY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${sec.centerDeg}, ${innerInfoX}, ${innerInfoY})`}
                      fill={
                        layerMode === "fengshui"
                          ? "#f6d78a"
                          : isQimenBest || isQimenGood
                          ? "#8be0ba"
                          : isQimenBad
                          ? "#f6b2a6"
                          : "#f6d78a"
                      }
                      fontSize="10.2"
                      fontWeight="800"
                    >
                      {layerMode === "fengshui"
                        ? pal?.starName.slice(0, 2) || ""
                        : qm?.door || ""}
                    </text>
                  </g>
                );
              })}

              {/* Ring 2: 24 Mountains (二十四山) */}
              <circle cx={cx} cy={cy} r={180} fill="none" stroke="#c89e52" strokeWidth="0.9" strokeOpacity="0.65" />
              <circle cx={cx} cy={cy} r={156} fill="none" stroke="#c89e52" strokeWidth="1.1" strokeOpacity="0.85" />
              <circle cx={cx} cy={cy} r={100} fill="none" stroke="#c89e52" strokeWidth="0.7" strokeOpacity="0.55" strokeDasharray="2 3" />

              {TWENTY_FOUR_MOUNTAINS.map((m) => {
                const rad = ((m.deg - 90) * Math.PI) / 180;
                const sepRad = ((m.deg - 7.5 - 90) * Math.PI) / 180;
                const tx = cx + 168 * Math.cos(rad);
                const ty = cy + 168 * Math.sin(rad);
                const isFacingM = facingMountain.name === m.name;
                return (
                  <g key={m.name}>
                    <line
                      x1={cx + 156 * Math.cos(sepRad)}
                      y1={cy + 156 * Math.sin(sepRad)}
                      x2={cx + 180 * Math.cos(sepRad)}
                      y2={cy + 180 * Math.sin(sepRad)}
                      stroke="#b58d46"
                      strokeWidth="0.55"
                      strokeOpacity="0.45"
                    />
                    <text
                      x={tx}
                      y={ty}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${m.deg}, ${tx}, ${ty})`}
                      fill={isFacingM ? "#fff1c7" : "#d8be89"}
                      fontSize={isFacingM ? "11.5" : "9.5"}
                      fontWeight={isFacingM ? "900" : "700"}
                    >
                      {m.name}
                    </text>
                  </g>
                );
              })}

              {/* Ring 5: Central TianChi Pool Base */}
              <circle cx={cx} cy={cy} r={64} fill="url(#tianChiPoolV95)" stroke="url(#luopanBrassBezelV95)" strokeWidth="2.4" />
              <circle cx={cx} cy={cy} r={58} fill="none" stroke="#d9b263" strokeWidth="0.7" strokeOpacity="0.55" />
            </svg>

            {/* Fixed Non-Rotating Crosshair (紅線天心十道) + Always-Upright Center Pool Readout */}
            <svg viewBox="0 0 400 400" className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none z-20">
              <line x1={cx} y1={14} x2={cx} y2={138} stroke="#c83a2b" strokeWidth="1.7" strokeDasharray="4 3" />
              <line x1={cx} y1={262} x2={cx} y2={386} stroke="#c83a2b" strokeWidth="1.2" strokeOpacity="0.6" strokeDasharray="3 4" />
              <line x1={14} y1={cy} x2={138} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.5" strokeDasharray="3 4" />
              <line x1={262} y1={cy} x2={386} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.5" strokeDasharray="3 4" />
              <polygon points="200,8 193,22 207,22" fill="#c83a2b" stroke="#fdf2d6" strokeWidth="1.2" />
              <text x={cx} y={cy - 22} textAnchor="middle" fill="#e9cc84" fontSize="8.8" fontWeight="700" letterSpacing="0.8">
                {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
              </text>
              <text x={cx} y={cy - 3} textAnchor="middle" fill="#fff4d6" fontSize="13.5" fontWeight="900">
                {layerMode === "qimen" ? activeQimenPalace.door : fengShui.centerStarName.slice(0, 4)}
              </text>
              <text x={cx} y={cy + 14} textAnchor="middle" fill="#8be0ba" fontSize="8.8" fontWeight="700">
                {layerMode === "qimen"
                  ? `${activeQimenPalace.deity} · ${activeQimenPalace.star}`
                  : `${fengShui.kuaName} · ${fengShui.lifeGroup}`}
              </text>
              <text x={cx} y={cy + 29} textAnchor="middle" fill="#c9b48d" fontSize="7.8" fontWeight="600">
                {fengShui.targetYear} 年中宮
              </text>
            </svg>
          </div>

          {/* 8-Direction One-Thumb Snap Compass Rose Strip (Huge Mobile UX Win!) */}
          <div className="w-full max-w-[368px] grid grid-cols-8 gap-1 z-10">
            {BAGUA_SECTORS.map((sec) => {
              const isAimed = facingMountain.dir === sec.dir;
              return (
                <button
                  key={sec.dir}
                  type="button"
                  onClick={() => aimAtDirection(sec.dir)}
                  className={`min-h-[34px] rounded-lg text-[10.5px] font-bold cursor-pointer transition-all active:scale-95 ${
                    isAimed
                      ? "btn-imperial shadow-xs"
                      : "surface-card/85 text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {sec.shortDir}
                </button>
              );
            })}
          </div>

          {/* 3-Color Sector Legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10.5px] text-[var(--text-muted)] z-10">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1b664f]" />
              {layerMode === "qimen" ? "翡翠＝開／生／休大吉奇門" : "翡翠＝雙吉疊旺"}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#c99a49]" />
              {layerMode === "qimen" ? "泥金＝吉門利方" : "泥金＝九紫／八白旺星"}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#a62c22]" />
              {layerMode === "qimen" ? "硃砂＝死／驚凶門宜守" : "硃砂＝五黃／二黑避煞"}
            </span>
          </div>

          {/* Touch-Friendly 360° Fine-Tune Scrubber */}
          <div className="w-full max-w-[368px] space-y-1.5 z-10">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Crosshair className="w-3 h-3 tone-gold" />
                精調羅盤方位角（0°–359°）
              </span>
              <span className="font-mono font-bold tone-cinnabar">
                {Math.round(heading)}° · {facingMountain.name}山 · {activeQimenPalace.door}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={Math.round(heading)}
              disabled={isLocked}
              onChange={(e) => {
                if (isLocked) return;
                if (sensorMode === "live") setSensorMode("sim");
                moveToTargetDeg(Number(e.target.value));
              }}
              aria-label="精調羅盤方位角度"
              className="luopan-slider disabled:opacity-45 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Quick-Aim Buttons + Dual Space/Qimen Live Readout */}
        <div className="lg:col-span-5 space-y-3">
          {/* Quick-Aim 5 Target Buttons */}
          <div className="surface-card rounded-2xl p-3.5 sm:p-4 space-y-2.5 border border-[var(--border-subtle)]">
            <div className="text-xs font-serif-editorial font-bold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 tone-gold" />
              一鍵對準關鍵方位（奇門吉門 × {fengShui.targetYear} 飛星）
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickTargets.map((qt, idx) => {
                const isAimed = facingMountain.dir === qt.dir;
                return (
                  <button
                    key={qt.label}
                    type="button"
                    onClick={() => aimAtDirection(qt.dir)}
                    className={`min-h-[48px] px-2.5 py-2 rounded-xl text-left text-xs transition-all cursor-pointer border active:scale-[0.98] ${
                      idx === 0 ? "col-span-2" : ""
                    } ${
                      isAimed
                        ? `${qt.tone} border-current shadow-xs`
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="text-[10.5px] opacity-85 flex items-center justify-between gap-1">
                      <span>{qt.label}</span>
                      {idx === 0 && (
                        <span className="font-mono text-[9.5px] font-bold">
                          {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
                        </span>
                      )}
                    </div>
                    <div className="font-serif-editorial font-extrabold mt-0.5">
                      {qt.dir}（{DIRECTION_TO_DEG[qt.dir]}°）
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dual Tactical Interpretation Card: Flying Star + Live Qimen */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5 border border-[var(--border-subtle)] text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-[10.5px] text-[var(--text-muted)]">
                  羅盤鎖定：{activePalace.direction} · {activePalace.palaceName} · {facingMountain.name}山
                </div>
                <div className="font-serif-editorial font-extrabold text-base tone-cinnabar mt-0.5">
                  {activeQimenPalace.door}（{activeQimenPalace.deity}）× {activePalace.starName}
                </div>
              </div>
              <span
                className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold ${
                  activeQimenPalace.rating === "大吉奇門"
                    ? "pill-jade"
                    : activeQimenPalace.rating === "凶門宜守"
                    ? "pill-cinnabar"
                    : "pill-gold"
                }`}
              >
                奇門 {activeQimenPalace.score}分
              </span>
            </div>

            <div className="rounded-xl p-2.5 surface-elevated space-y-1 border-l-2 border-[var(--accent-indigo)]">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10.5px] font-bold tone-indigo">
                  此時奇門格局（{activeSlot.label} · {activeSlot.hourGanZhi}時）
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  天盤{activeQimenPalace.heavenStem} / 地盤{activeQimenPalace.earthStem} · {activeQimenPalace.star}
                </span>
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/92">{activeQimenPalace.plainAction}</p>
            </div>

            <div className="rounded-xl p-2.5 surface-elevated space-y-1 border-l-2 border-[var(--accent-gold)]">
              <div className="text-[10.5px] font-bold tone-gold">
                空間飛星 × 本命 {fengShui.kuaName}（{fengShui.lifeGroup}）
              </div>
              <p className="leading-relaxed">{activePalace.personalNote}</p>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                <strong>化解與擺設：</strong>
                {activePalace.remedy}
              </p>
            </div>

            <div className="pt-1 border-t border-[var(--border-subtle)]/70 space-y-1.5">
              <div className="text-[10.5px] font-bold text-[var(--text-muted)]">
                本命 {fengShui.kuaName} 四大終身吉方（點擊快速對準）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fengShui.bestDirections.map((bd) => (
                  <button
                    key={bd.direction}
                    type="button"
                    onClick={() => aimAtDirection(bd.direction as FengShuiAnnualPalace["direction"])}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all active:scale-95 ${
                      facingMountain.dir === bd.direction ? "btn-imperial" : "pill-gold"
                    }`}
                  >
                    {bd.direction} · {bd.label.slice(0, 2)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4. INTERACTIVE DAILY 12-SHICHEN × QIMEN SCHEDULE DECK (SNAP-SCROLL)   */}
      {/* ===================================================================== */}
      <div className="surface-elevated rounded-2xl p-3.5 sm:p-4 border border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-serif-editorial font-extrabold flex items-center gap-2 flex-wrap">
              <CalendarClock className="w-4 h-4 tone-cinnabar shrink-0" />
              當日十二時辰 × 即時奇門遁甲時程表
              <span className="text-[10.5px] font-sans px-2 py-0.5 rounded-full pill-indigo font-bold">
                {liveQimen.jieQi}{liveQimen.yuanName} · {liveQimen.dunType}{liveQimen.juNumber}局
              </span>
              {mounted && isLiveNow && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-sans px-2 py-0.5 rounded-full pill-jade font-bold">
                  <span className="relative flex h-2 w-2">
                    <span className="live-beacon-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                  </span>
                  當下即時
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {dailySchedule.dateStr}（{dailySchedule.lunarStr} · {dailySchedule.dayGanZhi}日 · {dailySchedule.jianChu}）｜
              滑動點選任一時辰即可切換奇門九宮並自動轉動上方羅盤
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {!isLiveNow && (
              <button
                type="button"
                onClick={() => {
                  setSelectedShichenIdx(null);
                  const curSlot = dailySchedule.slots[dailySchedule.currentShichenIndex];
                  if (curSlot) aimAtDirection(curSlot.bestDirection);
                }}
                className="min-h-[34px] px-2.5 py-1 rounded-lg pill-cinnabar text-[11px] font-bold cursor-pointer flex items-center gap-1 active:scale-95"
              >
                <Clock className="w-3 h-3" />
                回到當下即時
              </button>
            )}
            <div className="flex items-center gap-1 text-[10.5px] flex-wrap">
              <span className="text-[var(--text-muted)] font-semibold hidden sm:inline">今日三甲吉時：</span>
              {dailySchedule.topSlots.map((ts) => (
                <button
                  key={ts.index}
                  type="button"
                  onClick={() => handleSelectShichen(ts.index)}
                  className={`min-h-[30px] px-2 py-0.5 rounded-full font-bold cursor-pointer transition-all active:scale-95 ${
                    activeShichenIdx === ts.index ? "btn-imperial" : "pill-jade"
                  }`}
                >
                  {ts.label}({ts.bestDoor}·{ts.bestDirection})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Snap-Scroll Horizontal 12-Shichen Timeline Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar snap-x snap-mandatory">
          {dailySchedule.slots.map((slot) => {
            const isSelected = activeShichenIdx === slot.index;
            return (
              <button
                key={slot.index}
                type="button"
                onClick={() => handleSelectShichen(slot.index)}
                className={`snap-start min-w-[122px] sm:min-w-[128px] shrink-0 text-left rounded-xl p-2.5 border transition-all cursor-pointer active:scale-[0.97] space-y-1 ${
                  isSelected
                    ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/25 shadow-sm"
                    : slot.isCurrent
                    ? "surface-card border-[var(--accent-jade)]/60"
                    : "surface-card/70 border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-serif-editorial font-extrabold text-xs flex items-center gap-1">
                    {slot.isCurrent && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                    )}
                    {slot.label}
                  </span>
                  <span
                    className={`text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded ${
                      slot.score >= 82
                        ? "pill-jade"
                        : slot.score >= 68
                        ? "pill-gold"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {slot.score}分
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">{slot.range}</div>
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="font-bold tone-cinnabar">
                    {slot.bestDoor}·{slot.bestDirection}
                  </span>
                  <span
                    className={`text-[9px] font-semibold ${
                      slot.isYellowRoad ? "tone-jade" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {slot.yellowBlackGod}
                  </span>
                </div>
                <div className="text-[9.5px] text-[var(--text-muted)] truncate">
                  {slot.hourGanZhi} · {slot.personalMatch === "喜用大吉" ? "✦喜用共振" : slot.suitTag}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Shichen Plain-Language Tactical Banner */}
        <div className="rounded-xl px-3 py-2.5 surface-card border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="px-2 py-0.5 rounded-md pill-gold font-bold text-[10.5px] shrink-0">
              {activeSlot.label} {activeSlot.range} · {activeSlot.hourGanZhi}時
            </span>
            <span className="text-[11.5px] text-[var(--text-main)]/92 leading-snug">
              {activeSlot.plainTip}
            </span>
          </div>
          <button
            type="button"
            onClick={() => aimAtDirection(liveQimen.bestDoorDirection)}
            className="min-h-[36px] px-3 py-1.5 rounded-lg pill-jade text-[11px] font-bold cursor-pointer shrink-0 active:scale-95 text-center"
          >
            一鍵對準{activeSlot.bestDoor}（{liveQimen.bestDoorDirection}）
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 5. SYNCHRONIZED DUAL 3x3 NINE-PALACE GRID (QIMEN LIVE ⇄ LO SHU)       */}
      {/* ===================================================================== */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-xs w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setGridMode("qimen")}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all text-center ${
                gridMode === "qimen" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)]"
              }`}
            >
              ⛩ 即時奇門九宮盤（{liveQimen.dunType}{liveQimen.juNumber}局）
            </button>
            <button
              type="button"
              onClick={() => setGridMode("loshu")}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all text-center ${
                gridMode === "loshu" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)]"
              }`}
            >
              ✦ {fengShui.targetYear} 洛書玄空飛星盤
            </button>
          </div>
          <span className="text-[10.5px] text-[var(--text-muted)]">
            上南下北 · 點擊任一宮位自動以最短路徑轉動上方羅盤
          </span>
        </div>

        {gridMode === "qimen" ? (
          <div className="space-y-2.5">
            <div className="rounded-xl px-3.5 py-2.5 surface-elevated text-xs leading-relaxed text-[var(--text-main)]/92">
              {liveQimen.summaryNote}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {liveQimen.palaces.map((qp) => {
                const isSelected = facingMountain.dir === qp.direction;
                const badgeClass =
                  qp.rating === "大吉奇門"
                    ? "pill-jade"
                    : qp.rating === "吉門利方"
                    ? "pill-gold"
                    : qp.rating === "凶門宜守"
                    ? "pill-cinnabar"
                    : "pill-indigo";
                return (
                  <button
                    key={qp.palaceNum}
                    type="button"
                    onClick={() => aimAtDirection(qp.direction)}
                    className={`text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer border active:scale-[0.97] space-y-1 ${
                      isSelected
                        ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/25 shadow-sm"
                        : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="font-bold tone-indigo">{qp.deity}</span>
                      <span className="text-[var(--text-muted)]">
                        {qp.direction}
                        {qp.isHorse ? " 🐎" : ""}
                        {qp.isVoid ? " ○" : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-serif-editorial font-extrabold text-xs sm:text-sm tone-cinnabar">
                        {qp.door}
                      </span>
                      <span className="font-mono text-[10px] font-bold">
                        {qp.heavenStem}/{qp.earthStem}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className="text-[10px] text-[var(--text-muted)]">{qp.star}</span>
                      <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${badgeClass}`}>
                        {qp.isZhiShi ? "值使" : qp.rating.slice(0, 2)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {fengShui.palaces.map((p) => {
              const isSelected = facingMountain.dir === p.direction;
              const naturePill =
                p.nature === "大吉旺星"
                  ? "pill-jade"
                  : p.nature === "吉星"
                  ? "pill-gold"
                  : p.nature === "凶煞須化"
                  ? "pill-cinnabar"
                  : "pill-indigo";
              return (
                <button
                  key={p.direction}
                  type="button"
                  onClick={() => aimAtDirection(p.direction)}
                  className={`text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer border active:scale-[0.97] space-y-1 ${
                    isSelected
                      ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/25 shadow-sm"
                      : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-serif-editorial font-extrabold text-xs sm:text-sm">
                      {p.direction}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">
                      {p.palaceName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-xs font-bold tone-gold truncate">{p.starName.slice(0, 4)}</span>
                    <span className={`text-[9.5px] px-1.5 py-0.5 rounded-full font-bold ${naturePill}`}>
                      {p.starNumber}星
                    </span>
                  </div>
                  <div className="text-[10px] leading-snug text-[var(--text-muted)] truncate">
                    {p.personalMatch === "雙吉疊旺（年度首選）"
                      ? "✦ 雙吉疊旺"
                      : p.personalMatch === "個人吉方・流年須化煞"
                      ? "吉方須化煞"
                      : p.personalMatch === "雙重留意（宜靜守化煞）"
                      ? "宜靜守化煞"
                      : p.personalMatch === "中宮總樞"
                      ? "住宅中樞"
                      : "可借勢活用"}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 6. PORTALED INTERACTIVE MOBILE COMPASS LAUNCH & 6-RING GUIDE MODAL    */}
      {/* ===================================================================== */}
      {mounted &&
        showCompassModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowCompassModal(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="實景手機羅盤啟動與六層八卦奇門說明"
              className="surface-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-sheet-up border border-[var(--border-strong)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl btn-imperial flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif-editorial font-extrabold text-base">
                      實景手機羅盤 × 奇門八卦導引
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      油浸穩流磁力計・內建氣泡水平儀・自動校正螢幕方向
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

              <div className="px-5 pt-3 flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setModalTab("sensor")}
                  className={`flex-1 min-h-[38px] py-2 rounded-xl font-bold cursor-pointer transition-all ${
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
                  className={`flex-1 min-h-[38px] py-2 rounded-xl font-bold cursor-pointer transition-all ${
                    modalTab === "guide"
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  🧭 六層羅盤白話圖鑑
                </button>
              </div>

              <div className="p-5 space-y-4 max-h-[68vh] overflow-y-auto text-xs pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                {modalTab === "sensor" ? (
                  <>
                    <div className="space-y-2.5">
                      {[
                        {
                          step: "①",
                          title: "水平持握手機・讓水平儀氣泡居綠圈中央",
                          desc: "請將手機螢幕朝上平放掌心並觀察羅盤右上角水平儀氣泡，避開磁吸車架、金屬桌面或筆電喇叭。",
                        },
                        {
                          step: "②",
                          title: "空中輕畫 ∞ 字型 2 次快速校準",
                          desc: "啟動後若精度顯示超過 ±20°，持手機在空中緩慢畫兩次「8」字，油浸濾波即能把磁北誤差穩在 ±5° 內。",
                        },
                        {
                          step: "③",
                          title: "頂端紅線對準目標後點「鎖定方位」",
                          desc: "手機頂端紅線所指即為「向山（朝向）」與當下奇門門神；對準後點「鎖定方位」即可安心細讀佈局建議。",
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

                    {(sensorMode === "denied" || sensorMode === "unsupported") && (
                      <div className="rounded-xl p-3 pill-cinnabar text-[11px] leading-relaxed">
                        <strong>提示：</strong>
                        {sensorHint}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        type="button"
                        onClick={requestMobileCompass}
                        className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl btn-imperial font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                      >
                        <Smartphone className="w-4 h-4" />
                        立即授權並啟動實景羅盤
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSensorMode("sim");
                          setShowCompassModal(false);
                        }}
                        className="min-h-[44px] py-2.5 px-4 rounded-xl surface-elevated font-semibold cursor-pointer active:scale-[0.98]"
                      >
                        改用模擬轉盤
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    {[
                      {
                        ring: "第一層（外圈）・360° 黃銅刻度",
                        desc: "標準地理磁北度數（0° 正北、90° 正東、180° 正南、270° 正西），精準鎖定建築與辦公桌夾角。",
                      },
                      {
                        ring: "第二層・二十四山（每山 15°）",
                        desc: "傳統風水將八方再細分為 24 個 15° 山向（分地元龍、天元龍、人元龍），用來定精細坐向。",
                      },
                      {
                        ring: "第三層・後天八卦與動態能量色塊",
                        desc: "翡翠色＝雙吉疊旺或奇門大吉三門、泥金色＝九紫／八白旺星、硃砂紅＝五黃／二黑或死驚避煞。",
                      },
                      {
                        ring: "第四層・玄空流年九宮飛星",
                        desc: `標示 ${fengShui.targetYear} 年飛入各宮的當令星曜（九紫喜慶、八白正財、四綠文昌、五黃煞方），每年立春自動換星。`,
                      },
                      {
                        ring: "第五層・即時時家奇門遁甲（八門×八神×九星）",
                        desc: `依當下所選時辰（${activeSlot.label}・${liveQimen.dunType}${liveQimen.juNumber}局）即時旋轉排布開、休、生等八門與值符、九天等八神，輔助當日出行談判與簽約。`,
                      },
                      {
                        ring: "第六層（中央天池）・紅線天心十道",
                        desc: `中央固定恆正顯示即時奇門局數、中宮星（${fengShui.centerStarName}）與本命八宅卦（${fengShui.kuaName}），十字紅線對應當下坐山與向山。`,
                      },
                    ].map((r) => (
                      <div
                        key={r.ring}
                        className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]"
                      >
                        <div className="font-bold tone-gold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0" />
                          {r.ring}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{r.desc}</p>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowCompassModal(false)}
                      className="w-full min-h-[44px] py-2.5 rounded-xl btn-imperial font-bold cursor-pointer active:scale-[0.98]"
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

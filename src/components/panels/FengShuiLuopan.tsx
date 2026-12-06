"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { ElementName, FengShuiAnnualPalace, FengShuiProfile } from "@/lib/types";
import { TWENTY_FOUR_MOUNTAINS_DB as TWENTY_FOUR_MOUNTAINS } from "@/lib/data/fengShuiAndCyclesDB";
import {
  calculateDailyShichenSchedule,
  calculateLiveQimenBoard,
} from "@/lib/engines/qimenLiveEngine";
import { lookupQimen81Pattern } from "@/lib/data/qimen81PatternsDB";
import {
  PERIOD9_24_MOUNTAIN_DB,
  buildSixRoomFengShuiGuide,
  calculateMonthlyFlyingStar,
  evaluateAnnualMonthlyCombo,
  evaluateFengShuiDegree,
  type Direction8,
} from "@/lib/data/fengShuiXuanKongDB";
import { AppDialog } from "@/components/common/AppDialog";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Grid3X3,
  HelpCircle,
  Home,
  LocateFixed,
  Lock,
  Navigation,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Unlock,
} from "lucide-react";

const BAGUA_SECTORS: {
  dir: Exclude<FengShuiAnnualPalace["direction"], "中宮">;
  shortDir: string;
  centerDeg: number;
  gua: string;
  trigram: string;
}[] = [
  { dir: "正北", shortDir: "北", centerDeg: 0, gua: "坎", trigram: "☵" },
  { dir: "東北", shortDir: "東北", centerDeg: 45, gua: "艮", trigram: "☶" },
  { dir: "正東", shortDir: "東", centerDeg: 90, gua: "震", trigram: "☳" },
  { dir: "東南", shortDir: "東南", centerDeg: 135, gua: "巽", trigram: "☴" },
  { dir: "正南", shortDir: "南", centerDeg: 180, gua: "離", trigram: "☲" },
  { dir: "西南", shortDir: "西南", centerDeg: 225, gua: "坤", trigram: "☷" },
  { dir: "正西", shortDir: "西", centerDeg: 270, gua: "兌", trigram: "☱" },
  { dir: "西北", shortDir: "西北", centerDeg: 315, gua: "乾", trigram: "☰" },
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
type RotationMode = "needle" | "dial";
type InsightTab = "detail" | "rooms" | "schedule" | "grid";
type GridMode = "qimen" | "loshu" | "monthly";

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface DeviceOrientationConstructorWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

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
  const [heading, setHeading] = useState<number>(initialDeg);
  const [visualDeg, setVisualDeg] = useState<number>(initialDeg);
  const [sensorMode, setSensorMode] = useState<SensorMode>("sim");
  const [compassAccuracy, setCompassAccuracy] = useState<number | null>(null);
  const [tiltState, setTiltState] = useState<{ x: number; y: number; isLevel: boolean }>({
    x: 0,
    y: 0,
    isLevel: true,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockFlashActive, setLockFlashActive] = useState(false);
  const [layerMode, setLayerMode] = useState<LuopanLayerMode>("hybrid");
  const [rotationMode, setRotationMode] = useState<RotationMode>("needle");
  const [insightTab, setInsightTab] = useState<InsightTab>("detail");
  const [gridMode, setGridMode] = useState<GridMode>("qimen");
  const [showCompassModal, setShowCompassModal] = useState(false);
  const [modalTab, setModalTab] = useState<"sensor" | "guide">("sensor");
  const [mounted, setMounted] = useState(false);

  const [nowDate, setNowDate] = useState<Date>(SSR_FALLBACK_DATE);
  const [selectedShichenIdx, setSelectedShichenIdx] = useState<number | null>(null);

  const dialRef = useRef<HTMLDivElement | null>(null);
  const svgDialRef = useRef<SVGSVGElement | null>(null);
  const needleSvgRef = useRef<SVGSVGElement | null>(null);
  const rotationModeRef = useRef<RotationMode>("needle");
  const dragSessionRef = useRef<{
    active: boolean;
    startedDragging: boolean;
    startX: number;
    startY: number;
    lastAngle: number;
  }>({ active: false, startedDragging: false, startX: 0, startY: 0, lastAngle: 0 });
  const lastEmittedDirRef = useRef<string>(selectedDirection);
  const visualDegRef = useRef<number>(initialDeg);
  const rawSensorDegRef = useRef<number | null>(null);
  const sensorRingRef = useRef<number[]>([]);
  const rawTiltRef = useRef<{ beta: number; gamma: number }>({ beta: 0, gamma: 0 });
  const lastHapticDirRef = useRef<string>("");
  const isLockedRef = useRef<boolean>(false);

  /**
   * Direct GPU transform helper — drives BOTH the brass Luopan dial & sculpted Tianchi magnetic needle at 60/120fps.
   * - "needle" (定盤動針): Brass dial stays crisp & upright (0°); sculpted crimson-gold pointer sweeps smoothly to +deg.
   * - "dial"   (定針動盤): Brass dial turns to -deg aligning facing mountain to top; Tianchi magnetic needle floats with
   *                        realistic oil-damped inertia pointing to true North (-deg).
   */
  const applyDialTransform = useCallback((deg: number, instant: boolean, modeOverride?: RotationMode) => {
    const mode = modeOverride ?? rotationModeRef.current;
    const svg = svgDialRef.current;
    const needle = needleSvgRef.current;

    if (svg) {
      svg.style.transition = instant ? "none" : "transform 580ms cubic-bezier(0.22, 1, 0.36, 1)";
      svg.style.transform =
        mode === "dial" ? `rotate3d(0, 0, 1, ${-deg.toFixed(2)}deg)` : "rotate3d(0, 0, 1, 0deg)";
    }
    if (needle) {
      // Oil-damped magnetic settling curve: subtle authentic spring settle when released/clicked
      needle.style.transition = instant
        ? "none"
        : mode === "needle"
        ? "transform 680ms cubic-bezier(0.22, 1.14, 0.36, 1)"
        : "transform 760ms cubic-bezier(0.2, 1.18, 0.32, 1)";
      const needleDeg = mode === "needle" ? deg : -deg;
      needle.style.transform = `rotate3d(0, 0, 1, ${needleDeg.toFixed(2)}deg)`;
    }
  }, []);

  useEffect(() => {
    rotationModeRef.current = rotationMode;
    applyDialTransform(visualDegRef.current, false, rotationMode);
  }, [rotationMode, applyDialTransform]);

  const moveToTargetDeg = useCallback(
    (targetRawDeg: number, instant = false) => {
      const nextNorm = normDeg(targetRawDeg);
      const delta = shortestDeltaDeg(normDeg(visualDegRef.current), nextNorm);
      const nextVisual = visualDegRef.current + delta;
      visualDegRef.current = nextVisual;
      applyDialTransform(nextVisual, instant);
      setVisualDeg(nextVisual);
      setHeading(nextNorm);
    },
    [applyDialTransform]
  );

  useEffect(() => {
    setMounted(true);
    setNowDate(new Date());
    const timer = window.setInterval(() => setNowDate(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    isLockedRef.current = isLocked;
  }, [isLocked]);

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

  const palaceByDir = useMemo(() => {
    const map = new Map<string, FengShuiAnnualPalace>();
    for (const p of fengShui.palaces) map.set(p.direction, p);
    return map;
  }, [fengShui.palaces]);

  // ONLY react to truly EXTERNAL selectedDirection changes (NEVER bounce back our own drag/slider updates!)
  useEffect(() => {
    if (
      sensorMode !== "live" &&
      !isLocked &&
      selectedDirection !== "中宮" &&
      selectedDirection !== lastEmittedDirRef.current
    ) {
      lastEmittedDirRef.current = selectedDirection;
      moveToTargetDeg(DIRECTION_TO_DEG[selectedDirection], false);
    }
  }, [selectedDirection, sensorMode, isLocked, moveToTargetDeg]);

  const facingMountain = useMemo(() => getMountainFromHeading(heading), [heading]);
  const sittingMountain = useMemo(() => getMountainFromHeading(heading + 180), [heading]);
  const activePalace = palaceByDir.get(facingMountain.dir) || fengShui.palaces[0];
  const activeQimenPalace = liveQimen.byDirection[facingMountain.dir] || liveQimen.palaces[0];
  const activeQimenPattern81 = useMemo(
    () => (activeQimenPalace ? lookupQimen81Pattern(activeQimenPalace.heavenStem, activeQimenPalace.earthStem) : null),
    [activeQimenPalace]
  );

  // 下元九運二十四山、即時流月飛星、雙星交會與分金兼度精算
  const monthlyChart = useMemo(() => calculateMonthlyFlyingStar(nowDate), [nowDate]);
  const activeMonthlyPalace = monthlyChart.byDirection[facingMountain.dir as Direction8] || monthlyChart.palaces[0];
  const activeStarCombo = useMemo(
    () => evaluateAnnualMonthlyCombo(activePalace?.starNumber || 9, activeMonthlyPalace?.starNum || 1),
    [activePalace?.starNumber, activeMonthlyPalace?.starNum]
  );
  const period9Mountain = PERIOD9_24_MOUNTAIN_DB[facingMountain.name] || PERIOD9_24_MOUNTAIN_DB["午"];
  const degreePrecision = useMemo(() => evaluateFengShuiDegree(heading), [heading]);
  const sixRoomGuide = useMemo(
    () =>
      buildSixRoomFengShuiGuide({
        facingDir: facingMountain.dir as Direction8,
        sittingDir: sittingMountain.dir as Direction8,
        kuaName: fengShui.kuaName,
        bestDirections: fengShui.bestDirections,
        annualPalaces: fengShui.palaces,
        monthlyChart,
        xiYongElement: xiYong[0],
      }),
    [facingMountain.dir, sittingMountain.dir, fengShui.kuaName, fengShui.bestDirections, fengShui.palaces, monthlyChart, xiYong]
  );

  useEffect(() => {
    if (facingMountain.dir !== lastEmittedDirRef.current) {
      lastEmittedDirRef.current = facingMountain.dir;
      onSelectDirection(facingMountain.dir);
    }
  }, [facingMountain.dir, onSelectDirection]);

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

  // Fluid-Damped Oil-Compass Sensor Loop v3.0:
  // - Rejects invalid iOS uncalibrated spikes (webkitCompassAccuracy < 0)
  // - 5-sample circular outlier median filter erases single-frame magnetometer jumps
  // - Frame-rate-independent dt exponential damping (1 - e^-k*dt) works identically at 60Hz/90Hz/120Hz
  // - Mutates SVG transform directly in rAF; throttles React text state to integer degree changes!
  useEffect(() => {
    if (sensorMode !== "live") return;
    let receivedAnyReading = false;
    let rafId = 0;
    let lastFrameTs = 0;
    let lastCommittedIntDeg = Math.round(normDeg(visualDegRef.current));
    let lastTiltCommitTs = 0;
    sensorRingRef.current = [];

    const circularMedianDeg = (samples: number[]): number => {
      if (samples.length === 0) return 0;
      if (samples.length <= 2) return samples[samples.length - 1];
      // Compute unit-vector circular mean, then pick median of signed offsets from mean
      let sinSum = 0;
      let cosSum = 0;
      for (const d of samples) {
        const rad = (d * Math.PI) / 180;
        sinSum += Math.sin(rad);
        cosSum += Math.cos(rad);
      }
      const meanDeg = normDeg((Math.atan2(sinSum, cosSum) * 180) / Math.PI);
      const offsets = samples.map((d) => shortestDeltaDeg(meanDeg, d)).sort((a, b) => a - b);
      const mid = Math.floor(offsets.length / 2);
      const medianOffset = offsets.length % 2 === 1 ? offsets[mid] : (offsets[mid - 1] + offsets[mid]) / 2;
      return normDeg(meanDeg + medianOffset);
    };

    const handleOrientation = (ev: Event) => {
      const e = ev as DeviceOrientationEventiOS;
      let rawDeg: number | null = null;
      if (typeof e.webkitCompassHeading === "number" && !Number.isNaN(e.webkitCompassHeading)) {
        // Ignore uncalibrated negative accuracy frames on iOS Safari
        if (typeof e.webkitCompassAccuracy === "number" && e.webkitCompassAccuracy < 0) {
          return;
        }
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

      // Push into 5-sample circular ring buffer to eliminate single-frame magnetic spikes
      const ring = sensorRingRef.current;
      ring.push(rawDeg);
      if (ring.length > 5) ring.shift();
      rawSensorDegRef.current = circularMedianDeg(ring);

      rawTiltRef.current = {
        beta: typeof e.beta === "number" && !Number.isNaN(e.beta) ? e.beta : 0,
        gamma: typeof e.gamma === "number" && !Number.isNaN(e.gamma) ? e.gamma : 0,
      };
    };

    const tick = (nowTs: number) => {
      const dtSec = lastFrameTs ? Math.min(0.05, Math.max(0.004, (nowTs - lastFrameTs) / 1000)) : 0.016;
      lastFrameTs = nowTs;

      if (!isLockedRef.current && rawSensorDegRef.current !== null) {
        const currentNorm = normDeg(visualDegRef.current);
        const delta = shortestDeltaDeg(currentNorm, rawSensorDegRef.current);
        const absDelta = Math.abs(delta);
        // 0.6° deadband absorbs hand micro-tremor completely
        if (absDelta >= 0.6) {
          // Adaptive oil-compass angular stiffness (slow for small jitter, responsive for intentional turns)
          const stiffness = absDelta < 5 ? 5.5 : absDelta < 25 ? 9.5 : 14.5;
          const factor = 1 - Math.exp(-stiffness * dtSec);
          visualDegRef.current += delta * factor;
          // Direct 60/120fps GPU transform (zero React re-render stutter!)
          applyDialTransform(visualDegRef.current, true);

          const nextNorm = normDeg(visualDegRef.current);
          const nextInt = Math.round(nextNorm) % 360;
          if (nextInt !== lastCommittedIntDeg) {
            lastCommittedIntDeg = nextInt;
            setVisualDeg(visualDegRef.current);
            setHeading(nextNorm);
          }
        }
      }

      if (receivedAnyReading && nowTs - lastTiltCommitTs > 90) {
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
        toast.info("未偵測到手機磁力計（常見於桌面版），已自動啟用互動模擬轉盤");
      }
    }, 2400);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(evtName, handleOrientation, true);
    };
  }, [sensorMode, applyDialTransform]);

  const requestMobileCompass = useCallback(async () => {
    if (typeof window === "undefined") return;
    setIsLocked(false);

    if (sensorMode === "live") {
      setSensorMode("sim");
      setShowCompassModal(false);
      toast.info("已停用實景感測，切回互動模擬轉盤");
      return;
    }

    if (!("DeviceOrientationEvent" in window)) {
      setSensorMode("unsupported");
      toast.warning("此瀏覽器不支援磁力計，請直接使用下方拖曳轉盤");
      return;
    }

    setSensorMode("requesting");
    try {
      const DOE = window.DeviceOrientationEvent as unknown as DeviceOrientationConstructorWithPermission;
      if (typeof DOE.requestPermission === "function") {
        const res = await DOE.requestPermission();
        if (res === "granted") {
          setSensorMode("live");
          setShowCompassModal(false);
          toast.success("實景磁力計已連線！請水平持握手機測向");
        } else {
          setSensorMode("denied");
          toast.error("未授予方向感測器權限，已維持互動模擬模式");
        }
      } else {
        setSensorMode("live");
        setShowCompassModal(false);
        toast.success("已啟動油浸穩流磁力計，平握畫 ∞ 字即可校準");
      }
    } catch {
      setSensorMode("denied");
      toast.warning("需於手機 HTTPS 環境授權感測器，已切換為模擬轉盤");
    }
  }, [sensorMode]);

  const getPointerAngle = (clientX: number, clientY: number) => {
    if (!dialRef.current) return 0;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isLocked) {
      toast.info("方位已鎖定，請先點擊「已鎖定」解除再旋轉羅盤");
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragSessionRef.current = {
      active: true,
      startedDragging: false,
      startX: e.clientX,
      startY: e.clientY,
      lastAngle: getPointerAngle(e.clientX, e.clientY),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    if (!sess.active) return;

    // 4px deadzone so clean taps on Bagua sectors NEVER trigger drag micro-jumps!
    if (!sess.startedDragging) {
      const dist = Math.hypot(e.clientX - sess.startX, e.clientY - sess.startY);
      if (dist < 4) return;
      sess.startedDragging = true;
      if (sensorMode === "live") setSensorMode("sim");
      setIsDragging(true);
    }

    const cur = getPointerAngle(e.clientX, e.clientY);
    const step = shortestDeltaDeg(sess.lastAngle, cur);
    sess.lastAngle = cur;
    // In 定盤動針 mode dragging clockwise turns the pointer clockwise (+step); in 定針動盤 mode dragging clockwise rotates dial so heading decreases (-step).
    visualDegRef.current += rotationModeRef.current === "needle" ? step : -step;
    applyDialTransform(visualDegRef.current, true);
    setVisualDeg(visualDegRef.current);
    setHeading(normDeg(visualDegRef.current));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    if (!sess.active) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    sess.active = false;
    if (sess.startedDragging) {
      sess.startedDragging = false;
      setIsDragging(false);
    }
  };

  const aimAtDirection = useCallback(
    (dir: FengShuiAnnualPalace["direction"], toastMsg?: string) => {
      if (dir === "中宮") return;
      setIsLocked(false);
      if (sensorMode === "live") setSensorMode("sim");
      lastEmittedDirRef.current = dir;
      moveToTargetDeg(DIRECTION_TO_DEG[dir], false);
      onSelectDirection(dir);
      if (toastMsg) toast.success(toastMsg);
    },
    [sensorMode, onSelectDirection, moveToTargetDeg]
  );

  const handleSelectShichen = useCallback(
    (idx: number) => {
      setSelectedShichenIdx(idx);
      const slot = dailySchedule.slots[idx];
      if (slot) {
        aimAtDirection(
          slot.bestDirection,
          `已切換 ${slot.label} (${slot.range})｜羅盤對準 ${slot.bestDoor}・${slot.bestDirection}`
        );
      }
    },
    [dailySchedule.slots, aimAtDirection]
  );

  const toggleLock = useCallback(() => {
    setIsLocked((prev) => {
      const next = !prev;
      if (next) {
        setLockFlashActive(true);
        window.setTimeout(() => setLockFlashActive(false), 680);
        toast.success(`已鎖定讀數：${Math.round(heading)}° ${facingMountain.dir}（${facingMountain.name}山）`);
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(12);
          } catch {}
        }
      } else {
        toast.info("已解除方位鎖定");
      }
      return next;
    });
  }, [heading, facingMountain.dir, facingMountain.name]);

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
    const fiveDir = fengShui.palaces.find((p) => p.starNumber === 5)?.direction || "正南";
    return [
      { label: `奇門${activeSlot.bestDoor}`, dir: liveQimen.bestDoorDirection, tone: "pill-indigo" },
      { label: "九紫大旺", dir: nineDir, tone: "pill-jade" },
      { label: "八白正財", dir: eightDir, tone: "pill-gold" },
      { label: "五黃避煞", dir: fiveDir, tone: "pill-cinnabar" },
    ];
  }, [fengShui.palaces, liveQimen.bestDoorDirection, activeSlot.bestDoor]);

  const cx = 200;
  const cy = 200;

  const signalHealthLabel =
    sensorMode !== "live"
      ? "模擬轉盤"
      : !tiltState.isLevel
      ? "請放平手機"
      : compassAccuracy !== null && compassAccuracy > 20
      ? `請畫 ∞ (±${compassAccuracy}°)`
      : compassAccuracy !== null
      ? `實景 ±${compassAccuracy}°`
      : "油浸穩流中";

  return (
    <div className="space-y-5">
      {/* Clean Single Top Header & Compact Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif-editorial font-extrabold text-base sm:text-lg">
              {fengShui.targetYear} 實景八卦羅盤
            </h3>
            <span className="text-[11px] px-2 py-0.5 rounded-full pill-indigo font-bold">
              {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
            </span>
            {mounted && isLiveNow && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full pill-jade font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                即時
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
            <span>
              本命 <strong className="tone-cinnabar">{fengShui.kuaName}</strong>（{fengShui.lifeGroup}）
            </span>
            <span>·</span>
            <span>
              流年中宮 <strong className="tone-gold">{fengShui.centerStarName.slice(0, 4)}</strong>
            </span>
            <span>·</span>
            <span>
              流月 <strong className="tone-indigo">{monthlyChart.solarMonthLabel}</strong>（中宮 {monthlyChart.centerStar} 星）
            </span>
          </p>
        </div>

        {/* Clean 4-Action Toolbar (Touch-Friendly >=44px on Mobile) */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2">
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
            className={`col-span-2 sm:col-span-1 min-h-[42px] sm:min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
              sensorMode === "live" ? "pill-jade ring-1 ring-[var(--accent-jade)]/45" : "btn-imperial"
            }`}
          >
            {sensorMode === "live" ? (
              <>
                <LocateFixed className="w-3.5 h-3.5 animate-pulse" />
                實景運行中
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                啟動手機實景羅盤
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleLock}
            className={`min-h-[42px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
              isLocked ? "pill-cinnabar font-bold" : "surface-elevated hover:border-[var(--border-strong)]"
            }`}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            {isLocked ? "已鎖定" : "鎖定"}
          </button>

          <div className="grid grid-cols-2 sm:flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIsLocked(false);
                if (sensorMode === "live") setSensorMode("sim");
                moveToTargetDeg(0);
                toast.info("羅盤已歸北 0°（正北・子山）");
              }}
              className="min-h-[42px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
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
              className="min-h-[42px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
            >
              <HelpCircle className="w-3.5 h-3.5 tone-indigo" />
              圖鑑
            </button>
          </div>
        </div>
      </div>

      {/* Serene Balanced 2-Column Command Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (6 cols): Pure Sculpted Brass Compass Stage */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-3.5 luopan-stage-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-subtle)] relative overflow-hidden">
          {/* Top Stage Row: Layer Switcher + Dual Pointer/Dial Mode Switcher + Spirit-Level */}
          <div className="w-full flex items-center justify-between gap-1.5 flex-wrap z-10">
            <div className="inline-flex p-0.5 rounded-lg surface-card border border-[var(--border-subtle)] text-[11px]">
              {(
                [
                  ["hybrid", "綜合"],
                  ["fengshui", "飛星"],
                  ["qimen", "奇門"],
                ] as const
              ).map(([mode, lbl]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLayerMode(mode)}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-all ${
                    layerMode === mode ? "btn-imperial" : "text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {/* Dual Mode Switcher: 定盤動針 (Animated Pointer) ⇄ 定針動盤 (Traditional Rotating Plate) */}
            <div
              className="inline-flex p-0.5 rounded-lg surface-card border border-[var(--border-subtle)] text-[11px]"
              role="group"
              aria-label="羅盤轉動模式切換"
            >
              <button
                type="button"
                onClick={() => {
                  setRotationMode("needle");
                  toast.info("已切換「定盤動針」：盤面恆正易讀，磁針實時轉向目標方位");
                }}
                className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${
                  rotationMode === "needle" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="盤面固定朝北、紅金磁針自由旋轉追蹤方位"
              >
                <Navigation className="w-3 h-3" />
                動針
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotationMode("dial");
                  toast.info("已切換「定針動盤」：正宗實地轉盤，天池磁針油浸定北");
                }}
                className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${
                  rotationMode === "dial" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
                title="正宗實地立極轉盤，天池磁針同步指北"
              >
                <Compass className="w-3 h-3" />
                動盤
              </button>
            </div>

            {/* Miniature Spirit-Level + Signal Pill */}
            <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full surface-card border border-[var(--border-subtle)]">
              <div
                className={`relative w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                  tiltState.isLevel
                    ? "border-emerald-600/60 bg-emerald-500/10"
                    : "border-amber-600/70 bg-amber-500/15"
                }`}
                title="手機水平儀氣泡"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-transform duration-100 ${
                    tiltState.isLevel ? "bg-emerald-600" : "bg-amber-600"
                  }`}
                  style={{ transform: `translate(${tiltState.x * 0.4}px, ${tiltState.y * 0.4}px)` }}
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

          {/* Interactive 6-Ring Brass Luopan (NEVER unmounted on lock!) */}
          <div
            ref={dialRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full max-w-[332px] sm:max-w-[360px] aspect-square select-none touch-none rounded-full p-2 ${
              lockFlashActive ? "luopan-lock-flash" : ""
            } ${isLocked ? "cursor-not-allowed" : isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            aria-label="互動式天機八卦奇門實景羅盤"
          >
            <div className={`absolute -inset-2 rounded-full pointer-events-none ${auraClass}`} />
            <div className="absolute inset-2 rounded-full overflow-hidden pointer-events-none opacity-55">
              <div className="w-full h-full luopan-radar-sweep" />
            </div>

            {/* Top Floating Sighting Pill */}
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
              <div className="px-3 py-0.5 rounded-full btn-imperial text-[10.5px] font-bold shadow-md whitespace-nowrap">
                {Math.round(heading)}° {facingMountain.dir} · {facingMountain.name}山 · {activeQimenPalace.door}
              </div>
              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[var(--accent-cinnabar)]" />
            </div>

            {/* GPU-Composited Brass Luopan Dial SVG (rotates in 定針動盤 mode, stays upright in 定盤動針 mode) */}
            <svg
              ref={svgDialRef}
              viewBox="0 0 400 400"
              className="w-full h-full relative z-10 luopan-dial-gpu drop-shadow-[0_14px_26px_rgba(36,27,19,0.26)]"
              style={{
                transform:
                  rotationMode === "dial"
                    ? `rotate3d(0, 0, 1, ${-visualDeg.toFixed(2)}deg)`
                    : "rotate3d(0, 0, 1, 0deg)",
                transition:
                  isDragging || isSliding || sensorMode === "live"
                    ? "none"
                    : "transform 580ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <defs>
                <radialGradient id="luopanObsidianV10" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="#2c221a" />
                  <stop offset="68%" stopColor="#1c150f" />
                  <stop offset="100%" stopColor="#120d09" />
                </radialGradient>
                <linearGradient id="luopanBrassBezelV10" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f3db9a" />
                  <stop offset="35%" stopColor="#c4943e" />
                  <stop offset="70%" stopColor="#8a5f1f" />
                  <stop offset="100%" stopColor="#eccf86" />
                </linearGradient>
                <radialGradient id="tianChiPoolV10" cx="50%" cy="40%" r="58%">
                  <stop offset="0%" stopColor="#35281c" />
                  <stop offset="100%" stopColor="#17110c" />
                </radialGradient>
              </defs>

              <circle cx={cx} cy={cy} r={198} fill="url(#luopanBrassBezelV10)" />
              <circle cx={cx} cy={cy} r={192} fill="url(#luopanObsidianV10)" stroke="#d9b263" strokeWidth="1.2" />

              {Array.from({ length: 72 }, (_, idx) => {
                const deg = idx * 5;
                const rad = ((deg - 90) * Math.PI) / 180;
                const isMajor = deg % 45 === 0;
                const isMed = deg % 15 === 0;
                const r1 = isMajor ? 182 : isMed ? 186 : 189;
                return (
                  <line
                    key={`tk-${deg}`}
                    x1={cx + r1 * Math.cos(rad)}
                    y1={cy + r1 * Math.sin(rad)}
                    x2={cx + 192 * Math.cos(rad)}
                    y2={cy + 192 * Math.sin(rad)}
                    stroke={isMajor ? "#f2d694" : "#c49c54"}
                    strokeWidth={isMajor ? 1.8 : isMed ? 1.1 : 0.7}
                    strokeOpacity={isMajor ? 0.95 : 0.6}
                  />
                );
              })}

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

              <circle cx={cx} cy={cy} r={64} fill="url(#tianChiPoolV10)" stroke="url(#luopanBrassBezelV10)" strokeWidth="2.4" />
              <circle cx={cx} cy={cy} r={58} fill="none" stroke="#d9b263" strokeWidth="0.7" strokeOpacity="0.55" />
            </svg>

            {/* Animated GPU-Composited Sculpted Tianchi Magnetic Needle Layer (Moves smoothly in BOTH modes!) */}
            <svg
              ref={needleSvgRef}
              viewBox="0 0 400 400"
              data-needle-mode={rotationMode}
              data-needle-deg={Math.round(rotationMode === "needle" ? visualDeg : -visualDeg)}
              className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none z-20 luopan-dial-gpu"
              style={{
                transform: `rotate3d(0, 0, 1, ${(rotationMode === "needle" ? visualDeg : -visualDeg).toFixed(2)}deg)`,
                transition:
                  isDragging || isSliding || sensorMode === "live"
                    ? "none"
                    : rotationMode === "needle"
                    ? "transform 680ms cubic-bezier(0.22, 1.14, 0.36, 1)"
                    : "transform 760ms cubic-bezier(0.2, 1.18, 0.32, 1)",
              }}
            >
              <defs>
                <linearGradient id="needleCinnabarTip" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef5b4a" />
                  <stop offset="50%" stopColor="#c83a2b" />
                  <stop offset="100%" stopColor="#861d14" />
                </linearGradient>
                <linearGradient id="needleGoldTail" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f9e4ab" />
                  <stop offset="50%" stopColor="#c99a49" />
                  <stop offset="100%" stopColor="#7a551c" />
                </linearGradient>
                <radialGradient id="needleRubyCap" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fff4d0" />
                  <stop offset="45%" stopColor="#e3b659" />
                  <stop offset="100%" stopColor="#7f5417" />
                </radialGradient>
              </defs>

              {rotationMode === "needle" ? (
                /* 定盤動針模式：全盤硃砂金針（紅尖直指朝向24山度數・金尾對準坐山） */
                <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.55))">
                  {/* 貫穿天心紅線（朝向 ↔ 坐山） */}
                  <line x1={cx} y1={16} x2={cx} y2={384} stroke="#d94938" strokeWidth="1.25" strokeOpacity="0.6" strokeDasharray="3 3" />
                  {/* 東西橫向準線 */}
                  <line x1={52} y1={cy} x2={138} y2={cy} stroke="#d9b263" strokeWidth="0.9" strokeOpacity="0.45" strokeDasharray="2 3" />
                  <line x1={262} y1={cy} x2={348} y2={cy} stroke="#d9b263" strokeWidth="0.9" strokeOpacity="0.45" strokeDasharray="2 3" />

                  {/* 朝向硃砂磁針主鋒（指向外環 24 山與刻度） */}
                  <polygon points="200,10 192,158 200,146 208,158" fill="url(#needleCinnabarTip)" stroke="#fff0cf" strokeWidth="0.9" />
                  <line x1={cx} y1={16} x2={cx} y2={145} stroke="#ffd2c9" strokeWidth="0.8" strokeOpacity="0.7" />
                  {/* 外圈準星尖點 */}
                  <circle cx={cx} cy={18} r={2.6} fill="#fff3d2" stroke="#b32a1d" strokeWidth="1" />

                  {/* 坐山泥金平衡尾針 */}
                  <polygon points="200,388 194,244 200,254 206,244" fill="url(#needleGoldTail)" stroke="#2c2015" strokeWidth="0.8" />
                  <circle cx={cx} cy={368} r={5.5} fill="none" stroke="#f2d694" strokeWidth="1.6" />
                  <circle cx={cx} cy={368} r={2} fill="#f2d694" />

                  {/* 天池外緣細金指北針耳 */}
                  <polygon points="200,136 196,144 204,144" fill="#ef5b4a" />
                </g>
              ) : (
                /* 定針動盤模式：天池海底油浸真磁針（紅尖永指磁北子位・金尾指磁南午位，隨轉盤流體擺動定北） */
                <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.7))">
                  {/* 天池海底紅魚線與雙紅點 */}
                  <line x1={cx} y1={126} x2={cx} y2={274} stroke="#e3b659" strokeWidth="1.0" strokeOpacity="0.6" />
                  <circle cx={cx} cy={136} r={3.2} fill="#ef5b4a" stroke="#fff3d2" strokeWidth="0.9" />
                  {/* 北針（加長硃砂紅尖・清晰指向磁北子山） */}
                  <polygon points="200,122 192,196 200,188 208,196" fill="url(#needleCinnabarTip)" stroke="#fff0cf" strokeWidth="0.95" />
                  {/* 南針（泥金尾尖） */}
                  <polygon points="200,278 193,204 200,212 207,204" fill="url(#needleGoldTail)" stroke="#241a10" strokeWidth="0.9" />
                  <circle cx={cx} cy={266} r={3.5} fill="none" stroke="#f2d694" strokeWidth="1.3" />
                  {/* 中心寶石軸帽 */}
                  <circle cx={cx} cy={cy} r={6.5} fill="url(#needleRubyCap)" stroke="#241a10" strokeWidth="1.2" />
                  <circle cx={cx} cy={cy} r={2.2} fill="#fff7dd" />
                </g>
              )}
            </svg>

            {/* Fixed Crosshair (in 動盤 mode) + Always-Upright Center Tianchi Pool Readout */}
            <svg viewBox="0 0 400 400" className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none z-30">
              {rotationMode === "dial" && (
                <>
                  <line x1={cx} y1={14} x2={cx} y2={138} stroke="#c83a2b" strokeWidth="1.7" strokeDasharray="4 3" />
                  <line x1={cx} y1={262} x2={cx} y2={386} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.55" strokeDasharray="3 4" />
                  <line x1={14} y1={cy} x2={138} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.45" strokeDasharray="3 4" />
                  <line x1={262} y1={cy} x2={386} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.45" strokeDasharray="3 4" />
                  <polygon points="200,8 193,22 207,22" fill="#c83a2b" stroke="#fdf2d6" strokeWidth="1.2" />
                </>
              )}
              {/* Subtle translucent inner obsidian disc so center info stays sharp over needle hub */}
              <circle
                cx={cx}
                cy={cy}
                r={rotationMode === "needle" ? 52 : 43}
                fill="#19120c"
                fillOpacity={rotationMode === "needle" ? 0.92 : 0.78}
                stroke="#d9b263"
                strokeWidth="1"
                strokeOpacity="0.65"
              />
              <text x={cx} y={cy - 21} textAnchor="middle" fill="#e9cc84" fontSize="8.5" fontWeight="700">
                {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
              </text>
              <text x={cx} y={cy - 2} textAnchor="middle" fill="#fff4d6" fontSize="13.5" fontWeight="900">
                {layerMode === "qimen" ? activeQimenPalace.door : `${facingMountain.name}山 · ${activePalace.starNumber}星`}
              </text>
              <text x={cx} y={cy + 14} textAnchor="middle" fill="#8be0ba" fontSize="8.6" fontWeight="700">
                {layerMode === "qimen"
                  ? `${activeQimenPalace.deity} · ${activeQimenPalace.star}`
                  : `年${activePalace.starNumber} × 月${activeMonthlyPalace.starNum} · ${activeQimenPalace.door}`}
              </text>
              <text x={cx} y={cy + 28} textAnchor="middle" fill="#c9b48d" fontSize="7.6" fontWeight="600">
                {rotationMode === "needle" ? `坐${sittingMountain.name}向${facingMountain.name} · 動針` : `${fengShui.kuaName} · 動盤`}
              </text>
            </svg>
          </div>

          {/* 8-Direction One-Thumb Snap Bar */}
          <div className="w-full max-w-[360px] grid grid-cols-8 gap-1 z-10">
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
                      : "surface-card/90 text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {sec.shortDir}
                </button>
              );
            })}
          </div>

          {/* Minimal 360° Fine-Tune Slider (1:1 Zero-Lag Instant Scrubbing) */}
          <div className="w-full max-w-[360px] z-10 pt-0.5 space-y-2">
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={Math.round(heading)}
              disabled={isLocked}
              onPointerDown={() => setIsSliding(true)}
              onPointerUp={() => setIsSliding(false)}
              onPointerCancel={() => setIsSliding(false)}
              onTouchStart={() => setIsSliding(true)}
              onTouchEnd={() => setIsSliding(false)}
              onBlur={() => setIsSliding(false)}
              onChange={(e) => {
                if (isLocked) return;
                if (sensorMode === "live") setSensorMode("sim");
                moveToTargetDeg(Number(e.target.value), true);
              }}
              aria-label="精調羅盤方位角度"
              className="luopan-slider disabled:opacity-45 cursor-pointer"
            />
            {/* Real-Time Telemetry Ribbon: 分金兼度 × 下元九運格局 × 年月雙星 */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap text-[10.5px]">
              <span
                className={`tag-slip ${
                  degreePrecision.tone === "jade"
                    ? "pill-jade"
                    : degreePrecision.tone === "cinnabar"
                    ? "pill-cinnabar"
                    : "pill-gold"
                }`}
              >
                分金：{degreePrecision.status}
              </span>
              <span className="tag-metric">
                九運·{period9Mountain.period9Pattern.split("（")[0]}
              </span>
              <span
                className={`tag-slip ${
                  activeStarCombo.tier === "大吉疊旺"
                    ? "pill-jade"
                    : activeStarCombo.tier === "煞疊須化"
                    ? "pill-cinnabar"
                    : "pill-gold"
                }`}
              >
                年{activePalace.starNumber}×月{activeMonthlyPalace.starNum}·{activeStarCombo.tier.slice(0, 2)}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (6 cols): Clean Unified 4-Tab Real-Time Insight Deck */}
        <div className="lg:col-span-6 space-y-4">
          {/* 4-Tab Insight Switcher */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11.5px]">
            <button
              type="button"
              onClick={() => setInsightTab("detail")}
              className={`min-h-[38px] rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                insightTab === "detail" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">方位解析</span>
            </button>
            <button
              type="button"
              onClick={() => setInsightTab("rooms")}
              className={`min-h-[38px] rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                insightTab === "rooms" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">陽宅六域</span>
            </button>
            <button
              type="button"
              onClick={() => setInsightTab("schedule")}
              className={`min-h-[38px] rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                insightTab === "schedule" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">12時辰</span>
            </button>
            <button
              type="button"
              onClick={() => setInsightTab("grid")}
              className={`min-h-[38px] rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                insightTab === "grid" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">九宮全盤</span>
            </button>
          </div>

          {/* INSIGHT TAB 1: Rich Real-Time Direction Readout (九運24山 × 年月雙星 × 奇門 × 八宅) */}
          {insightTab === "detail" && (
            <div className="space-y-3.5 animate-tab-enter">
              {/* Primary Verdict Card */}
              <div
                className={`rounded-2xl p-4 border space-y-3 ${
                  isWarning
                    ? "bg-[var(--accent-cinnabar)]/7 border-[var(--accent-cinnabar)]/40"
                    : isTopAuspicious
                    ? "bg-[var(--accent-jade)]/7 border-[var(--accent-jade)]/40"
                    : "surface-elevated border-[var(--border-subtle)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                      <span>
                        坐【{sittingMountain.name}山・{sittingMountain.dir}】向【{facingMountain.name}山・{facingMountain.dir}】
                      </span>
                      <span className="tag-metric">{Math.round(heading)}° · {facingMountain.yuanLong}</span>
                    </div>
                    <div className="font-serif-editorial font-extrabold text-lg tone-cinnabar">
                      {activeQimenPalace.door}（{activeQimenPalace.deity}）× {activePalace.starName.slice(0, 4)}・{activeMonthlyPalace.shortName}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`tag-verdict ${
                        isWarning ? "pill-cinnabar" : isTopAuspicious ? "pill-jade" : "pill-gold"
                      }`}
                    >
                      {isWarning ? <ShieldAlert className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      {isWarning ? "煞方宜靜" : activePalace.personalMatch.split("（")[0]}
                    </span>
                  </div>
                </div>

                {/* Live Annual × Monthly Dual Flying Star Combo */}
                <div className="rounded-xl p-3 surface-card space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <strong className="text-[11.5px] tone-gold">
                      流年 {activePalace.starNumber} 星 × {monthlyChart.solarMonthLabel} {activeMonthlyPalace.starNum} 星 · {activeStarCombo.title}
                    </strong>
                    <span
                      className={`tag-slip ${
                        activeStarCombo.tier === "大吉疊旺"
                          ? "pill-jade"
                          : activeStarCombo.tier === "煞疊須化"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {activeStarCombo.tier}
                    </span>
                  </div>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{activeStarCombo.plainAdvice}</p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    化解催旺：{activeStarCombo.remedy}
                  </p>
                </div>

                {/* Period-9 24-Mountain + 分金兼度 Precision */}
                <div className="rounded-xl p-3 surface-card space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <strong className="text-[11.5px] tone-cinnabar">
                      下元九運・{facingMountain.name}山（{period9Mountain.period9Pattern}）
                    </strong>
                    <span
                      className={`tag-slip ${
                        degreePrecision.tone === "jade"
                          ? "pill-jade"
                          : degreePrecision.tone === "cinnabar"
                          ? "pill-cinnabar"
                          : "pill-gold"
                      }`}
                    >
                      {degreePrecision.status}（{degreePrecision.offsetFromCenter > 0 ? `+${degreePrecision.offsetFromCenter}` : degreePrecision.offsetFromCenter}°）
                    </span>
                  </div>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{period9Mountain.spatialFocus}</p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {degreePrecision.actionTip}
                  </p>
                </div>

                {/* Live Qimen + 81-Pattern Preview */}
                <div className="rounded-xl p-3 surface-card space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                    <strong className="tone-indigo">
                      此時奇門（{activeSlot.label} · {activeSlot.hourGanZhi}時）
                    </strong>
                    <span className="tag-metric">
                      {activeQimenPalace.star} · {activeQimenPalace.heavenStem}/{activeQimenPalace.earthStem} · {activeQimenPalace.score}分
                    </span>
                  </div>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{activeQimenPalace.plainAction}</p>
                  {activeQimenPattern81 && (
                    <p className="text-[11px] text-[var(--text-muted)] pt-0.5">
                      奇門剋應：<strong className="text-[var(--text-main)]">{activeQimenPattern81.patternName}</strong> — {activeQimenPattern81.modernDecision}
                    </p>
                  )}
                </div>

                {/* Space Feng Shui + BaZhai Personal Match */}
                <div className="editorial-callout text-xs space-y-1">
                  <strong className="text-[11px] tone-gold block">
                    本命 {fengShui.kuaName}（{fengShui.lifeGroup}）× 空間調候
                  </strong>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{activePalace.personalNote}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    實務化解：{activePalace.remedy}
                  </p>
                </div>
              </div>

              {/* Clean 4 Key Target Quick-Aim Chips */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[var(--text-muted)]">一鍵對準關鍵方位</div>
                <div className="grid grid-cols-2 gap-2">
                  {quickTargets.map((qt) => {
                    const isAimed = facingMountain.dir === qt.dir;
                    return (
                      <button
                        key={qt.label}
                        type="button"
                        onClick={() => aimAtDirection(qt.dir, `羅盤已對準 ${qt.label}（${qt.dir}）`)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs transition-all cursor-pointer border active:scale-[0.98] flex items-center justify-between gap-2 ${
                          isAimed
                            ? `${qt.tone} border-current`
                            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="font-bold">{qt.label}</span>
                        <span className="font-mono text-[11px] opacity-85">{qt.dir}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quiet Personal 4 Auspicious Directions Row */}
              <div className="flex items-center justify-between gap-2 flex-wrap pt-1 text-[11px]">
                <span className="text-[var(--text-muted)] font-semibold">本命 {fengShui.kuaName} 四吉方：</span>
                <div className="flex flex-wrap gap-1.5">
                  {fengShui.bestDirections.map((bd) => (
                    <button
                      key={bd.direction}
                      type="button"
                      onClick={() => aimAtDirection(bd.direction as FengShuiAnnualPalace["direction"])}
                      className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-all ${
                        facingMountain.dir === bd.direction ? "btn-imperial" : "pill-gold"
                      }`}
                    >
                      {bd.direction}·{bd.label.slice(0, 2)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* INSIGHT TAB 2 (NEW): 陽宅六域即時佈局指南 */}
          {insightTab === "rooms" && (
            <div className="space-y-3 animate-tab-enter">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                <div className="text-[var(--text-muted)]">
                  整合本命 <strong className="tone-cinnabar">{fengShui.kuaName}</strong> × {fengShui.targetYear} 流年飛星 × {monthlyChart.solarMonthLabel}
                </div>
                <span className="tag-metric">點擊方位即轉針定位</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[540px] overflow-y-auto pr-0.5">
                {sixRoomGuide.map((room) => {
                  const isAimed = facingMountain.dir === room.recommendedDir;
                  const statusTone =
                    room.status === "優先催旺"
                      ? "pill-jade"
                      : room.status === "重點避煞"
                      ? "pill-cinnabar"
                      : "pill-gold";
                  return (
                    <div
                      key={room.id}
                      className={`rounded-xl p-3.5 border space-y-2 transition-all ${
                        isAimed
                          ? "surface-card border-[var(--accent-cinnabar)] ring-1 ring-[var(--accent-cinnabar)]/25"
                          : "surface-elevated border-[var(--border-subtle)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-serif-editorial font-extrabold text-sm text-[var(--text-main)] whitespace-nowrap">
                            {room.roomName}
                          </span>
                          <span className={`tag-slip whitespace-nowrap shrink-0 ${statusTone}`}>{room.status}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            aimAtDirection(room.recommendedDir, `羅盤已轉向【${room.roomName}】建議方：${room.recommendedDir}`)
                          }
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                            isAimed ? "btn-imperial" : "pill-indigo hover:opacity-90"
                          }`}
                        >
                          對準{room.recommendedDir}
                        </button>
                      </div>

                      <div className="text-xs font-bold tone-gold">{room.verdict}</div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">{room.actionSteps}</p>
                      <div className="text-[10.5px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]/70 flex items-center justify-between gap-2 flex-wrap">
                        <span>材質：{room.materialPalette}</span>
                        <span className="tone-cinnabar font-semibold shrink-0">避：{room.avoidDir}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INSIGHT TAB 2: Clean Daily 12-Shichen Schedule */}
          {insightTab === "schedule" && (
            <div className="space-y-3 animate-tab-enter">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                <div className="text-[var(--text-muted)]">
                  {dailySchedule.dateStr} · {dailySchedule.lunarStr} · {dailySchedule.dayGanZhi}日（{dailySchedule.jianChu}）
                </div>
                {!isLiveNow && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedShichenIdx(null);
                      const cur = dailySchedule.slots[dailySchedule.currentShichenIndex];
                      if (cur) aimAtDirection(cur.bestDirection, `已回到當下即時（${cur.label}）`);
                    }}
                    className="px-2.5 py-1 rounded-lg pill-cinnabar text-[11px] font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Clock className="w-3 h-3" />
                    回到當下
                  </button>
                )}
              </div>

              {/* Active Shichen Advice */}
              <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="tone-cinnabar">
                    {activeSlot.label} {activeSlot.range} · {activeSlot.hourGanZhi}時
                  </strong>
                  <span className="pill-jade px-2 py-0.2 rounded-full text-[10.5px] font-bold">
                    {activeSlot.score}分 · {activeSlot.yellowBlackGod}
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">{activeSlot.plainTip}</p>
              </div>

              {/* Clean 12-Shichen 3x4 Compact Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-0.5">
                {dailySchedule.slots.map((slot) => {
                  const isSelected = activeShichenIdx === slot.index;
                  return (
                    <button
                      key={slot.index}
                      type="button"
                      onClick={() => handleSelectShichen(slot.index)}
                      className={`text-left rounded-xl p-2.5 border transition-all cursor-pointer active:scale-[0.97] space-y-0.5 ${
                        isSelected
                          ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20"
                          : slot.isCurrent
                          ? "surface-card border-[var(--accent-jade)]/60"
                          : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-serif-editorial font-extrabold text-xs flex items-center gap-1">
                          {slot.isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                          {slot.label}
                        </span>
                        <span
                          className={`text-[9.5px] font-mono font-bold px-1.5 rounded ${
                            slot.score >= 82 ? "pill-jade" : slot.score >= 68 ? "pill-gold" : "text-[var(--text-muted)]"
                          }`}
                        >
                          {slot.score}分
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">{slot.range}</div>
                      <div className="text-[10.5px] font-bold tone-cinnabar flex items-center justify-between">
                        <span>{slot.bestDoor}·{slot.bestDirection}</span>
                        <span className={`text-[9.5px] font-normal ${slot.isYellowRoad ? "tone-jade" : "text-[var(--text-muted)]"}`}>
                          {slot.yellowBlackGod}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* INSIGHT TAB 3: Synchronized 3x3 Qimen ⇄ Lo Shu Grid */}
          {insightTab === "grid" && (
            <div className="space-y-3 animate-tab-enter">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex p-0.5 rounded-lg surface-elevated border border-[var(--border-subtle)] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setGridMode("qimen")}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                      gridMode === "qimen" ? "btn-imperial" : "text-[var(--text-muted)]"
                    }`}
                  >
                    即時奇門九宮
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridMode("loshu")}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                      gridMode === "loshu" ? "btn-imperial" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {fengShui.targetYear} 流年飛星
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridMode("monthly")}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                      gridMode === "monthly" ? "btn-imperial" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {monthlyChart.solarMonthLabel.slice(0, 2)} 雙星交會
                  </button>
                </div>
                <span className="text-[10.5px] text-[var(--text-muted)]">點擊任一宮聯動羅盤</span>
              </div>

              {gridMode === "qimen" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {liveQimen.palaces.map((qp) => {
                      const isSelected = facingMountain.dir === qp.direction;
                      const pat81 = lookupQimen81Pattern(qp.heavenStem, qp.earthStem);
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
                          onClick={() => aimAtDirection(qp.direction, `已對準奇門 ${qp.direction}・${qp.door}`)}
                          className={`text-left rounded-xl p-2.5 transition-all cursor-pointer border active:scale-[0.97] space-y-1 ${
                            isSelected
                              ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20"
                              : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold tone-indigo">{qp.deity}</span>
                            <span className="text-[var(--text-muted)]">
                              {qp.direction}
                              {qp.isHorse ? " 馬" : ""}
                              {qp.isVoid ? "○" : ""}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-serif-editorial font-extrabold text-xs sm:text-sm tone-cinnabar">
                              {qp.door}
                            </span>
                            <span className="font-mono text-[10px] font-bold">
                              {qp.heavenStem}/{qp.earthStem}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] text-[var(--text-muted)] truncate">{qp.star}</span>
                            <span className={`text-[9.5px] px-1.5 rounded-full font-bold shrink-0 ${badgeClass}`}>
                              {qp.isZhiShi ? "值使" : qp.rating.slice(0, 2)}
                            </span>
                          </div>
                          {pat81 && (
                            <div
                              className={`text-[9.5px] font-bold truncate pt-0.5 border-t border-[var(--border-subtle)]/60 ${
                                pat81.tier === "大吉格"
                                  ? "tone-jade"
                                  : pat81.tier === "中吉格"
                                  ? "tone-gold"
                                  : pat81.tier === "凶格警戒"
                                  ? "tone-cinnabar"
                                  : "text-[var(--text-muted)]"
                              }`}
                            >
                              {pat81.patternName.split("・")[0]}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Palace 《奇門遁甲統宗》 81-Pattern Classical Verse Card */}
                  {(() => {
                    const activeQp =
                      liveQimen.palaces.find((p) => p.direction === facingMountain.dir) ||
                      liveQimen.byDirection[liveQimen.bestDoorDirection] ||
                      liveQimen.palaces[0];
                    const activePat = activeQp
                      ? lookupQimen81Pattern(activeQp.heavenStem, activeQp.earthStem)
                      : null;
                    if (!activeQp || !activePat) return null;
                    return (
                      <div className="antique-frame rounded-xl p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-serif-editorial font-extrabold tone-gold">
                            《奇門遁甲統宗》81 剋應格 · {activeQp.direction}宮（天盤{activeQp.heavenStem}＋地盤{activeQp.earthStem}）
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              activePat.tier === "大吉格"
                                ? "pill-jade"
                                : activePat.tier === "中吉格"
                                ? "pill-gold"
                                : activePat.tier === "凶格警戒"
                                ? "pill-cinnabar"
                                : "pill-indigo"
                            }`}
                          >
                            {activePat.patternName} · {activePat.tier}
                          </span>
                        </div>
                        <blockquote className="font-serif-editorial italic text-[11.5px] px-2.5 py-1.5 rounded-lg surface-elevated border-l-2 border-[var(--accent-gold)] text-[var(--text-main)]">
                          「{activePat.classicalVerse}」
                        </blockquote>
                        <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                          <strong className="tone-jade">▸ 現代運籌決策：</strong>
                          {activePat.modernDecision}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              ) : gridMode === "loshu" ? (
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
                        onClick={() => aimAtDirection(p.direction, `已對準 ${p.direction}・${p.starName}`)}
                        className={`text-left rounded-xl p-2.5 transition-all cursor-pointer border active:scale-[0.97] space-y-1 ${
                          isSelected
                            ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20"
                            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-serif-editorial font-extrabold">{p.direction}</span>
                          <span className={`text-[9.5px] px-1.5 rounded-full font-bold ${naturePill}`}>
                            {p.starNumber}星
                          </span>
                        </div>
                        <div className="text-xs font-bold tone-gold truncate">{p.starName.slice(0, 4)}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          {p.personalMatch.split("（")[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {fengShui.palaces.map((p) => {
                    const mp = monthlyChart.byDirection[p.direction] || monthlyChart.palaces[0];
                    const combo = evaluateAnnualMonthlyCombo(p.starNumber, mp.starNum);
                    const isSelected = facingMountain.dir === p.direction;
                    const comboPill =
                      combo.tier === "大吉疊旺"
                        ? "pill-jade"
                        : combo.tier === "煞疊須化"
                        ? "pill-cinnabar"
                        : combo.tier === "中吉順遂"
                        ? "pill-gold"
                        : "pill-indigo";
                    return (
                      <button
                        key={p.direction}
                        type="button"
                        onClick={() =>
                          aimAtDirection(p.direction, `已對準 ${p.direction}・年${p.starNumber}×月${mp.starNum}（${combo.title}）`)
                        }
                        className={`text-left rounded-xl p-2.5 transition-all cursor-pointer border active:scale-[0.97] space-y-1 ${
                          isSelected
                            ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20"
                            : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-serif-editorial font-extrabold">{p.direction}</span>
                          <span className={`text-[9.5px] px-1.5 rounded-full font-bold ${comboPill}`}>
                            {p.starNumber}×{mp.starNum}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold tone-gold truncate">{combo.title.split("・")[0]}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          月飛 {mp.shortName} · {combo.tier.slice(0, 2)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Accessible Radix UI Dialog for Mobile Compass Launch & 6-Ring Guide */}
      <AppDialog
        open={showCompassModal}
        onOpenChange={setShowCompassModal}
        title="實景手機羅盤 × 六層圖鑑"
        description="油浸穩流磁力計・內建氣泡水平儀・自動校正螢幕方向"
        icon={<Compass className="w-4 h-4" />}
      >
        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setModalTab("sensor")}
              className={`min-h-[38px] rounded-xl font-bold cursor-pointer transition-all ${
                modalTab === "sensor" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                實景感測步驟
              </span>
            </button>
            <button
              type="button"
              onClick={() => setModalTab("guide")}
              className={`min-h-[38px] rounded-xl font-bold cursor-pointer transition-all ${
                modalTab === "guide" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                六層羅盤圖鑑
              </span>
            </button>
          </div>

          {modalTab === "sensor" ? (
            <div className="space-y-3">
              {[
                {
                  step: "①",
                  title: "水平持握手機・讓氣泡居綠圈中央",
                  desc: "螢幕朝上平放掌心並觀察羅盤右上角水平儀氣泡，避開磁吸支架與金屬桌面。",
                },
                {
                  step: "②",
                  title: "空中輕畫 ∞ 字型 2 次校準",
                  desc: "啟動後若精度超過 ±20°，持手機緩慢畫兩次「8」字，油浸濾波即穩在 ±5° 內。",
                },
                {
                  step: "③",
                  title: "頂端紅線對準目標後點擊「鎖定」",
                  desc: "紅線所指即為向山與即時奇門門神；鎖定後可安心細讀化解與談判建議。",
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
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={requestMobileCompass}
                  className="flex-1 min-h-[44px] px-4 rounded-xl btn-imperial font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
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
                  className="min-h-[44px] px-4 rounded-xl surface-elevated font-semibold cursor-pointer active:scale-[0.98]"
                >
                  改用模擬轉盤
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {[
                { ring: "第一層・360° 黃銅刻度", desc: "標準磁北度數，精準鎖定建築大門與辦公桌夾角。" },
                { ring: "第二層・二十四山（每山 15°）", desc: "細分 24 山向與三元龍（地元／天元／人元）定精細坐向。" },
                { ring: "第三層・後天八卦與吉凶色塊", desc: "翡翠＝雙吉疊旺／奇門三吉門、泥金＝旺星、硃砂＝五黃／二黑避煞。" },
                { ring: "第四層・玄空流年九宮飛星", desc: `${fengShui.targetYear} 年流年飛星（九紫喜慶、八白正財、四綠文昌、五黃避煞）。` },
                { ring: "第五層・即時時家奇門遁甲", desc: `隨所選時辰（${activeSlot.label}・${liveQimen.dunType}${liveQimen.juNumber}局）動態排布八門八神九星。` },
                { ring: "第六層（天池）・紅線天心十道", desc: `中央恆正顯示中宮星（${fengShui.centerStarName}）與本命卦（${fengShui.kuaName}）。` },
              ].map((r) => (
                <div
                  key={r.ring}
                  className="surface-elevated rounded-xl p-3 space-y-0.5 border border-[var(--border-subtle)]"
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
                className="w-full min-h-[44px] rounded-xl btn-imperial font-bold cursor-pointer active:scale-[0.98]"
              >
                我明白了，返回操作羅盤
              </button>
            </div>
          )}
        </div>
      </AppDialog>
    </div>
  );
}

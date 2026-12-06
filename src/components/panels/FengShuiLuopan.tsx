"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  evaluateLuopanMasterVerdict,
  type Direction8,
} from "@/lib/data/fengShuiXuanKongDB";
import { AppDialog } from "@/components/common/AppDialog";
import {
  ArrowUp,
  Ban,
  BedDouble,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Grid3X3,
  HelpCircle,
  Home,
  LocateFixed,
  Lock,
  Maximize2,
  Navigation,
  Pause,
  Play,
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

const CARDINAL_BEZEL_MARKS = [
  { deg: 0, label: "北", sub: "0°" },
  { deg: 90, label: "東", sub: "90°" },
  { deg: 180, label: "南", sub: "180°" },
  { deg: 270, label: "西", sub: "270°" },
] as const;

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

type SensorMode = "initializing" | "needs_permission" | "sim" | "requesting" | "live" | "denied" | "unsupported";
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
  const [sensorMode, setSensorMode] = useState<SensorMode>("initializing");
  const [hasLiveSignal, setHasLiveSignal] = useState(false);
  const autoStartRef = useRef(true);
  const [compassAccuracy, setCompassAccuracy] = useState<number | null>(null);
  const [tiltState, setTiltState] = useState<{ x: number; y: number; isLevel: boolean }>({
    x: 0,
    y: 0,
    isLevel: true,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockFlashActive, setLockFlashActive] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [layerMode, setLayerMode] = useState<LuopanLayerMode>("hybrid");
  const [rotationMode, setRotationMode] = useState<RotationMode>("needle");
  const [insightTab, setInsightTab] = useState<InsightTab>("detail");
  const [gridMode, setGridMode] = useState<GridMode>("qimen");
  const [showCompassModal, setShowCompassModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [isStageVisible, setIsStageVisible] = useState(true);
  const [hudPulseKey, setHudPulseKey] = useState(0);
  const [turnPopoverVisible, setTurnPopoverVisible] = useState(false);
  const hasMountedDirRef = useRef(false);
  const turnPopoverTimerRef = useRef<number | null>(null);
  const [modalTab, setModalTab] = useState<"sensor" | "guide">("sensor");
  const [mounted, setMounted] = useState(false);

  const [nowDate, setNowDate] = useState<Date>(SSR_FALLBACK_DATE);
  const [selectedShichenIdx, setSelectedShichenIdx] = useState<number | null>(null);

  const stageSectionRef = useRef<HTMLDivElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const svgDialRef = useRef<SVGSVGElement | null>(null);
  const needleSvgRef = useRef<SVGSVGElement | null>(null);
  const rotationModeRef = useRef<RotationMode>("needle");
  const motionEnabledRef = useRef<boolean>(true);
  const isDraggingRef = useRef<boolean>(false);
  const isLockedRef = useRef<boolean>(false);

  // Harmonic oil-damped spring state for lifelike magnetic needle physics (60/120fps)
  const springRef = useRef<{
    pos: number;
    target: number;
    vel: number;
    rafId: number;
    lastTs: number;
    active: boolean;
  }>({
    pos: initialDeg,
    target: initialDeg,
    vel: 0,
    rafId: 0,
    lastTs: 0,
    active: false,
  });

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

  /**
   * Direct GPU transform helper — drives BOTH the sculpted brass dial & oil-immersed Tianchi needle at 60/120fps.
   * Zero CSS transition fights: physics rAF loop handles spring overshoot & settle directly!
   */
  const applyTransformsDirect = useCallback((deg: number, modeOverride?: RotationMode) => {
    const mode = modeOverride ?? rotationModeRef.current;
    const svg = svgDialRef.current;
    const needle = needleSvgRef.current;

    if (svg) {
      svg.style.transition = "none";
      svg.style.transform =
        mode === "dial" ? `rotate3d(0, 0, 1, ${-deg.toFixed(3)}deg)` : "rotate3d(0, 0, 1, 0deg)";
    }
    if (needle) {
      needle.style.transition = "none";
      const needleDeg = mode === "needle" ? deg : -deg;
      needle.style.transform = `rotate3d(0, 0, 1, ${needleDeg.toFixed(3)}deg)`;
    }
  }, []);

  const stopSpring = useCallback(() => {
    const sp = springRef.current;
    if (sp.rafId) {
      window.cancelAnimationFrame(sp.rafId);
      sp.rafId = 0;
    }
    sp.active = false;
    sp.vel = 0;
  }, []);

  const animateSpringTo = useCallback(
    (targetVisualDeg: number) => {
      const sp = springRef.current;
      sp.target = targetVisualDeg;
      sp.lastTs = 0;

      if (!motionEnabledRef.current) {
        stopSpring();
        sp.pos = targetVisualDeg;
        visualDegRef.current = targetVisualDeg;
        applyTransformsDirect(targetVisualDeg);
        setVisualDeg(targetVisualDeg);
        setHeading(normDeg(targetVisualDeg));
        return;
      }

      if (sp.active) return;
      sp.active = true;

      let lastCommittedInt = Math.round(normDeg(sp.pos));

      const stepFrame = (nowTs: number) => {
        const dt = sp.lastTs ? Math.min(0.04, Math.max(0.004, (nowTs - sp.lastTs) / 1000)) : 0.016;
        sp.lastTs = nowTs;

        // Underdamped oil-compass harmonic spring (natural slight magnetic overshoot & velvety settle)
        const stiffness = 112;
        const damping = 13.8;
        const displacement = sp.pos - sp.target;
        const force = -stiffness * displacement - damping * sp.vel;
        sp.vel += force * dt;
        sp.pos += sp.vel * dt;

        visualDegRef.current = sp.pos;
        applyTransformsDirect(sp.pos);

        const nextNorm = normDeg(sp.pos);
        const nextInt = Math.round(nextNorm) % 360;
        if (nextInt !== lastCommittedInt) {
          lastCommittedInt = nextInt;
          setVisualDeg(sp.pos);
          setHeading(nextNorm);
        }

        if (Math.abs(sp.pos - sp.target) < 0.06 && Math.abs(sp.vel) < 0.15) {
          sp.pos = sp.target;
          sp.vel = 0;
          sp.active = false;
          sp.rafId = 0;
          visualDegRef.current = sp.target;
          applyTransformsDirect(sp.target);
          setVisualDeg(sp.target);
          setHeading(normDeg(sp.target));
          return;
        }

        sp.rafId = window.requestAnimationFrame(stepFrame);
      };

      sp.rafId = window.requestAnimationFrame(stepFrame);
    },
    [applyTransformsDirect, stopSpring]
  );

  // Subtle ambient oil-float micro-oscillation when idle in sim mode (gives authentic living magnetic needle feel)
  useEffect(() => {
    motionEnabledRef.current = motionEnabled;
    if (!mounted || !motionEnabled || sensorMode === "live" || isLocked) return;

    let rafId = 0;
    const startTs = performance.now();
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const breathe = (now: number) => {
      if (!springRef.current.active && !isDraggingRef.current && !isLockedRef.current) {
        const t = (now - startTs) / 1000;
        // Organic dual-harmonic subtle magnetic drift (±0.85°)
        const microOffset = Math.sin(t * 1.45) * 0.58 + Math.sin(t * 2.7 + 1.1) * 0.27;
        const base = visualDegRef.current;
        const needle = needleSvgRef.current;
        if (needle) {
          const mode = rotationModeRef.current;
          const deg = (mode === "needle" ? base : -base) + microOffset;
          needle.style.transform = `rotate3d(0, 0, 1, ${deg.toFixed(3)}deg)`;
        }
      }
      rafId = window.requestAnimationFrame(breathe);
    };
    rafId = window.requestAnimationFrame(breathe);
    return () => window.cancelAnimationFrame(rafId);
  }, [mounted, motionEnabled, sensorMode, isLocked]);

  useEffect(() => {
    return () => stopSpring();
  }, [stopSpring]);

  useEffect(() => {
    rotationModeRef.current = rotationMode;
    applyTransformsDirect(visualDegRef.current, rotationMode);
  }, [rotationMode, applyTransformsDirect]);

  const moveToTargetDeg = useCallback(
    (targetRawDeg: number, instant = false) => {
      const nextNorm = normDeg(targetRawDeg);
      const basePos = springRef.current.active ? springRef.current.pos : visualDegRef.current;
      const delta = shortestDeltaDeg(normDeg(basePos), nextNorm);
      const nextVisual = basePos + delta;

      if (instant) {
        stopSpring();
        springRef.current.pos = nextVisual;
        springRef.current.target = nextVisual;
        visualDegRef.current = nextVisual;
        applyTransformsDirect(nextVisual);
        setVisualDeg(nextVisual);
        setHeading(nextNorm);
      } else {
        animateSpringTo(nextVisual);
      }
    },
    [animateSpringTo, applyTransformsDirect, stopSpring]
  );

  useEffect(() => {
    setMounted(true);
    setNowDate(new Date());
    const timer = window.setInterval(() => setNowDate(new Date()), 60_000);

    // Default-on mobile compass auto-activation:
    // - Android / direct DeviceOrientation mobile browsers start live sensing immediately on mount.
    // - iOS/iPadOS 13+ Safari surfaces a 1-tap inline permission banner (WebKit requires user gesture).
    // - Desktop browsers without mobile magnetometer fall back silently to interactive simulation mode.
    if (typeof window !== "undefined") {
      const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
      const isTouchMobile =
        /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
        (typeof navigator !== "undefined" &&
          navigator.maxTouchPoints > 0 &&
          Boolean(window.matchMedia?.("(pointer: coarse)").matches));

      if (!isTouchMobile || !("DeviceOrientationEvent" in window)) {
        autoStartRef.current = false;
        setSensorMode("unsupported");
      } else {
        const DOE = window.DeviceOrientationEvent as unknown as DeviceOrientationConstructorWithPermission;
        if (typeof DOE.requestPermission === "function") {
          autoStartRef.current = false;
          setSensorMode("needs_permission");
        } else {
          autoStartRef.current = true;
          setSensorMode("live");
        }
      }
    }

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

  // Real-time magnetometer sensor loop
  useEffect(() => {
    if (sensorMode !== "live") {
      setHasLiveSignal(false);
      return;
    }
    stopSpring();
    let receivedAnyReading = false;
    let rafId = 0;
    let lastFrameTs = 0;
    let lastCommittedIntDeg = Math.round(normDeg(visualDegRef.current));
    let lastTiltCommitTs = 0;
    sensorRingRef.current = [];

    const circularMedianDeg = (samples: number[]): number => {
      if (samples.length === 0) return 0;
      if (samples.length <= 2) return samples[samples.length - 1];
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
        if (typeof e.webkitCompassAccuracy === "number" && e.webkitCompassAccuracy < 0) return;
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
      if (!receivedAnyReading) {
        receivedAnyReading = true;
        autoStartRef.current = false;
        setHasLiveSignal(true);
      }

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
        if (absDelta >= 0.6) {
          const stiffness = absDelta < 5 ? 5.5 : absDelta < 25 ? 9.5 : 14.5;
          const factor = 1 - Math.exp(-stiffness * dtSec);
          visualDegRef.current += delta * factor;
          springRef.current.pos = visualDegRef.current;
          springRef.current.target = visualDegRef.current;
          applyTransformsDirect(visualDegRef.current);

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
        const wasAutoStart = autoStartRef.current;
        autoStartRef.current = false;
        setSensorMode("unsupported");
        if (!wasAutoStart) {
          toast.info("未偵測到手機磁力計（常見於桌機瀏覽器），已維持互動模擬轉盤");
        }
      }
    }, 1800);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(evtName, handleOrientation, true);
    };
  }, [sensorMode, applyTransformsDirect, stopSpring]);

  const requestMobileCompass = useCallback(async () => {
    if (typeof window === "undefined") return;
    setIsLocked(false);
    autoStartRef.current = false;

    if (sensorMode === "live") {
      setSensorMode("sim");
      setShowCompassModal(false);
      toast.info("已暫停實景感測，切回手動互動轉盤");
      return;
    }

    if (!("DeviceOrientationEvent" in window)) {
      setSensorMode("unsupported");
      toast.warning("此裝置無磁力計感測器，請直接使用互動模擬轉盤或改用手機開啟");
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
          toast.success("手機實景磁力計已連線！平握手機轉身即可實時測向");
        } else {
          setSensorMode("denied");
          toast.error("未授予方向感測器權限，可隨時於 Safari 設定重新允許");
        }
      } else {
        setSensorMode("live");
        setShowCompassModal(false);
        toast.success("已啟動油浸穩流磁力計，平握手機即可實時測向");
      }
    } catch {
      setSensorMode("denied");
      toast.warning("需於手機 HTTPS 環境授權感測器，已暫切互動模擬轉盤");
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

    if (!sess.startedDragging) {
      const dist = Math.hypot(e.clientX - sess.startX, e.clientY - sess.startY);
      if (dist < 4) return;
      sess.startedDragging = true;
      isDraggingRef.current = true;
      stopSpring();
      if (sensorMode === "live") setSensorMode("sim");
      setIsDragging(true);
    }

    const cur = getPointerAngle(e.clientX, e.clientY);
    const step = shortestDeltaDeg(sess.lastAngle, cur);
    sess.lastAngle = cur;
    visualDegRef.current += rotationModeRef.current === "needle" ? step : -step;
    springRef.current.pos = visualDegRef.current;
    springRef.current.target = visualDegRef.current;
    applyTransformsDirect(visualDegRef.current);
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
      isDraggingRef.current = false;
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
          `已切換 ${slot.label} (${slot.range})｜羅盤轉向 ${slot.bestDoor}・${slot.bestDirection}`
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
      } else {
        toast.info("已解除方位鎖定");
      }
      return next;
    });
  }, [heading, facingMountain.dir, facingMountain.name]);

  // Practical 4-Scenario Goal Cards (immediately answers "What do I use the Luopan for right now?")
  const scenarioCards = useMemo(() => {
    const nineDir = fengShui.palaces.find((p) => p.starNumber === 9)?.direction || "東南";
    const fiveDir = fengShui.palaces.find((p) => p.starNumber === 5)?.direction || "正南";
    const twoDir = fengShui.palaces.find((p) => p.starNumber === 2)?.direction || "西北";
    // Pick best sleeping/personal direction that avoids 5-Yellow and 2-Black
    const sleepChoice =
      fengShui.bestDirections.find((b) => b.direction !== fiveDir && b.direction !== twoDir) ||
      fengShui.bestDirections[0];
    const sleepDir = (sleepChoice?.direction || "西南") as FengShuiAnnualPalace["direction"];

    return [
      {
        id: "wealth",
        title: "辦公・催旺財位",
        subtitle: "擺書桌／常駐工作區",
        dir: nineDir,
        badge: "九紫當旺",
        tone: "jade" as const,
        icon: Briefcase,
        layer: "fengshui" as LuopanLayerMode,
      },
      {
        id: "sleep",
        title: "睡眠・床頭安神",
        subtitle: `本命${sleepChoice?.label.slice(0, 2) || "天醫"}且避煞`,
        dir: sleepDir,
        badge: `${fengShui.kuaName}吉位`,
        tone: "gold" as const,
        icon: BedDouble,
        layer: "hybrid" as LuopanLayerMode,
      },
      {
        id: "qimen",
        title: "此刻奇門出門",
        subtitle: `${activeSlot.label}最佳談判／辦事方`,
        dir: liveQimen.bestDoorDirection,
        badge: activeSlot.bestDoor,
        tone: "indigo" as const,
        icon: Navigation,
        layer: "qimen" as LuopanLayerMode,
      },
      {
        id: "avoid",
        title: "年度避煞紅區",
        subtitle: "忌動土敲打／宜靜置",
        dir: fiveDir,
        badge: "五黃避煞",
        tone: "cinnabar" as const,
        icon: Ban,
        layer: "fengshui" as LuopanLayerMode,
      },
    ];
  }, [fengShui.palaces, fengShui.bestDirections, fengShui.kuaName, liveQimen.bestDoorDirection, activeSlot.label, activeSlot.bestDoor]);

  // Watch the Brass Compass Dial itself so Floating Mini-Luopan glides in the moment the dial leaves viewport!
  useEffect(() => {
    const el = dialRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsStageVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setHudPulseKey((k) => k + 1);
    if (!hasMountedDirRef.current) {
      hasMountedDirRef.current = true;
      return;
    }
    setTurnPopoverVisible(true);
    if (turnPopoverTimerRef.current) window.clearTimeout(turnPopoverTimerRef.current);
    turnPopoverTimerRef.current = window.setTimeout(() => {
      setTurnPopoverVisible(false);
    }, 3200);
    return () => {
      if (turnPopoverTimerRef.current) window.clearTimeout(turnPopoverTimerRef.current);
    };
  }, [facingMountain.dir]);

  const openLockedDetailModal = useCallback(() => {
    setIsLocked(true);
    setShowDetailModal(true);
  }, []);

  // Unified 4-Factor Spatial + Real-Time Qimen Master Verdict (Powered by full 45-pair XuanKong DB!)
  const isPersonalBest = useMemo(
    () => fengShui.bestDirections.some((b) => b.direction === facingMountain.dir),
    [fengShui.bestDirections, facingMountain.dir]
  );

  const plainVerdict = useMemo(
    () =>
      evaluateLuopanMasterVerdict({
        facingDir: facingMountain.dir as Direction8,
        facingMountainName: facingMountain.name,
        annualStarNum: activePalace?.starNumber || 9,
        annualStarName: activePalace?.starName || "九紫右弼",
        annualNature: activePalace?.nature || "吉星",
        personalMatch: activePalace?.personalMatch || "",
        isPersonalBest,
        starCombo: activeStarCombo,
        period9Mountain,
        degreePrecision,
        qimenScore: activeQimenPalace?.score ?? 65,
        qimenDoor: activeQimenPalace?.door || "開門",
        qimenDeity: activeQimenPalace?.deity || "值符",
        qimenRating: activeQimenPalace?.rating || "吉門利方",
        bestQimenDir: liveQimen.bestDoorDirection,
        bestQimenDoor: activeSlot.bestDoor,
        shichenLabel: activeSlot.label,
        shichenRange: activeSlot.range,
      }),
    [
      facingMountain.dir,
      facingMountain.name,
      activePalace,
      isPersonalBest,
      activeStarCombo,
      period9Mountain,
      degreePrecision,
      activeQimenPalace,
      liveQimen.bestDoorDirection,
      activeSlot.bestDoor,
      activeSlot.label,
      activeSlot.range,
    ]
  );

  const spatialScore = plainVerdict.spatialScore;
  const qimenScore = plainVerdict.qimenScore;

  const top3Shichen = useMemo(
    () => [...dailySchedule.slots].sort((a, b) => b.score - a.score).slice(0, 3),
    [dailySchedule.slots]
  );

  const isTopAuspicious = plainVerdict.tone === "jade";
  const isWarning = plainVerdict.tone === "cinnabar";
  const auraClass = isWarning
    ? "luopan-aura-cinnabar"
    : isTopAuspicious
    ? "luopan-aura-jade"
    : "luopan-aura-gold";

  const cx = 200;
  const cy = 200;

  const signalHealthLabel =
    sensorMode === "initializing"
      ? "偵測感測器…"
      : sensorMode === "needs_permission"
      ? "待授權感測"
      : sensorMode === "requesting"
      ? "請求授權中…"
      : sensorMode === "denied"
      ? "未授權（模擬）"
      : sensorMode === "unsupported"
      ? "桌機模擬"
      : sensorMode === "sim"
      ? "手動預覽"
      : !hasLiveSignal
      ? "感測連線中…"
      : !tiltState.isLevel
      ? "請放平手機"
      : compassAccuracy !== null && compassAccuracy > 20
      ? `請畫 ∞ (±${compassAccuracy}°)`
      : compassAccuracy !== null
      ? `實景 ±${compassAccuracy}°`
      : "實景穩流中";

  return (
    <div className="space-y-5">
      {/* 1. Streamlined Top Identity Header & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif-editorial font-extrabold text-base sm:text-lg tracking-tight">
              {fengShui.targetYear} 實景八卦奇門羅盤
            </h3>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full pill-indigo font-bold">
              {liveQimen.dunType}{liveQimen.juNumber}局 · {activeSlot.label}
            </span>
            {mounted && isLiveNow && (
              <span className="inline-flex items-center gap-1.5 text-[10.5px] px-2 py-0.5 rounded-full pill-jade font-bold">
                <span className="relative flex h-2 w-2">
                  <span className="live-beacon-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                </span>
                即時連動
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

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (sensorMode === "unsupported") {
                setModalTab("sensor");
                setShowCompassModal(true);
              } else {
                requestMobileCompass();
              }
            }}
            className={`col-span-2 sm:col-span-1 min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
              sensorMode === "live"
                ? "pill-jade ring-1 ring-[var(--accent-jade)]/45"
                : sensorMode === "needs_permission" || sensorMode === "sim" || sensorMode === "denied"
                ? "btn-imperial"
                : "surface-elevated hover:border-[var(--border-strong)]"
            }`}
          >
            {sensorMode === "live" ? (
              <>
                <LocateFixed className="w-3.5 h-3.5 animate-pulse" />
                {hasLiveSignal ? "實景感測中（點此暫停）" : "磁力計自動連線中…"}
              </>
            ) : sensorMode === "needs_permission" ? (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                一鍵授權手機測向
              </>
            ) : sensorMode === "sim" ? (
              <>
                <LocateFixed className="w-3.5 h-3.5" />
                恢復實景感測
              </>
            ) : sensorMode === "denied" ? (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                重新授權實景測向
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 tone-gold" />
                手機實景說明
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleLock}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.97] ${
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
                moveToTargetDeg(0, false);
                toast.info("羅盤已歸北 0°（正北・子山）");
              }}
              className="min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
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
              className="min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl surface-elevated text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.97]"
            >
              <HelpCircle className="w-3.5 h-3.5 tone-indigo" />
              圖鑑
            </button>
          </div>
        </div>
      </div>

      {/* 2. Practical One-Click Scenario Bar (Answers "What do I want to find right now?") */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span className="font-semibold">一鍵實用場景（點選想找的位置，羅盤磁針自動轉向定位）</span>
          <span className="hidden sm:inline">支援滑鼠／手指直接轉動盤面，或拖曳下方度數尺</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {scenarioCards.map((sc) => {
            const Icon = sc.icon;
            const isActive = facingMountain.dir === sc.dir;
            const pillCls =
              sc.tone === "jade"
                ? "pill-jade"
                : sc.tone === "cinnabar"
                ? "pill-cinnabar"
                : sc.tone === "indigo"
                ? "pill-indigo"
                : "pill-gold";
            const activeBorder =
              sc.tone === "jade"
                ? "border-[var(--accent-jade)] ring-2 ring-[var(--accent-jade)]/18 bg-[var(--accent-jade)]/6"
                : sc.tone === "cinnabar"
                ? "border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/18 bg-[var(--accent-cinnabar)]/6"
                : sc.tone === "indigo"
                ? "border-[var(--accent-cyan)] ring-2 ring-[var(--accent-cyan)]/18 bg-[var(--accent-cyan)]/6"
                : "border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold)]/18 bg-[var(--accent-gold)]/6";

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setLayerMode(sc.layer);
                  setInsightTab("detail");
                  aimAtDirection(sc.dir, `已轉向【${sc.title}】：${sc.dir}（${sc.badge}）`);
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer active:scale-[0.98] space-y-1.5 ${
                  isActive
                    ? activeBorder
                    : "surface-elevated border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 font-serif-editorial font-extrabold text-xs sm:text-[13px] text-[var(--text-main)]">
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    {sc.title}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 ${pillCls}`}>
                    {sc.dir}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10.5px] text-[var(--text-muted)]">
                  <span className="truncate">{sc.subtitle}</span>
                  <span className="font-semibold shrink-0 opacity-90">{sc.badge}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main 12-Col Split-Screen Command Deck (5 cols Sticky Compass + 7 cols Practical Insight Deck) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (5 cols): Horological Brass Compass Stage + Zero-Scroll Live HUD */}
        <div
          ref={stageSectionRef}
          className="xl:col-span-5 xl:sticky xl:top-20 flex flex-col items-center space-y-3 luopan-stage-bg rounded-2xl p-3.5 sm:p-5 border border-[var(--border-subtle)] relative overflow-hidden"
        >
          {/* Compact Stage Toolbar */}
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
                    layerMode === mode ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <div
                className="inline-flex p-0.5 rounded-lg surface-card border border-[var(--border-subtle)] text-[11px]"
                role="group"
                aria-label="羅盤轉動模式切換"
              >
                <button
                  type="button"
                  onClick={() => {
                    setRotationMode("needle");
                    toast.info("定盤動針：盤面固定朝北好辨識，紅金磁針指向目標方位");
                  }}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${
                    rotationMode === "needle" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  <Navigation className="w-3 h-3" />
                  動針
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRotationMode("dial");
                    toast.info("定針動盤：正宗實地轉盤，紅線居頂、天池磁針定北");
                  }}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${
                    rotationMode === "dial" ? "btn-imperial" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  <Compass className="w-3 h-3" />
                  動盤
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMotionEnabled((v) => !v)}
                className="p-1.5 rounded-lg surface-card border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer transition-colors"
                title={motionEnabled ? "暫停羅盤光暈與微浮動效" : "開啟羅盤光暈與微浮動效"}
                aria-label={motionEnabled ? "暫停動效" : "開啟動效"}
              >
                {motionEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Crisp Telemetry Readout Crest (No misleading North-pointing arrow in 動針 mode!) */}
          <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl surface-card border border-[var(--border-subtle)] text-xs z-10">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isWarning ? "bg-[#a62c22]" : isTopAuspicious ? "bg-[#1b664f]" : "bg-[#8c5a14]"
                }`}
              />
              <span className="font-mono font-extrabold text-sm text-[var(--text-main)]">
                {String(Math.round(heading)).padStart(3, "0")}°
              </span>
              <span className="font-serif-editorial font-extrabold text-[var(--text-main)] truncate">
                {facingMountain.dir}・{facingMountain.name}山
              </span>
              <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
                （坐{sittingMountain.name}向{facingMountain.name}）
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 shrink-0">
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
                className={`text-[10.5px] font-semibold ${
                  sensorMode === "live" && hasLiveSignal
                    ? "tone-jade"
                    : sensorMode === "needs_permission"
                    ? "tone-cinnabar"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {signalHealthLabel}
              </span>
            </div>
          </div>

          {/* Default-On Sensor Status & 1-Tap iOS Permission Banner */}
          {mounted && sensorMode === "needs_permission" && (
            <button
              type="button"
              onClick={requestMobileCompass}
              className="w-full rounded-xl px-3 py-2.5 bg-[var(--accent-cinnabar)]/9 border border-[var(--accent-cinnabar)]/35 hover:border-[var(--accent-cinnabar)] text-left flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.99] z-10"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11.5px] font-bold tone-cinnabar flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  iPhone 實景感測已就緒（需點此授權）
                </div>
                <p className="text-[10.5px] text-[var(--text-muted)]">
                  受限於 iOS 系統安全規範，輕觸一次允許方向感測器即自動隨身測向
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg btn-imperial text-[10.5px] font-bold shrink-0">
                立即開啟
              </span>
            </button>
          )}
          {mounted && sensorMode === "live" && hasLiveSignal && (
            <div className="w-full rounded-xl px-3 py-2 bg-[var(--accent-jade)]/8 border border-[var(--accent-jade)]/30 text-[11px] flex items-center justify-between gap-2 z-10">
              <span className="tone-jade font-semibold">
                已自動開啟手機實景磁力計 · 平握轉身即同步測向
              </span>
              <button
                type="button"
                onClick={requestMobileCompass}
                className="text-[10.5px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] underline underline-offset-2 shrink-0 cursor-pointer"
              >
                暫停改手動
              </button>
            </div>
          )}
          {mounted && sensorMode === "sim" && (
            <div className="w-full rounded-xl px-3 py-2 surface-card border border-[var(--border-subtle)] text-[11px] flex items-center justify-between gap-2 z-10">
              <span className="text-[var(--text-muted)]">
                目前為手動模擬預覽（滑動盤面或點場景卡即可切換）
              </span>
              <button
                type="button"
                onClick={requestMobileCompass}
                className="text-[10.5px] font-bold tone-jade hover:underline underline-offset-2 shrink-0 cursor-pointer"
              >
                恢復實景感測
              </button>
            </div>
          )}
          {mounted && sensorMode === "unsupported" && (
            <div className="w-full rounded-xl px-3 py-1.5 surface-card/75 border border-[var(--border-subtle)] text-[10.5px] text-[var(--text-muted)] flex items-center justify-between gap-2 z-10">
              <span>預設開啟手機感測｜偵測為桌機環境，已自動切為互動模擬轉盤</span>
              <button
                type="button"
                onClick={() => {
                  setModalTab("sensor");
                  setShowCompassModal(true);
                }}
                className="tone-indigo font-semibold hover:underline shrink-0 cursor-pointer"
              >
                說明
              </button>
            </div>
          )}

          {/* Interactive Horological Brass Luopan Dial */}
          <div
            ref={dialRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-full max-w-[336px] sm:max-w-[368px] aspect-square select-none touch-none rounded-full p-2 ${
              lockFlashActive ? "luopan-lock-flash" : ""
            } ${isLocked ? "cursor-not-allowed" : isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            aria-label="互動式天機八卦奇門實景羅盤"
          >
            {/* Dynamic Energy Aura & Specular Brass Sheen */}
            {motionEnabled && (
              <>
                <div className={`absolute -inset-2 rounded-full pointer-events-none ${auraClass}`} />
                <div className="absolute inset-1.5 rounded-full overflow-hidden pointer-events-none opacity-60">
                  <div className="w-full h-full luopan-bezel-sheen" />
                </div>
                <div className="absolute inset-3 rounded-full overflow-hidden pointer-events-none opacity-45">
                  <div className="w-full h-full luopan-radar-sweep" />
                </div>
              </>
            )}

            {/* Non-Blocking Turn-Triggered Floating Info Popover (Appears smoothly as compass turns into a new sector!) */}
            {mounted && turnPopoverVisible && !showDetailModal && (
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setTurnPopoverVisible(false);
                  openLockedDetailModal();
                }}
                onPointerDown={(ev) => ev.stopPropagation()}
                className="absolute top-2.5 left-1/2 -translate-x-1/2 z-40 max-w-[92%] px-3 py-1.5 rounded-full shadow-lg border border-[var(--border-strong)] backdrop-blur-md flex items-center gap-1.5 text-[11px] font-bold cursor-pointer animate-sheet-up hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: "color-mix(in srgb, var(--bg-card) 94%, transparent)" }}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    plainVerdict.tone === "cinnabar"
                      ? "bg-[#a62c22]"
                      : plainVerdict.tone === "jade"
                      ? "bg-[#1b664f]"
                      : "bg-[#8c5a14]"
                  }`}
                />
                <span className="truncate text-[var(--text-main)]">
                  {facingMountain.dir}·{facingMountain.name}山｜{plainVerdict.badgeLabel}（{spatialScore}/{qimenScore}）
                </span>
                <span className="tone-cinnabar shrink-0 underline underline-offset-2">看詳解</span>
              </button>
            )}

            {/* Center Tianchi Quick-Tap Button (Tap heart of Luopan to lock & open full detail popup!) */}
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                if (!dragSessionRef.current.startedDragging) {
                  openLockedDetailModal();
                }
              }}
              onPointerDown={(ev) => ev.stopPropagation()}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92px] h-[92px] rounded-full z-40 cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]"
              title="點擊天池中心：自動鎖定並彈出本方位完整詳解"
              aria-label="點擊天池查看本方位完整詳解"
            />

            {/* Top Sighting Caret ONLY in 定針動盤 (Dial) mode where 12 o'clock IS the active reading */}
            {rotationMode === "dial" && (
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none">
                <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[10px] border-l-transparent border-r-transparent border-t-[var(--accent-cinnabar)] drop-shadow-sm" />
              </div>
            )}

            {/* Layer 1: GPU-Composited Brass Luopan Dial SVG */}
            <svg
              ref={svgDialRef}
              viewBox="0 0 400 400"
              className="w-full h-full relative z-10 luopan-dial-gpu drop-shadow-[0_16px_28px_rgba(36,27,19,0.28)]"
              style={{
                transform:
                  rotationMode === "dial"
                    ? `rotate3d(0, 0, 1, ${-visualDeg.toFixed(3)}deg)`
                    : "rotate3d(0, 0, 1, 0deg)",
              }}
            >
              <defs>
                <radialGradient id="luopanObsidianV11" cx="50%" cy="44%" r="56%">
                  <stop offset="0%" stopColor="#31251c" />
                  <stop offset="65%" stopColor="#1c150f" />
                  <stop offset="100%" stopColor="#110c08" />
                </radialGradient>
                <linearGradient id="luopanBrassBezelV11" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f6e1a7" />
                  <stop offset="28%" stopColor="#c89a45" />
                  <stop offset="56%" stopColor="#855a1c" />
                  <stop offset="82%" stopColor="#e2be70" />
                  <stop offset="100%" stopColor="#f7e3aa" />
                </linearGradient>
                <radialGradient id="tianChiPoolV11" cx="50%" cy="38%" r="60%">
                  <stop offset="0%" stopColor="#3a2b1e" />
                  <stop offset="100%" stopColor="#150f0a" />
                </radialGradient>
                <radialGradient id="activeSectorBeam" cx="50%" cy="50%" r="50%">
                  <stop offset="25%" stopColor="#f5d78e" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#f5d78e" stopOpacity="0.06" />
                </radialGradient>
              </defs>

              {/* Sculpted Outer Bezel & Cardinal Orientation Ring */}
              <circle cx={cx} cy={cy} r={198} fill="url(#luopanBrassBezelV11)" />
              <circle cx={cx} cy={cy} r={193} fill="#18110c" stroke="#ecd189" strokeWidth="1" strokeOpacity="0.85" />
              <circle cx={cx} cy={cy} r={178} fill="url(#luopanObsidianV11)" stroke="#c89e52" strokeWidth="1.1" />

              {/* Outer Engraved Cardinal Labels (北 0° / 東 90° / 南 180° / 西 270°) */}
              {CARDINAL_BEZEL_MARKS.map((cm) => {
                const pos = polarToXY(cx, cy, 185.5, cm.deg);
                return (
                  <g key={cm.label}>
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${cm.deg}, ${pos.x}, ${pos.y})`}
                      fill={cm.deg === 0 ? "#f48a7a" : "#f3db9a"}
                      fontSize="9.2"
                      fontWeight="900"
                    >
                      {cm.label}
                    </text>
                  </g>
                );
              })}

              {/* Fine 360° Vernier Ticks */}
              {Array.from({ length: 72 }, (_, idx) => {
                const deg = idx * 5;
                if (deg % 90 === 0) return null; // leave clean breathing room for 北東南西
                const rad = ((deg - 90) * Math.PI) / 180;
                const isMajor = deg % 45 === 0;
                const isMed = deg % 15 === 0;
                const r1 = isMajor ? 178 : isMed ? 182 : 185;
                return (
                  <line
                    key={`tk-${deg}`}
                    x1={cx + r1 * Math.cos(rad)}
                    y1={cy + r1 * Math.sin(rad)}
                    x2={cx + 192 * Math.cos(rad)}
                    y2={cy + 192 * Math.sin(rad)}
                    stroke={isMajor ? "#f2d694" : "#c49c54"}
                    strokeWidth={isMajor ? 1.6 : isMed ? 1.0 : 0.65}
                    strokeOpacity={isMajor ? 0.92 : 0.55}
                  />
                );
              })}

              {/* Subtle Celestial Counter-Orbit Filigree Rings */}
              {motionEnabled && (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={151}
                    fill="none"
                    stroke="#f3db9a"
                    strokeWidth="0.65"
                    strokeOpacity="0.35"
                    strokeDasharray="3 9"
                    className="luopan-counter-orbit"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={68}
                    fill="none"
                    stroke="#f3db9a"
                    strokeWidth="0.85"
                    strokeOpacity="0.45"
                    strokeDasharray="6 6"
                    className="luopan-taiji-orbit"
                  />
                </>
              )}

              {/* 8 Bagua Sectors with Active Illumination */}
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

                let wedgeFill = "rgba(255, 245, 224, 0.035)";
                if (layerMode === "qimen") {
                  wedgeFill = isQimenBest
                    ? "rgba(27, 102, 79, 0.44)"
                    : isQimenGood
                    ? "rgba(201, 154, 73, 0.28)"
                    : isQimenBad
                    ? "rgba(166, 44, 34, 0.30)"
                    : "rgba(59, 91, 132, 0.18)";
                } else {
                  wedgeFill = isBadStar
                    ? "rgba(166, 44, 34, 0.32)"
                    : isDoubleGood
                    ? "rgba(27, 102, 79, 0.40)"
                    : isStarTop
                    ? "rgba(201, 154, 73, 0.26)"
                    : "rgba(255, 245, 224, 0.035)";
                }

                const midRad = ((sec.centerDeg - 90) * Math.PI) / 180;
                const baguaX = cx + 132 * Math.cos(midRad);
                const baguaY = cy + 132 * Math.sin(midRad);
                const midInfoX = cx + 109 * Math.cos(midRad);
                const midInfoY = cy + 109 * Math.sin(midRad);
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
                      d={sectorPath(cx, cy, 62, 152, startD, endD)}
                      fill={wedgeFill}
                      stroke={isFacing ? "#f7de9c" : "#b89048"}
                      strokeWidth={isFacing ? 2.1 : 0.7}
                      strokeOpacity={isFacing ? 1 : 0.48}
                    />
                    {isFacing && (
                      <path
                        d={sectorPath(cx, cy, 62, 152, startD, endD)}
                        fill="url(#activeSectorBeam)"
                        className={motionEnabled ? "luopan-sector-active pointer-events-none" : "pointer-events-none"}
                      />
                    )}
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
                          : isFacing
                          ? "#fff6da"
                          : "#f5dea2"
                      }
                      fontSize="11.2"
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
                      fontSize="8.4"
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
                      fontSize="10"
                      fontWeight="800"
                    >
                      {layerMode === "fengshui" ? pal?.starName.slice(0, 2) || "" : qm?.door || ""}
                    </text>
                  </g>
                );
              })}

              {/* Concentric Engraved Gold Rings */}
              <circle cx={cx} cy={cy} r={152} fill="none" stroke="#c89e52" strokeWidth="1.15" strokeOpacity="0.88" />
              <circle cx={cx} cy={cy} r={97} fill="none" stroke="#c89e52" strokeWidth="0.65" strokeOpacity="0.52" strokeDasharray="2 3" />

              {/* 24-Mountain Outer Ring */}
              {TWENTY_FOUR_MOUNTAINS.map((m) => {
                const rad = ((m.deg - 90) * Math.PI) / 180;
                const sepRad = ((m.deg - 7.5 - 90) * Math.PI) / 180;
                const tx = cx + 165 * Math.cos(rad);
                const ty = cy + 165 * Math.sin(rad);
                const isFacingM = facingMountain.name === m.name;
                return (
                  <g key={m.name}>
                    <line
                      x1={cx + 152 * Math.cos(sepRad)}
                      y1={cy + 152 * Math.sin(sepRad)}
                      x2={cx + 178 * Math.cos(sepRad)}
                      y2={cy + 178 * Math.sin(sepRad)}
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
                      fill={isFacingM ? "#fff5d2" : "#d8be89"}
                      fontSize={isFacingM ? "11.5" : "9.2"}
                      fontWeight={isFacingM ? "900" : "700"}
                    >
                      {m.name}
                    </text>
                  </g>
                );
              })}

              {/* Tianchi Center Basin */}
              <circle cx={cx} cy={cy} r={62} fill="url(#tianChiPoolV11)" stroke="url(#luopanBrassBezelV11)" strokeWidth="2.5" />
              <circle cx={cx} cy={cy} r={56} fill="none" stroke="#d9b263" strokeWidth="0.7" strokeOpacity="0.52" />
            </svg>

            {/* Layer 2: Spring-Damped Sculpted Magnetic Needle & Tracking Rim Beacon */}
            <svg
              ref={needleSvgRef}
              viewBox="0 0 400 400"
              data-needle-mode={rotationMode}
              data-needle-deg={Math.round(rotationMode === "needle" ? visualDeg : -visualDeg)}
              className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none z-20 luopan-dial-gpu"
              style={{
                transform: `rotate3d(0, 0, 1, ${(rotationMode === "needle" ? visualDeg : -visualDeg).toFixed(3)}deg)`,
              }}
            >
              <defs>
                <linearGradient id="needleCinnabarTipV11" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f36958" />
                  <stop offset="50%" stopColor="#c83a2b" />
                  <stop offset="100%" stopColor="#831b12" />
                </linearGradient>
                <linearGradient id="needleGoldTailV11" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fae7b2" />
                  <stop offset="50%" stopColor="#c99a49" />
                  <stop offset="100%" stopColor="#75511a" />
                </linearGradient>
                <radialGradient id="needleRubyCapV11" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fff6d6" />
                  <stop offset="45%" stopColor="#e3b659" />
                  <stop offset="100%" stopColor="#7f5417" />
                </radialGradient>
              </defs>

              {rotationMode === "needle" ? (
                <g filter="drop-shadow(0 2px 5px rgba(0,0,0,0.6))">
                  {/* Illuminated Target Rim Caret + Pulse Ring tracking exact facing angle */}
                  <polygon points="200,2 193,14 207,14" fill="#ef5b4a" stroke="#fff4d6" strokeWidth="1" />
                  {motionEnabled && (
                    <circle
                      cx={cx}
                      cy={16}
                      r={6.5}
                      fill="none"
                      stroke="#f6d78a"
                      strokeWidth="1.2"
                      strokeOpacity="0.7"
                    />
                  )}

                  {/* Full Crosshair Axis (Facing ↔ Sitting) */}
                  <line x1={cx} y1={18} x2={cx} y2={382} stroke="#df5444" strokeWidth="1.2" strokeOpacity="0.62" strokeDasharray="3 3" />
                  <line x1={52} y1={cy} x2={138} y2={cy} stroke="#d9b263" strokeWidth="0.85" strokeOpacity="0.4" strokeDasharray="2 3" />
                  <line x1={262} y1={cy} x2={348} y2={cy} stroke="#d9b263" strokeWidth="0.85" strokeOpacity="0.4" strokeDasharray="2 3" />

                  {/* Facing Cinnabar Magnetic Blade */}
                  <polygon points="200,15 192.5,155 200,143 207.5,155" fill="url(#needleCinnabarTipV11)" stroke="#fff0cf" strokeWidth="0.85" />
                  <line x1={cx} y1={21} x2={cx} y2={142} stroke="#ffd4cc" strokeWidth="0.75" strokeOpacity="0.75" />
                  <circle cx={cx} cy={22} r={2.3} fill="#fff5d8" stroke="#a62c22" strokeWidth="0.9" />

                  {/* Sitting Antique Gold Counterweight Tail */}
                  <polygon points="200,384 194.5,246 200,256 205.5,246" fill="url(#needleGoldTailV11)" stroke="#2c2015" strokeWidth="0.8" />
                  <circle cx={cx} cy={366} r={5.2} fill="none" stroke="#f2d694" strokeWidth="1.5" />
                  <circle cx={cx} cy={366} r={1.8} fill="#f2d694" />
                </g>
              ) : (
                <g filter="drop-shadow(0 2px 5px rgba(0,0,0,0.72))">
                  <line x1={cx} y1={128} x2={cx} y2={272} stroke="#e3b659" strokeWidth="1.0" strokeOpacity="0.58" />
                  <circle cx={cx} cy={136} r={3.1} fill="#ef5b4a" stroke="#fff3d2" strokeWidth="0.9" />
                  <polygon points="200,122 192.5,196 200,188 207.5,196" fill="url(#needleCinnabarTipV11)" stroke="#fff0cf" strokeWidth="0.95" />
                  <polygon points="200,278 193.5,204 200,212 206.5,204" fill="url(#needleGoldTailV11)" stroke="#241a10" strokeWidth="0.9" />
                  <circle cx={cx} cy={266} r={3.4} fill="none" stroke="#f2d694" strokeWidth="1.25" />
                  <circle cx={cx} cy={cy} r={6.2} fill="url(#needleRubyCapV11)" stroke="#241a10" strokeWidth="1.15" />
                  <circle cx={cx} cy={cy} r={2.1} fill="#fff7dd" />
                </g>
              )}
            </svg>

            {/* Layer 3: Fixed Crosshair (in 動盤 mode) + Beveled Sapphire Dome & Upright Center Readout */}
            <svg viewBox="0 0 400 400" className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] pointer-events-none z-30">
              <defs>
                <linearGradient id="sapphireDomeGlint" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                  <stop offset="38%" stopColor="#ffffff" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </linearGradient>
              </defs>

              {rotationMode === "dial" && (
                <>
                  <line x1={cx} y1={14} x2={cx} y2={138} stroke="#c83a2b" strokeWidth="1.65" strokeDasharray="4 3" />
                  <line x1={cx} y1={262} x2={cx} y2={386} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.52" strokeDasharray="3 4" />
                  <line x1={14} y1={cy} x2={138} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.42" strokeDasharray="3 4" />
                  <line x1={262} y1={cy} x2={386} y2={cy} stroke="#c83a2b" strokeWidth="1.1" strokeOpacity="0.42" strokeDasharray="3 4" />
                </>
              )}

              {/* Center Obsidian Disc + Sapphire Crystal Glint */}
              <circle
                cx={cx}
                cy={cy}
                r={rotationMode === "needle" ? 51 : 43}
                fill="#17110c"
                fillOpacity={rotationMode === "needle" ? 0.93 : 0.80}
                stroke="#dfc077"
                strokeWidth="1.1"
                strokeOpacity="0.72"
              />
              <ellipse
                cx={cx - 8}
                cy={cy - 18}
                rx={rotationMode === "needle" ? 30 : 24}
                ry={rotationMode === "needle" ? 15 : 12}
                fill="url(#sapphireDomeGlint)"
              />

              <text x={cx} y={cy - 20} textAnchor="middle" fill="#e9cc84" fontSize="8.4" fontWeight="700">
                {facingMountain.dir} · {Math.round(heading)}°
              </text>
              <text x={cx} y={cy - 1} textAnchor="middle" fill="#fff5da" fontSize="13.5" fontWeight="900">
                {layerMode === "qimen" ? activeQimenPalace.door : `${facingMountain.name}山 · ${activePalace.starNumber}星`}
              </text>
              <text
                x={cx}
                y={cy + 15}
                textAnchor="middle"
                fill={isWarning ? "#f6b2a6" : isTopAuspicious ? "#8be0ba" : "#f5dea2"}
                fontSize="8.5"
                fontWeight="700"
              >
                {layerMode === "qimen"
                  ? `${activeQimenPalace.deity} · ${activeQimenPalace.score}分`
                  : `空間 ${spatialScore} · 奇門 ${qimenScore}`}
              </text>
              <text x={cx} y={cy + 29} textAnchor="middle" fill="#c9b48d" fontSize="7.4" fontWeight="600">
                坐{sittingMountain.name}向{facingMountain.name}
              </text>
            </svg>
          </div>

          {/* 8-Direction Quick Snap Bar */}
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
                      : "surface-card/90 text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {sec.shortDir}
                </button>
              );
            })}
          </div>

          {/* 360° Fine-Tune Degree Ruler + Compact Technical Tags */}
          <div className="w-full max-w-[368px] z-10 pt-0.5 space-y-2.5">
            <div className="space-y-1">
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
                  moveToTargetDeg(Number(e.target.value), true);
                }}
                aria-label="精調羅盤方位角度"
                className="luopan-slider disabled:opacity-45 cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] font-mono text-[var(--text-muted)] px-0.5">
                <span>0° 北</span>
                <span>90° 東</span>
                <span>180° 南</span>
                <span>270° 西</span>
                <span>359°</span>
              </div>
            </div>

            {/* Zero-Scroll Live HUD Verdict Card (Docked right under the dial — read instant verdicts while turning without scrolling!) */}
            <div
              key={hudPulseKey}
              className={`w-full rounded-xl p-3 border transition-all space-y-2 ${
                plainVerdict.tone === "cinnabar"
                  ? "bg-[var(--accent-cinnabar)]/8 border-[var(--accent-cinnabar)]/40"
                  : plainVerdict.tone === "jade"
                  ? "bg-[var(--accent-jade)]/8 border-[var(--accent-jade)]/40"
                  : "surface-card border-[var(--border-strong)]/65"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                      plainVerdict.tone === "cinnabar"
                        ? "pill-cinnabar"
                        : plainVerdict.tone === "jade"
                        ? "pill-jade"
                        : "pill-gold"
                    }`}
                  >
                    {plainVerdict.badgeLabel}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[var(--text-main)]">
                    空間 {spatialScore} · 奇門 {qimenScore}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={openLockedDetailModal}
                  className="px-2.5 py-1 rounded-lg btn-imperial text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 active:scale-[0.97]"
                >
                  <Maximize2 className="w-3 h-3" />
                  詳解彈窗
                </button>
              </div>
              <p className="text-xs font-bold leading-snug text-[var(--text-main)]">
                {plainVerdict.hudOneLiner}
              </p>
              <div className="flex items-center gap-1.5 flex-wrap text-[10.5px]">
                <span className="px-2 py-0.5 rounded-md pill-jade font-semibold">{plainVerdict.hudDoTag}</span>
                <span className="px-2 py-0.5 rounded-md pill-cinnabar font-semibold">{plainVerdict.hudAvoidTag}</span>
              </div>
            </div>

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

        {/* RIGHT COLUMN (7 cols): User-Friendly 4-Tab Practical Insight Deck */}
        <div className="xl:col-span-7 space-y-4">
          {/* 4-Tab Insight Navigation */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[11.5px]">
            <button
              type="button"
              onClick={() => setInsightTab("detail")}
              className={`min-h-[38px] rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                insightTab === "detail" ? "btn-imperial shadow-xs" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">白話判讀</span>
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

          {/* INSIGHT TAB 1: Plain-Language Practical Verdict + Structured Dual-Layer Breakdown */}
          {insightTab === "detail" && (
            <div className="space-y-4 animate-tab-enter">
              {/* Hero Card: Executive Plain-Language Verdict (Reconciles Space vs Time cleanly!) */}
              <div
                className={`rounded-2xl p-4 sm:p-5 border space-y-3.5 ${
                  plainVerdict.tone === "cinnabar"
                    ? "bg-[var(--accent-cinnabar)]/6 border-[var(--accent-cinnabar)]/35"
                    : plainVerdict.tone === "jade"
                    ? "bg-[var(--accent-jade)]/6 border-[var(--accent-jade)]/35"
                    : "surface-elevated border-[var(--border-strong)]/60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[var(--text-main)]">
                        {facingMountain.dir}・{facingMountain.name}山（{Math.round(heading)}°）
                      </span>
                      <span>·</span>
                      <span>坐{sittingMountain.name}向{facingMountain.name}</span>
                      <span className="tag-metric">{facingMountain.yuanLong}</span>
                    </div>
                    <h4
                      className={`font-serif-editorial font-extrabold text-base sm:text-lg ${
                        plainVerdict.tone === "cinnabar"
                          ? "tone-cinnabar"
                          : plainVerdict.tone === "jade"
                          ? "tone-jade"
                          : "tone-gold"
                      }`}
                    >
                      {plainVerdict.headline}
                    </h4>
                  </div>

                  {/* Dual Meter: Long-Term Space vs Immediate Qimen Hour */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="surface-card rounded-xl px-2.5 py-1.5 border border-[var(--border-subtle)] text-center min-w-[70px]">
                      <div className="text-[9.5px] text-[var(--text-muted)] font-semibold">長期空間</div>
                      <div
                        className={`font-mono font-extrabold text-sm ${
                          spatialScore >= 72 ? "tone-jade" : spatialScore <= 52 ? "tone-cinnabar" : "tone-gold"
                        }`}
                      >
                        {spatialScore}分
                      </div>
                    </div>
                    <div className="surface-card rounded-xl px-2.5 py-1.5 border border-[var(--border-subtle)] text-center min-w-[70px]">
                      <div className="text-[9.5px] text-[var(--text-muted)] font-semibold">此刻奇門</div>
                      <div
                        className={`font-mono font-extrabold text-sm ${
                          qimenScore >= 72 ? "tone-jade" : qimenScore <= 52 ? "tone-cinnabar" : "tone-gold"
                        }`}
                      >
                        {qimenScore}分
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] leading-[1.82] text-[var(--text-main)]/94">
                  {plainVerdict.explanation}
                </p>

                {/* 3-Column Practical Action Strip: 宜做 / 先避開 / 簡易佈置 */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                    <div className="text-[10.5px] font-bold tone-jade flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      這方位適合做什麼
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                      {plainVerdict.bestFor}
                    </p>
                  </div>
                  <div className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                    <div className="text-[10.5px] font-bold tone-cinnabar flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      留意與避坑提醒
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                      {plainVerdict.avoidAction}
                    </p>
                  </div>
                  <div className="surface-card rounded-xl p-3 border border-[var(--border-subtle)] space-y-1">
                    <div className="text-[10.5px] font-bold tone-gold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      簡單開運／化煞佈置
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                      {plainVerdict.decorTip}
                    </p>
                  </div>
                </div>
              </div>

              {/* Layer 2: Clean 2-Column Spatial Breakdown (流年流月雙星 × 九運24山分金) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl p-3.5 surface-elevated border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="tone-gold text-[12px]">
                      流年 {activePalace.starNumber} 星 × {monthlyChart.solarMonthLabel.slice(0, 2)} {activeMonthlyPalace.starNum} 星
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
                  <div className="text-[11.5px] font-bold text-[var(--text-main)]">{activeStarCombo.title}</div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                    {activeStarCombo.plainAdvice}
                  </p>
                  <p className="text-[10.5px] text-[var(--text-muted)] italic border-t border-[var(--border-subtle)]/60 pt-1.5">
                    {activeStarCombo.classicalHint}
                  </p>
                </div>

                <div className="rounded-xl p-3.5 surface-elevated border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="tone-cinnabar text-[12px]">
                      下元九運・{facingMountain.name}山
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
                      {degreePrecision.status} ({degreePrecision.offsetFromCenter > 0 ? `+${degreePrecision.offsetFromCenter}` : degreePrecision.offsetFromCenter}°)
                    </span>
                  </div>
                  <div className="text-[11.5px] font-bold text-[var(--text-main)]">{period9Mountain.period9Pattern}</div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                    {period9Mountain.spatialFocus}
                  </p>
                </div>
              </div>

              {/* Layer 3: Compact Qimen Now + Personal Kua Match */}
              <div className="rounded-xl p-3.5 surface-elevated border border-[var(--border-subtle)] space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <strong className="tone-indigo text-[12px]">
                    即時奇門（{activeSlot.label}・{activeQimenPalace.door}／{activeQimenPalace.deity}／{activeQimenPalace.star}）
                  </strong>
                  <span className="tag-metric">
                    天盤{activeQimenPalace.heavenStem} / 地盤{activeQimenPalace.earthStem} · {activeQimenPalace.score}分
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
                  {activeQimenPalace.plainAction}
                  {activeQimenPattern81 && (
                    <span className="text-[var(--text-muted)]">
                      {" "}（剋應【{activeQimenPattern81.patternName}】：{activeQimenPattern81.modernDecision}）
                    </span>
                  )}
                </p>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                  <span className="text-[var(--text-muted)]">
                    本命 <strong className="tone-cinnabar">{fengShui.kuaName}</strong> 對應：
                    <span className="text-[var(--text-main)] font-medium">{activePalace.personalNote}</span>
                  </span>
                  <div className="flex items-center gap-1 flex-wrap shrink-0">
                    <span className="text-[10.5px] text-[var(--text-muted)]">本命吉方：</span>
                    {fengShui.bestDirections.map((bd) => (
                      <button
                        key={bd.direction}
                        type="button"
                        onClick={() => aimAtDirection(bd.direction as FengShuiAnnualPalace["direction"])}
                        className={`px-2 py-0.5 rounded-md font-bold cursor-pointer transition-all text-[10.5px] ${
                          facingMountain.dir === bd.direction ? "btn-imperial" : "pill-gold hover:opacity-90"
                        }`}
                      >
                        {bd.direction}·{bd.label.slice(0, 2)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* INSIGHT TAB 2: 陽宅六域即時佈局指南 */}
          {insightTab === "rooms" && (
            <div className="space-y-3 animate-tab-enter">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                <div className="text-[var(--text-muted)]">
                  整合本命 <strong className="tone-cinnabar">{fengShui.kuaName}</strong> × {fengShui.targetYear} 流年飛星 × {monthlyChart.solarMonthLabel}
                </div>
                <span className="tag-metric">點擊「對準」即自動轉針定位</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20"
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
                          className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                            isAimed ? "btn-imperial" : "pill-indigo hover:opacity-90"
                          }`}
                        >
                          對準{room.recommendedDir}
                        </button>
                      </div>

                      <div className="text-xs font-bold tone-gold">{room.verdict}</div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">{room.actionSteps}</p>
                      <div className="text-[10.5px] text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-subtle)]/70 flex items-center justify-between gap-2 flex-wrap">
                        <span>材質：{room.materialPalette}</span>
                        <span className="tone-cinnabar font-semibold shrink-0">避：{room.avoidDir}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INSIGHT TAB 3: Daily 12-Shichen Schedule with Top-3 Golden Hours Strip */}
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

              {/* Top-3 Golden Hours Quick Strip */}
              <div className="rounded-xl p-3 bg-[var(--accent-jade)]/6 border border-[var(--accent-jade)]/30 space-y-2">
                <div className="text-[11px] font-bold tone-jade">今日前三大黃金吉時（點擊直接切時辰並轉盤）</div>
                <div className="grid grid-cols-3 gap-2">
                  {top3Shichen.map((slot) => (
                    <button
                      key={`top-${slot.index}`}
                      type="button"
                      onClick={() => handleSelectShichen(slot.index)}
                      className={`rounded-lg px-2.5 py-2 text-left border cursor-pointer transition-all active:scale-[0.98] ${
                        activeShichenIdx === slot.index
                          ? "surface-card border-[var(--accent-cinnabar)]"
                          : "surface-card/85 border-[var(--border-subtle)] hover:border-[var(--accent-jade)]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{slot.label}</span>
                        <span className="font-mono tone-jade">{slot.score}分</span>
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] font-mono">{slot.range}</div>
                      <div className="text-[10.5px] font-bold tone-gold mt-0.5">
                        {slot.bestDoor}·{slot.bestDirection}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Shichen Advice */}
              <div className="rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <strong className="tone-cinnabar">
                    {activeSlot.label} {activeSlot.range} · {activeSlot.hourGanZhi}時
                  </strong>
                  <span className="pill-jade px-2 py-0.5 rounded-full text-[10.5px] font-bold">
                    {activeSlot.score}分 · {activeSlot.yellowBlackGod}
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">{activeSlot.plainTip}</p>
              </div>

              {/* Full 12-Shichen Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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

          {/* INSIGHT TAB 4: Synchronized 3x3 Qimen ⇄ Lo Shu Grid */}
          {insightTab === "grid" && (
            <div className="space-y-3 animate-tab-enter">
              <div className="flex items-center justify-between gap-2 flex-wrap">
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
                <span className="text-[10.5px] text-[var(--text-muted)]">點擊任一宮聯動羅盤磁針</span>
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

      {/* Smart Floating Mini-Luopan Capsule via Portal to document.body (100% immune to ancestor transforms!) */}
      {mounted &&
        !isStageVisible &&
        !showDetailModal &&
        !showCompassModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed bottom-[76px] left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[356px] z-50 rounded-2xl p-2.5 shadow-[0_14px_34px_-10px_rgba(24,18,12,0.42)] border border-[var(--border-strong)] backdrop-blur-md flex items-center gap-2.5 animate-sheet-up"
            style={{ backgroundColor: "color-mix(in srgb, var(--bg-card) 94%, transparent)" }}
            role="region"
            aria-label="浮動即時羅盤快報"
          >
            {/* Live Rotating Miniature Brass Compass SVG */}
            <button
              type="button"
              onClick={() => stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className="relative w-11 h-11 rounded-full shrink-0 bg-[#1b140e] border-2 border-[#d9b263] flex items-center justify-center cursor-pointer shadow-inner"
              title="點擊平滑捲回完整羅盤"
            >
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <circle cx="20" cy="20" r="18" fill="none" stroke="#c89e52" strokeWidth="0.7" strokeOpacity="0.55" />
                <text x="20" y="7" textAnchor="middle" fill="#f48a7a" fontSize="5.5" fontWeight="900">北</text>
                <g style={{ transform: `rotate(${Math.round(heading)}deg)`, transformOrigin: "20px 20px", transition: "transform 280ms ease-out" }}>
                  <polygon points="20,5 17.5,20 22.5,20" fill="#d94938" />
                  <polygon points="20,35 18,20 22,20" fill="#e6c478" />
                  <circle cx="20" cy="20" r="2.2" fill="#fff3d2" />
                </g>
              </svg>
            </button>

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-mono font-extrabold text-[var(--text-main)]">
                  {String(Math.round(heading)).padStart(3, "0")}° {facingMountain.dir}·{facingMountain.name}山
                </span>
                <span
                  className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                    plainVerdict.tone === "cinnabar"
                      ? "pill-cinnabar"
                      : plainVerdict.tone === "jade"
                      ? "pill-jade"
                      : "pill-gold"
                  }`}
                >
                  {plainVerdict.badgeLabel}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {plainVerdict.hudOneLiner}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={openLockedDetailModal}
                className="px-2.5 py-1.5 rounded-xl btn-imperial text-[10.5px] font-bold cursor-pointer active:scale-95"
              >
                詳解
              </button>
              <button
                type="button"
                onClick={() => stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                className="p-1.5 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[var(--text-main)] cursor-pointer hover:border-[var(--border-strong)] active:scale-95"
                title="回到羅盤"
                aria-label="回到羅盤"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Zero-Scroll Live Direction Detail Popup Modal (Auto-locks heading while reading!) */}
      <AppDialog
        open={showDetailModal}
        onOpenChange={setShowDetailModal}
        title={`${facingMountain.dir}・${facingMountain.name}山（${Math.round(heading)}°）方位詳解`}
        description={`坐${sittingMountain.name}向${facingMountain.name} · ${facingMountain.yuanLong} · 已自動鎖定讀數方便細讀`}
        icon={<Compass className="w-4 h-4" />}
        maxWidthClass="sm:max-w-2xl"
      >
        <div className="p-5 space-y-4 text-xs">
          {/* Top Verdict + Dual Score */}
          <div
            className={`rounded-2xl p-4 border space-y-2.5 ${
              plainVerdict.tone === "cinnabar"
                ? "bg-[var(--accent-cinnabar)]/7 border-[var(--accent-cinnabar)]/35"
                : plainVerdict.tone === "jade"
                ? "bg-[var(--accent-jade)]/7 border-[var(--accent-jade)]/35"
                : "surface-elevated border-[var(--border-strong)]/60"
            }`}
          >
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="space-y-1">
                <span
                  className={`inline-block text-[10.5px] px-2 py-0.5 rounded-full font-bold ${
                    plainVerdict.tone === "cinnabar"
                      ? "pill-cinnabar"
                      : plainVerdict.tone === "jade"
                      ? "pill-jade"
                      : "pill-gold"
                  }`}
                >
                  {plainVerdict.badgeLabel} · 建議定位：{plainVerdict.roomHint}
                </span>
                <h4 className="font-serif-editorial font-extrabold text-base text-[var(--text-main)]">
                  {plainVerdict.headline}
                </h4>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="surface-card rounded-xl px-2.5 py-1.5 border border-[var(--border-subtle)] text-center min-w-[66px]">
                  <div className="text-[9.5px] text-[var(--text-muted)]">長期空間</div>
                  <div className="font-mono font-extrabold text-sm tone-jade">{spatialScore}分</div>
                </div>
                <div className="surface-card rounded-xl px-2.5 py-1.5 border border-[var(--border-subtle)] text-center min-w-[66px]">
                  <div className="text-[9.5px] text-[var(--text-muted)]">此刻奇門</div>
                  <div className="font-mono font-extrabold text-sm tone-indigo">{qimenScore}分</div>
                </div>
              </div>
            </div>
            <p className="text-[12.5px] leading-[1.8] text-[var(--text-main)]/95">{plainVerdict.explanation}</p>
          </div>

          {/* 3-Col Practical Action Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
              <div className="font-bold tone-jade flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                適合做什麼
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/90">{plainVerdict.bestFor}</p>
            </div>
            <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
              <div className="font-bold tone-cinnabar flex items-center gap-1 text-[11px]">
                <ShieldAlert className="w-3.5 h-3.5" />
                避坑提醒
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/90">{plainVerdict.avoidAction}</p>
            </div>
            <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
              <div className="font-bold tone-gold flex items-center gap-1 text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                開運／化煞佈置
              </div>
              <p className="leading-relaxed text-[var(--text-main)]/90">{plainVerdict.decorTip}</p>
            </div>
          </div>

          {/* Classical 45-Pair Star Combo + Period-9 Mountain + Qimen 81 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <strong className="tone-gold">流年{activePalace.starNumber} × 流月{activeMonthlyPalace.starNum} 紫白訣</strong>
                <span className="tag-slip pill-gold">{activeStarCombo.tier}</span>
              </div>
              <div className="font-bold text-[var(--text-main)]">{activeStarCombo.title}</div>
              <p className="text-[11px] leading-relaxed text-[var(--text-main)]/90">{activeStarCombo.plainAdvice}</p>
              <p className="text-[10.5px] text-[var(--text-muted)] italic">{activeStarCombo.classicalHint}</p>
            </div>

            <div className="surface-elevated rounded-xl p-3 space-y-1.5 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <strong className="tone-cinnabar">九運・{facingMountain.name}山與分金</strong>
                <span className="tag-slip pill-indigo">{degreePrecision.status}</span>
              </div>
              <div className="font-bold text-[var(--text-main)]">{period9Mountain.period9Pattern}</div>
              <p className="text-[11px] leading-relaxed text-[var(--text-main)]/90">{period9Mountain.wealthActivation}</p>
              <p className="text-[10.5px] text-[var(--text-muted)]">{degreePrecision.actionTip}</p>
            </div>
          </div>

          <div className="surface-elevated rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <strong className="tone-indigo">
                即時奇門（{activeSlot.label}・{activeQimenPalace.door}／{activeQimenPalace.deity}／{activeQimenPalace.star}）
              </strong>
              <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                天{activeQimenPalace.heavenStem} / 地{activeQimenPalace.earthStem} · 本命 {fengShui.kuaName}
              </span>
            </div>
            <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/90">
              {activeQimenPalace.plainAction}
              {activeQimenPattern81 && `（剋應【${activeQimenPattern81.patternName}】：${activeQimenPattern81.modernDecision}）`}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">本命契合：{activePalace.personalNote}</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsLocked(false);
                setShowDetailModal(false);
                toast.info("已解除鎖定，可繼續轉動羅盤測向");
              }}
              className="min-h-[40px] px-4 rounded-xl btn-imperial font-bold cursor-pointer active:scale-[0.98]"
            >
              解鎖並繼續轉盤測向
            </button>
            <button
              type="button"
              onClick={() => setShowDetailModal(false)}
              className="min-h-[40px] px-4 rounded-xl surface-elevated font-semibold cursor-pointer active:scale-[0.98]"
            >
              維持鎖定關閉
            </button>
          </div>
        </div>
      </AppDialog>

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
                  title: "進入頁面自動開啟實景感測（無須重複設定）",
                  desc: "Android 手機進入羅盤頁即自動啟動磁力計；iPhone（iOS Safari）依蘋果系統安全規範，輕點畫面上方「立即開啟」授權一次即可啟動；桌機無磁力計時自動無縫切為互動模擬轉盤。",
                },
                {
                  step: "②",
                  title: "水平持握手機・讓氣泡居綠圈中央",
                  desc: "螢幕朝上平放掌心並觀察羅盤右上角水平儀氣泡，避開磁吸手機殼、車架與金屬桌面以免干擾磁場。",
                },
                {
                  step: "③",
                  title: "畫 ∞ 字校準・對準目標後點「鎖定」",
                  desc: "若讀數精度高於 ±20°，空中緩慢畫兩次「8」字即可穩在 ±5° 內；對準大門或書桌方位後點「鎖定」，即可安心細讀白話佈局建議。若手動拖曳盤面會自動切為預覽模式，隨時可一鍵恢復實景感測。",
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
                  {sensorMode === "live" ? "目前實景感測中（點此暫停）" : "立即授權並啟動實景羅盤"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSensorMode("sim");
                    setShowCompassModal(false);
                  }}
                  className="min-h-[44px] px-4 rounded-xl surface-elevated font-semibold cursor-pointer active:scale-[0.98]"
                >
                  維持模擬轉盤
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {[
                { ring: "第一層・360° 黃銅刻度與四正方", desc: "標示北東南西四正與 5° 細刻，直覺鎖定建築大門與辦公桌夾角。" },
                { ring: "第二層・二十四山（每山 15°）", desc: "細分 24 山向與三元龍（地元／天元／人元）定精細坐向。" },
                { ring: "第三層・後天八卦與吉凶色塊", desc: "翡翠＝雙吉疊旺／奇門三吉門、泥金＝旺星、硃砂＝五黃／二黑避煞。" },
                { ring: "第四層・玄空流年九宮飛星", desc: `${fengShui.targetYear} 年流年飛星（九紫喜慶、八白正財、四綠文昌、五黃避煞）。` },
                { ring: "第五層・即時時家奇門遁甲", desc: `隨所選時辰（${activeSlot.label}・${liveQimen.dunType}${liveQimen.juNumber}局）動態排布八門八神九星。` },
                { ring: "第六層（天池）・藍寶石穹頂讀數", desc: `中央恆正顯示坐向、長期空間評分與此刻奇門評分，一眼辨別吉凶。` },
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

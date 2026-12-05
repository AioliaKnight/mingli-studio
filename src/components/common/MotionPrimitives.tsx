"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, motion, useSpring, useTransform } from "framer-motion";

export function AppMotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 320, damping: 28, mass: 0.85 }}
    >
      {children}
    </MotionConfig>
  );
}

/**
 * Smooth spring-physics entrance wrapper for active tab panels
 */
export function MotionTabStage({
  tabKey,
  children,
}: {
  tabKey: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      key={tabKey}
      initial={{ opacity: 0, y: 12, scale: 0.995 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tactile spring-animated card reveal for bento grids & editorial summaries
 */
export function MotionCard({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Spring-interpolated numeric counter for hero气场 / resonance scores
 */
export function AnimatedNumber({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const spring = useSpring(0, { stiffness: 90, damping: 18, mass: 0.8 });
  const rounded = useTransform(spring, (v) => `${Math.round(v)}${suffix}`);
  const [display, setDisplay] = useState(`${value}${suffix}`);

  useEffect(() => {
    spring.set(value);
    const unsub = rounded.on("change", (latest) => setDisplay(latest));
    return () => unsub();
  }, [value, spring, rounded]);

  return <span className={className}>{display}</span>;
}

"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, motion, useSpring, useTransform } from "framer-motion";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
 * Editorial blur-to-crisp entrance wrapper for active page/tab panels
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
      initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
      transition={{ duration: 0.34, ease: LUXURY_EASE }}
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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.42, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Choreographed Stagger Grid Wrapper — smoothly cascades child cards into view
 */
export function MotionStaggerGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.055, delayChildren: 0.03 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Spring-interpolated numeric counter for hero scores & metrics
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

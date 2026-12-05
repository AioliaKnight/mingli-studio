"use client";

import React from "react";
import {
  BookOpen,
  Coins,
  Compass,
  Fingerprint,
  Layers,
  Orbit,
  Scale,
  TrendingUp,
} from "lucide-react";

export type TabKey =
  | "cross"
  | "bazi"
  | "ziwei"
  | "natal"
  | "humandesign"
  | "kline"
  | "liuyao"
  | "tools";

export const DESKTOP_TABS: {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "cross", label: "交叉總覽", icon: Scale },
  { key: "bazi", label: "八字姓名", icon: BookOpen },
  { key: "ziwei", label: "紫微斗數", icon: Layers },
  { key: "natal", label: "西洋星盤", icon: Orbit },
  { key: "humandesign", label: "人類圖", icon: Fingerprint },
  { key: "kline", label: "運勢 K 線", icon: TrendingUp },
  { key: "liuyao", label: "京房六爻", icon: Coins },
  { key: "tools", label: "合盤擇吉", icon: Compass },
];

const MOBILE_PRIMARY_TABS: {
  key: TabKey;
  shortLabel: string;
  matchKeys: TabKey[];
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "cross", shortLabel: "總覽", matchKeys: ["cross"], icon: Scale },
  { key: "bazi", shortLabel: "八字", matchKeys: ["bazi"], icon: BookOpen },
  { key: "ziwei", shortLabel: "紫微", matchKeys: ["ziwei"], icon: Layers },
  { key: "natal", shortLabel: "星盤", matchKeys: ["natal"], icon: Orbit },
  { key: "humandesign", shortLabel: "人類圖", matchKeys: ["humandesign"], icon: Fingerprint },
  { key: "kline", shortLabel: "K線/占卜", matchKeys: ["kline", "liuyao", "tools"], icon: TrendingUp },
];

export function MobileBottomNav({
  activeTab,
  onChange,
}: {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  return (
    <nav
      aria-label="手機底部導覽列"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-page)]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 px-1 py-1.5">
        {MOBILE_PRIMARY_TABS.map(({ key, shortLabel, matchKeys, icon: Icon }) => {
          const active = matchKeys.includes(activeTab);
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                onChange(key);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl gap-0.5 transition-all cursor-pointer ${
                active
                  ? "text-[var(--accent-gold)] bg-[var(--accent-gold)]/12 font-bold"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] leading-none">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

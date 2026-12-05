"use client";

import React from "react";
import { BookOpen, Coins, Compass, Layers, Scale, TrendingUp } from "lucide-react";

export type TabKey = "cross" | "bazi" | "kline" | "ziwei" | "liuyao" | "tools";

export const APP_TABS: {
  key: TabKey;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "cross", label: "交叉驗證總覽", shortLabel: "總覽", icon: Scale },
  { key: "bazi", label: "八字九典排盤", shortLabel: "八字", icon: BookOpen },
  { key: "kline", label: "人生運勢 K 線", shortLabel: "K線", icon: TrendingUp },
  { key: "ziwei", label: "紫微斗數命盤", shortLabel: "紫微", icon: Layers },
  { key: "liuyao", label: "京房六爻納甲", shortLabel: "六爻", icon: Coins },
  { key: "tools", label: "合盤·擇日·奇門", shortLabel: "擇吉", icon: Compass },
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
        {APP_TABS.map(({ key, shortLabel, icon: Icon }) => {
          const active = activeTab === key;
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

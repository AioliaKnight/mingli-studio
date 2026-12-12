"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Coins,
  Compass,
  Fingerprint,
  Layers,
  Orbit,
  Scale,
  ScrollText,
  TrendingUp,
  UserCheck,
  Wand2,
} from "lucide-react";

export type TabKey =
  | "overview"
  | "personal"
  | "cross"
  | "bazi"
  | "ziwei"
  | "natal"
  | "humandesign"
  | "kline"
  | "tarot"
  | "liuyao"
  | "tools";

export interface NavItemConfig {
  key: TabKey;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_GROUPS: { group: string; items: NavItemConfig[] }[] = [
  {
    group: "卷首總論",
    items: [
      { key: "overview", label: "全盤總論", desc: "整體盤勢・六維雷達・七大古籍核帳", icon: ScrollText },
      { key: "personal", label: "個人剖析", desc: "六大人生實戰專論・行動紅綠燈・黃金十年", icon: UserCheck },
      { key: "cross", label: "交叉驗證", desc: "東西十脈・6×10熱力矩陣・仲裁", icon: Scale },
    ],
  },
  {
    group: "原局命盤",
    items: [
      { key: "bazi", label: "八字姓名", desc: "窮通・三命・滴天髓・康熙五格", icon: BookOpen },
      { key: "ziwei", label: "紫微斗數", desc: "十二宮三方四正・骨髓賦36古籍", icon: Layers },
      { key: "natal", label: "西洋星盤", desc: "NASA星曆・36旬度・恆星・吠陀大運", icon: Orbit },
      { key: "humandesign", label: "人類圖", desc: "64閘門・基因天命三階頻率光譜", icon: Fingerprint },
    ],
  },
  {
    group: "流運占決",
    items: [
      { key: "kline", label: "運勢 K 線", desc: "45年人生大運流年 OHLC 走勢", icon: TrendingUp },
      { key: "tarot", label: "塔羅盧恩", desc: "78塔羅・3D卡巴拉・刺青與水晶工坊", icon: Wand2 },
      { key: "liuyao", label: "六爻梅花", desc: "京房六爻・梅花易數・大六壬三傳", icon: Coins },
      { key: "tools", label: "風水擇吉", desc: "奇門81格・玄空飛星八宅・合盤", icon: Compass },
    ],
  },
];

export const DESKTOP_TABS: NavItemConfig[] = NAV_GROUPS.flatMap((g) => g.items);

const MOBILE_PRIMARY_TABS: {
  key: TabKey;
  shortLabel: string;
  matchKeys: TabKey[];
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "overview", shortLabel: "總論", matchKeys: ["overview", "personal", "cross"], icon: ScrollText },
  { key: "bazi", shortLabel: "八字", matchKeys: ["bazi"], icon: BookOpen },
  { key: "ziwei", shortLabel: "紫微", matchKeys: ["ziwei"], icon: Layers },
  { key: "natal", shortLabel: "星盤", matchKeys: ["natal"], icon: Orbit },
  { key: "humandesign", shortLabel: "人類圖", matchKeys: ["humandesign"], icon: Fingerprint },
  { key: "kline", shortLabel: "占決", matchKeys: ["kline", "tarot", "liuyao", "tools"], icon: TrendingUp },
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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-strong)] bg-[var(--bg-page)]/94 backdrop-blur-xl shadow-[0_-8px_28px_-12px_rgba(36,27,19,0.28)] pb-[max(0.4rem,env(safe-area-inset-bottom))] no-print"
    >
      <div className="grid grid-cols-6 gap-0.5 px-1.5 pt-1.5 pb-1">
        {MOBILE_PRIMARY_TABS.map(({ key, shortLabel, matchKeys, icon: Icon }) => {
          const active = matchKeys.includes(activeTab);
          return (
            <button
              key={key}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                onChange(key);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`relative flex flex-col items-center justify-center min-h-[46px] py-1 rounded-xl gap-1 transition-colors cursor-pointer active:scale-95 ${
                active ? "tone-cinnabar font-extrabold" : "text-[var(--text-muted)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-bottom-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[var(--accent-cinnabar-bg)] border border-[var(--accent-cinnabar)]/25"
                />
              )}
              {active && (
                <motion.span
                  layoutId="mobile-bottom-active-bar"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute top-0.5 w-5 h-[2.5px] rounded-full bg-[var(--accent-cinnabar)]"
                />
              )}
              <Icon className={`relative z-10 w-[18px] h-[18px] transition-transform ${active ? "scale-105" : ""}`} />
              <span className="relative z-10 text-[10.5px] leading-none tracking-tight">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

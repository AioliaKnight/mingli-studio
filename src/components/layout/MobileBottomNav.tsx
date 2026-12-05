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
      { key: "overview", label: "全盤總論", desc: "整體盤勢・六維雷達・大師總評", icon: ScrollText },
      { key: "personal", label: "個人剖析", desc: "四大人生專論・12月流月・印卡", icon: UserCheck },
      { key: "cross", label: "交叉驗證", desc: "東西十脈・6×10熱力矩陣・仲裁", icon: Scale },
    ],
  },
  {
    group: "原局命盤",
    items: [
      { key: "bazi", label: "八字姓名", desc: "九典四柱・六十日柱・康熙五格", icon: BookOpen },
      { key: "ziwei", label: "紫微斗數", desc: "十二宮三方四正・化忌疊沖", icon: Layers },
      { key: "natal", label: "西洋星盤", desc: "NASA星曆・希臘歲運・印度月宿", icon: Orbit },
      { key: "humandesign", label: "人類圖", desc: "64閘門・九大能量中心與權威", icon: Fingerprint },
    ],
  },
  {
    group: "流運占決",
    items: [
      { key: "kline", label: "運勢 K 線", desc: "45年人生大運流年 OHLC 走勢", icon: TrendingUp },
      { key: "tarot", label: "塔羅盧恩", desc: "78張偉特塔羅・24古弗薩克盧恩", icon: Wand2 },
      { key: "liuyao", label: "六爻梅花", desc: "京房納甲六爻・邵康節梅花易數", icon: Coins },
      { key: "tools", label: "風水擇吉", desc: "九宮飛星八宅・雙人合盤・擇吉", icon: Compass },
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
  { key: "kline", shortLabel: "運勢占", matchKeys: ["kline", "tarot", "liuyao", "tools"], icon: TrendingUp },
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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-strong)] bg-[var(--bg-page)]/96 backdrop-blur-xl shadow-[0_-6px_22px_-12px_rgba(36,27,19,0.22)] pb-[max(0.35rem,env(safe-area-inset-bottom))] no-print"
    >
      <div className="grid grid-cols-6 gap-0.5 px-1.5 pt-1.5 pb-1">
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
              className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 rounded-xl gap-1 transition-all cursor-pointer active:scale-95 ${
                active
                  ? "tone-cinnabar bg-[var(--accent-cinnabar-bg)] font-extrabold"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {active && (
                <span className="absolute top-0.5 w-5 h-0.5 rounded-full bg-[var(--accent-cinnabar)]" />
              )}
              <Icon className={`w-[18px] h-[18px] ${active ? "scale-105" : ""}`} />
              <span className="text-[10.5px] leading-none tracking-tight">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

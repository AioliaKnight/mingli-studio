export type PlanTier = "free" | "pro" | "master";

export type PremiumFeatureKey =
  | "cross_full_dimensions"
  | "bazi_classical_citations"
  | "fortune_kline_full"
  | "ziwei_huaji_alerts"
  | "compat_and_timing"
  | "json_export"
  | "unlimited_profiles";

export interface PricingPlan {
  tier: PlanTier;
  name: string;
  tagline: string;
  monthlyPriceTwd: number;
  yearlyPriceTwd: number;
  monthlyPriceUsd: string;
  badge?: string;
  highlights: string[];
  ctaLabel: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    tier: "free",
    name: "免費體驗版",
    tagline: "快速完成個人基礎排盤與入門解讀",
    monthlyPriceTwd: 0,
    yearlyPriceTwd: 0,
    monthlyPriceUsd: "$0",
    highlights: [
      "天文真太陽時校正與四柱八字基礎排盤",
      "紫微斗數 12 宮互動命盤（三方四正高亮）",
      "京房八宮六爻納甲即時起卦",
      "跨體系交叉驗證（前 2 大核心維度預覽）",
      "本機最多儲存 2 組常用命盤檔案",
    ],
    ctaLabel: "目前方案",
  },
  {
    tier: "pro",
    name: "專業推演版 Pro",
    tagline: "完整五大體系交叉驗證與 45 年運勢 K 線",
    monthlyPriceTwd: 299,
    yearlyPriceTwd: 2490,
    monthlyPriceUsd: "$9.9",
    badge: "最受歡迎",
    highlights: [
      "解鎖全部 5 維跨體系交叉驗證與溯源證據鏈",
      "解鎖《子平真詮》《窮通寶典》《滴天髓》九典深度論斷",
      "解鎖 45 年人生運勢 K 線圖＋一鍵匯出 JSON",
      "解鎖紫微流年化忌疊沖警報與壓力溫度計",
      "解鎖雙人八字合盤配對＋未來 7 日個人化擇吉",
      "無限儲存家人、伴侶與合夥人命盤檔案",
    ],
    ctaLabel: "升級 Pro 解鎖全部",
  },
  {
    tier: "master",
    name: "尊榮顧問版 Master",
    tagline: "面向高階決策者、命理創作者與 API 開發者",
    monthlyPriceTwd: 699,
    yearlyPriceTwd: 5990,
    monthlyPriceUsd: "$22.9",
    badge: "商轉／API 專用",
    highlights: [
      "包含專業版 Pro 全部功能與無上限推演",
      "一鍵匯出全體系結構化 JSON（可直接餵給 AI 深度對話）",
      "預留專屬 AI 命理師一對一深度解盤額度",
      "預留 REST API Key 權限（支援串接自有 App／Bot）",
      "優先體驗未來新體系（印度占星／進階奇門轉盤）",
    ],
    ctaLabel: "升級 Master",
  },
];

const FEATURE_MIN_TIER: Record<PremiumFeatureKey, PlanTier> = {
  cross_full_dimensions: "pro",
  bazi_classical_citations: "pro",
  fortune_kline_full: "pro",
  ziwei_huaji_alerts: "pro",
  compat_and_timing: "pro",
  json_export: "pro",
  unlimited_profiles: "pro",
};

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  pro: 1,
  master: 2,
};

export function hasFeatureAccess(currentTier: PlanTier, feature: PremiumFeatureKey): boolean {
  return TIER_RANK[currentTier] >= TIER_RANK[FEATURE_MIN_TIER[feature]];
}

/**
 * Commercial Paywall Mode:
 * - "demo" (default before payment keys are configured): allows instant preview switching between Free / Pro / Master.
 * - "enforced": set NEXT_PUBLIC_PAYWALL_MODE=enforced in Vercel when Stripe / ECPay / Binance Pay is live.
 */
export function isPaywallEnforced(): boolean {
  return process.env.NEXT_PUBLIC_PAYWALL_MODE === "enforced";
}

export type PlanTier = "free" | "pro" | "master";

export type PremiumFeatureKey =
  | "cross_full_dimensions"
  | "personal_deep_dossier"
  | "bazi_classical_citations"
  | "fortune_kline_full"
  | "ziwei_huaji_alerts"
  | "compat_and_timing"
  | "unlimited_consult"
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
    tagline: "完整體驗九脈合參全盤總論與基礎精算排盤",
    monthlyPriceTwd: 0,
    yearlyPriceTwd: 0,
    monthlyPriceUsd: "$0",
    highlights: [
      "九脈全盤總論、六維能量雷達與古典詩批（支援列印 PDF）",
      "個人性格原廠剖析、事業藍圖、12 個月流月與古風分享卡",
      "秒級天文真太陽時、NASA 星盤、人類圖 64 閘門、78 張偉特塔羅與京房六爻",
      "「天機問事顧問」一對一命盤問答（體驗 3 次）",
      "本機最多儲存 2 組常用命盤檔案",
    ],
    ctaLabel: "目前方案",
  },
  {
    tier: "pro",
    name: "專業推演版 Pro",
    tagline: "解鎖全部深度個人專論、45 年 K 線與無限命盤問事",
    monthlyPriceTwd: 299,
    yearlyPriceTwd: 2490,
    monthlyPriceUsd: "$9.9",
    badge: "最受歡迎",
    highlights: [
      "解鎖個人「財富守財風控」與「親密關係伴侶畫像」深度專論",
      "解鎖無限次「天機問事顧問」一對一命盤深度問答",
      "解鎖完整 5 維跨體系交叉驗證與《躍淵》反證檢核",
      "解鎖《滴天髓》《窮通寶典》《三命通會》60 日柱九典詳批",
      "解鎖 45 年人生運勢 K 線圖、紫微化忌疊沖與雙人合盤／7日擇吉",
      "無限儲存家人、伴侶與商業合夥人命盤檔案",
    ],
    ctaLabel: "升級 Pro 解鎖全卷",
  },
  {
    tier: "master",
    name: "尊榮顧問版 Master",
    tagline: "面向高階決策者、命理創作者與商業 API 開發者",
    monthlyPriceTwd: 699,
    yearlyPriceTwd: 5990,
    monthlyPriceUsd: "$22.9",
    badge: "商轉／顧問專用",
    highlights: [
      "包含專業推演版 Pro 全部無限權益與尊榮標章",
      "一鍵匯出九脈全體系結構化 JSON（可直接串接外部 AI 工作流）",
      "支援進階 LLM 增強問事模式（串接自有 OpenAI / Gemini API）",
      "預留商業 REST API Key 權限（支援嵌入自有 App／LINE Bot）",
      "優先使用未來進階模組（印度占星、奇門進階飛盤與客戶管理後台）",
    ],
    ctaLabel: "升級 Master 尊榮版",
  },
];

const FEATURE_MIN_TIER: Record<PremiumFeatureKey, PlanTier> = {
  cross_full_dimensions: "pro",
  personal_deep_dossier: "pro",
  bazi_classical_citations: "pro",
  fortune_kline_full: "pro",
  ziwei_huaji_alerts: "pro",
  compat_and_timing: "pro",
  unlimited_consult: "pro",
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

export function isPaywallEnforced(): boolean {
  return process.env.NEXT_PUBLIC_PAYWALL_MODE === "enforced";
}

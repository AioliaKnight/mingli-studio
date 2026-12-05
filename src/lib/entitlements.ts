export type PlanTier = "free" | "pro" | "master";

export type PremiumFeatureKey =
  | "pro_strategic_dossier"
  | "cross_full_dimensions"
  | "personal_deep_dossier"
  | "bazi_classical_citations"
  | "fortune_kline_full"
  | "ziwei_huaji_alerts"
  | "compat_and_timing"
  | "unlimited_consult"
  | "json_export"
  | "unlimited_profiles"
  | "master_api_playbook";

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
    tagline: "完整體驗十脈合參總覽與天文真太陽時排盤",
    monthlyPriceTwd: 0,
    yearlyPriceTwd: 0,
    monthlyPriceUsd: "$0",
    highlights: [
      "全盤總論、六維盤勢雷達與古典詩批（支援列印 PDF）",
      "七脈 6×7 投票熱力矩陣＋前三大維度交叉驗證",
      "真太陽時八字、紫微十二宮、NASA 星盤、人類圖與 78 張塔羅",
      "「天機問事顧問」一對一命盤問答（免費體驗 3 次）",
      "本機最多儲存 2 組常用命盤檔案",
    ],
    ctaLabel: "目前方案",
  },
  {
    tier: "pro",
    name: "專業推演版 Pro",
    tagline: "為重大生涯、投資與關係決策打造的深度全卷",
    monthlyPriceTwd: 299,
    yearlyPriceTwd: 2490,
    monthlyPriceUsd: "$9.9",
    badge: "最受歡迎・省30%",
    highlights: [
      "解鎖「未來三年戰略藍圖 × 四季攻守曆 × 財官攻防矩陣」深析專卷",
      "解鎖全部 6 維七脈交叉驗證、分歧調停策略與反證檢核",
      "解鎖個人「財富守財風控」與「親密關係伴侶畫像」深度專論",
      "解鎖《滴天髓》《窮通寶典》《三命通會》60 日柱九典詳批",
      "解鎖 45 年人生運勢 K 線、紫微化忌疊沖、合盤配對與 7 日擇吉",
      "無限次「天機問事顧問」問答＋無限組親友／合夥人命盤管理",
    ],
    ctaLabel: "立即升級 Pro 全卷",
  },
  {
    tier: "master",
    name: "尊榮顧問版 Master",
    tagline: "高階決策者、命理創作者與商業工作流旗艦方案",
    monthlyPriceTwd: 699,
    yearlyPriceTwd: 5990,
    monthlyPriceUsd: "$22.9",
    badge: "顧問／商轉旗艦",
    highlights: [
      "包含專業推演版 Pro 全部深度專卷與無限權益",
      "解鎖「高階決策協議書」與全體系結構化 JSON 一鍵匯出",
      "支援進階 LLM 增強問事模式（自由串接自有 OpenAI / Gemini）",
      "預留商業 REST API Key 權限（可嵌入 App / LINE Bot / 內容工作流）",
      "優先解鎖後續高階模組（客戶檔案管理、奇門飛盤與專屬顧問報告版型）",
    ],
    ctaLabel: "升級 Master 尊榮版",
  },
];

export const FEATURE_MIN_TIER: Record<PremiumFeatureKey, PlanTier> = {
  pro_strategic_dossier: "pro",
  cross_full_dimensions: "pro",
  personal_deep_dossier: "pro",
  bazi_classical_citations: "pro",
  fortune_kline_full: "pro",
  ziwei_huaji_alerts: "pro",
  compat_and_timing: "pro",
  unlimited_consult: "pro",
  json_export: "master",
  unlimited_profiles: "pro",
  master_api_playbook: "master",
};

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  pro: 1,
  master: 2,
};

export function hasFeatureAccess(currentTier: PlanTier, feature: PremiumFeatureKey): boolean {
  return TIER_RANK[currentTier] >= TIER_RANK[FEATURE_MIN_TIER[feature]];
}

export function getRequiredTier(feature: PremiumFeatureKey): PlanTier {
  return FEATURE_MIN_TIER[feature];
}

export function isPaywallEnforced(): boolean {
  return process.env.NEXT_PUBLIC_PAYWALL_MODE === "enforced";
}

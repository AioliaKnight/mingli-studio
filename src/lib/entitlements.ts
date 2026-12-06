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
    name: "免費探索版",
    tagline: "大眾日常探索首選：完整體驗東西十脈排盤與古籍白話解讀",
    monthlyPriceTwd: 0,
    yearlyPriceTwd: 0,
    monthlyPriceUsd: "$0",
    highlights: [
      "東西十脈全盤總論、六維能量雷達、好壞明講總斷與 PDF 列印",
      "6×10 東西十脈投票熱力矩陣（開放前三大維度交叉驗證）",
      "真太陽時八字、紫微十二宮、NASA 星盤、人類圖與 78 張實圖三軸塔羅",
      "3D 卡巴拉生命之樹、古弗薩克 24 盧恩、29 座典籍百科（⌘K 速查）",
      "「天機問事顧問」免費體驗 3 次＋本機儲存 2 組常用命造檔案",
    ],
    ctaLabel: "目前方案",
  },
  {
    tier: "pro",
    name: "專業推演版 Pro",
    tagline: "為重大生涯、轉職、財富與關係決策打造的深度全卷",
    monthlyPriceTwd: 299,
    yearlyPriceTwd: 2490,
    monthlyPriceUsd: "$9.9",
    badge: "大眾首選・年繳省30%",
    highlights: [
      "解鎖「未來三年戰略藍圖 × 四季攻守曆 × 財官攻防矩陣」深析專卷",
      "解鎖全部 6 維十脈 6×10 交叉驗證、分歧調停策略與邏輯反證檢核",
      "解鎖個人剖析六大人生專論全開（含財富風控＆理想伴侶畫像）",
      "解鎖《窮通寶鑑》《滴天髓》《三命通會》120 調候與 60 日柱原典詳批",
      "解鎖 45 年人生運勢 K 線、紫微三代疊宮化忌、雙人合盤與 7 日個人化擇吉",
      "無限次「天機問事顧問」深度問答＋無限組親友／伴侶／合夥人命造管理",
    ],
    ctaLabel: "立即升級 Pro 全卷",
  },
  {
    tier: "master",
    name: "命理師工作台 Master",
    tagline: "專為專業命理師、塔羅顧問與玄學內容創作者打造的旗艦工作台",
    monthlyPriceTwd: 699,
    yearlyPriceTwd: 5990,
    monthlyPriceUsd: "$22.9",
    badge: "專業命理師／顧問旗艦",
    highlights: [
      "包含專業推演版 Pro 全數十脈深析專卷與無限問事權益",
      "專屬啟用「專業命理師工作台模式」（完整術語・古籍原典・參數權重明細）",
      "客戶命造 CRM 檔案庫（客戶標籤分類・私人論命備註・一鍵雙人合盤）",
      "顧問級報告一鍵匯出（Markdown 命書・結構化 JSON・自訂工作室署名 PDF）",
      "支援進階自訂 LLM 增強問事與商業 REST API Key 預留串接權限",
    ],
    ctaLabel: "升級 Master 工作台",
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

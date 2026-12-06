"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PRICING_PLANS, isPaywallEnforced, type PlanTier } from "@/lib/entitlements";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Crown,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

interface PricingModalProps {
  open: boolean;
  currentTier: PlanTier;
  onSelectTier: (tier: PlanTier) => void;
  onClose: () => void;
}

const COMPARE_ROWS: { label: string; free: string; pro: string; master: string }[] = [
  { label: "全盤總論・六維雷達・古風命格印卡", free: "完整開放", pro: "完整開放", master: "完整開放" },
  { label: "東西十脈 6×10 交叉驗證熱力矩陣", free: "前 3 維", pro: "全部 6 維＋分歧調停", master: "全部 6 維＋原典權重明細" },
  { label: "78 張實圖三軸塔羅・3D 卡巴拉・24 盧恩", free: "完整開放", pro: "完整開放", master: "完整開放＋命理師解析模式" },
  { label: "未來三年戰略藍圖 × 四季攻守曆 × 財官矩陣", free: "—", pro: "完整專卷", master: "完整專卷" },
  { label: "個人剖析六大人生專論（含財富／伴侶）", free: "性格・事業・健康・貴人", pro: "六大專論全開", master: "六大專論全開" },
  { label: "八字古籍原典詳批・45年運勢 K 線", free: "近 7 年預覽", pro: "45 年完整全圖", master: "45 年完整全圖" },
  { label: "紫微三代疊宮・雙人合盤・7日個人擇吉", free: "基礎命盤", pro: "完整解鎖", master: "完整解鎖" },
  { label: "天機一對一問事顧問", free: "體驗 3 次", pro: "無限次深度問答", master: "無限次＋自訂 LLM" },
  { label: "客戶檔案管理・Markdown/JSON・自訂署名報告", free: "2 組命造", pro: "無限親友命造", master: "完整命理師工作台開放" },
];

export function PricingModal({
  open,
  currentTier,
  onSelectTier,
  onClose,
}: PricingModalProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const [provider, setProvider] = useState<"stripe" | "ecpay" | "binance_pay">("stripe");
  const [processingTier, setProcessingTier] = useState<PlanTier | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [showSandboxHint, setShowSandboxHint] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const enforced = isPaywallEnforced();

  const handleCheckout = async (tier: PlanTier) => {
    if (tier === "free") {
      onSelectTier("free");
      setNotice("已切換回免費體驗版。");
      return;
    }

    setProcessingTier(tier);
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, billingCycle: billing, provider }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "結帳失敗");
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      onSelectTier(data.activatedTier || tier);
      setNotice(data.message || `已成功啟用 ${tier === "master" ? "Master 尊榮顧問版" : "Pro 專業推演版"}！`);
    } finally {
      setProcessingTier(null);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card antique-frame w-full sm:max-w-4xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Luxury Editorial Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="font-serif-editorial font-extrabold text-base sm:text-xl flex items-center gap-2 tracking-wide">
              <span className="w-7 h-7 rounded-lg seal-stamp inline-flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4" />
              </span>
              天機玄樞・尊榮會員方案
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              兼顧大眾自我探索與專業命理師實務工作台：解鎖東西十脈 6×10 深析、45 年運勢 K 線與顧問級命書匯出
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer hover:border-[var(--border-strong)]"
            aria-label="關閉方案頁"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
          {/* Trust Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-3.5 py-2 rounded-xl surface-elevated border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-main)]">
                <Sparkles className="w-3.5 h-3.5 tone-gold" />
                東西十脈天文精算
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 tone-jade" />
                生辰檔案本機加密
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 tone-indigo" />
                無綁約・隨時取消
              </span>
            </div>

            {!enforced && (
              <button
                type="button"
                onClick={() => setShowSandboxHint((v) => !v)}
                className="text-[10.5px] tone-gold font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Info className="w-3 h-3" />
                體驗切換說明
              </button>
            )}
          </div>

          {showSandboxHint && !enforced && (
            <div className="text-[11px] text-[var(--text-muted)] surface-elevated rounded-xl p-3 leading-relaxed border border-[var(--border-strong)]/60">
              目前為免扣款商業體驗模式：點擊任一方案按鈕即可立即切換 Free / Pro / Master 體驗完整深度專卷。上線正式收款時僅需設定環境變數 <code className="px-1 rounded surface-card">NEXT_PUBLIC_PAYWALL_MODE=enforced</code> 並綁定金流金鑰。
            </div>
          )}

          {/* Billing Cycle & Payment Provider Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl p-1 surface-elevated text-xs border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                  billing === "monthly" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                月繳方案
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer flex items-center gap-1.5 transition-colors ${
                  billing === "yearly" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                年繳方案
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#1b664f] text-[#fcf8ef] font-extrabold">
                  省30%
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  ["stripe", "信用卡 / Apple Pay", CreditCard],
                  ["ecpay", "綠界 / LINE Pay", ShieldCheck],
                  ["binance_pay", "Binance Pay", Wallet],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setProvider(id)}
                  className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer border transition-colors ${
                    provider === id
                      ? "pill-gold font-bold border-[var(--border-strong)]"
                      : "surface-elevated border-transparent text-[var(--text-muted)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {notice && (
            <div className="rounded-xl p-3 text-xs pill-jade font-bold">
              ✦ {notice}
            </div>
          )}

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRICING_PLANS.map((plan) => {
              const isCurrent = currentTier === plan.tier;
              const isPro = plan.tier === "pro";
              const isMaster = plan.tier === "master";
              const displayPrice =
                plan.monthlyPriceTwd === 0
                  ? "NT$ 0"
                  : billing === "yearly"
                  ? `NT$ ${Math.round(plan.yearlyPriceTwd / 12)}`
                  : `NT$ ${plan.monthlyPriceTwd}`;

              return (
                <div
                  key={plan.tier}
                  className={`rounded-2xl p-5 flex flex-col justify-between gap-4 border transition-all ${
                    isPro
                      ? "border-2 border-[var(--accent-cinnabar)]/75 bg-[var(--accent-gold-bg)]/45 shadow-lg relative"
                      : isMaster
                      ? "border-[var(--border-strong)] surface-card shadow-md"
                      : "surface-elevated border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="min-h-[22px] flex items-center">
                        {plan.badge ? (
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-md font-bold whitespace-nowrap ${
                              isPro ? "seal-stamp" : "tag-slip pill-gold"
                            }`}
                          >
                            {plan.badge}
                          </span>
                        ) : (
                          <span className="tag-slip text-[10px] text-[var(--text-muted)]">入門免費</span>
                        )}
                      </div>
                      <h4 className="font-serif-editorial font-extrabold text-base leading-snug">{plan.name}</h4>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-snug">{plan.tagline}</p>

                    <div className="pt-1">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-extrabold">{displayPrice}</span>
                        {plan.monthlyPriceTwd > 0 && (
                          <span className="text-xs text-[var(--text-muted)]">/ 月</span>
                        )}
                      </div>
                      {plan.monthlyPriceTwd > 0 && (
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {billing === "yearly"
                            ? `年繳 NT$ ${plan.yearlyPriceTwd.toLocaleString()}（現省 NT$ ${(plan.monthlyPriceTwd * 12 - plan.yearlyPriceTwd).toLocaleString()}）`
                            : `約 ${plan.monthlyPriceUsd} USD · 隨時可取消`}
                        </div>
                      )}
                    </div>

                    <ul className="space-y-2 pt-2.5 border-t border-[var(--border-subtle)] text-xs">
                      {plan.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 tone-jade shrink-0 mt-0.5" />
                          <span className="leading-snug">{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={processingTier !== null}
                    onClick={() => handleCheckout(plan.tier)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold cursor-pointer transition-all active:scale-[0.98] ${
                      isCurrent
                        ? "surface-card pill-jade"
                        : isPro
                        ? "btn-imperial shadow-md"
                        : "surface-card border border-[var(--border-strong)] hover:border-[var(--accent-cinnabar)]"
                    }`}
                  >
                    {processingTier === plan.tier
                      ? "啟用中..."
                      : isCurrent
                      ? "✓ 目前使用此方案"
                      : plan.ctaLabel}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Collapsible Feature Comparison Matrix (keeps modal clean by default!) */}
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className="w-full py-2 px-3 rounded-xl surface-elevated hover:border-[var(--border-strong)] border border-transparent text-xs font-bold flex items-center justify-between cursor-pointer"
            >
              <span className="tone-gold">查看完整方案權益對照表（Free / Pro / Master）</span>
              {showCompare ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showCompare && (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[480px] text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-strong)] text-left">
                      <th className="py-2 pr-2 text-[var(--text-muted)]">解析項目</th>
                      <th className="py-2 px-2 text-center">免費版</th>
                      <th className="py-2 px-2 text-center tone-cinnabar font-extrabold">Pro 專業版</th>
                      <th className="py-2 pl-2 text-center tone-gold font-extrabold">Master 尊榮版</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]/60">
                    {COMPARE_ROWS.map((row) => (
                      <tr key={row.label}>
                        <td className="py-2 pr-2 font-medium">{row.label}</td>
                        <td className="py-2 px-2 text-center text-[var(--text-muted)]">{row.free}</td>
                        <td className="py-2 px-2 text-center font-bold tone-jade">{row.pro}</td>
                        <td className="py-2 pl-2 text-center font-bold tone-gold">{row.master}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

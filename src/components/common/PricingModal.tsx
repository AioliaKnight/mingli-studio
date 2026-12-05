"use client";

import React, { useState } from "react";
import { PRICING_PLANS, isPaywallEnforced, type PlanTier } from "@/lib/entitlements";
import { Check, CreditCard, Crown, ShieldCheck, Wallet, X } from "lucide-react";

interface PricingModalProps {
  open: boolean;
  currentTier: PlanTier;
  onSelectTier: (tier: PlanTier) => void;
  onClose: () => void;
}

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

  if (!open) return null;

  const enforced = isPaywallEnforced();

  const handleCheckout = async (tier: PlanTier) => {
    if (tier === "free") {
      onSelectTier("free");
      setNotice("已切換為免費體驗版（可預覽商業付費牆效果）。");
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
      setNotice(data.message || "已啟用方案");
    } finally {
      setProcessingTier(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card w-full sm:max-w-4xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
              <Crown className="w-5 h-5 text-[var(--accent-gold)]" />
              升級天機玄樞商業會員方案
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              完整解鎖五大體系交叉驗證、45 年人生運勢 K 線、九典溯源、化忌疊沖與合盤擇吉
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer"
            aria-label="關閉定價頁"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Billing Cycle & Payment Provider Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl p-1 surface-elevated text-xs">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                  billing === "monthly" ? "bg-[var(--accent-gold)] text-black" : "text-[var(--text-muted)]"
                }`}
              >
                月繳方案
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer flex items-center gap-1 ${
                  billing === "yearly" ? "bg-[var(--accent-gold)] text-black" : "text-[var(--text-muted)]"
                }`}
              >
                年繳方案
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-600 text-white">省30%</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-muted)]">預留支付通道：</span>
              {(
                [
                  ["stripe", "Stripe / Apple Pay", CreditCard],
                  ["ecpay", "綠界 / LINE Pay", ShieldCheck],
                  ["binance_pay", "Binance Pay (USDT)", Wallet],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setProvider(id)}
                  className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer border ${
                    provider === id
                      ? "border-[var(--accent-gold)] bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] font-bold"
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
            <div className="rounded-xl p-3 text-xs bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
              {notice}
            </div>
          )}

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRICING_PLANS.map((plan) => {
              const isCurrent = currentTier === plan.tier;
              const displayPrice =
                plan.monthlyPriceTwd === 0
                  ? "NT$ 0"
                  : billing === "yearly"
                  ? `NT$ ${Math.round(plan.yearlyPriceTwd / 12)} / 月`
                  : `NT$ ${plan.monthlyPriceTwd} / 月`;

              return (
                <div
                  key={plan.tier}
                  className={`rounded-2xl p-5 flex flex-col justify-between gap-4 border ${
                    plan.tier === "pro"
                      ? "border-[var(--accent-gold)] bg-[var(--accent-gold)]/[0.06] shadow-lg"
                      : "surface-elevated border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-extrabold text-base">{plan.name}</h4>
                      {plan.badge && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-gold)] text-black font-bold">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{plan.tagline}</p>

                    <div className="pt-1">
                      <div className="text-2xl font-extrabold">{displayPrice}</div>
                      {plan.monthlyPriceTwd > 0 && (
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {billing === "yearly"
                            ? `年繳 NT$ ${plan.yearlyPriceTwd.toLocaleString()}（約 ${plan.monthlyPriceUsd}/月起）`
                            : `約 ${plan.monthlyPriceUsd} USD · 隨時可取消`}
                        </div>
                      )}
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
                      {plan.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={processingTier !== null}
                    onClick={() => handleCheckout(plan.tier)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                      isCurrent
                        ? "surface-card border border-emerald-500/50 text-emerald-400"
                        : plan.tier === "pro"
                        ? "bg-[var(--accent-gold)] text-black hover:opacity-90"
                        : "surface-card hover:border-[var(--accent-gold)]"
                    }`}
                  >
                    {processingTier === plan.tier
                      ? "處理中..."
                      : isCurrent
                      ? "✓ 目前使用此方案"
                      : plan.ctaLabel}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] text-[var(--text-muted)] surface-elevated rounded-xl p-3.5 leading-relaxed">
            <strong>商業化架構說明：</strong>
            目前處於「{enforced ? "正式收費模式" : "商業演示沙盒模式"}」——你可以自由點擊上方卡片即時切換
            Free / Pro / Master，體驗完整付費牆攔截與解鎖流程。未來只要在 Vercel 設定
            <code className="mx-1 px-1 py-0.5 rounded surface-card">NEXT_PUBLIC_PAYWALL_MODE=enforced</code>
            並填入 Stripe / 綠界 / Binance Pay API Key，即可直接開始收款。
          </div>
        </div>
      </div>
    </div>
  );
}

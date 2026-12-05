"use client";

import React from "react";
import { hasFeatureAccess, type PlanTier, type PremiumFeatureKey } from "@/lib/entitlements";
import { Crown, Lock, Sparkles } from "lucide-react";

interface PaywallGateProps {
  tier: PlanTier;
  feature: PremiumFeatureKey;
  title: string;
  description: string;
  bullets: string[];
  onUpgradeClick: () => void;
  children: React.ReactNode;
}

export function PaywallGate({
  tier,
  feature,
  title,
  description,
  bullets,
  onUpgradeClick,
  children,
}: PaywallGateProps) {
  if (hasFeatureAccess(tier, feature)) {
    return <>{children}</>;
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[var(--accent-gold)]/40">
      {/* Blurred preview underneath to create commercial conversion pull */}
      <div className="pointer-events-none select-none blur-[6px] opacity-40 max-h-[340px] overflow-hidden">
        {children}
      </div>

      {/* Commercial Unlock Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-page)] via-[var(--bg-page)]/90 to-[var(--bg-page)]/60 flex items-center justify-center p-4 sm:p-6">
        <div className="surface-card max-w-md w-full rounded-2xl p-5 sm:p-6 text-center space-y-3.5 shadow-2xl border border-[var(--accent-gold)]/60">
          <div className="w-11 h-11 rounded-2xl bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/50 mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5 text-[var(--accent-gold)]" />
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold)] flex items-center justify-center gap-1">
              <Crown className="w-3.5 h-3.5" />
              Pro 專業版專屬深度分析
            </div>
            <h4 className="text-base sm:text-lg font-extrabold">{title}</h4>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{description}</p>
          </div>

          <ul className="text-left text-xs space-y-1.5 surface-elevated rounded-xl p-3">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onUpgradeClick}
            className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent-gold)] text-black font-extrabold text-sm hover:opacity-90 cursor-pointer shadow-lg"
          >
            查看方案並立即解鎖
          </button>
          <p className="text-[10px] text-[var(--text-muted)]">
            支援未來一鍵串接 Stripe / 綠界 LINE Pay / Binance Pay · 目前可於方案頁免費體驗切換
          </p>
        </div>
      </div>
    </div>
  );
}

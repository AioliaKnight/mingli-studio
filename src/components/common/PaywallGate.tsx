"use client";

import React from "react";
import {
  getRequiredTier,
  hasFeatureAccess,
  type PlanTier,
  type PremiumFeatureKey,
} from "@/lib/entitlements";
import { Crown, Lock, ShieldCheck, Sparkles } from "lucide-react";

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

  const reqTier = getRequiredTier(feature);
  const isMasterOnly = reqTier === "master";

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-card)]">
      {/* Blurred authentic content peek */}
      <div className="pointer-events-none select-none blur-[5px] opacity-45 max-h-[360px] overflow-hidden">
        {children}
      </div>

      {/* Luxury Classical Unlock Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-page)] via-[var(--bg-page)]/92 to-[var(--bg-page)]/55 flex items-center justify-center p-4 sm:p-6">
        <div className="antique-frame max-w-lg w-full rounded-2xl p-5 sm:p-6 text-center space-y-3.5 shadow-2xl">
          <div className="flex items-center justify-center gap-2">
            <span className="w-9 h-9 rounded-xl seal-stamp inline-flex items-center justify-center shadow-md">
              {isMasterOnly ? <Crown className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${isMasterOnly ? "pill-cinnabar" : "pill-gold"}`}>
              {isMasterOnly ? "Master 尊榮顧問版獨家專卷" : "Pro 專業推演版深度解析"}
            </span>
          </div>

          <div className="space-y-1">
            <h4 className="font-serif-editorial text-base sm:text-lg font-extrabold tracking-wide">
              {title}
            </h4>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{description}</p>
          </div>

          <ul className="text-left text-xs space-y-1.5 surface-elevated rounded-xl p-3.5 border border-[var(--border-subtle)]">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 tone-gold shrink-0 mt-0.5" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-0.5">
            <button
              type="button"
              onClick={onUpgradeClick}
              className="w-full py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm cursor-pointer shadow-lg active:scale-[0.98]"
            >
              {isMasterOnly ? "升級 Master 解鎖尊榮專卷 ✦" : "升級 Pro 解鎖深度全卷（NT$ 208/月起）✦"}
            </button>
            <div className="flex items-center justify-center gap-3 text-[10.5px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 tone-jade" />
                本機隱私加密
              </span>
              <span>·</span>
              <span>隨時可取消</span>
              <span>·</span>
              <span>支援信用卡 / LINE Pay / USDT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

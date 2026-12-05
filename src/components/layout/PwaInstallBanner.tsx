"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register Service Worker for offline shell & PWA installability
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDetected = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDetected);

    const wasDismissed = sessionStorage.getItem("mingli_pwa_dismissed") === "1";
    if (!standalone && !wasDismissed) {
      setDismissed(false);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setDismissed(true);
    } else if (isIos) {
      setShowIosGuide((v) => !v);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("mingli_pwa_dismissed", "1");
  };

  return (
    <div className="surface-card rounded-2xl p-3.5 border border-[var(--accent-gold)]/40 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-xl bg-[var(--accent-gold)]/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[var(--accent-gold)]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold truncate">安裝到手機主畫面</div>
              <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                全螢幕 App 模式隨時查盤起卦
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleInstall}
              className="text-[11px] px-2.5 py-1.5 rounded-lg bg-[var(--accent-gold)] text-[#090b10] font-bold flex items-center gap-1 cursor-pointer"
            >
              {isIos ? <Share className="w-3 h-3" /> : <Download className="w-3 h-3" />}
              {isIos ? "安裝步驟" : "安裝"}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-lg surface-elevated cursor-pointer"
              aria-label="關閉提示"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      {showIosGuide && (
        <div className="text-[11px] surface-elevated rounded-xl p-2.5 text-[var(--text-muted)] leading-relaxed">
          iPhone / iPad 安裝步驟：點擊 Safari 下方工具列的 <strong>「分享圖示 ⬆️」</strong> → 往下滑選擇
          <strong>「加入主畫面」</strong> → 點擊右上角「新增」，即可從桌面直接以 App 模式開啟！
        </div>
      )}
    </div>
  );
}

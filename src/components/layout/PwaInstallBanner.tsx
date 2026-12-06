"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppDialog } from "@/components/common/AppDialog";
import {
  Download,
  MonitorDown,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_UNTIL_KEY = "mingli_pwa_dismiss_until_v2";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [updateWaiting, setUpdateWaiting] = useState(false);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOffline(!navigator.onLine);
    const onOffline = () => {
      setIsOffline(true);
      toast.info("已切換至離線閱讀模式・本機命盤與典籍百科皆可正常查閱");
    };
    const onOnline = () => {
      setIsOffline(false);
      toast.success("網路已恢復連線");
    };
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    // Register Service Worker & listen for graceful updates
    if ("serviceWorker" in navigator) {
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!reloading) {
          reloading = true;
          window.location.reload();
        }
      });

      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting) {
            waitingWorkerRef.current = reg.waiting;
            setUpdateWaiting(true);
          }
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                waitingWorkerRef.current = newWorker;
                setUpdateWaiting(true);
              }
            });
          });
        })
        .catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDetected = /iphone|ipad|ipod/.test(ua);
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const updateDeviceType = () => {
      const mobileDetected = iosDetected || /android|mobile/.test(ua) || !mqDesktop.matches;
      setIsDesktop(!mobileDetected);
    };
    setIsIos(iosDetected);
    updateDeviceType();
    mqDesktop.addEventListener?.("change", updateDeviceType);

    const dismissUntil = Number(localStorage.getItem(DISMISS_UNTIL_KEY) || "0");
    if (!standalone && Date.now() > dismissUntil) {
      setDismissed(false);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (Date.now() > dismissUntil) {
        setDismissed(false);
      }
    };
    const onAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setDismissed(true);
      toast.success("天機玄樞 App 已安裝完成！");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      mqDesktop.removeEventListener?.("change", updateDeviceType);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setDismissed(true);
      if (choice.outcome === "dismissed") {
        localStorage.setItem(DISMISS_UNTIL_KEY, String(Date.now() + SNOOZE_MS));
      }
    } else if (isIos) {
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_UNTIL_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleApplyUpdate = () => {
    if (waitingWorkerRef.current) {
      waitingWorkerRef.current.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };

  const showInstallCard = !isStandalone && !dismissed && (Boolean(deferredPrompt) || isIos);
  if (!isOffline && !updateWaiting && !showInstallCard) return null;

  return (
    <div className="space-y-2 no-print">
      {/* Live Offline Status Pill */}
      {isOffline && (
        <div className="surface-card rounded-2xl px-3.5 py-2.5 border border-[var(--accent-gold)]/55 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg pill-gold flex items-center justify-center shrink-0">
              <WifiOff className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <span className="font-bold tone-gold">離線閱讀模式</span>
              <span className="text-[var(--text-muted)] ml-1.5">
                本機命盤快取、16 座典籍百科與刺青／水晶工坊皆可離線運作
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Live Service Worker Update Ready Bar */}
      {updateWaiting && (
        <div className="antique-frame rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg pill-jade flex items-center justify-center shrink-0">
              <RefreshCw className="w-3.5 h-3.5" />
            </span>
            <span className="font-semibold truncate">
              偵測到新版天機玄樞典籍與功能已就緒，點擊立即無縫更新
            </span>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="text-[11px] px-3 py-1.5 rounded-lg btn-imperial font-bold shrink-0 cursor-pointer"
          >
            立即升級
          </button>
        </div>
      )}

      {/* Smart Device-Aware Install Prompt */}
      {showInstallCard && (
        <div className="surface-card rounded-2xl px-3.5 py-2.5 border border-[var(--accent-gold)]/40 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-xl pill-gold flex items-center justify-center shrink-0">
              {isDesktop ? (
                <MonitorDown className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold leading-snug">
                {isDesktop ? "安裝「天機玄樞」獨立桌面版 App" : "加入「天機玄樞」到主畫面"}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] leading-snug">
                {isDesktop
                  ? "支援離線查盤、全螢幕極致閱讀與捷徑直達八字／紫微／三式占決"
                  : "離線查盤・全螢幕閱讀・捷徑直達命盤"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            <button
              type="button"
              onClick={handleInstall}
              className="text-[11px] px-3 py-1.5 rounded-lg btn-imperial font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {isIos ? <Share className="w-3 h-3" /> : <Download className="w-3 h-3" />}
              {isIos ? "安裝步驟" : "安裝 App"}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-lg surface-elevated hover:border-[var(--border-strong)] cursor-pointer"
              aria-label="暫時隱藏安裝提示（7天）"
              title="7 天內不再提示"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Polished iOS Safari Installation Guide Modal */}
      <AppDialog
        open={showIosGuide}
        onOpenChange={setShowIosGuide}
        title="iPhone / iPad 安裝「天機玄樞」全螢幕 App"
        description="三步驟加入主畫面，離線也能隨時查閱本機命盤與 16 座古籍百科"
        icon={<Smartphone className="w-4 h-4" />}
        maxWidthClass="sm:max-w-md"
      >
        <div className="p-5 space-y-3 text-xs sm:text-[13px] leading-relaxed">
          {[
            {
              step: "01",
              title: "點擊 Safari 底部「分享」按鈕 ⬆️",
              desc: "位於螢幕下方工具列正中央（方形加向上箭頭圖示）。",
            },
            {
              step: "02",
              title: "往下滑動點選「加入主畫面」",
              desc: "點擊「加入主畫面（Add to Home Screen）」選項。",
            },
            {
              step: "03",
              title: "點擊右上角「新增」即完成！",
              desc: "桌面將出現「玄樞」專屬圖示，支援獨立全螢幕 App 體驗與離線閱讀。",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3 surface-elevated rounded-xl p-3 border border-[var(--border-subtle)]"
            >
              <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg pill-cinnabar shrink-0">
                {item.step}
              </span>
              <div>
                <div className="font-bold text-[var(--text-main)]">{item.title}</div>
                <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </AppDialog>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { AppDialog } from "@/components/common/AppDialog";
import type { TabKey } from "@/components/layout/MobileBottomNav";
import {
  ArrowRight,
  BookMarked,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  HardDrive,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Wand2,
  X,
} from "lucide-react";

interface OnboardingBannerProps {
  isDefaultDemo: boolean;
  hasSavedMemory: boolean;
  profileCount: number;
  workspaceMode: "explorer" | "pro";
  onOpenBirthForm: () => void;
  onOpenTour: () => void;
  onJumpTab: (tab: TabKey) => void;
  onSetWorkspaceMode: (mode: "explorer" | "pro") => void;
  onDismiss: () => void;
}

export function OnboardingWelcomeBanner({
  isDefaultDemo,
  hasSavedMemory,
  profileCount,
  workspaceMode,
  onOpenBirthForm,
  onOpenTour,
  onJumpTab,
  onSetWorkspaceMode,
  onDismiss,
}: OnboardingBannerProps) {
  return (
    <section className="antique-frame rounded-2xl p-4 sm:p-5 space-y-3.5 no-print animate-scroll-reveal">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag-verdict pill-cinnabar">
              <Sparkles className="w-3.5 h-3.5" />
              新手 30 秒快速上手
            </span>
            {isDefaultDemo ? (
              <span className="tag-slip pill-gold text-[10.5px]">
                目前為範例命造【陳宇軒】・輸入你的生辰即自動記憶本機
              </span>
            ) : (
              <span className="tag-slip pill-jade text-[10.5px]">
                <CheckCircle2 className="w-3 h-3" />
                已本機記憶 {Math.max(1, profileCount)} 組命造（資料不離裝置）
              </span>
            )}
          </div>
          <h2 className="font-serif-editorial text-base sm:text-lg font-bold tracking-wide text-[var(--text-main)]">
            歡迎來到「天機玄樞」—— 東西十脈全能命理排盤與專業工作台
          </h2>
          <p className="text-xs leading-[1.8] text-[var(--text-muted)] max-w-3xl">
            {hasSavedMemory
              ? "你的生辰、主題偏好與占卜紀錄皆已自動存於本機瀏覽器，下次開啟免重填；也可以隨時備份 JSON 跨裝置帶著走。"
              : "不用註冊帳號、所有生辰與占卜紀錄 100% 存於你的本機瀏覽器。不知道確切出生時辰也能排盤，想單純抽塔羅或問事也能立刻開始。"}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1.5 rounded-lg surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
          aria-label="暫時收合新手導引"
          title="收合導引（之後可從側欄「新手導引」隨時重開）"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Clear Starter Actions + Role Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <button
          type="button"
          onClick={onOpenBirthForm}
          className="text-left rounded-xl p-3 btn-imperial shadow-sm cursor-pointer flex items-center justify-between gap-2 group"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="font-bold flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              ① 輸入我的生辰排盤
            </div>
            <div className="text-[10.5px] opacity-90 truncate">支援國曆／農曆・填一次自動記憶</div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          onClick={() => onJumpTab("tarot")}
          className="text-left rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] cursor-pointer flex items-center justify-between gap-2 group"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 tone-cinnabar shrink-0" />
              ② 免填生辰・先抽塔羅
            </div>
            <div className="text-[10.5px] text-[var(--text-muted)] truncate">78 張實圖三軸互動・即問即解</div>
          </div>
          <ArrowRight className="w-4 h-4 tone-gold shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          onClick={onOpenTour}
          className="text-left rounded-xl p-3 surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-cyan)] cursor-pointer flex items-center justify-between gap-2 group"
        >
          <div className="space-y-0.5 min-w-0">
            <div className="font-bold text-[var(--text-main)] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 tone-indigo shrink-0" />
              ③ 1 分鐘看懂全站用法
            </div>
            <div className="text-[10.5px] text-[var(--text-muted)] truncate">4 步圖解十脈、記憶庫與雙模式</div>
          </div>
          <ArrowRight className="w-4 h-4 tone-indigo shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Quick Role Fit Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]/75 text-[11px]">
        <span className="text-[var(--text-muted)]">
          選擇適合你的閱讀視角（隨時可切換）：
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSetWorkspaceMode("explorer")}
            className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              workspaceMode === "explorer"
                ? "pill-gold"
                : "surface-card border border-[var(--border-subtle)] text-[var(--text-muted)]"
            }`}
          >
            <UserCheck className="w-3 h-3" />
            我是大眾（白話直觀）
          </button>
          <button
            type="button"
            onClick={() => onSetWorkspaceMode("pro")}
            className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              workspaceMode === "pro"
                ? "pill-indigo"
                : "surface-card border border-[var(--border-subtle)] text-[var(--text-muted)]"
            }`}
          >
            <Briefcase className="w-3 h-3" />
            我是命理專業人士（工作台與匯出）
          </button>
        </div>
      </div>
    </section>
  );
}

interface OnboardingTourDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenBirthForm: () => void;
  onJumpTab: (tab: TabKey) => void;
  onComplete: () => void;
}

const TOUR_STEPS = [
  {
    step: 1,
    badge: "步驟 1 / 4 · 生辰與自動記憶",
    title: "輸入一次生辰，自動本機記憶、跨裝置可備份",
    icon: HardDrive,
    tone: "callout-jade",
    summary:
      "支援陽曆（國曆）、農曆與閏月換算，並依出生城市自動校正天文真太陽時。不知道確切出生時辰？只要勾選「不確定時辰」，全站會自動切換降權模式並明確標註可靠項目。",
    bullets: [
      "所有生辰檔案、塔羅／盧恩／六爻占卜紀錄與私人筆記皆存在你自己的瀏覽器（IndexedDB + localStorage 雙保險），無須註冊、絕不外流。",
      "可替每個檔案加上「本人／家人／伴侶／客戶／夥伴」標籤與星號釘選，換手機時點「備份記憶 (.json)」即可一鍵合併還原。",
    ],
    actionLabel: "現在就輸入我的生辰",
    actionKind: "birth" as const,
  },
  {
    step: 2,
    badge: "步驟 2 / 4 · 先看結論再深入",
    title: "從「全盤總論」與「個人剖析」30 秒抓住重點",
    icon: UserCheck,
    tone: "callout-cinnabar",
    summary:
      "不需要懂任何術語！先看「全盤總論」的六維能量雷達與「明牌優勢 × 結構硬傷 × 最終定論」，好壞一次講明，避免單一派別報喜不報憂。",
    bullets: [
      "「個人剖析」直接把八字、紫微、星盤、人類圖翻成六大生活專論（性格、事業、財富、伴侶、健康、貴人），每篇皆附 48 小時落地行動。",
      "頁面中所有帶虛線底線的命理詞彙都可直接點擊彈出「典籍原義 → 白話翻譯 → 實戰建議」。",
    ],
    actionLabel: "前往個人剖析看看",
    actionKind: "personal" as const,
  },
  {
    step: 3,
    badge: "步驟 3 / 4 · 具體問事即刻占決",
    title: "遇到眼前抉擇？用塔羅、盧恩、六爻或奇門速斷",
    icon: Wand2,
    tone: "callout-gold",
    summary:
      "八字紫微看「長期大運趨勢」，而面對具體一件事（如轉職二選一、這段關係走向、下週簽約時機），可直接使用「塔羅盧恩」、「六爻梅花」或「風水擇吉」。",
    bullets: [
      "「偉特塔羅」支援全 78 張親手洗牌切牌（也支援實體牌直錄），內建實圖三軸牌面互動、3D 卡巴拉生命之樹與嚴格四層不衝突解牌。",
      "所有抽牌與起卦紀錄都會自動記進本機歷史，方便幾週後回來寫覺察筆記與覆盤應驗度。",
    ],
    actionLabel: "體驗 78 張偉特塔羅",
    actionKind: "tarot" as const,
  },
  {
    step: 4,
    badge: "步驟 4 / 4 · 雙模式與典籍百科",
    title: "大眾白話探索 × 專業命理師工作台，一鍵切換",
    icon: BookMarked,
    tone: "callout-indigo",
    summary:
      "側欄可隨時切換「白話探索」與「專業工作台」；任何頁面按下快捷鍵 ⌘K（Windows 為 Ctrl+K）都能瞬間打開 29 座古典典籍百科搜尋。",
    bullets: [
      "專業命理師切換「專業工作台」後，可即時檢視真太陽時／一致度摘要、記錄每個客戶的專屬論命筆記，並一鍵匯出 Markdown 命書、結構化 JSON 或自訂工作室署名 PDF。",
      "夜間閱讀可點右上角月亮按鈕切換「墨玉金箋」深色護眼模式，並支援手機／電腦安裝為獨立 PWA App。",
    ],
    actionLabel: "開始探索我的命盤",
    actionKind: "done" as const,
  },
];

export function OnboardingTourDialog({
  open,
  onOpenChange,
  onOpenBirthForm,
  onJumpTab,
  onComplete,
}: OnboardingTourDialogProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];
  const Icon = current.icon;

  const handleAction = () => {
    onComplete();
    onOpenChange(false);
    if (current.actionKind === "birth") {
      onOpenBirthForm();
    } else if (current.actionKind === "personal") {
      onJumpTab("personal");
    } else if (current.actionKind === "tarot") {
      onJumpTab("tarot");
    }
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="天機玄樞・新手 1 分鐘互動導覽"
      description="4 個步驟帶你掌握十脈排盤、本機自動記憶與雙模式工作台"
      icon={<Compass className="w-4 h-4" />}
      maxWidthClass="sm:max-w-xl"
    >
      <div className="p-5 space-y-4 text-xs">
        {/* Step Progress Dots */}
        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIdx
                  ? "flex-1 bg-[var(--accent-cinnabar)]"
                  : idx < stepIdx
                  ? "w-10 bg-[var(--accent-jade)]/75"
                  : "w-8 bg-[var(--bg-track)]"
              }`}
              aria-label={`跳至第 ${idx + 1} 步`}
            />
          ))}
        </div>

        {/* Active Step Card */}
        <div className={`editorial-callout ${current.tone} space-y-3`}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="tag-slip pill-gold text-[10.5px] font-bold">{current.badge}</span>
            <Icon className="w-4 h-4 tone-cinnabar" />
          </div>
          <h3 className="font-serif-editorial text-base sm:text-lg font-bold text-[var(--text-main)]">
            {current.title}
          </h3>
          <p className="text-[13px] leading-[1.85] text-[var(--text-main)]/92">{current.summary}</p>
          <ul className="space-y-2 pt-1">
            {current.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-[12px] leading-[1.75] text-[var(--text-main)]/90">
                <CheckCircle2 className="w-3.5 h-3.5 tone-jade shrink-0 mt-1" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="px-3 py-2 rounded-xl surface-elevated font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              上一步
            </button>
            {stepIdx < TOUR_STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                className="px-3 py-2 rounded-xl pill-gold font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                下一步
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleAction}
            className="px-4 py-2 rounded-xl btn-imperial font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            {current.actionLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </AppDialog>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import type { BirthInput, UnifiedAnalysisResponse } from "@/lib/types";
import { BaziPanel } from "@/components/panels/BaziPanel";
import { FortuneKLineChart } from "@/components/panels/FortuneKLineChart";
import { ZiWeiGrid } from "@/components/panels/ZiWeiGrid";
import { LiuYaoPanel } from "@/components/panels/LiuYaoPanel";
import { CompatAndTimingPanel, CrossVerificationPanel } from "@/components/panels/CrossAndToolsPanel";
import { GlossaryModal } from "@/components/common/GlossaryModal";
import { PricingModal } from "@/components/common/PricingModal";
import {
  BirthProfileForm,
  type BirthFormState,
  type SavedProfileItem,
} from "@/components/common/BirthProfileForm";
import { PwaInstallBanner } from "@/components/layout/PwaInstallBanner";
import { APP_TABS, MobileBottomNav, type TabKey } from "@/components/layout/MobileBottomNav";
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  Crown,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from "lucide-react";

const STORAGE_PROFILES_KEY = "mingli_saved_profiles_v2";
const STORAGE_TIER_KEY = "mingli_demo_tier_v1";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function formStateToBirthInput(s: BirthFormState): BirthInput {
  const city = CITY_PRESETS[s.cityIdx] || CITY_PRESETS[0];
  return {
    name: s.name.trim() || "緣主",
    formerName: s.formerName.trim() || undefined,
    calendarType: s.calendarType,
    isLeapMonth: s.calendarType === "lunar" ? s.isLeapMonth : false,
    unknownTime: s.unknownTime,
    date: `${s.year}-${pad2(s.month)}-${pad2(s.day)}`,
    time: `${pad2(s.hour)}:${pad2(s.minute)}`,
    gender: s.gender,
    city: city.name,
    longitude: city.longitude,
    timezoneOffset: city.timezoneOffset,
    targetYear: s.targetYear,
  };
}

export default function HomePage() {
  const [classicTheme, setClassicTheme] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("cross");
  const [tier, setTier] = useState<PlanTier>("free");
  const [showGlossary, setShowGlossary] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [formExpanded, setFormExpanded] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const [form, setForm] = useState<BirthFormState>({
    name: "陳宇軒",
    formerName: "",
    calendarType: "solar",
    isLeapMonth: false,
    year: 1992,
    month: 8,
    day: 18,
    hour: 9,
    minute: 30,
    unknownTime: false,
    gender: "male",
    cityIdx: 0,
    targetYear: new Date().getFullYear(),
  });

  const [savedProfiles, setSavedProfiles] = useState<SavedProfileItem[]>([]);
  const [analysis, setAnalysis] = useState<UnifiedAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCity = CITY_PRESETS[form.cityIdx] || CITY_PRESETS[0];
  const currentInput = formStateToBirthInput(form);

  const runAnalysis = async (payload: BirthInput) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "排盤失敗");
      setAnalysis(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "排盤計算發生異常");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const savedTier = localStorage.getItem(STORAGE_TIER_KEY) as PlanTier | null;
      if (savedTier && ["free", "pro", "master"].includes(savedTier)) {
        setTier(savedTier);
      }
      const rawProfiles = localStorage.getItem(STORAGE_PROFILES_KEY);
      if (rawProfiles) {
        const parsed = JSON.parse(rawProfiles) as SavedProfileItem[];
        if (Array.isArray(parsed) && parsed.length > 0) setSavedProfiles(parsed);
      }
      if (localStorage.getItem("mingli_onboarding_hidden") === "1") {
        setShowOnboarding(false);
      }
    } catch {
      // ignore storage errors
    }

    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setFormExpanded(true);
    }

    runAnalysis(
      formStateToBirthInput({
        name: "陳宇軒",
        formerName: "",
        calendarType: "solar",
        isLeapMonth: false,
        year: 1992,
        month: 8,
        day: 18,
        hour: 9,
        minute: 30,
        unknownTime: false,
        gender: "male",
        cityIdx: 0,
        targetYear: new Date().getFullYear(),
      })
    );
  }, []);

  const handleSelectTier = (nextTier: PlanTier) => {
    setTier(nextTier);
    try {
      localStorage.setItem(STORAGE_TIER_KEY, nextTier);
    } catch {
      // ignore
    }
  };

  const handlePatchForm = (patch: Partial<BirthFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveProfile = () => {
    const unlimited = hasFeatureAccess(tier, "unlimited_profiles");
    if (!unlimited && savedProfiles.length >= 2) {
      setShowPricing(true);
      return;
    }
    const item: SavedProfileItem = {
      id: `${Date.now()}`,
      name: form.name.trim() || "緣主",
      formerName: form.formerName.trim() || undefined,
      calendarType: form.calendarType,
      isLeapMonth: form.isLeapMonth,
      date: `${form.year}-${pad2(form.month)}-${pad2(form.day)}`,
      time: `${pad2(form.hour)}:${pad2(form.minute)}`,
      unknownTime: form.unknownTime,
      gender: form.gender,
      cityIdx: form.cityIdx,
    };
    const next = [item, ...savedProfiles.filter((p) => !(p.name === item.name && p.date === item.date))];
    setSavedProfiles(next);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleLoadProfile = (p: SavedProfileItem) => {
    const [y, m, d] = p.date.split("-").map(Number);
    const [hh, mm] = p.time.split(":").map(Number);
    const nextForm: BirthFormState = {
      name: p.name,
      formerName: p.formerName || "",
      calendarType: p.calendarType || "solar",
      isLeapMonth: Boolean(p.isLeapMonth),
      year: y || 1992,
      month: m || 8,
      day: d || 18,
      hour: Number.isFinite(hh) ? hh : 9,
      minute: Number.isFinite(mm) ? mm : 30,
      unknownTime: Boolean(p.unknownTime),
      gender: p.gender,
      cityIdx: p.cityIdx || 0,
      targetYear: form.targetYear,
    };
    setForm(nextForm);
    runAnalysis(formStateToBirthInput(nextForm));
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setFormExpanded(false);
    }
  };

  const handleDeleteProfile = (id: string) => {
    const next = savedProfiles.filter((p) => p.id !== id);
    setSavedProfiles(next);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(currentInput);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setFormExpanded(false);
    }
  };

  const tierLabel = tier === "master" ? "Master" : tier === "pro" ? "Pro" : "免費版";

  return (
    <div className={classicTheme ? "theme-classic min-h-screen" : "min-h-screen"}>
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] pb-24 md:pb-8">
        {/* Top App Header */}
        <header className="sticky top-0 z-30 backdrop-blur-xl border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/90">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/50 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold tracking-tight truncate">
                  天機玄樞 <span className="text-[var(--accent-gold)]">MingLi</span>
                </h1>
                <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                  七大開源命理框架整合 · 農陽曆真太陽時 · 姓名八字補益 · PWA 行動應用
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowGlossary(true)}
                className="text-xs px-2.5 sm:px-3 py-1.5 rounded-xl surface-card flex items-center gap-1 cursor-pointer hover:border-[var(--accent-gold)]"
                title="命理白話小百科"
              >
                <BookMarked className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                <span>百科</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPricing(true)}
                className={`text-xs px-2.5 sm:px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer ${
                  tier === "free"
                    ? "bg-[var(--accent-gold)] text-black shadow-sm"
                    : "border border-[var(--accent-gold)] bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]"
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{tier === "free" ? "升級 Pro" : tierLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setClassicTheme((v) => !v)}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl surface-card flex items-center gap-1 text-xs cursor-pointer hover:border-[var(--accent-gold)]"
                aria-label="切換明暗主題"
              >
                {classicTheme ? (
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                )}
                <span className="hidden lg:inline">{classicTheme ? "賽博玄金" : "典藏宣紙"}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
          {/* PWA Mobile Install Prompt Banner */}
          <PwaInstallBanner />

          {/* 3-Step Beginner Onboarding Strip */}
          {showOnboarding && (
            <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--accent-gold)]/30">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[var(--accent-gold)]">
                  第一次使用？3 步驟快速讀懂你的多維命盤
                </div>
                <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--text-main)]">① 填寫姓名與生日</strong>（支援陽曆／農曆自動換算、民國年對照、十二時辰與不確定時辰）→{" "}
                  <strong className="text-[var(--text-main)]">② 先看「交叉驗證總覽」</strong>（含今日小六壬速占與假設反證）→{" "}
                  <strong className="text-[var(--text-main)]">③ 點下方分頁看八字姓名／K線／紫微／六爻</strong>（每頁皆附白話詳解）。
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowOnboarding(false);
                  try {
                    localStorage.setItem("mingli_onboarding_hidden", "1");
                  } catch {
                    // ignore
                  }
                }}
                className="text-xs px-3 py-1.5 rounded-lg surface-elevated shrink-0 self-start sm:self-center cursor-pointer"
              >
                知道了
              </button>
            </div>
          )}

          {/* Collapsible Mobile-First Birth & Name Profile Section */}
          <section className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setFormExpanded((v) => !v)}
                className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--accent-gold)]/15 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-[var(--accent-gold)]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">
                    {form.name || "緣主"} · {form.gender === "male" ? "乾造(男)" : "坤造(女)"} ·{" "}
                    {form.calendarType === "lunar" ? `農曆${form.isLeapMonth ? "閏" : ""}` : "陽曆"}{" "}
                    {form.year}-{pad2(form.month)}-{pad2(form.day)}{" "}
                    {form.unknownTime ? "（時辰待定）" : `${pad2(form.hour)}:${pad2(form.minute)}`}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {selectedCity.name} ｜ 推算 {form.targetYear} 流年
                    {form.formerName ? ` ｜ 曾用名：${form.formerName}` : ""}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormExpanded((v) => !v)}
                className="text-xs px-3 py-1.5 rounded-xl surface-elevated flex items-center gap-1 shrink-0 cursor-pointer font-semibold text-[var(--accent-gold)]"
              >
                {formExpanded ? "收合表單" : "修改姓名/生日"}
                {formExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {formExpanded && (
              <BirthProfileForm
                state={form}
                onChange={handlePatchForm}
                onSubmit={handleSubmit}
                onSaveProfile={handleSaveProfile}
                savedProfiles={savedProfiles}
                onLoadProfile={handleLoadProfile}
                onDeleteProfile={handleDeleteProfile}
                loading={loading}
              />
            )}
          </section>

          {error && (
            <div className="rounded-xl p-4 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          {/* Desktop Tab Switcher */}
          <nav className="hidden md:flex flex-wrap gap-2" aria-label="桌面功能分頁">
            {APP_TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    active
                      ? "bg-[var(--accent-gold)] text-black shadow-md"
                      : "surface-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Active Module Content */}
          {activeTab === "liuyao" ? (
            <LiuYaoPanel />
          ) : analysis ? (
            <>
              {activeTab === "cross" && (
                <CrossVerificationPanel
                  data={analysis}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
              {activeTab === "bazi" && (
                <BaziPanel
                  bazi={analysis.bazi}
                  nameology={analysis.nameology}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
              {activeTab === "kline" && (
                <FortuneKLineChart
                  data={analysis.bazi.fortuneKLine}
                  targetYear={analysis.meta.targetYear}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
              {activeTab === "ziwei" && (
                <ZiWeiGrid
                  ziwei={analysis.ziwei}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
              {activeTab === "tools" && (
                <CompatAndTimingPanel
                  primaryInput={currentInput}
                  data={analysis}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
            </>
          ) : (
            <div className="surface-card rounded-2xl p-12 text-center text-sm text-[var(--text-muted)]">
              正在計算真太陽時、四柱八字、姓名五行補益、紫微十二宮與跨體系交叉驗證矩陣...
            </div>
          )}
        </main>

        {/* Commercial Trust & Privacy Footer */}
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-6 border-t border-[var(--border-subtle)] mt-6 text-xs text-[var(--text-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>隱私保護與免責聲明：</strong>
              你的姓名與生辰檔案僅儲存於本機瀏覽器。命盤顯示機率結構，行動決定現實（僅供文化研究與自我探索，不構成醫療、法律或投資建議）。
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowGlossary(true)}
              className="hover:text-[var(--accent-gold)] cursor-pointer underline"
            >
              白話百科
            </button>
            <button
              type="button"
              onClick={() => setShowPricing(true)}
              className="hover:text-[var(--accent-gold)] cursor-pointer underline"
            >
              商業方案
            </button>
          </div>
        </footer>

        {/* Mobile Native-Style Fixed Bottom App Bar */}
        <MobileBottomNav activeTab={activeTab} onChange={setActiveTab} />

        {/* Modals */}
        <GlossaryModal open={showGlossary} onClose={() => setShowGlossary(false)} />
        <PricingModal
          open={showPricing}
          currentTier={tier}
          onSelectTier={handleSelectTier}
          onClose={() => setShowPricing(false)}
        />
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import type { BirthInput, UnifiedAnalysisResponse } from "@/lib/types";
import { BaziPanel } from "@/components/panels/BaziPanel";
import { FortuneKLineChart } from "@/components/panels/FortuneKLineChart";
import { ZiWeiGrid } from "@/components/panels/ZiWeiGrid";
import { NatalChartPanel } from "@/components/panels/NatalChartPanel";
import { HumanDesignPanel } from "@/components/panels/HumanDesignPanel";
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
import { DESKTOP_TABS, MobileBottomNav, type TabKey } from "@/components/layout/MobileBottomNav";
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Crown,
  Fingerprint,
  Layers,
  Moon,
  Orbit,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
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
    latitude: city.latitude,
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
    setFormExpanded(false);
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
    setFormExpanded(false);
  };

  const tierLabel = tier === "master" ? "Master" : tier === "pro" ? "Pro" : "免費版";
  const inUtilityGroup = activeTab === "kline" || activeTab === "liuyao" || activeTab === "tools";

  return (
    <div className={classicTheme ? "theme-classic min-h-screen" : "min-h-screen"}>
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] pb-24 md:pb-10">
        {/* Luxury Glass Top App Header */}
        <header className="sticky top-0 z-30 backdrop-blur-2xl border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/80">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl glass-pill flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
              </div>
              <div className="min-w-0">
                <h1 className="font-serif-editorial text-base sm:text-xl font-bold tracking-wide truncate">
                  天機玄樞 <span className="hidden sm:inline text-[var(--accent-gold)] font-sans text-xs sm:text-sm font-semibold ml-1">MingLi Studio</span>
                </h1>
                <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                  東西方九大命理引擎 · 八字 × 紫微 × 西洋星盤 × 人類圖 × 京房六爻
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
                    ? "bg-[var(--accent-gold)] text-[#090b10] shadow-md"
                    : "glass-pill text-[var(--accent-gold)]"
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{tier === "free" ? "升級 Pro" : tierLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setClassicTheme((v) => !v)}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl surface-card flex items-center gap-1 text-xs cursor-pointer hover:border-[var(--accent-gold)]"
                aria-label="切換星曜黑金與宋瓷宣紙主題"
              >
                {classicTheme ? (
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                )}
                <span className="hidden lg:inline">{classicTheme ? "星曜黑金" : "宋瓷宣紙"}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
          {/* PWA Mobile Install Prompt Banner */}
          <PwaInstallBanner />

          {/* Compact Collapsible Birth & Name Profile Section */}
          <section className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setFormExpanded((v) => !v)}
                className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full glass-pill flex items-center justify-center shrink-0">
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
                className="text-xs px-3 py-1.5 rounded-xl glass-pill flex items-center gap-1 shrink-0 cursor-pointer font-semibold text-[var(--accent-gold)]"
              >
                {formExpanded ? "收合" : "修改姓名/生日"}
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

          {/* Luxury 4-System Archetype Identity Banner (East × West at a glance!) */}
          {analysis && (
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("bazi")}
                className="surface-card rounded-2xl p-3 sm:p-3.5 text-left hover:border-[var(--accent-gold)] transition-all cursor-pointer group min-w-0 overflow-hidden"
              >
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center justify-between gap-1">
                  <span className="truncate">八字四柱 · 日主</span>
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" />
                </div>
                <div className="font-serif-editorial text-sm sm:text-lg font-bold text-[var(--accent-gold)] mt-1 truncate">
                  {analysis.bazi.dayMaster.gan}{analysis.bazi.dayMaster.element} · {analysis.bazi.dayMaster.patternName}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {analysis.bazi.dayMaster.strengthLabel} · 喜{analysis.bazi.dayMaster.xiYong.join("")} ｜ 姓名 {analysis.nameology.baziMatchScore}分
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ziwei")}
                className="surface-card rounded-2xl p-3 sm:p-3.5 text-left hover:border-[var(--accent-gold)] transition-all cursor-pointer min-w-0 overflow-hidden"
              >
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center justify-between gap-1">
                  <span className="truncate">紫微斗數 · 格局</span>
                  <Layers className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                </div>
                <div className="font-serif-editorial text-sm sm:text-lg font-bold mt-1 truncate">
                  {analysis.ziwei.patternBadges[0]}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {analysis.ziwei.fiveElementsClass} · 壓力 {analysis.ziwei.targetYearInfo.pressureScore}/100
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("natal")}
                className="surface-card rounded-2xl p-3 sm:p-3.5 text-left hover:border-[var(--accent-cyan)] transition-all cursor-pointer min-w-0 overflow-hidden"
              >
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center justify-between gap-1">
                  <span className="truncate">西洋星盤 · 三大主軸</span>
                  <Orbit className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
                </div>
                <div className="font-serif-editorial text-sm sm:text-lg font-bold text-[var(--accent-cyan)] mt-1 truncate">
                  ☉{analysis.natalChart.sunSign.slice(0, 2)} · ☽{analysis.natalChart.moonSign.slice(0, 2)} · ↑{analysis.natalChart.ascendantSign.slice(0, 2)}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  天頂 {analysis.natalChart.midheavenSign} · {analysis.natalChart.aspects.length} 組相位
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("humandesign")}
                className="surface-card rounded-2xl p-3 sm:p-3.5 text-left hover:border-emerald-400 transition-all cursor-pointer min-w-0 overflow-hidden"
              >
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] flex items-center justify-between gap-1">
                  <span className="truncate">人類圖 · 原廠設計</span>
                  <Fingerprint className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <div className="font-serif-editorial text-sm sm:text-lg font-bold text-emerald-400 mt-1 truncate">
                  {analysis.humanDesign.type} {analysis.humanDesign.profile}
                </div>
                <div className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {analysis.humanDesign.authority.split("（")[0]} · {analysis.humanDesign.channels.length} 條通道
                </div>
              </button>
            </section>
          )}

          {/* Dismissible 3-Step Onboarding */}
          {showOnboarding && (
            <div className="surface-elevated rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="text-[var(--text-muted)] leading-relaxed">
                <strong className="text-[var(--accent-gold)]">快速上手：</strong>
                點上方「修改姓名/生日」可切換國曆／農曆與十二時辰 → 點擊四張身分卡可直達對應系統 → 看不懂名詞隨時點右上「百科」。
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
                className="px-3 py-1 rounded-lg surface-card shrink-0 self-start sm:self-center cursor-pointer font-semibold"
              >
                收起提示
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-xl p-4 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          {/* Desktop 8-Tab Luxury Pill Navigation */}
          <nav className="hidden md:flex flex-wrap gap-2" aria-label="桌面功能分頁">
            {DESKTOP_TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? "bg-[var(--accent-gold)] text-[#090b10] shadow-md"
                      : "surface-card text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Mobile Sub-Switcher for the 6th bottom tab (K線 / 六爻 / 合盤擇吉) */}
          {inUtilityGroup && (
            <div className="md:hidden grid grid-cols-3 gap-1.5 p-1 rounded-xl surface-card text-xs">
              {(
                [
                  ["kline", "運勢 K 線", TrendingUp],
                  ["liuyao", "京房六爻", Coins],
                  ["tools", "合盤擇吉", Compass],
                ] as const
              ).map(([k, lbl, Icon]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveTab(k)}
                  className={`py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    activeTab === k ? "bg-[var(--accent-gold)] text-[#090b10]" : "text-[var(--text-muted)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {lbl}
                </button>
              ))}
            </div>
          )}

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
              {activeTab === "ziwei" && (
                <ZiWeiGrid
                  ziwei={analysis.ziwei}
                  tier={tier}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}
              {activeTab === "natal" && <NatalChartPanel chart={analysis.natalChart} />}
              {activeTab === "humandesign" && <HumanDesignPanel hd={analysis.humanDesign} />}
              {activeTab === "kline" && (
                <FortuneKLineChart
                  data={analysis.bazi.fortuneKLine}
                  targetYear={analysis.meta.targetYear}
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
              正在同步計算真太陽時、九典八字、紫微十二宮、NASA 西洋星盤與人類圖 64 閘門...
            </div>
          )}
        </main>

        {/* Commercial Trust & Privacy Footer */}
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-6 border-t border-[var(--border-subtle)] mt-6 text-xs text-[var(--text-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>隱私保護與免責聲明：</strong>
              你的姓名與生辰檔案僅儲存於本機瀏覽器。命盤與人類圖皆為機率與自我探索地圖，行動決定現實（不構成醫療、法律或投資建議）。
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

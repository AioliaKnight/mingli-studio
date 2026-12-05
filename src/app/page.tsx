"use client";

import React, { useEffect, useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import {
  clearAllMingliMemory,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from "@/lib/storage";
import type { BirthInput, UnifiedAnalysisResponse } from "@/lib/types";
import { MasterOverviewPanel } from "@/components/panels/MasterOverviewPanel";
import { PersonalDossierPanel } from "@/components/panels/PersonalDossierPanel";
import { BaziPanel } from "@/components/panels/BaziPanel";
import { FortuneKLineChart } from "@/components/panels/FortuneKLineChart";
import { ZiWeiGrid } from "@/components/panels/ZiWeiGrid";
import { NatalChartPanel } from "@/components/panels/NatalChartPanel";
import { HumanDesignPanel } from "@/components/panels/HumanDesignPanel";
import { TarotPanel } from "@/components/panels/TarotPanel";
import { RunesPanel } from "@/components/panels/RunesPanel";
import { LiuYaoPanel } from "@/components/panels/LiuYaoPanel";
import { CompatAndTimingPanel, CrossVerificationPanel } from "@/components/panels/CrossAndToolsPanel";
import { GlossaryModal } from "@/components/common/GlossaryModal";
import { PricingModal } from "@/components/common/PricingModal";
import { MasterConsultantModal } from "@/components/common/MasterConsultantModal";
import { CommercialInfoModal, type CommercialTab } from "@/components/common/CommercialInfoModal";
import {
  BirthProfileForm,
  type BirthFormState,
  type SavedProfileItem,
} from "@/components/common/BirthProfileForm";
import { PwaInstallBanner } from "@/components/layout/PwaInstallBanner";
import {
  DESKTOP_TABS,
  MobileBottomNav,
  NAV_GROUPS,
  type TabKey,
} from "@/components/layout/MobileBottomNav";
import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Crown,
  MessageSquareText,
  Moon,
  Scale,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  User,
  UserCheck,
  Wand2,
} from "lucide-react";

const DEFAULT_FORM: BirthFormState = {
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
};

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
  const [inkNightMode, setInkNightMode] = useState(false); // default = 宣紙墨韻古風
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [westernOracleMode, setWesternOracleMode] = useState<"tarot" | "runes">("tarot");
  const [tier, setTier] = useState<PlanTier>("free");
  const [showGlossary, setShowGlossary] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showConsult, setShowConsult] = useState(false);
  const [legalTab, setLegalTab] = useState<CommercialTab | null>(null);
  const [formExpanded, setFormExpanded] = useState(false);

  const [form, setForm] = useState<BirthFormState>(DEFAULT_FORM);
  const [memoryHydrated, setMemoryHydrated] = useState(false);
  const [hasSavedMemory, setHasSavedMemory] = useState(false);

  const [savedProfiles, setSavedProfiles] = useState<SavedProfileItem[]>([]);
  const [analysis, setAnalysis] = useState<UnifiedAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [activeTab]);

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
    let initialForm = DEFAULT_FORM;
    try {
      const savedTier = localStorage.getItem(STORAGE_KEYS.TIER) as PlanTier | null;
      if (savedTier && ["free", "pro", "master"].includes(savedTier)) {
        setTier(savedTier);
      }

      const savedTheme = readStorage<"paper" | "ink" | null>(STORAGE_KEYS.THEME, null);
      if (savedTheme === "ink") setInkNightMode(true);
      else if (savedTheme === "paper") setInkNightMode(false);

      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get("tab") as TabKey | null;
      const urlOracle = params.get("oracle");
      if (urlOracle === "runes") setWesternOracleMode("runes");
      const savedTab = readStorage<TabKey | null>(STORAGE_KEYS.ACTIVE_TAB, null);
      const preferredTab = urlTab || savedTab;
      if (preferredTab && DESKTOP_TABS.some((t) => t.key === preferredTab)) {
        setActiveTab(preferredTab);
      }

      const savedProfilesList = readStorage<SavedProfileItem[]>(STORAGE_KEYS.SAVED_PROFILES, []);
      if (Array.isArray(savedProfilesList) && savedProfilesList.length > 0) {
        setSavedProfiles(savedProfilesList);
      }

      const storedForm = readStorage<Partial<BirthFormState> | null>(STORAGE_KEYS.LAST_FORM, null);
      if (storedForm && typeof storedForm.year === "number" && typeof storedForm.month === "number") {
        initialForm = {
          ...DEFAULT_FORM,
          ...storedForm,
          cityIdx:
            typeof storedForm.cityIdx === "number" && storedForm.cityIdx < CITY_PRESETS.length
              ? storedForm.cityIdx
              : 0,
          targetYear:
            typeof storedForm.targetYear === "number" && storedForm.targetYear >= 1950
              ? storedForm.targetYear
              : new Date().getFullYear(),
        };
        setForm(initialForm);
        setHasSavedMemory(true);
      }
    } catch {
      // ignore storage errors
    } finally {
      setMemoryHydrated(true);
    }

    runAnalysis(formStateToBirthInput(initialForm));
  }, []);

  const handleToggleTheme = () => {
    setInkNightMode((v) => {
      const next = !v;
      writeStorage(STORAGE_KEYS.THEME, next ? "ink" : "paper");
      return next;
    });
  };

  const handleSelectTier = (nextTier: PlanTier) => {
    setTier(nextTier);
    try {
      localStorage.setItem(STORAGE_KEYS.TIER, nextTier);
    } catch {
      // ignore
    }
  };

  const handlePatchForm = (patch: Partial<BirthFormState>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      writeStorage(STORAGE_KEYS.LAST_FORM, next);
      setHasSavedMemory(true);
      return next;
    });
  };

  const upsertSavedProfile = (srcForm: BirthFormState, enforceLimit: boolean) => {
    const unlimited = hasFeatureAccess(tier, "unlimited_profiles");
    const item: SavedProfileItem = {
      id: `${Date.now()}`,
      name: srcForm.name.trim() || "緣主",
      formerName: srcForm.formerName.trim() || undefined,
      calendarType: srcForm.calendarType,
      isLeapMonth: srcForm.isLeapMonth,
      date: `${srcForm.year}-${pad2(srcForm.month)}-${pad2(srcForm.day)}`,
      time: `${pad2(srcForm.hour)}:${pad2(srcForm.minute)}`,
      unknownTime: srcForm.unknownTime,
      gender: srcForm.gender,
      cityIdx: srcForm.cityIdx,
    };
    const deduped = savedProfiles.filter((p) => !(p.name === item.name && p.date === item.date));
    if (enforceLimit && !unlimited && deduped.length >= 2) {
      setShowPricing(true);
      return;
    }
    const maxCap = unlimited ? 30 : 2;
    const next = [item, ...deduped].slice(0, maxCap);
    setSavedProfiles(next);
    writeStorage(STORAGE_KEYS.SAVED_PROFILES, next);
  };

  const handleSaveProfile = () => {
    upsertSavedProfile(form, true);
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
      cityIdx: p.cityIdx < CITY_PRESETS.length ? p.cityIdx : 0,
      targetYear: form.targetYear,
    };
    setForm(nextForm);
    writeStorage(STORAGE_KEYS.LAST_FORM, nextForm);
    setHasSavedMemory(true);
    runAnalysis(formStateToBirthInput(nextForm));
    setFormExpanded(false);
  };

  const handleDeleteProfile = (id: string) => {
    const next = savedProfiles.filter((p) => p.id !== id);
    setSavedProfiles(next);
    writeStorage(STORAGE_KEYS.SAVED_PROFILES, next);
  };

  const handleClearMemory = () => {
    clearAllMingliMemory();
    setForm(DEFAULT_FORM);
    setSavedProfiles([]);
    setHasSavedMemory(false);
    setInkNightMode(false);
    runAnalysis(formStateToBirthInput(DEFAULT_FORM));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    writeStorage(STORAGE_KEYS.LAST_FORM, form);
    setHasSavedMemory(true);
    upsertSavedProfile(form, false);
    runAnalysis(currentInput);
    setFormExpanded(false);
  };

  const handleNavigate = (tab: TabKey) => {
    setActiveTab(tab);
    writeStorage(STORAGE_KEYS.ACTIVE_TAB, tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tierLabel = tier === "master" ? "Master" : tier === "pro" ? "Pro" : "免費版";
  const inOverviewGroup = activeTab === "overview" || activeTab === "personal" || activeTab === "cross";
  const inUtilityGroup = activeTab === "kline" || activeTab === "tarot" || activeTab === "liuyao" || activeTab === "tools";
  const activeTabMeta = DESKTOP_TABS.find((t) => t.key === activeTab);

  return (
    <div className={inkNightMode ? "theme-ink min-h-screen" : "min-h-screen"}>
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] pb-24 md:pb-10">
        {/* Classical Antique Scroll Header with Cinnabar Seal */}
        <header className="sticky top-0 z-30 backdrop-blur-xl border-b border-[var(--border-strong)] bg-[var(--bg-page)]/92 shadow-[0_6px_24px_-16px_rgba(36,27,19,0.28)] no-print">
          <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => handleNavigate("overview")}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg seal-stamp flex items-center justify-center shrink-0 font-serif-editorial font-bold text-[11px] sm:text-xs leading-none tracking-tighter cursor-pointer active:scale-95"
                title="回到全盤總論"
              >
                玄樞
              </button>
              <div className="min-w-0">
                <h1 className="font-serif-editorial text-base sm:text-xl font-bold tracking-[0.12em] sm:tracking-[0.14em] truncate flex items-center gap-2">
                  <span>天機玄樞</span>
                  <span className="hidden sm:inline text-[11px] font-sans tracking-normal px-2 py-0.5 rounded-md pill-gold font-semibold">
                    東西十脈交叉驗證
                  </span>
                </h1>
                <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                  天文精算排盤 · 典籍原義白話解碼 · 未來三年決策藍圖
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowConsult(true)}
                className="min-h-[34px] text-[11px] sm:text-xs px-2 sm:px-3 py-1.5 rounded-lg pill-jade font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                title="一對一命盤問事顧問"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span className="sm:hidden">問事</span>
                <span className="hidden sm:inline">天機問事</span>
              </button>

              <button
                type="button"
                onClick={() => setFormExpanded((v) => !v)}
                className="hidden xl:flex text-xs px-3 py-1.5 rounded-lg surface-card items-center gap-1.5 cursor-pointer hover:border-[var(--border-strong)] font-semibold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 tone-gold" />
                <span>{formExpanded ? "收合生辰表單" : "修改命造"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGlossary(true)}
                className="min-h-[34px] text-xs px-2 sm:px-3 py-1.5 rounded-lg surface-card flex items-center gap-1 cursor-pointer hover:border-[var(--border-strong)] font-semibold active:scale-95"
                title="九脈典籍百科資料庫"
              >
                <BookMarked className="w-3.5 h-3.5 tone-gold" />
                <span className="hidden sm:inline">典籍百科</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPricing(true)}
                className={`min-h-[34px] text-[11px] sm:text-xs px-2 sm:px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 cursor-pointer active:scale-95 ${
                  tier === "free" ? "btn-imperial shadow-sm" : "pill-gold"
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{tier === "free" ? "解鎖" : tierLabel}</span>
                {tier === "free" && <span className="hidden sm:inline -ml-1">全卷</span>}
              </button>

              <button
                type="button"
                onClick={handleToggleTheme}
                className="min-h-[34px] p-2 sm:px-3 sm:py-1.5 rounded-lg surface-card flex items-center gap-1 text-xs cursor-pointer hover:border-[var(--border-strong)] font-semibold active:scale-95"
                aria-label="切換宣紙墨韻與墨玉金箋"
              >
                {inkNightMode ? (
                  <Sun className="w-3.5 h-3.5 tone-gold" />
                ) : (
                  <Moon className="w-3.5 h-3.5 tone-gold" />
                )}
                <span className="hidden xl:inline">{inkNightMode ? "宣紙墨韻" : "墨玉金箋"}</span>
              </button>
            </div>
          </div>
          {/* Imperial Gold Reading Progress Hairline */}
          <div className="h-[2px] w-full bg-transparent overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--accent-gold)] via-[var(--accent-cinnabar)] to-[var(--accent-jade)] transition-[width] duration-150"
              style={{ width: `${loading ? 100 : scrollPct}%`, opacity: loading ? 0.85 : scrollPct > 1 ? 0.9 : 0 }}
            />
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-4 sm:py-7">
          {/* PWA Mobile Install Prompt Banner */}
          <div className="mb-4 no-print">
            <PwaInstallBanner />
          </div>

          {/* Professional 2-Column Workstation Layout on Desktop (lg+) */}
          <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-7 items-start">
            {/* Desktop Left Sticky Classical Index Sidebar (典籍卷目) */}
            <aside className="hidden lg:block sticky top-[76px] space-y-4 no-print">
              {/* Compact Dossier Profile Card */}
              <div className="surface-card rounded-2xl p-3.5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-full glass-pill flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 tone-gold" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-serif-editorial font-bold text-sm truncate">
                      {form.name || "緣主"} · {form.gender === "male" ? "乾造" : "坤造"}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {form.calendarType === "lunar" ? `農曆${form.isLeapMonth ? "閏" : ""}` : "陽曆"}{" "}
                      {form.year}-{pad2(form.month)}-{pad2(form.day)}{" "}
                      {form.unknownTime ? "時待定" : `${pad2(form.hour)}:${pad2(form.minute)}`}
                    </div>
                    <div className="text-[10.5px] text-[var(--text-muted)] truncate flex items-center gap-1.5">
                      <span>{selectedCity.name.split(" ")[0]} ｜ {form.targetYear} 年</span>
                      {memoryHydrated && hasSavedMemory && (
                        <span className="text-[9.5px] px-1.5 py-0.2 rounded pill-jade font-semibold">
                          已記憶
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Interactive Live Mini KPI Strip */}
                {analysis && (
                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[var(--border-subtle)] text-center">
                    <button
                      type="button"
                      onClick={() => handleNavigate("overview")}
                      className="surface-elevated rounded-lg py-1.5 px-1 hover:border-[var(--border-strong)] cursor-pointer transition-transform active:scale-95"
                      title="跳轉全盤總論"
                    >
                      <div className="text-[9.5px] text-[var(--text-muted)]">全盤氣場</div>
                      <div className="text-xs font-mono font-extrabold tone-cinnabar">
                        {analysis.masterSynthesis.overallScore}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate("cross")}
                      className="surface-elevated rounded-lg py-1.5 px-1 hover:border-[var(--border-strong)] cursor-pointer transition-transform active:scale-95"
                      title="跳轉十脈交叉驗證矩陣"
                    >
                      <div className="text-[9.5px] text-[var(--text-muted)]">十脈共振</div>
                      <div className="text-xs font-mono font-extrabold tone-jade">
                        {analysis.crossVerification.overallResonanceScore}%
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate("ziwei")}
                      className="surface-elevated rounded-lg py-1.5 px-1 hover:border-[var(--border-strong)] cursor-pointer transition-transform active:scale-95"
                      title="跳轉紫微流年壓力檢視"
                    >
                      <div className="text-[9.5px] text-[var(--text-muted)]">流年壓力</div>
                      <div className="text-xs font-mono font-extrabold tone-gold">
                        {analysis.ziwei.targetYearInfo.pressureScore}
                      </div>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFormExpanded((v) => !v)}
                    className="py-1.5 px-2 rounded-lg surface-elevated hover:border-[var(--border-strong)] text-[11px] font-semibold tone-gold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {formExpanded ? "收合" : "修改生辰"}
                    {formExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConsult(true)}
                    className="py-1.5 px-2 rounded-lg pill-jade text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <MessageSquareText className="w-3 h-3" />
                    問事顧問
                  </button>
                </div>
              </div>

              {/* Grouped Classical Scroll Index */}
              <nav className="surface-card rounded-2xl p-3 space-y-3.5" aria-label="典籍卷目側欄導覽">
                {NAV_GROUPS.map((grp) => (
                  <div key={grp.group} className="space-y-1">
                    <div className="px-2 text-[10.5px] font-bold tracking-[0.18em] text-[var(--text-muted)]">
                      {grp.group}
                    </div>
                    <div className="space-y-1">
                      {grp.items.map(({ key, label, desc, icon: Icon }) => {
                        const active = activeTab === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleNavigate(key)}
                            className={`w-full text-left px-2.5 py-2 rounded-xl flex items-start gap-2.5 transition-all cursor-pointer ${
                              active
                                ? "btn-imperial shadow-sm"
                                : "hover:bg-[var(--bg-elevated)] text-[var(--text-main)]"
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                active ? "text-[var(--btn-primary-text)]" : "tone-gold"
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="font-serif-editorial text-[13px] font-bold leading-tight">
                                {label}
                              </div>
                              <div
                                className={`text-[10px] truncate mt-0.5 ${
                                  active ? "opacity-85" : "text-[var(--text-muted)]"
                                }`}
                              >
                                {desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </aside>

            {/* Main Reading & Analysis Column */}
            <main className="min-w-0 space-y-4">
              {/* Mobile / Tablet Compact Profile Bar + Collapsible Birth Form (Also opens on Desktop when triggered) */}
              <section className={`surface-card rounded-2xl overflow-hidden no-print ${formExpanded ? "" : "lg:hidden"}`}>
                <div className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFormExpanded((v) => !v)}
                    className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-pill flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 tone-gold" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold truncate flex items-center gap-1.5">
                        <span className="truncate">
                          {form.name || "緣主"} · {form.gender === "male" ? "乾造" : "坤造"} ·{" "}
                          {form.year}/{pad2(form.month)}/{pad2(form.day)}
                        </span>
                        {memoryHydrated && hasSavedMemory && (
                          <span className="text-[9px] px-1.5 py-[1px] rounded pill-jade font-semibold shrink-0">
                            已記憶
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] text-[var(--text-muted)] truncate">
                        {form.unknownTime ? "時辰待定" : `${pad2(form.hour)}:${pad2(form.minute)}`} · {selectedCity.name.split(" ")[0]} · {form.targetYear}流年
                        {analysis && (
                          <span className="ml-1 tone-gold font-semibold">
                            ｜{analysis.bazi.dayMaster.gan}{analysis.bazi.dayMaster.element}日主
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormExpanded((v) => !v)}
                    className="min-h-[34px] text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 rounded-xl glass-pill flex items-center gap-1 shrink-0 cursor-pointer font-semibold tone-gold active:scale-95"
                  >
                    <span>{formExpanded ? "收合" : "改資料"}</span>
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
                    onClearMemory={handleClearMemory}
                    hasSavedMemory={hasSavedMemory}
                    loading={loading}
                  />
                )}
              </section>

              {/* Tablet (md to lg) Horizontal Tab Strip */}
              <nav className="hidden md:flex lg:hidden flex-wrap gap-2 no-print" aria-label="平板功能分頁">
                {DESKTOP_TABS.map(({ key, label, icon: Icon }) => {
                  const active = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleNavigate(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-serif-editorial font-bold tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "btn-imperial shadow-sm"
                          : "surface-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  );
                })}
              </nav>

              {/* Mobile Sub-Switcher for 全盤總論 / 個人剖析 / 交叉驗證 */}
              {inOverviewGroup && (
                <div className="md:hidden grid grid-cols-3 gap-1.5 p-1 rounded-xl surface-card text-xs no-print">
                  {(
                    [
                      ["overview", "全盤總論", ScrollText],
                      ["personal", "個人剖析", UserCheck],
                      ["cross", "交叉驗證", Scale],
                    ] as const
                  ).map(([k, lbl, Icon]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleNavigate(k)}
                      className={`py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        activeTab === k ? "btn-imperial" : "text-[var(--text-muted)]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {lbl}
                    </button>
                  ))}
                </div>
              )}

              {/* Mobile Sub-Switcher for K線 / 塔羅 / 六爻 / 合盤擇吉 */}
              {inUtilityGroup && (
                <div className="md:hidden grid grid-cols-4 gap-1 p-1 rounded-xl surface-card text-[11px] no-print">
                  {(
                    [
                      ["kline", "運勢K線", TrendingUp],
                      ["tarot", "塔羅盧恩", Wand2],
                      ["liuyao", "六爻梅花", Coins],
                      ["tools", "風水擇吉", Compass],
                    ] as const
                  ).map(([k, lbl, Icon]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleNavigate(k)}
                      className={`py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        activeTab === k ? "btn-imperial" : "text-[var(--text-muted)]"
                      }`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{lbl}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Current Chapter Context Ribbon on Non-Overview Pages */}
              {activeTab !== "overview" && activeTabMeta && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[var(--border-subtle)] no-print">
                  <div className="flex items-center gap-2">
                    <activeTabMeta.icon className="w-4 h-4 tone-cinnabar" />
                    <h2 className="font-serif-editorial text-lg font-bold tracking-wider">
                      {activeTabMeta.label}
                    </h2>
                    <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                      — {activeTabMeta.desc}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate("overview")}
                    className="text-xs px-2.5 py-1 rounded-lg surface-card hover:border-[var(--border-strong)] font-semibold tone-gold cursor-pointer"
                  >
                    ← 返回全盤總論
                  </button>
                </div>
              )}

              {error && (
                <div className="rounded-xl p-4 pill-cinnabar text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Active Module Content with Smooth Classical Scroll Reveal Transition */}
              <div key={activeTab} className="animate-tab-enter">
              {activeTab === "liuyao" ? (
                <LiuYaoPanel />
              ) : activeTab === "tarot" ? (
                <div className="space-y-5">
                  {/* Twin Western Oracle Mode Switcher */}
                  <div className="surface-card rounded-2xl p-2 flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWesternOracleMode("tarot")}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        westernOracleMode === "tarot"
                          ? "btn-imperial shadow-sm"
                          : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      <Wand2 className="w-4 h-4 shrink-0" />
                      偉特塔羅（78 張全牌組・十大牌陣）
                    </button>
                    <button
                      type="button"
                      onClick={() => setWesternOracleMode("runes")}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        westernOracleMode === "runes"
                          ? "btn-imperial shadow-sm"
                          : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      <Compass className="w-4 h-4 shrink-0" />
                      北歐盧恩符文（24 古弗薩克神諭石）
                    </button>
                  </div>

                  {westernOracleMode === "runes" ? (
                    <RunesPanel
                      birthRune={analysis?.birthRune}
                      baziXiYong={analysis?.bazi.dayMaster.xiYong}
                    />
                  ) : (
                    <TarotPanel
                      natalTarot={analysis?.natalTarot}
                      targetYear={analysis?.meta.targetYear}
                      userXiYong={analysis?.bazi.dayMaster.xiYong}
                    />
                  )}
                </div>
              ) : analysis ? (
                <>
                  {activeTab === "overview" && (
                    <MasterOverviewPanel
                      data={analysis}
                      userName={form.name.trim() || "緣主"}
                      tier={tier}
                      onNavigate={handleNavigate}
                      onOpenRunes={() => {
                        setWesternOracleMode("runes");
                        handleNavigate("tarot");
                      }}
                      onOpenConsult={() => setShowConsult(true)}
                      onUpgradeClick={() => setShowPricing(true)}
                    />
                  )}
                  {activeTab === "personal" && (
                    <PersonalDossierPanel
                      data={analysis}
                      userName={form.name.trim() || "緣主"}
                      tier={tier}
                      onUpgradeClick={() => setShowPricing(true)}
                      onOpenConsult={() => setShowConsult(true)}
                    />
                  )}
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
                  {activeTab === "natal" && (
                    <NatalChartPanel
                      chart={analysis.natalChart}
                      annualProfection={analysis.annualProfection}
                      vedicNakshatra={analysis.vedicNakshatra}
                    />
                  )}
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
                <div className="space-y-4">
                  <div className="antique-frame rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg skeleton-shimmer shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 w-48 rounded skeleton-shimmer" />
                        <div className="h-3 w-72 max-w-full rounded skeleton-shimmer" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="h-8 w-3/4 rounded-lg skeleton-shimmer" />
                        <div className="h-16 w-full rounded-xl skeleton-shimmer" />
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          <div className="h-14 rounded-xl skeleton-shimmer" />
                          <div className="h-14 rounded-xl skeleton-shimmer" />
                          <div className="h-14 rounded-xl skeleton-shimmer" />
                          <div className="h-14 rounded-xl skeleton-shimmer" />
                        </div>
                      </div>
                      <div className="md:col-span-5 h-56 rounded-2xl skeleton-shimmer" />
                    </div>
                    <div className="text-center text-xs text-[var(--text-muted)] font-serif-editorial tracking-widest pt-1">
                      ✦ 正在同步推演東西七脈命盤、6×7 共振熱力矩陣與六維盤勢雷達...
                    </div>
                  </div>
                </div>
              )}
              </div>

              {/* Compact Commercial Trust & Privacy Footer (Detailed Legal in Modal) */}
              <footer className="pt-4 border-t border-[var(--border-subtle)] mt-6 text-[11.5px] text-[var(--text-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 tone-jade shrink-0" />
                  <span>本機隱私排盤・不構成醫療法律投資建議</span>
                  <button
                    type="button"
                    onClick={() => setLegalTab("privacy")}
                    className="tone-gold font-semibold hover:underline cursor-pointer no-print"
                  >
                    （詳情）
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
                  <button
                    type="button"
                    onClick={() => setLegalTab("faq")}
                    className="hover:text-[var(--accent-gold)] cursor-pointer"
                  >
                    FAQ
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalTab("privacy")}
                    className="hover:text-[var(--accent-gold)] cursor-pointer"
                  >
                    隱私政策
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalTab("terms")}
                    className="hover:text-[var(--accent-gold)] cursor-pointer"
                  >
                    服務條款
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGlossary(true)}
                    className="hover:text-[var(--accent-gold)] cursor-pointer"
                  >
                    典籍百科
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPricing(true)}
                    className="hover:underline cursor-pointer font-bold tone-cinnabar"
                  >
                    商業會員方案
                  </button>
                </div>
              </footer>
            </main>
          </div>
        </div>

        {/* Mobile Native-Style Fixed Bottom App Bar */}
        <MobileBottomNav activeTab={activeTab} onChange={handleNavigate} />

        {/* Modals */}
        <GlossaryModal open={showGlossary} onClose={() => setShowGlossary(false)} />
        <PricingModal
          open={showPricing}
          currentTier={tier}
          onSelectTier={handleSelectTier}
          onClose={() => setShowPricing(false)}
        />
        <MasterConsultantModal
          open={showConsult}
          onClose={() => setShowConsult(false)}
          analysis={analysis}
          userName={form.name.trim() || "緣主"}
          tier={tier}
          onUpgradeClick={() => {
            setShowConsult(false);
            setShowPricing(true);
          }}
        />
        <CommercialInfoModal
          open={legalTab !== null}
          initialTab={legalTab || "faq"}
          onClose={() => setLegalTab(null)}
        />
      </div>
    </div>
  );
}

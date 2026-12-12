"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { MotionTabStage } from "@/components/common/MotionPrimitives";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import {
  bootstrapVaultDB,
  buildAnalysisCacheKey,
  clearAllMingliMemory,
  getCachedChartAnalysis,
  readStorage,
  setCachedChartAnalysis,
  STORAGE_KEYS,
  subscribeVaultChanges,
  writeStorage,
} from "@/lib/storage";
import type { BirthInput, UnifiedAnalysisResponse } from "@/lib/types";
import { OnboardingWelcomeBanner } from "@/components/common/OnboardingGuide";
import { KB_MANIFEST } from "@/lib/data/kbManifest.generated";
import type { CommercialTab } from "@/components/common/CommercialInfoModal";
import { AppDialog } from "@/components/common/AppDialog";

function PanelLoadingSkeleton() {
  return (
    <div className="antique-frame rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-44 rounded skeleton-shimmer" />
          <div className="h-3 w-64 max-w-full rounded skeleton-shimmer" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-44 rounded-xl skeleton-shimmer" />
        <div className="h-44 rounded-xl skeleton-shimmer" />
      </div>
    </div>
  );
}

const MasterOverviewPanel = dynamic(
  () => import("@/components/panels/MasterOverviewPanel").then((m) => m.MasterOverviewPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const ProWorkbenchBar = dynamic(
  () => import("@/components/common/ProWorkbenchBar").then((m) => m.ProWorkbenchBar),
  { ssr: false }
);
const OnboardingTourDialog = dynamic(
  () => import("@/components/common/OnboardingGuide").then((m) => m.OnboardingTourDialog),
  { ssr: false }
);
const PersonalDossierPanel = dynamic(
  () => import("@/components/panels/PersonalDossierPanel").then((m) => m.PersonalDossierPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const BaziPanel = dynamic(
  () => import("@/components/panels/BaziPanel").then((m) => m.BaziPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const FortuneKLineChart = dynamic(
  () => import("@/components/panels/FortuneKLineChart").then((m) => m.FortuneKLineChart),
  { loading: () => <PanelLoadingSkeleton /> }
);
const ZiWeiGrid = dynamic(
  () => import("@/components/panels/ZiWeiGrid").then((m) => m.ZiWeiGrid),
  { loading: () => <PanelLoadingSkeleton /> }
);
const NatalChartPanel = dynamic(
  () => import("@/components/panels/NatalChartPanel").then((m) => m.NatalChartPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const HumanDesignPanel = dynamic(
  () => import("@/components/panels/HumanDesignPanel").then((m) => m.HumanDesignPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const TarotPanel = dynamic(
  () => import("@/components/panels/TarotPanel").then((m) => m.TarotPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const RunesPanel = dynamic(
  () => import("@/components/panels/RunesPanel").then((m) => m.RunesPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const LiuYaoPanel = dynamic(
  () => import("@/components/panels/LiuYaoPanel").then((m) => m.LiuYaoPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const CompatAndTimingPanel = dynamic(
  () => import("@/components/panels/CrossAndToolsPanel").then((m) => m.CompatAndTimingPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const CrossVerificationPanel = dynamic(
  () => import("@/components/panels/CrossAndToolsPanel").then((m) => m.CrossVerificationPanel),
  { loading: () => <PanelLoadingSkeleton /> }
);
const GlossaryModal = dynamic(
  () => import("@/components/common/GlossaryModal").then((m) => m.GlossaryModal),
  { ssr: false }
);
const PricingModal = dynamic(
  () => import("@/components/common/PricingModal").then((m) => m.PricingModal),
  { ssr: false }
);
const MasterConsultantModal = dynamic(
  () => import("@/components/common/MasterConsultantModal").then((m) => m.MasterConsultantModal),
  { ssr: false }
);
const CommercialInfoModal = dynamic(
  () => import("@/components/common/CommercialInfoModal").then((m) => m.CommercialInfoModal),
  { ssr: false }
);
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
  Briefcase,
  Coins,
  Compass,
  Crown,
  MessageSquareText,
  Moon,
  Scale,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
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
  const [workspaceMode, setWorkspaceMode] = useState<"explorer" | "pro">("explorer");
  const [studioSignature, setStudioSignature] = useState("");
  const [clientNotesMap, setClientNotesMap] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [westernOracleMode, setWesternOracleMode] = useState<"tarot" | "runes">("tarot");
  const [tier, setTier] = useState<PlanTier>("free");
  const [showGlossary, setShowGlossary] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showConsult, setShowConsult] = useState(false);
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(true);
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
  const analyzeAbortRef = useRef<AbortController | null>(null);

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

  const runAnalysis = async (payload: BirthInput, showToast = false) => {
    setError(null);
    const cacheKey = buildAnalysisCacheKey(payload);

    // Instant IndexedDB cache hit when not explicitly forcing recalculation
    // Also validate schema completeness so upgraded paipan fields (pillarShenSha / annualTransit / daoistProfile) always populate!
    if (!showToast) {
      const cached = await getCachedChartAnalysis<UnifiedAnalysisResponse>(cacheKey);
      const isFreshSchema = Boolean(
        cached?.bazi?.pillars?.every((p) => Array.isArray(p.pillarShenSha)) &&
          cached?.bazi?.annualTransit &&
          cached?.bazi?.daoistProfile?.boneWeight?.components &&
          cached?.bazi?.monthCommander &&
          cached?.bazi?.patternAudit &&
          cached?.bazi?.spousePalaceInsight &&
          cached?.bazi?.wealthMonetization &&
          cached?.bazi?.tenGodDistribution &&
          cached?.nameology?.scoreBreakdown &&
          cached?.nameology?.sanCaiFlow?.classicalLuck &&
          cached?.masterSynthesis?.annualPanorama &&
          cached?.bazi?.annualTransit?.monthlyRhythm?.[0]?.domainScores &&
          cached?.personalProfile?.goldenDecades?.[0]?.firstFiveYears &&
          (cached?.personalProfile?.topics?.length ?? 0) >= 6 &&
          Boolean(cached?.personalProfile?.topics?.[0]?.verdict) &&
          Boolean(cached?.masterSynthesis?.honestVerdict?.decisiveConclusion) &&
          Boolean(cached?.bazi?.facetCommentaries?.[0]?.verdict) &&
          Boolean(cached?.masterSynthesis?.actionPlaybook?.[0]?.weeklyHabit) &&
          Boolean(cached?.natalChart?.liveTransits?.skyPositions?.length) &&
          Boolean(cached?.ziwei?.flyingSiHua?.mingPalace) &&
          cached?.crossVerification?.consistencyAudit
      );
      if (cached && isFreshSchema) {
        setAnalysis(cached);
        setLoading(false);
        return;
      }
    }

    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const json = (await res.json()) as UnifiedAnalysisResponse & { error?: string };
      if (!res.ok) throw new Error(json.error || "排盤失敗");
      setAnalysis(json);
      void setCachedChartAnalysis(
        cacheKey,
        `${payload.name || "未命名"} · ${payload.date} (${payload.targetYear || new Date().getFullYear()})`,
        json
      );
      if (showToast) {
        toast.success(`已更新「${payload.name}」十脈命盤並寫入本機快取`);
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof Error ? e.message : "排盤計算發生異常";
      setError(msg);
      toast.error(msg);
    } finally {
      if (analyzeAbortRef.current === controller) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    void bootstrapVaultDB();
    const unsubSync = subscribeVaultChanges((topic) => {
      if (topic === STORAGE_KEYS.SAVED_PROFILES) {
        const nextProfiles = readStorage<SavedProfileItem[]>(STORAGE_KEYS.SAVED_PROFILES, []);
        setSavedProfiles(nextProfiles);
      }
    });
    let initialForm = DEFAULT_FORM;
    try {
      const savedTier = localStorage.getItem(STORAGE_KEYS.TIER) as PlanTier | null;
      if (savedTier && ["free", "pro", "master"].includes(savedTier)) {
        setTier(savedTier);
      }

      const savedTheme = readStorage<"paper" | "ink" | null>(STORAGE_KEYS.THEME, null);
      if (savedTheme === "ink") setInkNightMode(true);
      else if (savedTheme === "paper") setInkNightMode(false);

      const savedMode = readStorage<"explorer" | "pro" | null>(STORAGE_KEYS.WORKSPACE_MODE, null);
      if (savedMode === "pro" || savedMode === "explorer") setWorkspaceMode(savedMode);
      const savedSig = readStorage<string>(STORAGE_KEYS.PRACTITIONER_SIG, "");
      if (typeof savedSig === "string") setStudioSignature(savedSig);
      const savedNotes = readStorage<Record<string, string>>(STORAGE_KEYS.CLIENT_NOTES, {});
      if (savedNotes && typeof savedNotes === "object") setClientNotesMap(savedNotes);

      const onboardingState = readStorage<{ dismissed?: boolean; completed?: boolean } | null>(
        STORAGE_KEYS.ONBOARDING_STATE,
        null
      );
      setOnboardingDismissed(Boolean(onboardingState?.dismissed || onboardingState?.completed));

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

    // Global ⌘K / Ctrl+K shortcut to launch the 16-Database Classical Encyclopedia instantaneously
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowGlossary((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      unsubSync();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleToggleTheme = () => {
    setInkNightMode((v) => {
      const next = !v;
      writeStorage(STORAGE_KEYS.THEME, next ? "ink" : "paper");
      toast.info(next ? "已切換為墨玉金箋（深色護眼）" : "已切換為宣紙墨韻（日間模式）");
      return next;
    });
  };

  const handleSetWorkspaceMode = (nextMode: "explorer" | "pro") => {
    setWorkspaceMode(nextMode);
    writeStorage(STORAGE_KEYS.WORKSPACE_MODE, nextMode);
    toast.info(
      nextMode === "pro"
        ? "已切換為「專業命理師工作台」：開啟顧問報告匯出、自訂署名與論命備註"
        : "已切換為「大眾白話探索模式」：精簡工具條，聚焦直覺閱讀"
    );
  };

  const clientNoteKey = `${form.name.trim() || "緣主"}|${form.year}-${pad2(form.month)}-${pad2(form.day)}`;
  const currentClientNote = clientNotesMap[clientNoteKey] || "";

  const handleChangeStudioSignature = (sig: string) => {
    setStudioSignature(sig);
    writeStorage(STORAGE_KEYS.PRACTITIONER_SIG, sig);
  };

  const handleChangeClientNote = (note: string) => {
    setClientNotesMap((prev) => {
      const next = { ...prev, [clientNoteKey]: note };
      writeStorage(STORAGE_KEYS.CLIENT_NOTES, next);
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
    const targetName = srcForm.name.trim() || "緣主";
    const targetDate = `${srcForm.year}-${pad2(srcForm.month)}-${pad2(srcForm.day)}`;
    const existing = savedProfiles.find((p) => p.name === targetName && p.date === targetDate);
    const item: SavedProfileItem = {
      id: existing?.id || `${Date.now()}`,
      name: targetName,
      formerName: srcForm.formerName.trim() || undefined,
      tag: srcForm.profileTag || existing?.tag || "本人",
      pinned: existing?.pinned ?? false,
      updatedAt: new Date().toISOString().slice(0, 10),
      calendarType: srcForm.calendarType,
      isLeapMonth: srcForm.isLeapMonth,
      date: targetDate,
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

  const handleTogglePinProfile = (id: string) => {
    const next = savedProfiles.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p));
    setSavedProfiles(next);
    writeStorage(STORAGE_KEYS.SAVED_PROFILES, next);
  };

  const handleVaultImported = () => {
    const importedProfiles = readStorage<SavedProfileItem[]>(STORAGE_KEYS.SAVED_PROFILES, []);
    setSavedProfiles(Array.isArray(importedProfiles) ? importedProfiles : []);
    const importedSig = readStorage<string>(STORAGE_KEYS.PRACTITIONER_SIG, "");
    if (typeof importedSig === "string") setStudioSignature(importedSig);
    const importedNotes = readStorage<Record<string, string>>(STORAGE_KEYS.CLIENT_NOTES, {});
    if (importedNotes && typeof importedNotes === "object") setClientNotesMap(importedNotes);
    const importedForm = readStorage<Partial<BirthFormState> | null>(STORAGE_KEYS.LAST_FORM, null);
    if (importedForm && typeof importedForm.year === "number" && typeof importedForm.month === "number") {
      const mergedForm = { ...DEFAULT_FORM, ...importedForm };
      setForm(mergedForm);
      setHasSavedMemory(true);
      runAnalysis(formStateToBirthInput(mergedForm), false);
    }
  };

  const handleDismissOnboarding = (completed = false) => {
    setOnboardingDismissed(true);
    writeStorage(STORAGE_KEYS.ONBOARDING_STATE, { dismissed: true, completed });
  };

  const handleSaveProfile = () => {
    upsertSavedProfile(form, true);
    toast.success(`已收藏「${form.name.trim() || "緣主"}」至本機命造庫`);
  };

  const handleLoadProfile = (p: SavedProfileItem) => {
    const [y, m, d] = p.date.split("-").map(Number);
    const [hh, mm] = p.time.split(":").map(Number);
    const nextForm: BirthFormState = {
      name: p.name,
      formerName: p.formerName || "",
      profileTag: p.tag || "本人",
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
    runAnalysis(formStateToBirthInput(nextForm), true);
    setFormExpanded(false);
  };

  const handleDeleteProfile = (id: string) => {
    const next = savedProfiles.filter((p) => p.id !== id);
    setSavedProfiles(next);
    writeStorage(STORAGE_KEYS.SAVED_PROFILES, next);
    toast.info("已從收藏列表移除該命造");
  };

  const handleClearMemory = () => {
    clearAllMingliMemory();
    setForm(DEFAULT_FORM);
    setSavedProfiles([]);
    setHasSavedMemory(false);
    setInkNightMode(false);
    runAnalysis(formStateToBirthInput(DEFAULT_FORM));
    toast.info("已清除本機暫存記憶並重設範例命造");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    writeStorage(STORAGE_KEYS.LAST_FORM, form);
    setHasSavedMemory(true);
    upsertSavedProfile(form, false);
    handleDismissOnboarding(true);
    runAnalysis(currentInput, true);
    setFormExpanded(false);
  };

  const handleNavigate = (tab: TabKey) => {
    setActiveTab(tab);
    writeStorage(STORAGE_KEYS.ACTIVE_TAB, tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isDefaultDemo =
    !hasSavedMemory &&
    form.name === DEFAULT_FORM.name &&
    form.year === DEFAULT_FORM.year &&
    form.month === DEFAULT_FORM.month &&
    form.day === DEFAULT_FORM.day;

  const sidebarQuickProfiles = [...savedProfiles]
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
    .slice(0, 4);

  const tierLabel = tier === "master" ? "Master" : tier === "pro" ? "Pro" : "免費版";
  const inOverviewGroup = activeTab === "overview" || activeTab === "personal" || activeTab === "cross";
  const inUtilityGroup = activeTab === "kline" || activeTab === "tarot" || activeTab === "liuyao" || activeTab === "tools";
  const activeTabMeta = DESKTOP_TABS.find((t) => t.key === activeTab);

  return (
    <div className={inkNightMode ? "theme-ink min-h-screen" : "min-h-screen"}>
      <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] pb-24 md:pb-12">
        {/* Ultra-Subtle Living Ambient Celestial Mist Orbs (GPU-composited, zero distraction) */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print" aria-hidden="true">
          <div className="ambient-orb-gold absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full" />
          <div className="ambient-orb-cinnabar absolute top-[22%] -right-32 w-[460px] h-[460px] rounded-full" />
        </div>

        {/* Minimalist Luxury Editorial Header */}
        <header className="sticky top-0 z-30 backdrop-blur-xl border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/88 shadow-[0_1px_0_var(--border-subtle),0_8px_24px_-16px_rgba(36,27,19,0.16)] no-print">
          <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleNavigate("overview")}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer group text-left"
            >
              <span className="w-8 h-8 rounded-lg seal-stamp flex items-center justify-center shrink-0 font-serif-editorial font-bold text-[11px] leading-none tracking-tighter group-hover:scale-[1.04] group-active:scale-95 transition-transform">
                玄樞
              </span>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-serif-editorial text-base sm:text-lg font-bold tracking-[0.16em] truncate">
                  天機玄樞
                </span>
                <span className="hidden md:inline-block h-3.5 w-px bg-[var(--border-strong)]" />
                <span className="hidden md:inline-block text-[11px] tracking-[0.08em] text-[var(--text-muted)] font-medium truncate">
                  東西十脈典籍排盤 · {KB_MANIFEST.dbFileCount} 座原典庫
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setFormExpanded(true)}
                className="min-h-[36px] text-xs px-2.5 sm:px-3 py-1.5 rounded-xl surface-card hover:border-[var(--border-strong)] flex items-center gap-1.5 cursor-pointer font-semibold active:scale-95"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 tone-gold" />
                <span className="hidden sm:inline">{form.name || "修改生辰"}</span>
                <span className="sm:hidden">生辰</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGlossary(true)}
                className="min-h-[36px] text-xs px-2.5 sm:px-3 py-1.5 rounded-xl surface-card hover:border-[var(--border-strong)] flex items-center gap-1.5 cursor-pointer font-semibold active:scale-95"
                title="十脈典籍百科與資料庫管理（快捷鍵 ⌘K / Ctrl+K）"
              >
                <BookMarked className="w-3.5 h-3.5 tone-gold" />
                <span className="hidden sm:inline">典籍百科</span>
                <kbd className="hidden lg:inline-block text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setShowConsult(true)}
                className="min-h-[36px] text-xs px-2.5 sm:px-3.5 py-1.5 rounded-xl btn-imperial font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
                title="一對一命盤問事顧問"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>問事</span>
              </button>

              <button
                type="button"
                onClick={handleToggleTheme}
                className="min-h-[36px] w-9 rounded-xl surface-card flex items-center justify-center cursor-pointer hover:border-[var(--border-strong)] active:scale-95"
                aria-label="切換日間宣紙與夜間墨玉主題"
                title={inkNightMode ? "切換日間宣紙模式" : "切換夜間墨玉模式"}
              >
                {inkNightMode ? (
                  <Sun className="w-4 h-4 tone-gold" />
                ) : (
                  <Moon className="w-4 h-4 tone-gold" />
                )}
              </button>
            </div>
          </div>
          {/* Hairline Reading Progress */}
          <div className="h-[2px] w-full bg-transparent overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--accent-gold)] via-[var(--accent-cinnabar)] to-[var(--accent-jade)] transition-[width] duration-150"
              style={{ width: `${loading ? 100 : scrollPct}%`, opacity: loading ? 0.85 : scrollPct > 2 ? 0.85 : 0 }}
            />
          </div>
        </header>

        <div className="relative z-10 max-w-[1380px] mx-auto px-3.5 sm:px-6 py-5 sm:py-7">
          {/* PWA Mobile Install Prompt Banner */}
          <div className="mb-3 no-print">
            <PwaInstallBanner />
          </div>

          {/* Serene 2-Column Editorial Layout on Desktop (lg+) */}
          <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8 items-start">
            {/* Minimalist Left Sticky Sidebar */}
            <aside className="hidden lg:block sticky top-[72px] space-y-4 no-print">
              {/* Clean Profile Pill Card */}
              <div className="antique-frame rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full glass-pill flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5 tone-gold" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif-editorial font-bold text-sm truncate">
                        {form.name || "緣主"} · {form.gender === "male" ? "乾" : "坤"}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                        {form.year}-{pad2(form.month)}-{pad2(form.day)} · {form.targetYear}年
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormExpanded(true)}
                    className="p-1.5 rounded-lg surface-elevated hover:border-[var(--border-strong)] cursor-pointer shrink-0"
                    title="修改生辰資料與本機記憶庫"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 tone-gold" />
                  </button>
                </div>

                {/* Memory Status Indicator + Quick Saved Profile Switcher */}
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  {isDefaultDemo ? (
                    <button
                      type="button"
                      onClick={() => setFormExpanded(true)}
                      className="tag-slip pill-gold text-[10px] w-full justify-center cursor-pointer hover:opacity-90"
                    >
                      範例命造 · 點此輸入你的生辰
                    </button>
                  ) : (
                    <span className="tag-slip pill-jade text-[10px] w-full justify-center">
                      ✓ 已記憶本機（{Math.max(1, savedProfiles.length)} 組命造）
                    </span>
                  )}
                </div>

                {sidebarQuickProfiles.length >= 2 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {sidebarQuickProfiles.map((p) => {
                      const activeP = p.name === form.name && p.date === `${form.year}-${pad2(form.month)}-${pad2(form.day)}`;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleLoadProfile(p)}
                          className={`text-[10px] px-2 py-0.5 rounded-md font-bold truncate max-w-[96px] cursor-pointer transition-all ${
                            activeP
                              ? "pill-cinnabar"
                              : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                          }`}
                          title={`快速切換至 ${p.name}（${p.tag || "本人"} · ${p.date}）`}
                        >
                          {p.pinned ? "★ " : ""}
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                )}

              </div>

              {/* Clean 1-Line Navigation Index */}
              <nav className="surface-card rounded-2xl p-2.5 space-y-3.5" aria-label="典籍卷目側欄導覽">
                {NAV_GROUPS.map((grp, gIdx) => (
                  <div key={grp.group} className={`space-y-0.5 ${gIdx > 0 ? "pt-2.5 border-t border-[var(--border-subtle)]/65" : ""}`}>
                    <div className="px-2.5 pb-1 flex items-center gap-2">
                      <span className="w-1 h-2.5 rounded-full bg-[var(--accent-gold)]/75" />
                      <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--text-muted)]">
                        {grp.group}
                      </span>
                    </div>
                    {grp.items.map(({ key, label, icon: Icon }) => {
                      const active = activeTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-current={active ? "page" : undefined}
                          onClick={() => handleNavigate(key)}
                          className={`relative w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-all duration-200 cursor-pointer ${
                            active
                              ? "text-[var(--btn-primary-text)]"
                              : "hover:bg-[var(--bg-card-elevated)] hover:translate-x-0.5 text-[var(--text-main)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-xl btn-imperial shadow-xs"
                            />
                          )}
                          <Icon
                            className={`relative z-10 w-4 h-4 shrink-0 ${
                              active ? "text-[var(--btn-primary-text)]" : "tone-gold"
                            }`}
                          />
                          <span className="relative z-10 font-serif-editorial text-[13px] font-bold tracking-wide truncate">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>

              {/* Secondary Workspace Mode & Membership Utility Card */}
              <div className="surface-card rounded-2xl p-3 space-y-2.5">
                <div
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl surface-elevated border border-[var(--border-subtle)] text-[10.5px]"
                  role="group"
                  aria-label="介面視角切換"
                >
                  <button
                    type="button"
                    onClick={() => handleSetWorkspaceMode("explorer")}
                    className={`py-1.5 px-1.5 rounded-lg font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      workspaceMode === "explorer"
                        ? "surface-card text-[var(--text-main)] shadow-2xs border border-[var(--border-strong)]/60"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                    title="大眾白話探索模式：直覺簡明閱讀"
                  >
                    <Sparkles className="w-3 h-3 tone-gold shrink-0" />
                    白話探索
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetWorkspaceMode("pro")}
                    className={`py-1.5 px-1.5 rounded-lg font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      workspaceMode === "pro"
                        ? "pill-indigo shadow-2xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                    title="專業命理師工作台：開啟報告匯出、工作室署名與論命備註"
                  >
                    <Briefcase className="w-3 h-3 shrink-0" />
                    專業工作台
                  </button>
                </div>

                {tier === "free" ? (
                  <button
                    type="button"
                    onClick={() => setShowPricing(true)}
                    className="w-full py-1.5 px-2.5 rounded-xl pill-gold text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90 active:scale-[0.98]"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    解鎖全卷會員
                  </button>
                ) : (
                  <div className="text-[10.5px] text-center py-1 rounded-lg pill-jade font-bold">
                    ✦ {tierLabel} 尊榮權限啟用中
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowOnboardingTour(true)}
                  className="w-full py-1.5 px-2.5 rounded-xl surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[10.5px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 tone-indigo" />
                  新手 1 分鐘互動導引
                </button>
              </div>
            </aside>

            {/* Main Reading & Analysis Column */}
            <main className="min-w-0 space-y-5">
              {/* Mobile Compact Profile Pill (Opens Clean Birth Dialog!) */}
              <button
                type="button"
                onClick={() => setFormExpanded(true)}
                className="lg:hidden w-full surface-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-left no-print cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full glass-pill flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 tone-gold" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {form.name || "緣主"} · {form.gender === "male" ? "乾造" : "坤造"} · {form.year}/{pad2(form.month)}/{pad2(form.day)}
                    </div>
                    <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                      {form.unknownTime ? "時辰待定" : `${pad2(form.hour)}:${pad2(form.minute)}`} · {selectedCity.name.split(" ")[0]} · {form.targetYear}流年
                    </div>
                  </div>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-lg surface-elevated font-semibold tone-gold shrink-0">
                  修改
                </span>
              </button>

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
                  ).map(([k, lbl, Icon]) => {
                    const isActive = activeTab === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => handleNavigate(k)}
                        className={`relative py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          isActive ? "text-[var(--btn-primary-text)]" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-sub-overview-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg btn-imperial"
                          />
                        )}
                        <Icon className="relative z-10 w-3.5 h-3.5" />
                        <span className="relative z-10">{lbl}</span>
                      </button>
                    );
                  })}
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
                  ).map(([k, lbl, Icon]) => {
                    const isActive = activeTab === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => handleNavigate(k)}
                        className={`relative py-2 rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          isActive ? "text-[var(--btn-primary-text)]" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-sub-utility-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg btn-imperial"
                          />
                        )}
                        <Icon className="relative z-10 w-3 h-3 shrink-0" />
                        <span className="relative z-10 truncate">{lbl}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Luxury Editorial Chapter Masthead */}
              {activeTab !== "overview" && activeTabMeta && (
                <motion.div
                  key={`chapter-${activeTab}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-2.5 no-print"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl pill-gold border border-[var(--border-strong)]/60 flex items-center justify-center shrink-0 shadow-2xs">
                        <activeTabMeta.icon className="w-4 h-4 tone-cinnabar" />
                      </span>
                      <div>
                        <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-[0.08em] leading-tight">
                          {activeTabMeta.label}
                        </h2>
                        <p className="text-xs text-[var(--text-muted)] tracking-wide mt-0.5">
                          {activeTabMeta.desc}
                        </p>
                      </div>
                    </div>
                    <span className="tag-slip font-mono text-[11px] text-[var(--text-muted)] hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-jade)]" />
                      {form.name || "緣主"} · {form.targetYear} 流年
                    </span>
                  </div>
                  <div className="editorial-divider" />
                </motion.div>
              )}

              {error && (
                <div className="rounded-xl p-4 pill-cinnabar text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Non-Blocking First-Visit Beginner Onboarding Welcome Strip */}
              {memoryHydrated && !onboardingDismissed && activeTab === "overview" && (
                <OnboardingWelcomeBanner
                  isDefaultDemo={isDefaultDemo}
                  hasSavedMemory={hasSavedMemory}
                  profileCount={savedProfiles.length}
                  workspaceMode={workspaceMode}
                  onOpenBirthForm={() => setFormExpanded(true)}
                  onOpenTour={() => setShowOnboardingTour(true)}
                  onJumpTab={(t) => {
                    handleDismissOnboarding(true);
                    handleNavigate(t);
                  }}
                  onSetWorkspaceMode={handleSetWorkspaceMode}
                  onDismiss={() => handleDismissOnboarding(false)}
                />
              )}

              {/* Global Consistent Time-Precision Degradation Banner across ALL Tabs */}
              {analysis?.meta?.unknownTimeNotice && activeTab !== "overview" && (
                <div className="editorial-callout callout-gold text-xs flex flex-wrap items-center justify-between gap-2 no-print">
                  <div className="leading-relaxed">
                    <strong className="tone-gold mr-1">未知出生時辰・自動降權模式：</strong>
                    {analysis.meta.unknownTimeNotice}
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormExpanded(true)}
                    className="tag-slip pill-gold text-[10.5px] font-bold cursor-pointer hover:opacity-90 shrink-0"
                  >
                    補填時辰提升精準度 →
                  </button>
                </div>
              )}

              {/* Pro Practitioner Workbench Floating Utility Bar (Only visible in Pro Mode!) */}
              {workspaceMode === "pro" && analysis && (
                <ProWorkbenchBar
                  data={analysis}
                  userName={form.name || "緣主"}
                  tier={tier}
                  studioSignature={studioSignature}
                  onChangeStudioSignature={handleChangeStudioSignature}
                  clientNote={currentClientNote}
                  onChangeClientNote={handleChangeClientNote}
                  onUpgradeClick={() => setShowPricing(true)}
                />
              )}

              {/* Active Module Content with Framer Motion Spring Choreography */}
              <AnimatePresence mode="wait">
                <MotionTabStage tabKey={activeTab}>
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
                      baziWeakElements={
                        analysis?.bazi.elements
                          ? (["木", "火", "土", "金", "水"] as const)
                              .filter(
                                (el) =>
                                  (analysis.bazi.elements[el]?.count ?? 0) === 0 ||
                                  (analysis.bazi.elements[el]?.pct ?? 100) <= 12,
                              )
                              .sort(
                                (a, b) =>
                                  (analysis.bazi.elements[a]?.pct ?? 0) -
                                  (analysis.bazi.elements[b]?.pct ?? 0),
                              )
                              .slice(0, 2)
                          : undefined
                      }
                      userName={form.name.trim() || undefined}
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
                      onNavigate={handleNavigate}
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
                      ✦ 正在同步推演東西十脈命盤、6×10 共振熱力矩陣與六維盤勢雷達...
                    </div>
                  </div>
                </div>
              )}
                </MotionTabStage>
              </AnimatePresence>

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

        {/* Modals (Radix UI Dialog + Unified Popups) */}
        <AppDialog
          open={formExpanded}
          onOpenChange={setFormExpanded}
          title="生辰命造設定與收藏管理"
          description="支援陽曆／農曆、真太陽時經度校正與多組命造快速切換"
          icon={<SlidersHorizontal className="w-4 h-4" />}
          maxWidthClass="sm:max-w-2xl"
        >
          <BirthProfileForm
            state={form}
            onChange={handlePatchForm}
            onSubmit={handleSubmit}
            onSaveProfile={handleSaveProfile}
            savedProfiles={savedProfiles}
            onLoadProfile={handleLoadProfile}
            onDeleteProfile={handleDeleteProfile}
            onTogglePinProfile={handleTogglePinProfile}
            onClearMemory={handleClearMemory}
            onVaultImported={handleVaultImported}
            hasSavedMemory={hasSavedMemory}
            loading={loading}
          />
        </AppDialog>
        <OnboardingTourDialog
          open={showOnboardingTour}
          onOpenChange={setShowOnboardingTour}
          onOpenBirthForm={() => setFormExpanded(true)}
          onJumpTab={handleNavigate}
          onComplete={() => handleDismissOnboarding(true)}
        />
        {showGlossary && (
          <GlossaryModal open={showGlossary} onClose={() => setShowGlossary(false)} />
        )}
        {showPricing && (
          <PricingModal
            open={showPricing}
            currentTier={tier}
            onSelectTier={handleSelectTier}
            onClose={() => setShowPricing(false)}
          />
        )}
        {showConsult && (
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
        )}
        {legalTab !== null && (
          <CommercialInfoModal
            open={legalTab !== null}
            initialTab={legalTab || "faq"}
            onClose={() => setLegalTab(null)}
          />
        )}
      </div>
    </div>
  );
}

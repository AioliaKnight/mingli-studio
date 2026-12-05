"use client";

import React, { useEffect, useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import type { BirthInput, Gender, UnifiedAnalysisResponse } from "@/lib/types";
import { BaziPanel } from "@/components/panels/BaziPanel";
import { FortuneKLineChart } from "@/components/panels/FortuneKLineChart";
import { ZiWeiGrid } from "@/components/panels/ZiWeiGrid";
import { LiuYaoPanel } from "@/components/panels/LiuYaoPanel";
import { CompatAndTimingPanel, CrossVerificationPanel } from "@/components/panels/CrossAndToolsPanel";
import { GlossaryModal } from "@/components/common/GlossaryModal";
import { PricingModal } from "@/components/common/PricingModal";
import { PwaInstallBanner } from "@/components/layout/PwaInstallBanner";
import { APP_TABS, MobileBottomNav, type TabKey } from "@/components/layout/MobileBottomNav";
import {
  BookMarked,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Crown,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  User,
} from "lucide-react";

interface SavedProfile {
  id: string;
  name: string;
  date: string;
  time: string;
  gender: Gender;
  cityIdx: number;
}

const STORAGE_PROFILES_KEY = "mingli_saved_profiles_v1";
const STORAGE_TIER_KEY = "mingli_demo_tier_v1";

export default function HomePage() {
  const [classicTheme, setClassicTheme] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("cross");
  const [tier, setTier] = useState<PlanTier>("free");
  const [showGlossary, setShowGlossary] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [formExpanded, setFormExpanded] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const [name, setName] = useState("緣主");
  const [date, setDate] = useState("1992-08-18");
  const [time, setTime] = useState("09:30");
  const [gender, setGender] = useState<Gender>("male");
  const [cityIdx, setCityIdx] = useState(0);
  const [targetYear, setTargetYear] = useState(new Date().getFullYear());
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>([]);

  const [analysis, setAnalysis] = useState<UnifiedAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCity = CITY_PRESETS[cityIdx] || CITY_PRESETS[0];

  const currentInput: BirthInput = {
    name,
    date,
    time,
    gender,
    city: selectedCity.name,
    longitude: selectedCity.longitude,
    timezoneOffset: selectedCity.timezoneOffset,
    targetYear,
  };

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
    // Load persisted demo tier and saved profiles
    try {
      const savedTier = localStorage.getItem(STORAGE_TIER_KEY) as PlanTier | null;
      if (savedTier && ["free", "pro", "master"].includes(savedTier)) {
        setTier(savedTier);
      }
      const rawProfiles = localStorage.getItem(STORAGE_PROFILES_KEY);
      if (rawProfiles) {
        const parsed = JSON.parse(rawProfiles) as SavedProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedProfiles(parsed);
        }
      }
      if (localStorage.getItem("mingli_onboarding_hidden") === "1") {
        setShowOnboarding(false);
      }
    } catch {
      // ignore storage errors
    }

    // Expand birth form by default on desktop (>= 768px), keep compact on mobile for immediate chart visibility
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setFormExpanded(true);
    }

    runAnalysis({
      name: "緣主",
      date: "1992-08-18",
      time: "09:30",
      gender: "male",
      city: CITY_PRESETS[0].name,
      longitude: CITY_PRESETS[0].longitude,
      timezoneOffset: CITY_PRESETS[0].timezoneOffset,
      targetYear: new Date().getFullYear(),
    });
  }, []);

  const handleSelectTier = (nextTier: PlanTier) => {
    setTier(nextTier);
    try {
      localStorage.setItem(STORAGE_TIER_KEY, nextTier);
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = () => {
    const unlimited = hasFeatureAccess(tier, "unlimited_profiles");
    if (!unlimited && savedProfiles.length >= 2) {
      setShowPricing(true);
      return;
    }
    const newProfile: SavedProfile = {
      id: `${Date.now()}`,
      name: name.trim() || "未命名",
      date,
      time,
      gender,
      cityIdx,
    };
    const next = [newProfile, ...savedProfiles.filter((p) => !(p.name === newProfile.name && p.date === newProfile.date))];
    setSavedProfiles(next);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleLoadProfile = (p: SavedProfile) => {
    setName(p.name);
    setDate(p.date);
    setTime(p.time);
    setGender(p.gender);
    setCityIdx(p.cityIdx);
    const city = CITY_PRESETS[p.cityIdx] || CITY_PRESETS[0];
    runAnalysis({
      name: p.name,
      date: p.date,
      time: p.time,
      gender: p.gender,
      city: city.name,
      longitude: city.longitude,
      timezoneOffset: city.timezoneOffset,
      targetYear,
    });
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
                  五大命理體系交叉驗證 · 手機 App 化支援 · 商業會員架構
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
                <span className="hidden xs:inline sm:inline">百科</span>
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
                  第一次使用？3 步驟看懂你的多維命盤
                </div>
                <div className="text-xs text-[var(--text-muted)] leading-relaxed">
                  <strong className="text-[var(--text-main)]">① 設定生辰與出生地</strong>（自動校正真太陽時）→{" "}
                  <strong className="text-[var(--text-main)]">② 先看「交叉驗證總覽」</strong>（找強共識與矛盾提醒）→{" "}
                  <strong className="text-[var(--text-main)]">③ 點下方分頁看八字／K線／紫微／六爻</strong>（看不懂名詞隨時點右上「百科」）。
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

          {/* Collapsible Mobile-First Birth Profile Bar */}
          <section className="surface-card rounded-2xl overflow-hidden">
            {/* Compact Summary Header (always visible, toggles form cleanly on mobile) */}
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
                    {name} · {gender === "male" ? "乾造(男)" : "坤造(女)"} · {date} {time}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {selectedCity.name} ｜ 推算 {targetYear} 流年
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormExpanded((v) => !v)}
                className="text-xs px-3 py-1.5 rounded-xl surface-elevated flex items-center gap-1 shrink-0 cursor-pointer font-semibold text-[var(--accent-gold)]"
              >
                {formExpanded ? "收合" : "修改生辰"}
                {formExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {formExpanded && (
              <form
                onSubmit={handleSubmit}
                className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)] space-y-3.5"
              >
                {/* Saved Profiles Chips */}
                {savedProfiles.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                    <span className="text-[var(--text-muted)] shrink-0">常用檔案：</span>
                    {savedProfiles.map((p) => (
                      <div
                        key={p.id}
                        className="inline-flex items-center gap-1 rounded-full surface-elevated pl-3 pr-1.5 py-1 shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadProfile(p)}
                          className="font-semibold hover:text-[var(--accent-gold)] cursor-pointer"
                        >
                          {p.name} ({p.date.slice(0, 4)})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(p.id)}
                          className="p-0.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                          aria-label="刪除檔案"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 items-end">
                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">稱呼</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">陽曆出生日期</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">出生時間</label>
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">性別</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as Gender)}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                    >
                      <option value="male">男命（乾造）</option>
                      <option value="female">女命（坤造）</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">出生地（真太陽時）</label>
                    <select
                      value={cityIdx}
                      onChange={(e) => setCityIdx(Number(e.target.value))}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                    >
                      {CITY_PRESETS.map((c, idx) => (
                        <option key={c.name} value={idx}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-[var(--text-muted)]">推算流年</label>
                    <input
                      type="number"
                      min={1950}
                      max={2080}
                      value={targetYear}
                      onChange={(e) => setTargetYear(Number(e.target.value))}
                      className="w-full rounded-xl px-3 py-2 text-sm surface-elevated font-mono"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-3 lg:col-span-1 flex gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--accent-gold)] text-black font-extrabold text-sm flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      立即排盤
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      title="儲存此命盤檔案至本機"
                      className="p-2.5 rounded-xl surface-elevated hover:border-[var(--accent-gold)] cursor-pointer"
                    >
                      <BookmarkPlus className="w-4 h-4 text-[var(--accent-gold)]" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </section>

          {error && (
            <div className="rounded-xl p-4 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          {/* Desktop Tab Switcher (hidden on mobile; mobile uses fixed bottom app bar) */}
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
              正在計算真太陽時、四柱八字、紫微十二宮與跨體系交叉驗證矩陣...
            </div>
          )}
        </main>

        {/* Commercial Trust & Privacy Footer */}
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-6 border-t border-[var(--border-subtle)] mt-6 text-xs text-[var(--text-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>隱私保護與免責聲明：</strong>
              你的生辰檔案僅儲存於本機瀏覽器。命盤顯示機率結構，行動決定現實（僅供文化研究與自我探索，不構成醫療、法律或投資建議）。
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

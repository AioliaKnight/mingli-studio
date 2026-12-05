"use client";

import React, { useEffect, useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import type { BirthInput, Gender, UnifiedAnalysisResponse } from "@/lib/types";
import { BaziPanel } from "@/components/BaziPanel";
import { FortuneKLineChart } from "@/components/FortuneKLineChart";
import { ZiWeiGrid } from "@/components/ZiWeiGrid";
import { LiuYaoPanel } from "@/components/LiuYaoPanel";
import { CompatAndTimingPanel, CrossVerificationPanel } from "@/components/CrossAndToolsPanel";
import {
  BookOpen,
  Coins,
  Compass,
  Layers,
  Moon,
  RefreshCw,
  Scale,
  Sparkles,
  Sun,
  TrendingUp,
} from "lucide-react";

type TabKey = "cross" | "bazi" | "kline" | "ziwei" | "liuyao" | "tools";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "cross", label: "交叉驗證總覽", icon: Scale },
  { key: "bazi", label: "八字九典排盤", icon: BookOpen },
  { key: "kline", label: "人生運勢 K 線", icon: TrendingUp },
  { key: "ziwei", label: "紫微斗數命盤", icon: Layers },
  { key: "liuyao", label: "京房六爻納甲", icon: Coins },
  { key: "tools", label: "合盤·擇日·奇門", icon: Compass },
];

export default function HomePage() {
  const [classicTheme, setClassicTheme] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("cross");

  const [name, setName] = useState("緣主");
  const [date, setDate] = useState("1992-08-18");
  const [time, setTime] = useState("09:30");
  const [gender, setGender] = useState<Gender>("male");
  const [cityIdx, setCityIdx] = useState(0);
  const [targetYear, setTargetYear] = useState(new Date().getFullYear());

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(currentInput);
  };

  return (
    <div className={classicTheme ? "theme-classic min-h-screen" : "min-h-screen"}>
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-main)]">
        {/* Top Navigation Header */}
        <header className="sticky top-0 z-30 backdrop-blur-md border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/85">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/50 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                  天機玄樞 <span className="text-[var(--accent-gold)]">MingLi Studio</span>
                </h1>
                <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
                  五大開源命理 Skills 工程化整合平台 · 排盤計算與跨體系交叉驗證可追溯
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setClassicTheme((v) => !v)}
              className="text-xs px-3 py-1.5 rounded-xl surface-card flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent-gold)]"
            >
              {classicTheme ? <Moon className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> : <Sun className="w-3.5 h-3.5 text-[var(--accent-gold)]" />}
              {classicTheme ? "切換賽博玄金" : "切換典藏宣紙"}
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Birth Info Control Bar */}
          <form onSubmit={handleSubmit} className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">稱呼</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">陽曆出生日期</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">出生時間</label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[var(--text-muted)]">性別</label>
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
                <label className="text-xs text-[var(--text-muted)]">出生地（真太陽時）</label>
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
                <label className="text-xs text-[var(--text-muted)]">推算流年</label>
                <input
                  type="number"
                  min={1950}
                  max={2080}
                  value={targetYear}
                  onChange={(e) => setTargetYear(Number(e.target.value))}
                  className="w-full rounded-xl px-3 py-2 text-sm surface-elevated font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="col-span-2 sm:col-span-1 py-2.5 px-4 rounded-xl bg-[var(--accent-gold)] text-black font-extrabold text-sm flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                立即排盤
              </button>
            </div>
          </form>

          {error && (
            <div className="rounded-xl p-4 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          {/* 6-Tab Workspace Switcher */}
          <nav className="flex flex-wrap gap-2">
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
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

          {/* Active Panel */}
          {activeTab === "liuyao" ? (
            <LiuYaoPanel />
          ) : analysis ? (
            <>
              {activeTab === "cross" && <CrossVerificationPanel data={analysis} />}
              {activeTab === "bazi" && <BaziPanel bazi={analysis.bazi} />}
              {activeTab === "kline" && (
                <FortuneKLineChart data={analysis.bazi.fortuneKLine} targetYear={analysis.meta.targetYear} />
              )}
              {activeTab === "ziwei" && <ZiWeiGrid ziwei={analysis.ziwei} />}
              {activeTab === "tools" && <CompatAndTimingPanel primaryInput={currentInput} data={analysis} />}
            </>
          ) : (
            <div className="surface-card rounded-2xl p-12 text-center text-sm text-[var(--text-muted)]">
              正在計算真太陽時、四柱八字、紫微十二宮與跨體系交叉驗證矩陣...
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-8 border-t border-[var(--border-subtle)] mt-8 text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
          <div>
            天機玄樞 MingLi Studio · 命盤顯示機率結構，行動決定現實（僅供傳統文化研究與決策參考，不替代醫療、法律或投資建議）。
          </div>
          <div className="font-mono">Next.js · TypeScript · iztro · lunar-typescript</div>
        </footer>
      </div>
    </div>
  );
}

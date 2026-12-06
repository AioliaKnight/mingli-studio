"use client";

import React, { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import {
  exportDivinationJournalMarkdown,
  exportMingliVault,
  getVaultStats,
  importMingliVault,
} from "@/lib/storage";
import { triggerFileDownload } from "@/lib/reportExporter";
import type { Gender } from "@/lib/types";
import {
  BookmarkPlus,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  HardDrive,
  HelpCircle,
  MapPin,
  Pin,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
} from "lucide-react";

export type ProfileCategoryTag = "本人" | "家人" | "伴侶" | "客戶" | "夥伴";

export const PROFILE_CATEGORY_TAGS: ProfileCategoryTag[] = ["本人", "家人", "伴侶", "客戶", "夥伴"];

const PROFILE_TAG_PILL: Record<ProfileCategoryTag, string> = {
  本人: "pill-cinnabar",
  家人: "pill-jade",
  伴侶: "pill-ochre",
  客戶: "pill-indigo",
  夥伴: "pill-gold",
};

export interface BirthFormState {
  name: string;
  formerName: string;
  profileTag?: ProfileCategoryTag;
  calendarType: "solar" | "lunar";
  isLeapMonth: boolean;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  unknownTime: boolean;
  gender: Gender;
  cityIdx: number;
  targetYear: number;
}

export interface SavedProfileItem {
  id: string;
  name: string;
  formerName?: string;
  tag?: ProfileCategoryTag;
  pinned?: boolean;
  updatedAt?: string;
  calendarType: "solar" | "lunar";
  isLeapMonth?: boolean;
  date: string;
  time: string;
  unknownTime?: boolean;
  gender: Gender;
  cityIdx: number;
}

const SHICHEN_BUTTONS: { label: string; range: string; hour: number; minute: number }[] = [
  { label: "早子", range: "00-01", hour: 0, minute: 30 },
  { label: "丑時", range: "01-03", hour: 2, minute: 0 },
  { label: "寅時", range: "03-05", hour: 4, minute: 0 },
  { label: "卯時", range: "05-07", hour: 6, minute: 0 },
  { label: "辰時", range: "07-09", hour: 8, minute: 0 },
  { label: "巳時", range: "09-11", hour: 10, minute: 0 },
  { label: "午時", range: "11-13", hour: 12, minute: 0 },
  { label: "未時", range: "13-15", hour: 14, minute: 0 },
  { label: "申時", range: "15-17", hour: 16, minute: 0 },
  { label: "酉時", range: "17-19", hour: 18, minute: 0 },
  { label: "戌時", range: "19-21", hour: 20, minute: 0 },
  { label: "亥時", range: "21-23", hour: 22, minute: 0 },
  { label: "晚子", range: "23-24", hour: 23, minute: 30 },
];

const YEARS = Array.from({ length: 101 }, (_, i) => 2026 - i); // 2026 down to 1926
const LUNAR_MONTH_NAMES = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];

function daysInMonth(year: number, month: number, calendarType: "solar" | "lunar"): number {
  if (calendarType === "lunar") return 30;
  return new Date(year, month, 0).getDate();
}

export function BirthProfileForm({
  state,
  onChange,
  onSubmit,
  onSaveProfile,
  savedProfiles,
  onLoadProfile,
  onDeleteProfile,
  onTogglePinProfile,
  onClearMemory,
  onVaultImported,
  hasSavedMemory,
  loading,
}: {
  state: BirthFormState;
  onChange: (patch: Partial<BirthFormState>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSaveProfile: () => void;
  savedProfiles: SavedProfileItem[];
  onLoadProfile: (p: SavedProfileItem) => void;
  onDeleteProfile: (id: string) => void;
  onTogglePinProfile?: (id: string) => void;
  onClearMemory?: () => void;
  onVaultImported?: () => void;
  hasSavedMemory?: boolean;
  loading: boolean;
}) {
  const [timeMode, setTimeMode] = useState<"exact" | "shichen">("exact");
  const [profileFilterTag, setProfileFilterTag] = useState<ProfileCategoryTag | "全部">("全部");
  const [profileQuery, setProfileQuery] = useState("");
  const [showVaultPanel, setShowVaultPanel] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const maxDay = daysInMonth(state.year, state.month, state.calendarType);
  const safeDay = Math.min(state.day, maxDay);
  const selectedCity = CITY_PRESETS[state.cityIdx] || CITY_PRESETS[0];

  const sortedFilteredProfiles = useMemo(() => {
    const q = profileQuery.trim().toLowerCase();
    return [...savedProfiles]
      .filter((p) => {
        if (profileFilterTag !== "全部" && (p.tag || "本人") !== profileFilterTag) return false;
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || p.date.includes(q) || (p.tag || "").includes(q);
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [savedProfiles, profileFilterTag, profileQuery]);

  const vaultStats = showVaultPanel ? getVaultStats() : null;

  const handleExportVault = () => {
    const snap = exportMingliVault();
    triggerFileDownload(
      `mingli-memory-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(snap, null, 2),
      "application/json;charset=utf-8"
    );
    toast.success(`已匯出本機記憶備份（含校驗碼 ${snap.checksum}）`);
  };

  const handleExportJournal = async () => {
    const md = await exportDivinationJournalMarkdown();
    triggerFileDownload(
      `mingli-divination-journal-${new Date().toISOString().slice(0, 10)}.md`,
      md,
      "text/markdown;charset=utf-8"
    );
    toast.success("已匯出個人占卜覺察日誌（Markdown）");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const res = importMingliVault(text, "merge");
    if (res.ok) {
      toast.success(res.message);
      onVaultImported?.();
    } else {
      toast.error(res.message);
    }
  };

  const handleYearOrMonthChange = (nextYear: number, nextMonth: number, nextCal = state.calendarType) => {
    const cap = daysInMonth(nextYear, nextMonth, nextCal);
    onChange({
      year: nextYear,
      month: nextMonth,
      calendarType: nextCal,
      day: Math.min(state.day, cap),
    });
  };

  const activeShichenIdx =
    state.hour === 0 ? 0 : state.hour === 23 ? 12 : Math.floor((state.hour + 1) / 2);

  const currentDateStr = `${state.year}-${String(state.month).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;

  return (
    <form
      onSubmit={onSubmit}
      className="px-4 pb-5 pt-3 border-t border-[var(--border-subtle)] space-y-5"
    >
      {/* Upgraded Saved Profiles Memory Vault Switcher (Tag Filter + Pin + Search) */}
      {savedProfiles.length > 0 && (
        <div className="surface-elevated rounded-xl p-3 space-y-2 border border-[var(--border-subtle)] text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold tone-gold inline-flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" />
              本機記憶命造庫（{savedProfiles.length} 組）
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {(["全部", ...PROFILE_CATEGORY_TAGS] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProfileFilterTag(cat)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-colors ${
                    profileFilterTag === cat
                      ? "btn-imperial"
                      : "surface-card text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {savedProfiles.length >= 4 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profileQuery}
                onChange={(e) => setProfileQuery(e.target.value)}
                placeholder="搜尋已存姓名、年份或分類（例：客戶、1992）…"
                className="w-full rounded-lg pl-8 pr-3 py-1.5 text-xs surface-card border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
              />
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {sortedFilteredProfiles.map((p) => {
              const isCurrent = p.name === state.name.trim() && p.date === currentDateStr;
              const pTag = p.tag || "本人";
              return (
                <div
                  key={p.id}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 shrink-0 border transition-colors ${
                    isCurrent
                      ? "surface-card border-[var(--accent-cinnabar)] shadow-2xs"
                      : "surface-card border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                  }`}
                >
                  {onTogglePinProfile && (
                    <button
                      type="button"
                      onClick={() => onTogglePinProfile(p.id)}
                      className={`p-0.5 cursor-pointer transition-colors ${
                        p.pinned ? "tone-cinnabar" : "text-[var(--text-muted)]/60 hover:text-[var(--accent-gold)]"
                      }`}
                      title={p.pinned ? "取消釘選置頂" : "釘選置頂"}
                      aria-label="釘選檔案"
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onLoadProfile(p)}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className={`text-[9.5px] px-1.5 py-0 rounded font-bold ${PROFILE_TAG_PILL[pTag]}`}>
                      {pTag}
                    </span>
                    <span className="font-bold hover:text-[var(--accent-gold)]">
                      {p.name}
                    </span>
                    <span className="text-[10.5px] font-mono text-[var(--text-muted)]">
                      {p.calendarType === "lunar" ? "農" : "陽"}
                      {p.date.slice(0, 4)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(p.id)}
                    className="p-0.5 text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)] cursor-pointer"
                    aria-label="刪除檔案"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
            {sortedFilteredProfiles.length === 0 && (
              <span className="text-[11px] text-[var(--text-muted)] py-1">此分類暫無命造檔案</span>
            )}
          </div>
        </div>
      )}

      {/* Block 1: Name, Former Name & Gender */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1">
          <div className="text-xs font-bold text-[var(--accent-gold)] flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            1. 姓名與性別（同步啟動「五格姓名學 × 八字喜用」補益評測）
          </div>
          <span className="text-[11px] flex items-center gap-2">
            {hasSavedMemory ? (
              <span className="px-2 py-0.5 rounded-full pill-jade font-semibold">
                ✓ 已自動記憶本機，下次免重填
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">輸入後自動記憶於本機瀏覽器，絕不外流</span>
            )}
            {hasSavedMemory && onClearMemory && (
              <button
                type="button"
                onClick={onClearMemory}
                className="text-[10.5px] tone-cinnabar hover:underline cursor-pointer"
              >
                清除記憶
              </button>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold flex items-center justify-between">
              <span>姓名 / 常用本名</span>
              <span className="text-[10px] text-[var(--text-muted)] font-normal">用於五格數理與五行比對</span>
            </label>
            <input
              type="text"
              placeholder="例如：陳宇軒、林雅婷"
              value={state.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold flex items-center justify-between">
              <span>曾用名 / 藝名 / 英文名（選填）</span>
              <span className="text-[10px] text-[var(--text-muted)] font-normal">高頻稱呼皆影響氣場</span>
            </label>
            <input
              type="text"
              placeholder="無則留空（例：Leo、小軒）"
              value={state.formerName}
              onChange={(e) => onChange({ formerName: e.target.value })}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold flex items-center justify-between">
              <span>性別（決定大運順逆排）</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["male", "男命 · 乾造"],
                  ["female", "女命 · 坤造"],
                ] as const
              ).map(([g, label]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChange({ gender: g })}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    state.gender === g
                      ? "bg-[var(--accent-gold)]/15 border-[var(--accent-gold)] text-[var(--accent-gold)]"
                      : "surface-elevated border-transparent text-[var(--text-muted)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Category Tag Picker for Clean CRM / Family Memory Organization */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
          <span className="text-[var(--text-muted)] font-semibold">檔案關係標籤：</span>
          {PROFILE_CATEGORY_TAGS.map((tag) => {
            const active = (state.profileTag || "本人") === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onChange({ profileTag: tag })}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-all ${
                  active
                    ? PROFILE_TAG_PILL[tag]
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {tag}
              </button>
            );
          })}
          <span className="text-[10px] text-[var(--text-muted)] ml-auto hidden sm:inline">
            存檔與換機備份皆會保留此分類標籤
          </span>
        </div>
      </div>

      {/* Block 2: Birthday Picker (Solar / Lunar + Easy Mobile Year/Month/Day) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[var(--accent-gold)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            2. 出生日期（支援國曆／農曆自動換算，附民國年對照）
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg p-0.5 surface-elevated text-xs">
              <button
                type="button"
                onClick={() => handleYearOrMonthChange(state.year, state.month, "solar")}
                className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                  state.calendarType === "solar"
                    ? "btn-imperial"
                    : "text-[var(--text-muted)]"
                }`}
              >
                陽曆（國曆）
              </button>
              <button
                type="button"
                onClick={() => handleYearOrMonthChange(state.year, state.month, "lunar")}
                className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                  state.calendarType === "lunar"
                    ? "btn-imperial"
                    : "text-[var(--text-muted)]"
                }`}
              >
                農曆（陰曆）
              </button>
            </div>

            {state.calendarType === "lunar" && (
              <label className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg surface-elevated cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.isLeapMonth}
                  onChange={(e) => onChange({ isLeapMonth: e.target.checked })}
                  className="accent-[var(--accent-gold)]"
                />
                <span>閏月</span>
              </label>
            )}
          </div>
        </div>

        {/* Decade Quick Jump Chips (makes mobile selection 1-tap!) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px]">
          <span className="text-[var(--text-muted)] shrink-0">快速跳年代：</span>
          {[1965, 1975, 1985, 1990, 1995, 2000, 2005].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => handleYearOrMonthChange(y, state.month)}
              className={`px-2.5 py-1 rounded-full shrink-0 cursor-pointer ${
                Math.abs(state.year - y) <= 2
                  ? "bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] font-bold"
                  : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              {y}（民{y - 1911}）
            </button>
          ))}
        </div>

        {/* Clean Large-Tap Year / Month / Day Selectors */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <label className="text-[11px] text-[var(--text-muted)]">
              {state.calendarType === "lunar" ? "農曆年份" : "西元 / 民國年"}
            </label>
            <select
              value={state.year}
              onChange={(e) => handleYearOrMonthChange(Number(e.target.value), state.month)}
              className="w-full rounded-xl px-2.5 py-2.5 text-sm font-semibold surface-elevated"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}年 {y >= 1912 ? `(民${y - 1911})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-[var(--text-muted)]">
              {state.calendarType === "lunar" ? "農曆月份" : "月份"}
            </label>
            <select
              value={state.month}
              onChange={(e) => handleYearOrMonthChange(state.year, Number(e.target.value))}
              className="w-full rounded-xl px-2.5 py-2.5 text-sm font-semibold surface-elevated"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {state.calendarType === "lunar" ? `${state.isLeapMonth ? "閏" : ""}${LUNAR_MONTH_NAMES[m - 1]}` : `${m} 月`}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-[var(--text-muted)]">
              {state.calendarType === "lunar" ? "農曆日" : "日期"}
            </label>
            <select
              value={safeDay}
              onChange={(e) => onChange({ day: Number(e.target.value) })}
              className="w-full rounded-xl px-2.5 py-2.5 text-sm font-semibold surface-elevated"
            >
              {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {state.calendarType === "lunar" ? `初${d <= 10 ? ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][d - 1] : d}` : `${d} 日`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Block 3: Birth Time (Exact HH:mm OR 12 Shichen Buttons OR Unknown Time) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[var(--accent-gold)] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            3. 出生時間（支援精確時分／傳統十二時辰快選）
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg p-0.5 surface-elevated text-xs">
              <button
                type="button"
                onClick={() => setTimeMode("exact")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  timeMode === "exact" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                精確時分
              </button>
              <button
                type="button"
                onClick={() => setTimeMode("shichen")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  timeMode === "shichen" ? "btn-imperial" : "text-[var(--text-muted)]"
                }`}
              >
                十二時辰
              </button>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg surface-elevated cursor-pointer">
              <input
                type="checkbox"
                checked={state.unknownTime}
                onChange={(e) => onChange({ unknownTime: e.target.checked })}
                className="accent-[var(--accent-gold)]"
              />
              <span>不確定時辰</span>
            </label>
          </div>
        </div>

        {state.unknownTime ? (
          <div className="text-xs p-3 rounded-xl pill-ochre leading-relaxed">
            <HelpCircle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
            不知道確切出生時間也沒關係！系統會暫以午時 (12:00) 推演，請重點參考<strong>八字年／月／日三柱、日主強弱、五行喜用神與姓名補益</strong>（時柱與紫微命宮僅供參考）。
          </div>
        ) : timeMode === "exact" ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] text-[var(--text-muted)]">出生小時（00–23）</label>
              <select
                value={state.hour}
                onChange={(e) => onChange({ hour: Number(e.target.value) })}
                className="w-full rounded-xl px-3 py-2.5 text-sm font-mono font-semibold surface-elevated"
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")} 時
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-[var(--text-muted)]">出生分鐘（00–59）</label>
              <select
                value={state.minute}
                onChange={(e) => onChange({ minute: Number(e.target.value) })}
                className="w-full rounded-xl px-3 py-2.5 text-sm font-mono font-semibold surface-elevated"
              >
                {Array.from({ length: 60 }, (_, m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, "0")} 分
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 surface-elevated rounded-xl px-3 py-2 flex flex-col justify-center text-xs">
              <span className="text-[var(--text-muted)]">對應傳統時辰（校正前）</span>
              <span className="font-bold text-[var(--accent-gold)] mt-0.5">
                {SHICHEN_BUTTONS[activeShichenIdx]?.label}（{SHICHEN_BUTTONS[activeShichenIdx]?.range}:00）
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
            {SHICHEN_BUTTONS.map((sc, idx) => (
              <button
                key={sc.label}
                type="button"
                onClick={() => onChange({ hour: sc.hour, minute: sc.minute })}
                className={`py-2 px-1.5 rounded-xl text-center border transition-all cursor-pointer ${
                  activeShichenIdx === idx
                    ? "bg-[var(--accent-gold)]/20 border-[var(--accent-gold)] text-[var(--accent-gold)]"
                    : "surface-elevated border-transparent text-[var(--text-muted)]"
                }`}
              >
                <div className="text-xs font-bold">{sc.label}</div>
                <div className="text-[10px] font-mono opacity-80">{sc.range}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Block 4: Birth City (True Solar Time) + Target Year + Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
        <div className="sm:col-span-5 space-y-1">
          <label className="text-xs font-semibold flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            出生地（用於天文真太陽時校正）
          </label>
          <select
            value={state.cityIdx}
            onChange={(e) => onChange({ cityIdx: Number(e.target.value) })}
            className="w-full rounded-xl px-3 py-2.5 text-sm surface-elevated"
          >
            {CITY_PRESETS.map((c, idx) => (
              <option key={c.name} value={idx}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-[var(--text-muted)]">
            系統會自動以 {selectedCity.name} 經度校正太陽時差，確保時柱與紫微命宮精準。
          </p>
        </div>

        <div className="sm:col-span-3 space-y-1">
          <label className="text-xs font-semibold">推算流年（年度運勢焦點）</label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ targetYear: Math.max(1950, state.targetYear - 1) })}
              className="px-3 py-2.5 rounded-xl surface-elevated font-bold cursor-pointer"
            >
              −
            </button>
            <input
              type="number"
              min={1950}
              max={2080}
              value={state.targetYear}
              onChange={(e) => onChange({ targetYear: Number(e.target.value) || new Date().getFullYear() })}
              className="w-full text-center rounded-xl px-2 py-2.5 text-sm surface-elevated font-mono font-bold"
            />
            <button
              type="button"
              onClick={() => onChange({ targetYear: Math.min(2080, state.targetYear + 1) })}
              className="px-3 py-2.5 rounded-xl surface-elevated font-bold cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        <div className="sm:col-span-4 flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 px-4 rounded-xl btn-imperial font-extrabold text-sm flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            立即排盤分析
          </button>
          <button
            type="button"
            onClick={onSaveProfile}
            title="儲存此命盤檔案至本機"
            className="px-3.5 py-2.5 rounded-xl surface-elevated hover:border-[var(--accent-gold)] flex items-center gap-1 text-xs font-semibold cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4 text-[var(--accent-gold)]" />
            <span className="hidden xs:inline">存檔</span>
          </button>
        </div>
      </div>

      {/* Block 5: Collapsible Local Memory Vault Health & Cross-Device Backup/Restore */}
      <div className="pt-2 border-t border-[var(--border-subtle)]/80">
        <button
          type="button"
          onClick={() => setShowVaultPanel((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer py-1"
        >
          <span className="inline-flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 tone-jade" />
            本機記憶庫狀態與跨裝置備份／還原（IndexedDB + 校驗碼防遺失）
          </span>
          {showVaultPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showVaultPanel && vaultStats && (
          <div className="mt-2.5 surface-elevated rounded-xl p-3.5 space-y-3 border border-[var(--border-subtle)] text-xs animate-scroll-reveal">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
              {[
                ["命造檔案", `${vaultStats.savedProfiles} 組`],
                ["塔羅紀錄", `${vaultStats.tarotRecords} 筆`],
                ["盧恩紀錄", `${vaultStats.runesRecords} 筆`],
                ["六爻紀錄", `${vaultStats.liuyaoRecords} 筆`],
                ["問事對話", `${vaultStats.consultRecords} 則`],
                ["本機容量", `${vaultStats.totalKB} KB`],
              ].map(([lbl, val]) => (
                <div key={lbl} className="surface-card rounded-lg px-2 py-1.5 border border-[var(--border-subtle)]/70">
                  <div className="text-[10px] text-[var(--text-muted)]">{lbl}</div>
                  <div className="font-mono font-bold text-[12px] tone-gold mt-0.5">{val}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportVault}
                className="px-3 py-1.5 rounded-lg pill-jade font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                匯出全部記憶備份 (.json)
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg pill-indigo font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <Upload className="w-3.5 h-3.5" />
                合併匯入備份檔
              </button>
              <button
                type="button"
                onClick={handleExportJournal}
                className="px-3 py-1.5 rounded-lg pill-gold font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <FileText className="w-3.5 h-3.5" />
                匯出占卜日誌 (.md)
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">
              所有資料 100% 存放於你的本機瀏覽器。換手機、換電腦或清除快取前，建議點「匯出全部記憶備份」，在新裝置選擇「合併匯入備份檔」即可無痛接續所有命造、論命備註與占卜紀錄。
            </p>
          </div>
        )}
      </div>
    </form>
  );
}

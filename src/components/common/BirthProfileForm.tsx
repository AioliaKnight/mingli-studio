"use client";

import React, { useState } from "react";
import { CITY_PRESETS } from "@/lib/engines/trueSolarTime";
import type { Gender } from "@/lib/types";
import {
  BookmarkPlus,
  Calendar,
  Clock,
  HelpCircle,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

export interface BirthFormState {
  name: string;
  formerName: string;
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
  onClearMemory,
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
  onClearMemory?: () => void;
  hasSavedMemory?: boolean;
  loading: boolean;
}) {
  const [timeMode, setTimeMode] = useState<"exact" | "shichen">("exact");
  const maxDay = daysInMonth(state.year, state.month, state.calendarType);
  const safeDay = Math.min(state.day, maxDay);
  const selectedCity = CITY_PRESETS[state.cityIdx] || CITY_PRESETS[0];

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

  return (
    <form
      onSubmit={onSubmit}
      className="px-4 pb-5 pt-3 border-t border-[var(--border-subtle)] space-y-5"
    >
      {/* Saved Profiles Quick Switcher */}
      {savedProfiles.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="text-[var(--text-muted)] shrink-0 font-semibold">快速切換檔案：</span>
          {savedProfiles.map((p) => (
            <div
              key={p.id}
              className="inline-flex items-center gap-1 rounded-full surface-elevated pl-3 pr-1.5 py-1 shrink-0 border border-[var(--border-subtle)]"
            >
              <button
                type="button"
                onClick={() => onLoadProfile(p)}
                className="font-semibold hover:text-[var(--accent-gold)] cursor-pointer"
              >
                {p.name} · {p.calendarType === "lunar" ? "農" : "陽"}
                {p.date.slice(0, 4)}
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
          ))}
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
    </form>
  );
}

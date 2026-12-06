"use client";

import React from "react";
import type { ElementName, MonthlyDomainScores } from "@/lib/types";
import { AlertTriangle, CheckCircle2, Compass, Sparkles, Star } from "lucide-react";

const EL_PILL: Record<ElementName, string> = {
  木: "pill-jade",
  火: "pill-cinnabar",
  土: "pill-ochre",
  金: "pill-gold",
  水: "pill-indigo",
};

export interface MonthlyDetailData {
  ganZhi: string;
  ganTenGod: string;
  zhiTenGod?: string;
  element: ElementName;
  score: number;
  levelLabel: string;
  levelTone: "jade" | "gold" | "indigo" | "cinnabar";
  subHeader?: string;
  structureTag?: string;
  shenShaTags?: string[];
  natalTriggers?: string[];
  monthlyFlyingStar?: string;
  personalMonthNum?: number;
  domainScores?: MonthlyDomainScores;
  doActions?: string[];
  avoidActions?: string[];
  luckyElementTip?: string;
  tip: string;
}

export function MonthlyDetailModalBody({ item }: { item: MonthlyDetailData }) {
  const tonePill =
    item.levelTone === "jade"
      ? "pill-jade"
      : item.levelTone === "cinnabar"
      ? "pill-cinnabar"
      : item.levelTone === "indigo"
      ? "pill-indigo"
      : "pill-gold";

  const domainEntries: [string, number][] = item.domainScores
    ? [
        ["事業推進", item.domainScores.career],
        ["財運現金", item.domainScores.wealth],
        ["人際情感", item.domainScores.love],
        ["身心健康", item.domainScores.health],
      ]
    : [];

  return (
    <div className="p-5 space-y-4">
      {/* Top Telemetry Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 surface-elevated rounded-2xl p-4 border border-[var(--border-subtle)]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${tonePill}`}>
              {item.levelLabel}
            </span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${EL_PILL[item.element]}`}>
              {item.ganTenGod}
              {item.zhiTenGod ? ` × ${item.zhiTenGod}` : ""}（支{item.element}）
            </span>
            {item.structureTag && (
              <span className="text-[11px] px-2 py-0.5 rounded-full surface-card border border-[var(--border-subtle)] font-semibold text-[var(--text-muted)]">
                {item.structureTag}
              </span>
            )}
            {item.personalMonthNum !== undefined && (
              <span className="text-[11px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                靈數 {item.personalMonthNum} 號月
              </span>
            )}
          </div>
          {item.subHeader && (
            <div className="text-xs text-[var(--text-muted)]">{item.subHeader}</div>
          )}
          {item.monthlyFlyingStar && (
            <div className="text-[11px] font-semibold tone-gold flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>玄空月飛星：{item.monthlyFlyingStar}</span>
            </div>
          )}
        </div>
        <div className="surface-card rounded-xl px-4 py-2 text-left sm:text-center shrink-0 border border-[var(--border-subtle)]">
          <div className="text-[10px] text-[var(--text-muted)]">月度綜合指數</div>
          <div className="text-2xl font-mono font-extrabold tone-cinnabar leading-none mt-0.5">
            {item.score}
            <span className="text-xs font-normal text-[var(--text-muted)]">/100</span>
          </div>
        </div>
      </div>

      {/* 4-Domain Monthly Sub-Score Matrix */}
      {domainEntries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {domainEntries.map(([lbl, val]) => {
            const barColor = val >= 76 ? "#1b664f" : val <= 58 ? "#a62c22" : "#9a6c16";
            return (
              <div
                key={lbl}
                className="surface-elevated rounded-xl px-3 py-2.5 border border-[var(--border-subtle)] space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[var(--text-muted)]">{lbl}</span>
                  <span className="font-mono font-extrabold" style={{ color: barColor }}>
                    {val}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bar-track overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${val}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ShenSha & Natal Trigger Chips */}
      {((item.shenShaTags && item.shenShaTags.length > 0) ||
        (item.natalTriggers && item.natalTriggers.length > 0)) && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(item.shenShaTags || []).map((ss) => {
            const isKong = ss.includes("空");
            return (
              <span
                key={ss}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                  isKong ? "pill-ochre" : "pill-jade"
                }`}
              >
                <Star className="w-3 h-3" />
                {ss}
              </span>
            );
          })}
          {(item.natalTriggers || []).map((tr) => {
            const isNeg = tr.includes("沖") || tr.includes("破") || tr.includes("害");
            return (
              <span
                key={tr}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                  isNeg ? "pill-cinnabar" : "pill-gold"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {tr}
              </span>
            );
          })}
        </div>
      )}

      {/* Core Monthly Briefing */}
      <div className="surface-elevated rounded-xl p-4 border-l-4 border-[var(--accent-gold)] space-y-1">
        <div className="text-xs font-bold tone-gold">流月核心盤勢批示</div>
        <p className="text-sm leading-[1.85] text-[var(--text-main)]/94">{item.tip}</p>
      </div>

      {/* Actionable Do vs Avoid Checklist */}
      {((item.doActions && item.doActions.length > 0) ||
        (item.avoidActions && item.avoidActions.length > 0)) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {item.doActions && item.doActions.length > 0 && (
            <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#1b664f] space-y-1.5">
              <div className="font-bold tone-jade flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                本月宜做（高勝率抓手）
              </div>
              <ul className="space-y-1 text-[var(--text-main)]/90 leading-relaxed">
                {item.doActions.map((act, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="tone-jade font-bold">•</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {item.avoidActions && item.avoidActions.length > 0 && (
            <div className="surface-elevated rounded-xl p-3.5 border-l-4 border-[#a62c22] space-y-1.5">
              <div className="font-bold tone-cinnabar flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                本月忌做（風險停損線）
              </div>
              <ul className="space-y-1 text-[var(--text-main)]/90 leading-relaxed">
                {item.avoidActions.map((av, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="tone-cinnabar font-bold">•</span>
                    <span>{av}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {item.luckyElementTip && (
        <div className="surface-card rounded-xl px-3.5 py-2.5 border border-[var(--border-subtle)] text-[11.5px] font-semibold tone-indigo">
          ✦ {item.luckyElementTip}
        </div>
      )}
    </div>
  );
}

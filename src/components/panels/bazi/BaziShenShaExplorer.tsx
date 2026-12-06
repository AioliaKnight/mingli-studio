"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Compass, ShieldAlert, Sparkles } from "lucide-react";
import type { BaziResult, ElementName } from "@/lib/types";
import {
  BAZI_SHENSHA_40_DB,
  getShenShaPillarGuidance,
  lookupBaziShenShaCanon,
  type BaziShenShaCanonEntry,
  type ShenShaDomain,
} from "@/lib/data/baziShenShaCanonDB";

interface GroupedChartShenSha {
  name: string;
  pillars: string[];
  meanings: { pillar: string; meaning: string }[];
  canon: BaziShenShaCanonEntry | null;
}

const DOMAIN_FILTERS: Array<{ key: "all" | ShenShaDomain; label: string }> = [
  { key: "all", label: "全部命中" },
  { key: "貴人福德", label: "貴人福德" },
  { key: "文昌才權", label: "文昌才權" },
  { key: "桃花人緣", label: "桃花人緣" },
  { key: "煞星警醒", label: "煞星警醒" },
];

function getCategoryPill(category?: string): string {
  if (category === "吉神") return "pill-jade";
  if (category === "煞星磨練") return "pill-cinnabar";
  return "pill-indigo";
}

function shortPillar(pillar: string): string {
  return pillar.replace(/柱$/, "");
}

export function BaziShenShaExplorer({
  shenSha,
  xiYong,
  jiShen,
}: {
  shenSha: BaziResult["shenSha"];
  xiYong: ElementName[];
  jiShen: ElementName[];
}) {
  const [domainFilter, setDomainFilter] = useState<"all" | ShenShaDomain>("all");
  const [browseAllMode, setBrowseAllMode] = useState(false);

  const groupedHits = useMemo<GroupedChartShenSha[]>(() => {
    const map = new Map<string, GroupedChartShenSha>();
    for (const item of shenSha) {
      const existing = map.get(item.name);
      if (existing) {
        if (!existing.pillars.includes(item.pillar)) existing.pillars.push(item.pillar);
        existing.meanings.push({ pillar: item.pillar, meaning: item.meaning });
      } else {
        map.set(item.name, {
          name: item.name,
          pillars: [item.pillar],
          meanings: [{ pillar: item.pillar, meaning: item.meaning }],
          canon: lookupBaziShenShaCanon(item.name),
        });
      }
    }
    return Array.from(map.values());
  }, [shenSha]);

  const hitByName = useMemo(() => {
    const m = new Map<string, GroupedChartShenSha>();
    for (const g of groupedHits) m.set(g.name, g);
    return m;
  }, [groupedHits]);

  const domainCounts = useMemo(() => {
    const counts: Record<ShenShaDomain, number> = {
      貴人福德: 0,
      文昌才權: 0,
      桃花人緣: 0,
      煞星警醒: 0,
    };
    for (const g of groupedHits) {
      const d = g.canon?.domain || "貴人福德";
      counts[d] += 1;
    }
    return counts;
  }, [groupedHits]);

  const displayedItems = useMemo(() => {
    if (browseAllMode) {
      const allEntries = Object.values(BAZI_SHENSHA_40_DB);
      return allEntries
        .filter((e) => domainFilter === "all" || e.domain === domainFilter)
        .map((canon) => {
          const hit = hitByName.get(canon.name);
          return {
            name: canon.name,
            pillars: hit?.pillars || [],
            meanings: hit?.meanings || [],
            canon,
            isHit: Boolean(hit),
          };
        });
    }
    return groupedHits
      .filter((g) => domainFilter === "all" || g.canon?.domain === domainFilter)
      .map((g) => ({ ...g, isHit: true }));
  }, [browseAllMode, domainFilter, groupedHits, hitByName]);

  const [selectedName, setSelectedName] = useState<string>(() => groupedHits[0]?.name || "天乙貴人");

  const activeItem = useMemo(() => {
    const inList = displayedItems.find((x) => x.name === selectedName);
    return inList || displayedItems[0] || null;
  }, [displayedItems, selectedName]);

  const activeCanon = activeItem?.canon || (activeItem ? lookupBaziShenShaCanon(activeItem.name) : null);

  return (
    <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 border border-[var(--border-subtle)]">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-serif-editorial font-extrabold text-sm sm:text-base flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 tone-gold" />
              原局 40 大古典神煞全覽 × 《三命通會》喜忌辨證
            </h3>
            <span className="tag-metric">
              本盤命中 {groupedHits.length} 類（共 {shenSha.length} 柱次）
            </span>
          </div>
          <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
            子平正統原則：<strong className="text-[var(--text-main)]">格局與喜用神為體，神煞為用</strong>。
            同一顆神煞逢喜用【{xiYong.join("、") || "中和"}】則助旺加分，逢忌神【{jiShen.join("、") || "失衡"}】或遭沖剋則轉為提醒，點擊任一神煞看精確查法、原典與化解。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBrowseAllMode((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 shrink-0 ${
            browseAllMode ? "btn-imperial shadow-xs" : "surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {browseAllMode ? "切回本盤命中神煞" : "查閱全 40 神煞典籍庫"}
        </button>
      </div>

      {/* Domain Filter Pills + Stats */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DOMAIN_FILTERS.map((f) => {
          const count =
            f.key === "all"
              ? browseAllMode
                ? Object.keys(BAZI_SHENSHA_40_DB).length
                : groupedHits.length
              : browseAllMode
              ? Object.values(BAZI_SHENSHA_40_DB).filter((x) => x.domain === f.key).length
              : domainCounts[f.key];
          const active = domainFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setDomainFilter(f.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1 ${
                active
                  ? "btn-imperial shadow-xs"
                  : "surface-elevated text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
              }`}
            >
              <span>{f.key === "all" && browseAllMode ? "全部 40 典籍" : f.label}</span>
              <span className="font-mono text-[10px] opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Stage: Clickable ShenSha Chips + Selected Deep-Dive Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left (5 cols): Selectable ShenSha Chip Grid */}
        <div className="lg:col-span-5 space-y-2">
          {displayedItems.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 max-h-[340px] overflow-y-auto pr-1">
              {displayedItems.map((item) => {
                const isSel = activeItem?.name === item.name;
                const catPill = getCategoryPill(item.canon?.category);
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedName(item.name)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border active:scale-[0.98] inline-flex items-center gap-1.5 ${
                      isSel
                        ? "surface-card border-[var(--accent-cinnabar)] ring-2 ring-[var(--accent-cinnabar)]/20 shadow-xs"
                        : item.isHit
                        ? "surface-elevated border-[var(--border-subtle)] hover:border-[var(--accent-gold)]"
                        : "surface-elevated/55 border-[var(--border-subtle)]/70 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${catPill === "pill-jade" ? "bg-[#1b664f]" : catPill === "pill-cinnabar" ? "bg-[#a62c22]" : "bg-[#254f7a]"}`} />
                    <span className="text-[var(--text-main)]">{item.name}</span>
                    {item.pillars.length > 0 ? (
                      <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-[var(--bg-muted)] text-[var(--text-muted)]">
                        {item.pillars.map(shortPillar).join("·")}
                      </span>
                    ) : (
                      <span className="text-[9.5px] text-[var(--text-muted)]">典籍</span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl p-4 surface-elevated text-xs text-[var(--text-muted)]">
              此分類下本盤未命中神煞；可點右上「查閱全 40 神煞典籍庫」探索更多古典神煞規則。
            </div>
          )}

          {/* Legend Strip */}
          <div className="flex items-center gap-3 flex-wrap pt-1 text-[10.5px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#1b664f]" />
              吉神護佑
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#254f7a]" />
              中性動能（才權／桃花）
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#a62c22]" />
              煞星磨練（重風控轉化）
            </span>
          </div>
        </div>

        {/* Right (7 cols): Deep Classical & Modern Action Inspector */}
        <div className="lg:col-span-7">
          {activeItem && activeCanon ? (
            <div className="rounded-2xl p-4 surface-elevated border border-[var(--border-subtle)] space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-serif-editorial font-extrabold text-base tone-cinnabar">
                      {activeCanon.name}
                    </span>
                    <span className={`tag-slip font-bold ${getCategoryPill(activeCanon.category)}`}>
                      {activeCanon.category} · {activeCanon.domain}
                    </span>
                    <span className="tag-metric">{activeCanon.classicalSource}</span>
                  </div>
                  {activeItem.pillars.length > 0 ? (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      本盤落柱：
                      <strong className="tone-gold ml-1">{activeItem.pillars.join("、")}</strong>
                    </div>
                  ) : (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      典籍瀏覽模式（本盤原局未命中此星，遇大運／流年逢對應地支時仍可引動）
                    </div>
                  )}
                </div>
              </div>

              {/* Exact Deterministic Rule */}
              <div className="rounded-xl px-3 py-2 surface-card border border-[var(--border-subtle)]/80 space-y-1">
                <div className="text-[10.5px] font-bold tone-indigo flex items-center gap-1">
                  <Compass className="w-3 h-3" />
                  正統起例查法（確定性規則）
                </div>
                <p className="text-[11.5px] text-[var(--text-main)]/92 leading-relaxed">
                  {activeCanon.checkRule}
                </p>
              </div>

              {/* Classical Verse */}
              <blockquote className="font-serif-editorial italic text-[12px] px-3 py-2 rounded-xl surface-card border-l-3 border-[var(--accent-gold)] text-[var(--text-main)] leading-relaxed">
                「{activeCanon.classicalVerse}」
              </blockquote>

              {/* Per-Pillar Specific Readout (if present in user's chart) */}
              {activeItem.meanings.length > 0 && (
                <div className="space-y-1.5">
                  {activeItem.meanings.map((m) => (
                    <div
                      key={`${activeItem.name}-${m.pillar}`}
                      className="rounded-xl px-3 py-2 surface-card border border-[var(--accent-gold)]/30 space-y-0.5"
                    >
                      <div className="text-[11px] font-bold tone-gold">
                        ▸ {m.pillar}實盤意涵：{m.meaning}
                      </div>
                      <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">
                        {getShenShaPillarGuidance(m.pillar)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Favorable vs Unfavorable Dialectical Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="editorial-callout callout-jade space-y-1">
                  <div className="font-bold tone-jade text-[11px]">✦ 逢喜用旺相（正向顯化）</div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                    {activeCanon.whenFavorable}
                  </p>
                </div>
                <div className="editorial-callout callout-cinnabar space-y-1">
                  <div className="font-bold tone-cinnabar text-[11px] flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    逢忌神刑沖（留意盲點）
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-main)]/92">
                    {activeCanon.whenUnfavorable}
                  </p>
                </div>
              </div>

              {/* Modern Actionable Remedy */}
              <div className="editorial-callout callout-gold text-[11.5px] leading-relaxed">
                <strong className="tone-gold">▸ 現代轉化與開運建議：</strong>
                {activeCanon.modernRemedy}
              </div>
            </div>
          ) : (
            <div className="rounded-xl p-4 surface-elevated text-xs text-[var(--text-muted)]">
              點選左側任一神煞查看原典喜忌詳解。
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

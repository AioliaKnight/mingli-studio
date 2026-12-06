"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AppDialog } from "@/components/common/AppDialog";
import { getTarotArtworkPath, TAROT_78_DECK } from "@/lib/data/tarot78DB";
import { getTarotEsotericMeta } from "@/lib/data/tarotDeepSystemsDB";
import { getMinorNumerologyStage, getTarotVisualSymbolism } from "@/lib/data/tarotAdvancedMeta";
import { getCardKabbalahProfile } from "@/lib/data/kabbalahTreeDB";
import { BookMarked, ChevronLeft, ChevronRight, Compass, Search, X, ZoomIn } from "lucide-react";

const EL_PILL: Record<"火" | "水" | "風" | "土", string> = {
  火: "pill-cinnabar",
  水: "pill-indigo",
  風: "pill-jade",
  土: "pill-gold",
};

interface TarotDeckAtlasModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenLightbox: (card: { src: string; title: string; subtitle: string }) => void;
}

export function TarotDeckAtlasModal({
  open,
  onOpenChange,
  onOpenLightbox,
}: TarotDeckAtlasModalProps) {
  const [atlasQuery, setAtlasQuery] = useState("");
  const [atlasSuitFilter, setAtlasSuitFilter] = useState<"all" | "major" | "wands" | "cups" | "swords" | "pentacles">("all");
  const [atlasSelectedId, setAtlasSelectedId] = useState("major-0");
  const [atlasMobileView, setAtlasMobileView] = useState<"list" | "detail">("list");
  const atlasDetailScrollRef = useRef<HTMLDivElement | null>(null);

  const filteredAtlasCards = useMemo(() => {
    const q = atlasQuery.trim().toLowerCase();
    return TAROT_78_DECK.filter((c) => {
      if (atlasSuitFilter !== "all" && c.suit !== atlasSuitFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.astro.toLowerCase().includes(q) ||
        c.uprightKeywords.some((k) => k.toLowerCase().includes(q)) ||
        c.reversedKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [atlasQuery, atlasSuitFilter]);

  const selectedAtlasCard = useMemo(
    () =>
      filteredAtlasCards.find((c) => c.id === atlasSelectedId) ||
      filteredAtlasCards[0] ||
      TAROT_78_DECK.find((c) => c.id === atlasSelectedId) ||
      TAROT_78_DECK[0],
    [atlasSelectedId, filteredAtlasCards]
  );

  const selectedAtlasIndex = useMemo(
    () => filteredAtlasCards.findIndex((c) => c.id === selectedAtlasCard?.id),
    [filteredAtlasCards, selectedAtlasCard]
  );

  const stepAtlasCard = (delta: number) => {
    if (filteredAtlasCards.length === 0) return;
    const curIdx = selectedAtlasIndex >= 0 ? selectedAtlasIndex : 0;
    const nextIdx = (curIdx + delta + filteredAtlasCards.length) % filteredAtlasCards.length;
    setAtlasSelectedId(filteredAtlasCards[nextIdx].id);
    setAtlasMobileView("detail");
  };

  useEffect(() => {
    if (atlasDetailScrollRef.current) {
      atlasDetailScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedAtlasCard?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepAtlasCard(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepAtlasCard(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <AppDialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setAtlasMobileView("list");
      }}
      title="78 張偉特塔羅牌義・圖像・卡巴拉典籍"
      description="雙欄獨立順滑捲動｜支援鍵盤 ←/→ 翻頁、正逆位、榮格原型與生命之樹盧里亞修復"
      icon={<BookMarked className="w-4 h-4" />}
      maxWidthClass="sm:max-w-5xl"
      contentClassName="h-[92vh] sm:h-[86vh]"
      bodyClassName="flex-1 min-h-0 flex flex-col overflow-hidden"
    >
      <div className="flex-1 min-h-0 flex flex-col text-xs">
        <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)] space-y-2.5 shrink-0 bg-[var(--bg-card)]/95">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={atlasQuery}
                onChange={(e) => setAtlasQuery(e.target.value)}
                placeholder="搜尋牌名、英文、星象或關鍵字（如：星星、權杖三、土星）"
                className="w-full rounded-xl pl-8 pr-8 py-2 text-xs surface-elevated border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
              />
              {atlasQuery && (
                <button
                  type="button"
                  onClick={() => setAtlasQuery("")}
                  aria-label="清除搜尋"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex gap-1 flex-wrap">
              {(
                [
                  ["all", "全 78"],
                  ["major", "大牌 22"],
                  ["wands", "權杖"],
                  ["cups", "聖杯"],
                  ["swords", "寶劍"],
                  ["pentacles", "星幣"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAtlasSuitFilter(k)}
                  className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                    atlasSuitFilter === k
                      ? "btn-imperial"
                      : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAtlasMobileView("list")}
              className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer ${
                atlasMobileView === "list" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              卡牌目錄（{filteredAtlasCards.length}）
            </button>
            <button
              type="button"
              onClick={() => setAtlasMobileView("detail")}
              className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer truncate px-2 ${
                atlasMobileView === "detail" ? "btn-imperial" : "surface-elevated text-[var(--text-muted)]"
              }`}
            >
              正在閱讀：{selectedAtlasCard?.name || "牌義"}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          <div
            className={`${
              atlasMobileView === "list" ? "flex" : "hidden"
            } md:flex md:col-span-4 flex-col min-h-0 border-r border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]/45`}
          >
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain tarot-atlas-scroll p-3 space-y-1.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {filteredAtlasCards.map((c) => {
                const active = c.id === selectedAtlasCard.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setAtlasSelectedId(c.id);
                      setAtlasMobileView("detail");
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all ${
                      active
                        ? "btn-imperial shadow-sm"
                        : "surface-card hover:border-[var(--accent-gold)] border border-transparent"
                    }`}
                  >
                    <img
                      src={getTarotArtworkPath(c.id)}
                      alt={c.name}
                      loading="lazy"
                      className="w-7 aspect-[2/3] rounded object-cover shrink-0 border border-[var(--accent-gold)]/45"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold truncate text-[12px]">
                        {c.roman}. {c.name}
                      </div>
                      <div className={`text-[10px] truncate ${active ? "opacity-90" : "text-[var(--text-muted)]"}`}>
                        {c.element}象 · {c.astro}
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredAtlasCards.length === 0 && (
                <div className="text-center py-10 text-[var(--text-muted)]">查無符合條件的塔羅牌</div>
              )}
            </div>
          </div>

          {selectedAtlasCard && (() => {
            const eso = getTarotEsotericMeta(
              selectedAtlasCard.id,
              selectedAtlasCard.suit,
              selectedAtlasCard.number,
              selectedAtlasCard.element
            );
            const vis = getTarotVisualSymbolism(selectedAtlasCard, false);
            const numStg = getMinorNumerologyStage(selectedAtlasCard);
            const kb = getCardKabbalahProfile({
              id: selectedAtlasCard.id,
              suit: selectedAtlasCard.suit,
              number: selectedAtlasCard.number,
              element: selectedAtlasCard.element,
            });
            return (
              <div
                className={`${
                  atlasMobileView === "detail" ? "flex" : "hidden"
                } md:flex md:col-span-8 flex-col min-h-0 bg-[var(--bg-card)]`}
              >
                <div className="px-4 py-2 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0 bg-[var(--bg-card-elevated)]/60">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setAtlasMobileView("list")}
                      className="md:hidden px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                      目錄
                    </button>
                    <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate">
                      第 {selectedAtlasIndex >= 0 ? selectedAtlasIndex + 1 : 1} / {Math.max(1, filteredAtlasCards.length)} 張 · {selectedAtlasCard.suitLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepAtlasCard(-1)}
                      className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
                      aria-label="上一張牌"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      上一張
                    </button>
                    <button
                      type="button"
                      onClick={() => stepAtlasCard(1)}
                      className="px-2.5 py-1 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
                      aria-label="下一張牌"
                    >
                      下一張
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  ref={atlasDetailScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto overscroll-contain tarot-atlas-scroll p-4 sm:p-5 space-y-3.5 pb-[max(2rem,env(safe-area-inset-bottom))]"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          src: getTarotArtworkPath(selectedAtlasCard.id),
                          title: `${selectedAtlasCard.roman}. ${selectedAtlasCard.name}（${selectedAtlasCard.nameEn}）`,
                          subtitle: `${selectedAtlasCard.suitLabel} · ${selectedAtlasCard.astro} · ${eso.goldenDawnTitle}`,
                        })
                      }
                      className="w-24 sm:w-28 aspect-[2/3] rounded-xl overflow-hidden border-2 border-[var(--accent-gold)]/75 shrink-0 shadow-md relative group cursor-pointer focus:outline-none"
                      title="點擊放大鑑賞原畫"
                    >
                      <img
                        src={getTarotArtworkPath(selectedAtlasCard.id)}
                        alt={selectedAtlasCard.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 right-1.5 p-1 rounded-full bg-black/65 text-[#fcf4e3]">
                        <ZoomIn className="w-3 h-3" />
                      </span>
                    </button>
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="font-serif-editorial text-lg font-bold leading-snug">
                        {selectedAtlasCard.roman}. {selectedAtlasCard.name}
                        <span className="text-xs font-sans font-normal text-[var(--text-muted)] ml-1.5">
                          {selectedAtlasCard.nameEn}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`tag-slip text-[10.5px] font-bold ${EL_PILL[selectedAtlasCard.element]}`}>
                          {selectedAtlasCard.suitLabel}
                        </span>
                        <span className="tag-slip pill-gold text-[10.5px] font-semibold">
                          {selectedAtlasCard.astro}
                        </span>
                        <span className="tag-slip pill-indigo text-[10.5px] font-semibold">
                          {kb.world.zhName} · {kb.pillarLabel}
                        </span>
                      </div>
                      <div className="text-[11.5px] tone-indigo font-semibold leading-relaxed">
                        黃金黎明：{eso.goldenDawnTitle}（{eso.kabbalahOrDecan}）
                      </div>
                    </div>
                  </div>

                  {selectedAtlasCard.classicalEssence && (
                    <div className="editorial-callout callout-gold text-[12px] leading-relaxed text-[var(--text-main)]/92">
                      <span className="font-bold tone-gold">✦ 偉特原典精要：</span>
                      {selectedAtlasCard.classicalEssence}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="editorial-callout callout-jade space-y-1">
                      <div className="font-bold tone-jade">正位核心：{selectedAtlasCard.uprightKeywords.join(" · ")}</div>
                      <p className="text-[12px] leading-relaxed text-[var(--text-main)]/92">
                        {selectedAtlasCard.uprightMeaning}
                      </p>
                    </div>
                    <div className="editorial-callout callout-cinnabar space-y-1">
                      <div className="font-bold tone-cinnabar">逆位提醒：{selectedAtlasCard.reversedKeywords.join(" · ")}</div>
                      <p className="text-[12px] leading-relaxed text-[var(--text-main)]/92">
                        {selectedAtlasCard.reversedMeaning}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="surface-card rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                      <div className="font-bold tone-gold">工作・學業與現實行動</div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                        {selectedAtlasCard.careerWealthAdvice}
                      </p>
                    </div>
                    <div className="surface-card rounded-xl p-3 space-y-1 border border-[var(--border-subtle)]">
                      <div className="font-bold tone-cinnabar">情感・人際與自我覺察</div>
                      <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                        {selectedAtlasCard.loveAdvice}
                      </p>
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-3.5 space-y-2 border border-[var(--accent-gold)]/35">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold tone-gold flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" />
                        卡巴拉生命之樹 × 盧里亞修復（Lurianic Kabbalah）
                      </div>
                      <span className="tag-slip pill-gold text-[10px] font-mono font-bold">
                        {kb.hebrewTag}
                      </span>
                    </div>
                    <div className="text-[11.5px] font-semibold text-[var(--text-main)]">{kb.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      {kb.subtitle}｜神聖面相（Partzuf）：<strong className="text-[var(--text-main)]">{kb.partzuf}</strong>
                    </div>
                    <div className="surface-card rounded-lg p-2.5 text-[11px] leading-relaxed border-l-2 border-[var(--accent-jade)]">
                      <strong className="tone-jade">盧里亞 Tikkun 修復心法：</strong>
                      {kb.lurianicTikkun}
                    </div>
                  </div>

                  <div className="surface-elevated rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="font-bold tone-gold">1910 圖像符號與榮格原型 · {vis.jungianArchetype}</div>
                      {vis.jungianFamily && (
                        <span className="tag-slip pill-indigo text-[10px] font-semibold">
                          {vis.jungianFamily}
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-main)]/90 leading-relaxed">
                      <strong className="text-[var(--text-muted)]">畫面色調與姿態：</strong>
                      {vis.palette}
                      {vis.gazeAndPosture ? `｜${vis.gazeAndPosture}` : ""}
                    </div>
                    {vis.symbolicElements && vis.symbolicElements.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {vis.symbolicElements.map((s) => (
                          <div key={s.symbol} className="surface-card rounded-lg p-2.5 space-y-1">
                            <div className="text-[11px] font-bold tone-cinnabar">✦ {s.symbol}</div>
                            <div className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">{s.meaning}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {vis.lightExpression && vis.shadowExpression && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="surface-card rounded-lg p-2.5 border-l-2 border-[var(--accent-jade)]">
                          <strong className="tone-jade">光明面：</strong>
                          {vis.lightExpression}
                        </div>
                        <div className="surface-card rounded-lg p-2.5 border-l-2 border-[var(--accent-cinnabar)]">
                          <strong className="tone-cinnabar">陰影面：</strong>
                          {vis.shadowExpression}
                        </div>
                      </div>
                    )}
                    {numStg && (
                      <div className="text-[11.5px] tone-indigo font-medium pt-0.5">
                        {numStg.stageTitle}：{numStg.lifecycleNote}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </AppDialog>
  );
}

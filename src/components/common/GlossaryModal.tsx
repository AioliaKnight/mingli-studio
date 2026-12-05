"use client";

import React, { useMemo, useState } from "react";
import { GLOSSARY_LIST, type GlossaryEntry } from "@/lib/glossary";
import { ZIWEI_PATTERNS_DB, ZIWEI_STARS_DB, type ZiWeiStarClassic } from "@/lib/data/ziweiStarsDB";
import { ICHING_64_DB } from "@/lib/data/iching64Hexagrams";
import { SIXTY_JIAZI_DB } from "@/lib/data/baziSixtyJiazi";
import { ASTRO_SIGNS_DB, HD_CHANNELS_DB, HD_GATES_DB } from "@/lib/data/astroAndHumanDesignDB";
import { NUMEROLOGY_81_DB } from "@/lib/data/kangxiAnd81DB";
import { BookMarked, Compass, Layers, ScrollText, Search, Sparkles, X } from "lucide-react";

type EncyclopediaTab = "glossary" | "ziwei" | "iching" | "jiazi" | "numhd";

const CATEGORIES: ("全部" | GlossaryEntry["category"])[] = [
  "全部",
  "八字",
  "姓名五行",
  "紫微",
  "星盤",
  "人類圖",
  "塔羅",
  "六爻",
  "工具",
  "交叉驗證",
];

const ZIWEI_TIERS: ("全部" | ZiWeiStarClassic["tier"] | "經典格局")[] = [
  "全部",
  "主星",
  "六吉",
  "祿馬",
  "六煞",
  "桃花雜曜",
  "經典格局",
];

export function GlossaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [libTab, setLibTab] = useState<EncyclopediaTab>("glossary");
  const [cat, setCat] = useState<"全部" | GlossaryEntry["category"]>("全部");
  const [ziweiTier, setZiweiTier] = useState<"全部" | ZiWeiStarClassic["tier"] | "經典格局">("全部");
  const [numHdSub, setNumHdSub] = useState<"81num" | "hd36" | "astro12">("81num");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const totalRecordCount = useMemo(() => {
    return (
      GLOSSARY_LIST.length +
      Object.keys(ZIWEI_STARS_DB).length +
      ZIWEI_PATTERNS_DB.length +
      Object.keys(ICHING_64_DB).length +
      Object.keys(SIXTY_JIAZI_DB).length +
      Object.keys(NUMEROLOGY_81_DB).length +
      HD_CHANNELS_DB.length +
      Object.keys(ASTRO_SIGNS_DB).length
    );
  }, []);

  const filteredGlossary = useMemo(() => {
    return GLOSSARY_LIST.filter((item) => {
      const matchCat = cat === "全部" || item.category === cat;
      const matchQ =
        !q ||
        item.term.toLowerCase().includes(q) ||
        (item.sourceBook || "").toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [cat, q]);

  const filteredZiweiStars = useMemo(() => {
    if (ziweiTier === "經典格局") return [];
    return Object.values(ZIWEI_STARS_DB).filter((st) => {
      const matchTier = ziweiTier === "全部" || st.tier === ziweiTier;
      const matchQ =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.huaQi.toLowerCase().includes(q) ||
        st.mingTrait.toLowerCase().includes(q) ||
        st.careerWealth.toLowerCase().includes(q);
      return matchTier && matchQ;
    });
  }, [ziweiTier, q]);

  const filteredZiweiPatterns = useMemo(() => {
    if (ziweiTier !== "全部" && ziweiTier !== "經典格局") return [];
    return ZIWEI_PATTERNS_DB.filter((pt) => {
      return (
        !q ||
        pt.name.toLowerCase().includes(q) ||
        pt.condition.toLowerCase().includes(q) ||
        pt.meaning.toLowerCase().includes(q)
      );
    });
  }, [ziweiTier, q]);

  const filteredIching = useMemo(() => {
    return Object.values(ICHING_64_DB)
      .sort((a, b) => a.kingWen - b.kingWen)
      .filter((hx) => {
        const gate = HD_GATES_DB[hx.kingWen];
        return (
          !q ||
          String(hx.kingWen) === q ||
          hx.name.toLowerCase().includes(q) ||
          hx.guaCi.toLowerCase().includes(q) ||
          hx.plainMeaning.toLowerCase().includes(q) ||
          (gate && (gate.theme.toLowerCase().includes(q) || gate.gift.toLowerCase().includes(q)))
        );
      });
  }, [q]);

  const filteredJiazi = useMemo(() => {
    return Object.values(SIXTY_JIAZI_DB).filter((jz) => {
      return (
        !q ||
        jz.ganZhi.toLowerCase().includes(q) ||
        jz.naYin.toLowerCase().includes(q) ||
        jz.archetype.toLowerCase().includes(q) ||
        jz.classicalNote.toLowerCase().includes(q) ||
        jz.specialTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [q]);

  const filtered81 = useMemo(() => {
    return Object.values(NUMEROLOGY_81_DB).filter((item) => {
      return (
        !q ||
        String(item.num) === q ||
        item.title.toLowerCase().includes(q) ||
        item.luck.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredChannels = useMemo(() => {
    return HD_CHANNELS_DB.filter((ch) => {
      return (
        !q ||
        ch.id.includes(q) ||
        ch.name.toLowerCase().includes(q) ||
        ch.circuit.toLowerCase().includes(q) ||
        ch.centers.toLowerCase().includes(q) ||
        ch.theme.toLowerCase().includes(q)
      );
    });
  }, [q]);

  const filteredSigns = useMemo(() => {
    return Object.values(ASTRO_SIGNS_DB).filter((s) => {
      return (
        !q ||
        s.sign.toLowerCase().includes(q) ||
        s.element.includes(q) ||
        s.modality.includes(q) ||
        s.ruler.toLowerCase().includes(q) ||
        s.strength.toLowerCase().includes(q)
      );
    });
  }, [q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card w-full sm:max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial font-extrabold text-base sm:text-lg flex items-center gap-2 flex-wrap">
              <BookMarked className="w-4 h-4 tone-cinnabar" />
              十脈典籍百科與速查資料庫
              <span className="text-[11px] font-sans px-2 py-0.5 rounded-full pill-gold font-bold">
                收錄 {totalRecordCount}+ 筆典籍條目
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5">
              完整整合術語百科、紫微 32 星曜 12 格局、周易 64 卦／閘門、六十甲子納音與熊崎 81 數理
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer shrink-0 active:scale-95"
            aria-label="關閉典籍百科"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top 5 Library Module Tabs */}
        <div className="px-4 sm:px-5 pt-2.5 pb-2 border-b border-[var(--border-subtle)] space-y-2.5 bg-[var(--bg-card)]">
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {(
              [
                ["glossary", `術語百科 (${GLOSSARY_LIST.length})`, ScrollText],
                ["ziwei", "紫微星格 (44)", Layers],
                ["iching", "64卦與閘門", Sparkles],
                ["jiazi", "六十甲子 (60)", Compass],
                ["numhd", "81數理・通道・星座", BookMarked],
              ] as const
            ).map(([k, lbl, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => setLibTab(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 ${
                  libTab === k
                    ? "btn-imperial shadow-xs"
                    : "surface-elevated text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {lbl}
              </button>
            ))}
          </div>

          {/* Unified Instant Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                libTab === "glossary"
                  ? "搜尋術語：十神、食神、通關、三才、化忌、羊刃、六神..."
                  : libTab === "ziwei"
                  ? "搜尋星曜或格局：紫微、貪狼、擎羊、地空、火貪格、殺破狼..."
                  : libTab === "iching"
                  ? "搜尋卦名或閘門號：乾為天、水火既濟、14、34..."
                  : libTab === "jiazi"
                  ? "搜尋日柱或納音：丙寅、庚辰、爐中火、魁罡..."
                  : "搜尋 81 數理（如 15、24）、通道（20-34）或星座..."
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                aria-label="清除搜尋"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Contextual Sub-Filters */}
          {libTab === "glossary" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {CATEGORIES.map((c) => {
                const cnt =
                  c === "全部"
                    ? GLOSSARY_LIST.length
                    : GLOSSARY_LIST.filter((x) => x.category === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                      cat === c
                        ? "pill-cinnabar font-bold"
                        : "surface-elevated text-[var(--text-muted)]"
                    }`}
                  >
                    {c} ({cnt})
                  </button>
                );
              })}
            </div>
          )}

          {libTab === "ziwei" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {ZIWEI_TIERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setZiweiTier(t)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    ziweiTier === t
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          {libTab === "numhd" && (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {(
                [
                  ["81num", "熊崎 81 數理全表 (81)"],
                  ["hd36", "人類圖 36 通道全表 (36)"],
                  ["astro12", "占星 12 星座守護表 (12)"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setNumHdSub(k)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    numHdSub === k
                      ? "pill-cinnabar font-bold"
                      : "surface-elevated text-[var(--text-muted)]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {/* TAB 1: Glossary */}
          {libTab === "glossary" &&
            (filteredGlossary.length > 0 ? (
              filteredGlossary.map((item) => (
                <div key={item.term} className="surface-elevated rounded-2xl p-3.5 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="font-serif-editorial font-bold text-sm tone-cinnabar">
                      {item.term}
                    </h4>
                    <div className="flex items-center gap-1.5">
                      {item.sourceBook && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-medium">
                          {item.sourceBook}
                        </span>
                      )}
                      <span className="text-[10px] px-2 py-0.5 rounded-full surface-card text-[var(--text-muted)]">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-main)]">{item.short}</p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.detail}</p>
                  <div className="text-[11px] px-3 py-2 rounded-lg pill-gold font-medium">
                    💡 實戰怎麼看：{item.practicalTip}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-[var(--text-muted)] py-8">
                查無符合「{query}」的術語條目，請嘗試切換其他典籍分頁。
              </p>
            ))}

          {/* TAB 2: ZiWei 32 Stars + 12 Classical Patterns */}
          {libTab === "ziwei" && (
            <div className="space-y-3">
              {filteredZiweiStars.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredZiweiStars.map((st) => (
                    <div key={st.name} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-serif-editorial text-sm tone-cinnabar">
                          ★ {st.name}
                          <span className="text-[10.5px] font-sans font-normal text-[var(--text-muted)] ml-1.5">
                            {st.element}
                          </span>
                        </strong>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            st.tier === "六煞"
                              ? "pill-cinnabar"
                              : st.tier === "六吉" || st.tier === "祿馬"
                              ? "pill-jade"
                              : "pill-gold"
                          }`}
                        >
                          {st.tier}
                        </span>
                      </div>
                      <div className="text-[11px] tone-gold font-semibold">{st.huaQi}</div>
                      <p className="leading-relaxed text-[var(--text-main)]/92">{st.mingTrait}</p>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        <strong>事業財富：</strong>
                        {st.careerWealth}
                      </p>
                      <div className="text-[10.5px] tone-indigo pt-1 border-t border-[var(--border-subtle)]/60">
                        <strong>四化要訣：</strong>
                        {st.siHuaNote}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredZiweiPatterns.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold tone-gold">經典紫微格局典籍總覽（{filteredZiweiPatterns.length} 格）</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredZiweiPatterns.map((pt) => (
                      <div key={pt.name} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="font-serif-editorial text-sm tone-cinnabar">{pt.name}</strong>
                          <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                            {pt.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          <strong>成格條件：</strong>
                          {pt.condition}
                        </div>
                        <p className="leading-relaxed">{pt.meaning}</p>
                        <div className="text-[11px] px-2.5 py-1.5 rounded-lg pill-jade">
                          <strong>▸ 實戰策略：</strong>
                          {pt.advice}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: I-Ching 64 Hexagrams & 64 HD Gates */}
          {libTab === "iching" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredIching.map((hx) => {
                const gate = HD_GATES_DB[hx.kingWen];
                return (
                  <div key={hx.kingWen} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-serif-editorial text-sm tone-cinnabar">
                        第 {hx.kingWen} 卦 · {hx.name}
                      </strong>
                      {gate && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                          閘門 {gate.gate} · {gate.theme}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] italic text-[var(--text-muted)]">
                      《周易》{hx.guaCi}｜{hx.xiangZhuan}
                    </div>
                    <p className="leading-relaxed">{hx.plainMeaning}</p>
                    <div className="text-[11px] tone-gold">
                      <strong>決策啟示：</strong>
                      {hx.decisionAdvice}
                    </div>
                    {gate && (
                      <div className="text-[10.5px] pt-1 border-t border-[var(--border-subtle)]/60 flex flex-col gap-0.5">
                        <span className="tone-jade">✦ 閘門天賦：{gate.gift}</span>
                        <span className="text-[var(--text-muted)]">▸ 陰影提醒：{gate.shadow}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: 60 Jiazi Day Pillars & NaYin */}
          {libTab === "jiazi" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredJiazi.map((jz) => (
                <div key={jz.ganZhi} className="surface-elevated rounded-2xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {jz.ganZhi}日 · {jz.archetype}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      {jz.naYin}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {jz.specialTags.map((t) => (
                      <span key={t} className="text-[10px] px-1.5 py-0.5 rounded surface-card text-[var(--text-muted)]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="leading-relaxed text-[var(--text-main)]/92">{jz.classicalNote}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: 81 Numerology / 36 HD Channels / 12 Zodiac Signs */}
          {libTab === "numhd" && numHdSub === "81num" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filtered81.map((item) => (
                <div key={item.num} className="surface-elevated rounded-xl p-3 flex items-start gap-2.5 text-xs">
                  <span className="w-8 h-8 rounded-lg surface-card font-mono font-extrabold text-sm flex items-center justify-center shrink-0 tone-cinnabar">
                    {item.num}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="font-serif-editorial text-sm">{item.title}</strong>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                          item.luck === "大吉"
                            ? "pill-jade"
                            : item.luck === "半吉"
                            ? "pill-gold"
                            : "pill-cinnabar"
                        }`}
                      >
                        {item.luck}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{item.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {libTab === "numhd" && numHdSub === "hd36" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredChannels.map((ch) => (
                <div key={ch.id} className="surface-elevated rounded-xl p-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {ch.id} · {ch.name}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-indigo font-bold">
                      {ch.circuit}
                    </span>
                  </div>
                  <div className="text-[11px] tone-gold font-semibold">{ch.centers}</div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{ch.theme}</p>
                </div>
              ))}
            </div>
          )}

          {libTab === "numhd" && numHdSub === "astro12" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredSigns.map((s) => (
                <div key={s.sign} className="surface-elevated rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-serif-editorial text-sm tone-cinnabar">
                      {s.symbol} {s.sign}
                    </strong>
                    <span className="text-[10px] px-2 py-0.5 rounded-full pill-gold font-bold">
                      {s.element}象 · {s.modality} · 守護星{s.ruler}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    <strong className="tone-jade">✦ 優勢：</strong>
                    {s.strength}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    <strong className="tone-cinnabar">▸ 盲點：</strong>
                    {s.blindSpot}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

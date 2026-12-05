"use client";

import React, { useState } from "react";
import { GLOSSARY_LIST, type GlossaryEntry } from "@/lib/glossary";
import { BookMarked, Search, X } from "lucide-react";

const CATEGORIES: ("全部" | GlossaryEntry["category"])[] = [
  "全部",
  "交叉驗證",
  "八字",
  "紫微",
  "星盤",
  "人類圖",
  "塔羅",
  "六爻",
  "工具",
];

export function GlossaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [cat, setCat] = useState<"全部" | GlossaryEntry["category"]>("全部");
  const [query, setQuery] = useState("");

  if (!open) return null;

  const filtered = GLOSSARY_LIST.filter((item) => {
    const matchCat = cat === "全部" || item.category === cat;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.term.toLowerCase().includes(q) ||
      (item.sourceBook || "").toLowerCase().includes(q) ||
      item.short.toLowerCase().includes(q) ||
      item.detail.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="surface-card w-full sm:max-w-2xl max-h-[88vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-editorial font-extrabold text-base flex items-center gap-2">
              <BookMarked className="w-4 h-4 tone-cinnabar" />
              九脈典籍百科資料庫
              <span className="text-[11px] font-sans px-2 py-0.5 rounded-full pill-gold font-semibold">
                共 {GLOSSARY_LIST.length} 條
              </span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              零門檻讀懂九大命理體系核心法則、天文星曆、64 閘門、京房六爻與奇門定局
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl surface-elevated cursor-pointer"
            aria-label="關閉小百科"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Category Pills */}
        <div className="px-5 pt-3 pb-2 space-y-2.5 border-b border-[var(--border-subtle)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜尋術語，例如：真太陽時、空宮、化忌、旬空..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl surface-elevated focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                  cat === c
                    ? "btn-imperial"
                    : "surface-elevated text-[var(--text-muted)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Entries */}
        <div className="p-5 overflow-y-auto space-y-3">
          {filtered.map((item) => (
            <div key={item.term} className="surface-elevated rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-serif-editorial font-bold text-sm tone-cinnabar">{item.term}</h4>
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
          ))}
        </div>
      </div>
    </div>
  );
}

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
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-[var(--accent-gold)]" />
              命理白話小百科（看懂每一項指標）
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              零門檻讀懂真太陽時、喜用神、空宮借星、化忌疊沖與京房六爻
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
                    ? "bg-[var(--accent-gold)] text-black"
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
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-sm text-[var(--accent-gold)]">{item.term}</h4>
                <span className="text-[10px] px-2 py-0.5 rounded-full surface-card text-[var(--text-muted)]">
                  {item.category}
                </span>
              </div>
              <p className="text-xs font-semibold">{item.short}</p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.detail}</p>
              <div className="text-[11px] px-3 py-2 rounded-lg bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]">
                💡 實戰怎麼看：{item.practicalTip}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

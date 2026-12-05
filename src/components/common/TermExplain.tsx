"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PLAIN_TERM_DICTIONARY, type PlainTermEntry } from "@/lib/plainGuides";
import { BookOpen, HelpCircle, Lightbulb, Sparkles, X } from "lucide-react";

interface TermExplainProps {
  /** Key in PLAIN_TERM_DICTIONARY, or custom display label */
  term: string;
  /** Optional visible text override if different from dictionary key */
  label?: string;
  /** Optional inline custom entry if not in dictionary */
  customEntry?: PlainTermEntry;
  className?: string;
}

/**
 * Compact inline interactive term trigger (zero layout bloat!).
 * Clicking/tapping opens a portaled "Classical Origin -> Modern Plain Translation -> Action Tip" modal.
 */
export function TermExplain({ term, label, customEntry, className = "" }: TermExplainProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const entry = customEntry || PLAIN_TERM_DICTIONARY[term];
  if (!entry) {
    return <span className={className}>{label || term}</span>;
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title={`點擊查看「${entry.term}」原義與白話解釋`}
        className={`inline-flex items-center gap-0.5 border-b border-dashed border-[var(--accent-gold)]/75 hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)] cursor-pointer transition-colors align-baseline ${className}`}
      >
        <span>{label || term}</span>
        <HelpCircle className="w-3 h-3 opacity-70 shrink-0" />
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/68 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setOpen(false)}
          >
            <div
              className="surface-card antique-frame w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded seal-stamp text-[10.5px] font-bold shrink-0">
                    {entry.category}
                  </span>
                  <h4 className="font-serif-editorial font-bold text-base truncate">
                    {entry.term}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="關閉名詞白話解說"
                  className="p-1.5 rounded-lg surface-elevated cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-3.5 text-xs sm:text-[13px] leading-relaxed">
                <div className="surface-elevated rounded-xl p-3.5 space-y-1 border-l-3 border-[var(--accent-gold)]">
                  <div className="text-[11px] font-bold tone-gold flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    典籍原義
                  </div>
                  <p className="text-[var(--text-main)]/90 font-serif-editorial">
                    {entry.classicalOrigin}
                  </p>
                </div>

                <div className="surface-card rounded-xl p-3.5 space-y-1 border border-[var(--border-strong)]/60">
                  <div className="text-[11px] font-bold tone-cinnabar flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    現代白話翻譯
                  </div>
                  <p className="text-[var(--text-main)] font-medium">
                    {entry.plainTranslation}
                  </p>
                </div>

                <div className="rounded-xl p-3.5 pill-jade space-y-1">
                  <div className="text-[11px] font-bold flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    實戰運用建議
                  </div>
                  <p className="leading-relaxed">{entry.practicalTip}</p>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-[var(--border-subtle)] flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-1.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer active:scale-95"
                >
                  看懂了
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

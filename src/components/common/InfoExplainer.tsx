"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, HelpCircle, Sparkles, X } from "lucide-react";

interface InfoExplainerProps {
  title: string;
  summary: string;
  details: string[];
  defaultOpen?: boolean;
}

/**
 * Ultra-compact 1-line trigger ribbon + Portaled Classical Reading Guide Modal.
 * Keeps every chart page clean & airy while preserving full plain-language explanations on demand.
 */
export function InfoExplainer({
  title,
  summary,
  details,
}: InfoExplainerProps) {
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

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-gold-bg)]/55 no-print">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-3.5 h-3.5 tone-gold shrink-0" />
          <span className="text-[11.5px] font-bold tone-gold truncate">{title}</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[11px] px-2.5 py-0.5 rounded-full pill-gold font-bold shrink-0 cursor-pointer hover:opacity-90 active:scale-95 flex items-center gap-1"
        >
          <BookOpen className="w-3 h-3" />
          白話導覽
        </button>
      </div>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setOpen(false)}
          >
            <div
              className="surface-card antique-frame w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-md seal-stamp inline-flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <h4 className="font-serif-editorial font-bold text-sm sm:text-base truncate">
                    {title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="關閉導覽說明"
                  className="p-1.5 rounded-lg surface-elevated cursor-pointer hover:border-[var(--border-strong)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-3.5 text-xs sm:text-[13px] leading-relaxed">
                <p className="font-medium text-[var(--text-main)] surface-elevated rounded-xl p-3.5 border-l-3 border-[var(--accent-gold)]">
                  {summary}
                </p>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wider tone-gold">
                    ▸ 核心看盤重點與方法論
                  </div>
                  {details.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 surface-card rounded-xl px-3 py-2.5 border border-[var(--border-subtle)]/70"
                    >
                      <span className="font-mono text-[10.5px] font-bold tone-cinnabar mt-0.5 shrink-0">
                        0{i + 1}
                      </span>
                      <p className="text-[var(--text-main)]/92">{line}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-5 py-3 border-t border-[var(--border-subtle)] flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-1.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer active:scale-95"
                >
                  了解，開始看盤
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

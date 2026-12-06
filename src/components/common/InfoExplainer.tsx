"use client";

import React, { useState } from "react";
import { AppDialog } from "@/components/common/AppDialog";
import { BookOpen, HelpCircle, Sparkles } from "lucide-react";

interface InfoExplainerProps {
  title: string;
  summary: string;
  details: string[];
  defaultOpen?: boolean;
}

/**
 * Minimalist 1-pill inline trigger backed by accessible Radix AppDialog.
 * Keeps every chart workspace calm and uncluttered while offering full plain-language guides on demand.
 */
export function InfoExplainer({ title, summary, details }: InfoExplainerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-end sm:justify-between gap-2.5 px-3 py-1.5 rounded-xl surface-elevated/70 border border-[var(--border-subtle)]/60 no-print">
        <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[var(--text-muted)] tracking-wide truncate">
          <HelpCircle className="w-3.5 h-3.5 tone-gold shrink-0" />
          <span className="truncate">{title}</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-[11px] px-3 py-1 rounded-full surface-card border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] font-bold tone-gold shrink-0 cursor-pointer active:scale-95 inline-flex items-center gap-1.5 transition-all card-interactive"
        >
          <BookOpen className="w-3 h-3" />
          白話導覽
        </button>
      </div>

      <AppDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description="典籍原義 × 現代白話解讀要訣"
        icon={<Sparkles className="w-4 h-4" />}
        maxWidthClass="sm:max-w-lg"
      >
        <div className="p-5 space-y-3.5 text-xs sm:text-[13px] leading-relaxed">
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
                className="flex items-start gap-2.5 surface-card rounded-xl px-3.5 py-2.5 border border-[var(--border-subtle)]/70"
              >
                <span className="font-mono text-[10.5px] font-bold tone-cinnabar mt-0.5 shrink-0">
                  0{i + 1}
                </span>
                <p className="text-[var(--text-main)]/92">{line}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-[38px] px-5 py-1.5 rounded-xl btn-imperial text-xs font-bold cursor-pointer active:scale-95"
            >
              了解，繼續看盤
            </button>
          </div>
        </div>
      </AppDialog>
    </>
  );
}

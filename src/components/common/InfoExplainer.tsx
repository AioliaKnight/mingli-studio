"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

interface InfoExplainerProps {
  title: string;
  summary: string;
  details: string[];
  defaultOpen?: boolean;
}

export function InfoExplainer({
  title,
  summary,
  details,
  defaultOpen = false,
}: InfoExplainerProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-[var(--accent-gold)]/25 bg-[var(--accent-gold)]/[0.06] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-start gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-xs font-bold text-[var(--accent-gold)]">{title}</span>
            <p className="text-xs text-[var(--text-muted)] line-clamp-1 sm:line-clamp-none mt-0.5">
              {summary}
            </p>
          </div>
        </div>
        <span className="text-[11px] text-[var(--accent-gold)] shrink-0 flex items-center gap-0.5 font-semibold">
          {open ? "收合" : "白話說明"}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-3.5 pt-1 border-t border-[var(--accent-gold)]/15 space-y-1.5 text-xs leading-relaxed">
          {details.map((line, i) => (
            <p key={i} className="text-[var(--text-main)]/90">
              • {line}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

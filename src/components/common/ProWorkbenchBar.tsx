"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import type { UnifiedAnalysisResponse } from "@/lib/types";
import { hasFeatureAccess, type PlanTier } from "@/lib/entitlements";
import { buildMarkdownDossier, triggerFileDownload } from "@/lib/reportExporter";
import { KB_MANIFEST } from "@/lib/data/kbManifest.generated";
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Download,
  FileCode2,
  FileText,
  NotebookPen,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface ProWorkbenchBarProps {
  data: UnifiedAnalysisResponse;
  userName: string;
  tier: PlanTier;
  studioSignature: string;
  onChangeStudioSignature: (sig: string) => void;
  clientNote: string;
  onChangeClientNote: (note: string) => void;
  onUpgradeClick: () => void;
}

export function ProWorkbenchBar({
  data,
  userName,
  tier,
  studioSignature,
  onChangeStudioSignature,
  clientNote,
  onChangeClientNote,
  onUpgradeClick,
}: ProWorkbenchBarProps) {
  const [expanded, setExpanded] = useState(false);
  const canExportPro = hasFeatureAccess(tier, "json_export");

  const handleExportMarkdown = () => {
    const md = buildMarkdownDossier(data, {
      userName,
      studioSignature: canExportPro ? studioSignature : "",
      practitionerNote: clientNote,
    });
    triggerFileDownload(
      `mingli-dossier-${userName}-${data.meta.targetYear}.md`,
      md,
      "text/markdown;charset=utf-8"
    );
    toast.success(`已匯出「${userName}」十脈深度命書（Markdown）`);
  };

  const handleExportJson = () => {
    if (!canExportPro) {
      onUpgradeClick();
      return;
    }
    const payload = {
      exportedAt: new Date().toISOString(),
      studioSignature: studioSignature || "天機玄樞 MingLi Studio",
      practitionerNote: clientNote || "",
      analysis: data,
    };
    triggerFileDownload(
      `mingli-raw-${userName}-${data.meta.targetYear}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
    toast.success(`已匯出「${userName}」結構化全體系 JSON`);
  };

  const dayPillar = data.bazi.pillars[2]?.ganZhi || "—";
  const audit = data.crossVerification.consistencyAudit;

  return (
    <>
      {/* Print-Only Branded Practitioner Letterhead */}
      {studioSignature.trim() && (
        <div className="hidden print:block mb-4 pb-2 border-b-2 border-[#8c5a14]">
          <div className="font-serif-editorial text-lg font-bold">{studioSignature.trim()}</div>
          <div className="text-xs text-[#655340]">
            專屬命理顧問報告 · 命造：{userName} · {data.meta.targetYear} 流年卷
          </div>
        </div>
      )}

      <section className="antique-frame rounded-2xl p-3.5 sm:p-4 space-y-3 no-print border-[var(--accent-cyan)]/45">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="tag-verdict pill-indigo">
              <Briefcase className="w-3.5 h-3.5" />
              專業命理師工作台
            </span>
            <span className="tag-slip font-mono text-[10.5px]">
              日柱 {dayPillar} · {data.bazi.dayMaster.patternName}
            </span>
            <span className="tag-slip font-mono text-[10.5px]">
              真太陽時 {data.bazi.trueSolar.trueSolarTime.slice(11)}
            </span>
            <span className="tag-slip text-[10.5px]">
              {data.ziwei.fiveElementsClass}
            </span>
            {audit && (
              <span className="tag-slip pill-jade text-[10.5px]">
                <ShieldCheck className="w-3 h-3" />
                {audit.passedCount}/{audit.totalChecks} 一致
              </span>
            )}
            <span className="tag-slip text-[10.5px] hidden xl:inline-flex text-[var(--text-muted)]">
              {KB_MANIFEST.dbFileCount} 座原典庫
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="px-2.5 py-1.5 rounded-lg pill-jade text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-90 active:scale-95"
              title="匯出完整結構化十脈命書（Markdown 格式，可直接貼入 Notion / 交付客戶）"
            >
              <FileText className="w-3.5 h-3.5" />
              匯出命書 (.md)
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="px-2.5 py-1.5 rounded-lg pill-gold text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-90 active:scale-95"
              title="匯出完整十脈結構化 JSON（Master 旗艦版）"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              JSON
              {!canExportPro && <span className="text-[9px] opacity-80">Master</span>}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-2.5 py-1.5 rounded-lg surface-card border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
              title="列印或另存 PDF（可帶自訂工作室署名）"
            >
              <Printer className="w-3.5 h-3.5 tone-cinnabar" />
              署名 PDF
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg surface-elevated border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <NotebookPen className="w-3.5 h-3.5 tone-indigo" />
              筆記／署名
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2.5 border-t border-[var(--border-subtle)] text-xs animate-scroll-reveal">
            <div className="lg:col-span-5 space-y-1.5">
              <label className="font-bold tone-gold flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  顧問／工作室自訂報告署名
                </span>
                {!canExportPro && (
                  <button
                    type="button"
                    onClick={onUpgradeClick}
                    className="text-[10px] tone-cinnabar underline cursor-pointer"
                  >
                    升級 Master 生效
                  </button>
                )}
              </label>
              <input
                type="text"
                value={studioSignature}
                onChange={(e) => onChangeStudioSignature(e.target.value)}
                placeholder="例如：澄明命理工作室 · 陳老師親批"
                className="w-full rounded-xl px-3 py-2 text-xs surface-card border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-gold)]"
              />
              <p className="text-[10.5px] text-[var(--text-muted)]">
                設定後將自動帶入匯出的 Markdown 命書標題與列印 PDF 抬頭（僅存於本機瀏覽器）。
              </p>
            </div>

            <div className="lg:col-span-7 space-y-1.5">
              <label className="font-bold tone-indigo flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" />
                  「{userName}」專屬論命／覆盤備註（自動依生辰本機保存）
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-normal">
                  {clientNote.length} 字
                </span>
              </label>
              <textarea
                rows={2}
                value={clientNote}
                onChange={(e) => onChangeClientNote(e.target.value)}
                placeholder="記錄客戶關鍵提問、實際應驗事件、流年追蹤建議，匯出命書時將一併附上…"
                className="w-full rounded-xl px-3 py-2 text-xs surface-card border border-[var(--border-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-cyan)] resize-y"
              />
            </div>
          </div>
        )}
      </section>
    </>
  );
}

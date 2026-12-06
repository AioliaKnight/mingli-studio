import type { UnifiedAnalysisResponse } from "@/lib/types";
import { KB_MANIFEST } from "@/lib/data/kbManifest.generated";

export interface ReportExportOptions {
  userName: string;
  studioSignature?: string;
  practitionerNote?: string;
}

/**
 * Generates a structured, practitioner-grade Markdown dossier (.md)
 * suitable for client delivery, Notion/Obsidian archiving, or editorial publishing.
 */
export function buildMarkdownDossier(
  data: UnifiedAnalysisResponse,
  opts: ReportExportOptions
): string {
  const { userName, studioSignature, practitionerNote } = opts;
  const syn = data.masterSynthesis;
  const bz = data.bazi;
  const zw = data.ziwei;
  const nc = data.natalChart;
  const hd = data.humanDesign;
  const nm = data.nameology;
  const cv = data.crossVerification;
  const prof = data.personalProfile;
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

  const lines: string[] = [
    `# ${studioSignature?.trim() ? `${studioSignature.trim()} · ` : "天機玄樞 MingLi Studio · "}東西十脈深度命書`,
    "",
    `- **命造對象**：${userName}（農曆：${bz.lunarText}｜生肖：${bz.zodiac}）`,
    `- **排盤資料**：真太陽時 ${bz.trueSolar.trueSolarTime}${data.meta.unknownTimeNotice ? "（時辰未知・自動降權模式）" : ""}｜${data.meta.targetYear} 流年卷`,
    `- **出表時間**：${nowStr}｜典籍引擎：${KB_MANIFEST.dbFileCount} 座原典庫・6×10 交叉驗證`,
    ...(studioSignature?.trim() ? [`- **論命署名**：${studioSignature.trim()}`] : []),
    "",
    "---",
    "",
    `## 一、十脈總斷｜${syn.archetypeTitle}`,
    "",
    `- **格局定調**：${syn.overallGrade}｜**全盤綜合指數**：${syn.overallScore}/100｜**${data.meta.targetYear} 盤勢**：${syn.currentPhaseTag}`,
    `- **典籍詩批**：「${syn.poeticCouplet[0]}，${syn.poeticCouplet[1]}。」`,
    `- **當前大運**：${syn.currentDaYunBrief}`,
    "",
    syn.currentPhaseSummary,
    "",
  ];

  if (syn.honestVerdict) {
    lines.push(
      `### 客觀直斷・好壞明講（${syn.honestVerdict.stanceLabel}）`,
      `- **【好】明牌優勢**：${syn.honestVerdict.brightSide}`,
      `- **【壞】結構硬傷**：${syn.honestVerdict.hardTruth}`,
      `- **▸ 最終定論**：${syn.honestVerdict.decisiveConclusion}`,
      ""
    );
  }

  lines.push(
    "## 二、核心原局結構快覽",
    "",
    `### 1. 子平八字 × 康熙五格姓名學`,
    `- **四柱八字**：${bz.pillars.map((p) => `${p.label}【${p.ganZhi}·${p.tenGod}】`).join(" ｜ ")}`,
    `- **日主強弱**：${bz.dayMaster.gan}${bz.dayMaster.element}・${bz.dayMaster.patternName}（${bz.dayMaster.strengthLabel} ${bz.dayMaster.strengthScore}/100）`,
    `- **喜用 / 忌神**：喜用【${bz.dayMaster.xiYong.join("、")}】｜忌神【${bz.dayMaster.jiShen.join("、")}】`,
    ...(bz.daoistProfile?.boneWeight
      ? [`- **袁天罡稱骨**：${bz.daoistProfile.boneWeight.label}（${bz.daoistProfile.boneWeight.tier}）`]
      : []),
    `- **姓名五格契合**：${nm.baziMatchScore}/100（三才【${nm.sanCai}】${nm.sanCaiFlow?.classicalLuck || ""}）— ${nm.baziMatchSummary}`,
    "",
    `### 2. 紫微斗數 × 西洋星盤 × 人類圖`,
    `- **紫微斗數**：${zw.fiveElementsClass}｜主格局：${zw.patternBadges.join("、") || "正格"}｜${data.meta.targetYear} 流年壓力 ${zw.targetYearInfo.pressureScore}/100`,
    `- **西洋星盤（NASA VSOP87）**：太陽 ${nc.sunSign} ｜ 月亮 ${nc.moonSign} ｜ 上升 ${nc.ascendantSign} ｜ 天頂 ${nc.midheavenSign}`,
    `- **人類圖設計**：${hd.type} ${hd.profile}｜內在權威：${hd.authority}｜已定義中心：${hd.definedCenters.join("、") || "反映型"}`,
    ""
  );

  lines.push(
    "## 三、東西十脈 6×10 交叉驗證摘要",
    "",
    `- **整體共振度**：${cv.overallResonanceScore}%（強共識 ${cv.strongSignalsCount}/${cv.dimensions.length} 維｜東西同頻 ${cv.eastWestSyncScore ?? cv.overallResonanceScore}%）`,
    ...cv.dimensions.map(
      (d) =>
        `- **${d.dimension}（${d.weightedScore ?? d.confidence}分・${d.signalType}）**：${d.consensusVerdict}`
    ),
    ""
  );

  lines.push("## 四、六大人生專論與實戰行動", "");
  for (const t of prof.topics) {
    lines.push(
      `### ${t.title}（${t.score}/100 · ${t.archetypeBadge}）`,
      `> ${t.summary}`,
      ...(t.pros ? [`- **明牌優勢**：${t.pros}`] : []),
      ...(t.cons ? [`- **結構硬傷**：${t.cons}`] : []),
      ...(t.verdict ? [`- **客觀結論**：${t.verdict}`] : []),
      ...(t.actionTips?.length ? [`- **實戰行動**：${t.actionTips.join("；")}`] : []),
      ""
    );
  }

  if (practitionerNote?.trim()) {
    lines.push(
      "---",
      "",
      "## 五、命理師／個人覆盤備註",
      "",
      practitionerNote.trim(),
      ""
    );
  }

  lines.push(
    "---",
    "",
    `*本命書由 ${studioSignature?.trim() || "天機玄樞 · MingLi Studio"} 產出，命理推演供自我覺察與策略規劃參考，不構成醫療、法律或投資建議。*`
  );

  return lines.join("\n");
}

export function triggerFileDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

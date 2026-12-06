/**
 * Hybrid IndexedDB + localStorage Vault Manager (v3.0) for MingLi Studio.
 * - Zero-latency synchronous reads via localStorage mirror
 * - High-capacity asynchronous persistence via IndexedDB (kv_mirror + unified divination_logs + analysis_cache)
 * - Automatic v2 -> v3 backup compatibility with FNV-1a integrity checksum & merge/overwrite restore
 * - Cross-tab BroadcastChannel synchronization
 */

import {
  broadcastVaultChange,
  getVaultStorageHealth,
  idbClearAllStores,
  idbClearAnalysisCache,
  idbDeleteDivinationLog,
  idbDeleteKV,
  idbGetAllKV,
  idbGetCachedAnalysis,
  idbListDivinationLogs,
  idbPutKV,
  idbSetCachedAnalysis,
  idbSetMeta,
  idbSyncDivinationLogsForKind,
  subscribeVaultChanges,
  type DivinationKind,
  type UnifiedDivinationLog,
  type VaultStorageHealth,
} from "./vaultDB";

export type { DivinationKind, UnifiedDivinationLog, VaultStorageHealth };
export {
  getVaultStorageHealth,
  idbClearAnalysisCache,
  idbListDivinationLogs,
  subscribeVaultChanges,
};

export const STORAGE_KEYS = {
  LAST_FORM: "mingli_last_form_v1",
  SAVED_PROFILES: "mingli_saved_profiles_v2",
  TIER: "mingli_demo_tier_v1",
  THEME: "mingli_theme_v1",
  ACTIVE_TAB: "mingli_active_tab_v1",
  WORKSPACE_MODE: "mingli_workspace_mode_v1",
  PRACTITIONER_SIG: "mingli_practitioner_sig_v1",
  CLIENT_NOTES: "mingli_client_notes_v1",
  ONBOARDING_STATE: "mingli_onboarding_state_v1",
  COMPAT_PARTNER: "mingli_compat_partner_v1",
  LIUYAO_HISTORY: "mingli_liuyao_history_v1",
  TAROT_HISTORY: "mingli_tarot_history_v1",
  RUNES_HISTORY: "mingli_runes_history_v1",
  CONSULT_HISTORY: "mingli_consult_history_v1",
} as const;

export type StorageKeyValue = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

function fnv1aHex(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

function parseTimestamp(str?: string): number {
  if (!str) return Date.now();
  const normalized = str.replace(" ", "T");
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : Date.now();
}

/**
 * Extracts normalized UnifiedDivinationLog items whenever history keys update
 */
function extractLogsFromKey(key: string, value: unknown): { kind: DivinationKind; logs: UnifiedDivinationLog[] } | null {
  if (key === STORAGE_KEYS.TAROT_HISTORY && Array.isArray(value)) {
    const logs: UnifiedDivinationLog[] = value.map((item: Record<string, unknown>, idx) => {
      const castTime = String(item.castTime || "");
      const spreadName = String(item.spreadName || "偉特塔羅").split("（")[0];
      const motto = item.energyMotto ? ` · ${String(item.energyMotto)}` : "";
      const cards = Array.isArray(item.cards)
        ? item.cards.map((c: Record<string, unknown>) => String(c.name || "")).filter(Boolean).join(" → ")
        : "";
      return {
        id: `tarot:${castTime || idx}`,
        kind: "tarot",
        title: `${spreadName}${motto}`,
        question: String(item.question || "塔羅占卜"),
        summary: cards || String(item.synthesisVerdict || "").slice(0, 80),
        note: typeof item.userNote === "string" && item.userNote.trim() ? item.userNote.trim() : undefined,
        createdAt: castTime || "近期",
        sortTs: parseTimestamp(castTime) - idx,
      };
    });
    return { kind: "tarot", logs };
  }

  if (key === STORAGE_KEYS.RUNES_HISTORY && Array.isArray(value)) {
    const logs: UnifiedDivinationLog[] = value.map((item: Record<string, unknown>, idx) => {
      const castTime = String(item.castTime || "");
      const spreadName = String(item.spreadName || "北歐盧恩").split("（")[0];
      const drawn = Array.isArray(item.drawn)
        ? item.drawn.map((d: Record<string, unknown>) => `${String(d.glyph || "")}${String(d.nameZh || "")}`).join(" · ")
        : "";
      return {
        id: `runes:${castTime || idx}`,
        kind: "runes",
        title: `盧恩・${spreadName}`,
        question: String(item.question || "盧恩神諭"),
        summary: drawn || String(item.synthesis || "").slice(0, 80),
        createdAt: castTime || "近期",
        sortTs: parseTimestamp(castTime) - idx,
      };
    });
    return { kind: "runes", logs };
  }

  if (key === STORAGE_KEYS.LIUYAO_HISTORY && Array.isArray(value)) {
    const logs: UnifiedDivinationLog[] = value.map((item: Record<string, unknown>, idx) => {
      const castTime = String(item.castTime || "");
      const baseHex = (item.baseHex as Record<string, unknown> | undefined)?.name || "本卦";
      const changedHex = (item.changedHex as Record<string, unknown> | undefined)?.name;
      return {
        id: `liuyao:${castTime || idx}`,
        kind: "liuyao",
        title: changedHex ? `六爻・${String(baseHex)} 之 ${String(changedHex)}` : `六爻・${String(baseHex)}`,
        question: String(item.question || "周易占決"),
        summary: String(item.verdict || item.summary || "").slice(0, 90),
        createdAt: castTime || "近期",
        sortTs: parseTimestamp(castTime) - idx,
      };
    });
    return { kind: "liuyao", logs };
  }

  if (key === STORAGE_KEYS.CONSULT_HISTORY && value && typeof value === "object") {
    const obj = value as {
      turns?: { role?: string; text?: string; verdictHeadline?: string }[];
      messages?: { role?: string; content?: string }[];
      updatedAt?: string;
    };
    const tsStr = obj.updatedAt || "";
    const logs: UnifiedDivinationLog[] = [];

    if (Array.isArray(obj.turns)) {
      for (let i = 0; i < obj.turns.length; i++) {
        const t = obj.turns[i];
        if (t.role === "user" && t.text) {
          const reply = obj.turns[i + 1]?.role === "master" ? obj.turns[i + 1] : undefined;
          const summaryTxt = reply?.verdictHeadline || reply?.text || "";
          logs.push({
            id: `consult:${i}:${t.text.slice(0, 16)}`,
            kind: "consult",
            title: "天機問事閣・十脈聯動",
            question: t.text,
            summary: summaryTxt.replace(/\s+/g, " ").slice(0, 96),
            createdAt: tsStr ? tsStr.slice(0, 16).replace("T", " ") : "近期",
            sortTs: parseTimestamp(tsStr) - i,
          });
        }
      }
    } else if (Array.isArray(obj.messages)) {
      for (let i = 0; i < obj.messages.length; i++) {
        const m = obj.messages[i];
        if (m.role === "user" && m.content) {
          const reply = obj.messages[i + 1]?.role === "assistant" ? String(obj.messages[i + 1].content || "") : "";
          logs.push({
            id: `consult:${i}:${m.content.slice(0, 16)}`,
            kind: "consult",
            title: "天機問事閣・十脈聯動",
            question: m.content,
            summary: reply.replace(/\s+/g, " ").slice(0, 96),
            createdAt: tsStr ? tsStr.slice(0, 16).replace("T", " ") : "近期",
            sortTs: parseTimestamp(tsStr) - i,
          });
        }
      }
    }
    return { kind: "consult", logs };
  }

  return null;
}

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;

  // 1. Primary high-capacity IndexedDB write + unified journal sync (async, non-blocking)
  void idbPutKV(key, value);
  const extracted = extractLogsFromKey(key, value);
  if (extracted) {
    void idbSyncDivinationLogsForKind(extracted.kind, extracted.logs);
  }
  broadcastVaultChange(key);

  // 2. Synchronous localStorage mirror (with safe array trim fallback on QuotaExceededError)
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    if (Array.isArray(value) && value.length > 6) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value.slice(0, 6)));
      } catch {
        // IndexedDB already holds the complete payload
      }
    }
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
  void idbDeleteKV(key);
  broadcastVaultChange(key);
}

export function clearAllMingliMemory(): void {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
  void idbClearAllStores();
  broadcastVaultChange("clear_all");
}

/**
 * Bootstrap & bi-directional sync on browser startup:
 * - Migrates existing localStorage entries into IndexedDB & unified divination_logs
 * - Restores any IndexedDB-only entries back into localStorage mirror if needed
 */
let bootstrapped = false;
export async function bootstrapVaultDB(): Promise<void> {
  if (typeof window === "undefined" || bootstrapped) return;
  bootstrapped = true;

  try {
    const idbAll = await idbGetAllKV();
    for (const key of Object.values(STORAGE_KEYS)) {
      const lsRaw = window.localStorage.getItem(key);
      if (lsRaw !== null) {
        try {
          const parsed = JSON.parse(lsRaw);
          if (!(key in idbAll)) {
            await idbPutKV(key, parsed);
          }
          const extracted = extractLogsFromKey(key, parsed);
          if (extracted) {
            await idbSyncDivinationLogsForKind(extracted.kind, extracted.logs);
          }
        } catch {
          // plain string values like TIER
          if (!(key in idbAll)) await idbPutKV(key, lsRaw);
        }
      } else if (key in idbAll) {
        // Recover from IndexedDB into localStorage mirror
        try {
          const val = idbAll[key];
          window.localStorage.setItem(key, typeof val === "string" ? val : JSON.stringify(val));
        } catch {
          // ignore
        }
      }
    }
  } catch {
    // non-fatal
  }
}

/**
 * Deterministic cache key for /api/analyze results
 */
export function buildAnalysisCacheKey(input: {
  name?: string;
  formerName?: string;
  calendarType?: "solar" | "lunar";
  isLeapMonth?: boolean;
  unknownTime?: boolean;
  gender: string;
  date: string;
  time: string;
  latitude?: number;
  longitude?: number;
  targetYear?: number;
}): string {
  const sig = [
    "v12",
    (input.name || "").trim(),
    (input.formerName || "").trim(),
    input.calendarType || "solar",
    input.isLeapMonth ? "leap" : "std",
    input.unknownTime ? "notime" : "exact",
    input.gender,
    input.date,
    input.time,
    Number(input.latitude ?? 25.03).toFixed(2),
    Number(input.longitude ?? 121.56).toFixed(2),
    String(input.targetYear || new Date().getFullYear()),
  ].join("|");
  return `chart_${fnv1aHex(sig)}`;
}

export async function getCachedChartAnalysis<T>(cacheKey: string): Promise<T | null> {
  return idbGetCachedAnalysis<T>(cacheKey);
}

export async function setCachedChartAnalysis(
  cacheKey: string,
  profileLabel: string,
  payload: unknown
): Promise<void> {
  return idbSetCachedAnalysis(cacheKey, profileLabel, payload);
}

/**
 * Delete a single unified divination log entry & keep its underlying history array in sync
 */
export async function deleteUnifiedDivinationRecord(log: UnifiedDivinationLog): Promise<void> {
  await idbDeleteDivinationLog(log.id);
  if (typeof window === "undefined") return;

  if (log.kind === "tarot") {
    const arr = readStorage<Record<string, unknown>[]>(STORAGE_KEYS.TAROT_HISTORY, []);
    const next = arr.filter((item) => `tarot:${String(item.castTime || "")}` !== log.id);
    if (next.length !== arr.length) writeStorage(STORAGE_KEYS.TAROT_HISTORY, next);
  } else if (log.kind === "runes") {
    const arr = readStorage<Record<string, unknown>[]>(STORAGE_KEYS.RUNES_HISTORY, []);
    const next = arr.filter((item) => `runes:${String(item.castTime || "")}` !== log.id);
    if (next.length !== arr.length) writeStorage(STORAGE_KEYS.RUNES_HISTORY, next);
  } else if (log.kind === "liuyao") {
    const arr = readStorage<Record<string, unknown>[]>(STORAGE_KEYS.LIUYAO_HISTORY, []);
    const next = arr.filter((item) => `liuyao:${String(item.castTime || "")}` !== log.id);
    if (next.length !== arr.length) writeStorage(STORAGE_KEYS.LIUYAO_HISTORY, next);
  }
}

export interface MingliVaultStats {
  savedProfiles: number;
  tarotRecords: number;
  runesRecords: number;
  liuyaoRecords: number;
  consultRecords: number;
  totalBytes: number;
  totalKB: string;
}

export function getVaultStats(): MingliVaultStats {
  if (typeof window === "undefined") {
    return {
      savedProfiles: 0,
      tarotRecords: 0,
      runesRecords: 0,
      liuyaoRecords: 0,
      consultRecords: 0,
      totalBytes: 0,
      totalKB: "0.0",
    };
  }

  let totalBytes = 0;
  for (const key of Object.values(STORAGE_KEYS)) {
    const raw = window.localStorage.getItem(key);
    if (raw) totalBytes += raw.length * 2;
  }

  const countArr = (key: string) => {
    const v = readStorage<unknown[]>(key, []);
    return Array.isArray(v) ? v.length : 0;
  };

  // Accurate count for CONSULT_HISTORY (supports turns[], messages[], and legacy array)
  const consultRaw = readStorage<unknown>(STORAGE_KEYS.CONSULT_HISTORY, null);
  let consultRecords = 0;
  if (Array.isArray(consultRaw)) {
    consultRecords = consultRaw.length;
  } else if (consultRaw && typeof consultRaw === "object") {
    const obj = consultRaw as { turns?: { role?: string }[]; messages?: { role?: string }[] };
    if (Array.isArray(obj.turns)) {
      consultRecords = obj.turns.filter((t) => t.role === "user").length;
    } else if (Array.isArray(obj.messages)) {
      consultRecords = obj.messages.filter((m) => m.role === "user").length;
    }
  }

  return {
    savedProfiles: countArr(STORAGE_KEYS.SAVED_PROFILES),
    tarotRecords: countArr(STORAGE_KEYS.TAROT_HISTORY),
    runesRecords: countArr(STORAGE_KEYS.RUNES_HISTORY),
    liuyaoRecords: countArr(STORAGE_KEYS.LIUYAO_HISTORY),
    consultRecords,
    totalBytes,
    totalKB: (totalBytes / 1024).toFixed(1),
  };
}

export interface MingliVaultSnapshot {
  schema: "mingli-studio-vault-v2" | "mingli-studio-vault-v3";
  schemaVersion?: number;
  exportedAt: string;
  checksum?: string;
  entries: Partial<Record<StorageKeyValue, unknown>>;
}

export function exportMingliVault(): MingliVaultSnapshot {
  const entries: Partial<Record<StorageKeyValue, unknown>> = {};
  if (typeof window !== "undefined") {
    for (const key of Object.values(STORAGE_KEYS)) {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        try {
          entries[key] = JSON.parse(raw);
        } catch {
          entries[key] = raw;
        }
      }
    }
  }
  const exportedAt = new Date().toISOString();
  const checksum = fnv1aHex(JSON.stringify(entries));
  void idbSetMeta("lastExportAt", exportedAt);

  return {
    schema: "mingli-studio-vault-v3",
    schemaVersion: 3,
    exportedAt,
    checksum,
    entries,
  };
}

/**
 * Exports all divination journals & personal notes as a clean Obsidian/Notion-ready Markdown archive
 */
export async function exportDivinationJournalMarkdown(): Promise<string> {
  const logs = await idbListDivinationLogs("all");
  const kindLabels: Record<DivinationKind, string> = {
    tarot: "偉特塔羅",
    runes: "北歐盧恩",
    liuyao: "京房六爻",
    consult: "十脈問事",
  };
  const lines: string[] = [
    `# 天機玄樞 · 個人占卜覺察日誌彙編`,
    ``,
    `- 匯出時間：${new Date().toLocaleString("zh-TW")}`,
    `- 總計紀錄：${logs.length} 筆（100% 離線本機資料庫匯出）`,
    ``,
    `---`,
    ``,
  ];
  if (logs.length === 0) {
    lines.push(`目前尚無已儲存之占卜紀錄。`);
  } else {
    for (const item of logs) {
      lines.push(`## [${kindLabels[item.kind]}] ${item.title}`);
      lines.push(`- **時間**：${item.createdAt}`);
      lines.push(`- **提問**：${item.question}`);
      if (item.summary) lines.push(`- **摘要**：${item.summary}`);
      if (item.note) lines.push(`- **覺察筆記**：${item.note}`);
      lines.push(``);
    }
  }
  return lines.join("\n");
}

function mergeArrayByKey(existing: unknown, incoming: unknown, keyField: string, maxItems = 24): unknown[] {
  const a = Array.isArray(existing) ? existing : [];
  const b = Array.isArray(incoming) ? incoming : [];
  const seen = new Set<string>();
  const out: unknown[] = [];
  for (const item of [...b, ...a]) {
    const k =
      item && typeof item === "object" && keyField in item
        ? String((item as Record<string, unknown>)[keyField])
        : JSON.stringify(item);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
    }
  }
  return out.slice(0, maxItems);
}

export function importMingliVault(
  jsonText: string,
  mode: "overwrite" | "merge" = "overwrite"
): { ok: boolean; importedKeys: number; message: string } {
  if (typeof window === "undefined") {
    return { ok: false, importedKeys: 0, message: "僅支援於瀏覽器端匯入資料庫" };
  }
  try {
    const parsed = JSON.parse(jsonText) as Partial<MingliVaultSnapshot>;
    const validSchema =
      parsed.schema === "mingli-studio-vault-v3" || parsed.schema === "mingli-studio-vault-v2";
    if (!parsed || !validSchema || !parsed.entries || typeof parsed.entries !== "object") {
      return {
        ok: false,
        importedKeys: 0,
        message: "備份檔格式不符（僅接受 mingli-studio-vault-v2 或 v3 匯出檔）",
      };
    }
    if (parsed.schema === "mingli-studio-vault-v3" && parsed.checksum) {
      const actual = fnv1aHex(JSON.stringify(parsed.entries));
      if (actual !== parsed.checksum) {
        return {
          ok: false,
          importedKeys: 0,
          message: "備份檔完整性校驗碼（Checksum）不符，檔案可能已被修改或損毀",
        };
      }
    }

    const allowed = new Set<string>(Object.values(STORAGE_KEYS));
    let count = 0;
    for (const [k, v] of Object.entries(parsed.entries)) {
      if (!allowed.has(k) || v === undefined) continue;
      if (mode === "merge") {
        if (k === STORAGE_KEYS.SAVED_PROFILES) {
          writeStorage(k, mergeArrayByKey(readStorage(k, []), v, "id", 24));
        } else if (
          k === STORAGE_KEYS.TAROT_HISTORY ||
          k === STORAGE_KEYS.RUNES_HISTORY ||
          k === STORAGE_KEYS.LIUYAO_HISTORY
        ) {
          writeStorage(k, mergeArrayByKey(readStorage(k, []), v, "castTime", 24));
        } else {
          writeStorage(k, v);
        }
      } else {
        writeStorage(k, v);
      }
      count += 1;
    }

    return {
      ok: true,
      importedKeys: count,
      message:
        mode === "merge"
          ? `已成功合併匯入 ${count} 組資料庫分區（保留既有紀錄並去重合併）`
          : `已成功覆蓋還原 ${count} 組命盤與占卜資料庫（重新整理頁面即全面生效）`,
    };
  } catch {
    return { ok: false, importedKeys: 0, message: "JSON 解析失敗，請確認檔案未損毀" };
  }
}

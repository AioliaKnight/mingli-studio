/**
 * Safe client-side localStorage Vault Manager (v2.0) for MingLi Studio.
 * All personal charts, divination journals, and preferences stay strictly on-device,
 * with schema-validated JSON backup export/import across devices.
 */

export const STORAGE_KEYS = {
  LAST_FORM: "mingli_last_form_v1",
  SAVED_PROFILES: "mingli_saved_profiles_v2",
  TIER: "mingli_demo_tier_v1",
  THEME: "mingli_theme_v1",
  ACTIVE_TAB: "mingli_active_tab_v1",
  COMPAT_PARTNER: "mingli_compat_partner_v1",
  LIUYAO_HISTORY: "mingli_liuyao_history_v1",
  TAROT_HISTORY: "mingli_tarot_history_v1",
  RUNES_HISTORY: "mingli_runes_history_v1",
  CONSULT_HISTORY: "mingli_consult_history_v1",
} as const;

export type StorageKeyValue = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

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
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or private-mode errors
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function clearAllMingliMemory(): void {
  if (typeof window === "undefined") return;
  Object.values(STORAGE_KEYS).forEach((k) => removeStorage(k));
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
    if (raw) totalBytes += raw.length * 2; // UTF-16 approximate size
  }

  const countArr = (key: string) => {
    const v = readStorage<unknown[]>(key, []);
    return Array.isArray(v) ? v.length : 0;
  };

  return {
    savedProfiles: countArr(STORAGE_KEYS.SAVED_PROFILES),
    tarotRecords: countArr(STORAGE_KEYS.TAROT_HISTORY),
    runesRecords: countArr(STORAGE_KEYS.RUNES_HISTORY),
    liuyaoRecords: countArr(STORAGE_KEYS.LIUYAO_HISTORY),
    consultRecords: countArr(STORAGE_KEYS.CONSULT_HISTORY),
    totalBytes,
    totalKB: (totalBytes / 1024).toFixed(1),
  };
}

export interface MingliVaultSnapshot {
  schema: "mingli-studio-vault-v2";
  exportedAt: string;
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
  return {
    schema: "mingli-studio-vault-v2",
    exportedAt: new Date().toISOString(),
    entries,
  };
}

export function importMingliVault(jsonText: string): { ok: boolean; importedKeys: number; message: string } {
  if (typeof window === "undefined") {
    return { ok: false, importedKeys: 0, message: "僅支援於瀏覽器端匯入資料庫" };
  }
  try {
    const parsed = JSON.parse(jsonText) as Partial<MingliVaultSnapshot>;
    if (!parsed || parsed.schema !== "mingli-studio-vault-v2" || !parsed.entries || typeof parsed.entries !== "object") {
      return { ok: false, importedKeys: 0, message: "備份檔格式不符（需為 mingli-studio-vault-v2 匯出檔）" };
    }
    const allowed = new Set<string>(Object.values(STORAGE_KEYS));
    let count = 0;
    for (const [k, v] of Object.entries(parsed.entries)) {
      if (allowed.has(k) && v !== undefined) {
        writeStorage(k, v);
        count += 1;
      }
    }
    return {
      ok: true,
      importedKeys: count,
      message: `已成功還原 ${count} 組命盤與占卜記憶資料（重新整理頁面即全面生效）`,
    };
  } catch {
    return { ok: false, importedKeys: 0, message: "JSON 解析失敗，請確認檔案未損毀" };
  }
}

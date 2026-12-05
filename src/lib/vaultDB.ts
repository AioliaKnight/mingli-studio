/**
 * MingLi Studio Local IndexedDB Engine (v3.0)
 * Zero-dependency, browser-native persistent database with:
 * - Object store `kv_mirror`: high-capacity mirror of all app vault keys
 * - Object store `divination_logs`: unified searchable cross-system journal (Tarot / Runes / LiuYao / Consult)
 * - Object store `analysis_cache`: fast LRU cache for 10-system chart calculations (instant profile switch)
 * - Object store `meta`: schema version, last backup timestamp & integrity metadata
 * - BroadcastChannel cross-tab live sync
 */

const DB_NAME = "MingLiStudioVaultDB";
const DB_VERSION = 1;
const ANALYSIS_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const ANALYSIS_CACHE_MAX_ITEMS = 16;

export type DivinationKind = "tarot" | "runes" | "liuyao" | "consult";

export interface UnifiedDivinationLog {
  id: string;
  kind: DivinationKind;
  title: string;
  question: string;
  summary: string;
  note?: string;
  createdAt: string;
  sortTs: number;
}

export interface AnalysisCacheRecord {
  cacheKey: string;
  profileLabel: string;
  updatedAt: number;
  payload: unknown;
}

export interface VaultStorageHealth {
  engine: "indexeddb-hybrid" | "localstorage-fallback";
  idbAvailable: boolean;
  kvRecords: number;
  divinationLogsCount: number;
  cachedChartsCount: number;
  estimatedUsageMB: string | null;
  estimatedQuotaMB: string | null;
  quotaPercent: number | null;
  lastExportAt: string | null;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;
let syncChannel: BroadcastChannel | null = null;

export function isIndexedDBSupported(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function getSyncChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!syncChannel) {
    try {
      syncChannel = new BroadcastChannel("mingli_vault_sync_v3");
    } catch {
      return null;
    }
  }
  return syncChannel;
}

export function broadcastVaultChange(topic: string): void {
  try {
    getSyncChannel()?.postMessage({ topic, at: Date.now() });
  } catch {
    // ignore channel errors
  }
}

export function subscribeVaultChanges(handler: (topic: string) => void): () => void {
  const ch = getSyncChannel();
  if (!ch) return () => {};
  const listener = (ev: MessageEvent) => {
    if (ev.data && typeof ev.data.topic === "string") {
      handler(ev.data.topic);
    }
  };
  ch.addEventListener("message", listener);
  return () => ch.removeEventListener("message", listener);
}

export function openVaultDB(): Promise<IDBDatabase | null> {
  if (!isIndexedDBSupported()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("kv_mirror")) {
          db.createObjectStore("kv_mirror", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("divination_logs")) {
          const store = db.createObjectStore("divination_logs", { keyPath: "id" });
          store.createIndex("by_kind", "kind", { unique: false });
          store.createIndex("by_sortTs", "sortTs", { unique: false });
        }
        if (!db.objectStoreNames.contains("analysis_cache")) {
          const store = db.createObjectStore("analysis_cache", { keyPath: "cacheKey" });
          store.createIndex("by_updatedAt", "updatedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
      req.onblocked = () => resolve(null);
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("IDB transaction aborted"));
  });
}

export async function idbPutKV(key: string, value: unknown): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("kv_mirror", "readwrite");
    tx.objectStore("kv_mirror").put({ key, value, updatedAt: Date.now() });
    await txDone(tx);
  } catch {
    // non-fatal fallback
  }
}

export async function idbGetKV<T>(key: string): Promise<T | null> {
  const db = await openVaultDB();
  if (!db) return null;
  try {
    const tx = db.transaction("kv_mirror", "readonly");
    const rec = (await reqToPromise(tx.objectStore("kv_mirror").get(key))) as
      | { key: string; value: T }
      | undefined;
    return rec ? rec.value : null;
  } catch {
    return null;
  }
}

export async function idbDeleteKV(key: string): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("kv_mirror", "readwrite");
    tx.objectStore("kv_mirror").delete(key);
    await txDone(tx);
  } catch {
    // ignore
  }
}

export async function idbGetAllKV(): Promise<Record<string, unknown>> {
  const db = await openVaultDB();
  if (!db) return {};
  try {
    const tx = db.transaction("kv_mirror", "readonly");
    const rows = (await reqToPromise(tx.objectStore("kv_mirror").getAll())) as {
      key: string;
      value: unknown;
    }[];
    const map: Record<string, unknown> = {};
    for (const r of rows) map[r.key] = r.value;
    return map;
  } catch {
    return {};
  }
}

export async function idbSyncDivinationLogsForKind(
  kind: DivinationKind,
  logs: UnifiedDivinationLog[]
): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("divination_logs", "readwrite");
    const store = tx.objectStore("divination_logs");
    const idx = store.index("by_kind");
    const existingKeys = await reqToPromise(idx.getAllKeys(kind));
    for (const k of existingKeys) {
      store.delete(k);
    }
    for (const item of logs) {
      store.put(item);
    }
    await txDone(tx);
  } catch {
    // non-fatal
  }
}

export async function idbListDivinationLogs(
  kindFilter?: DivinationKind | "all",
  searchQuery?: string
): Promise<UnifiedDivinationLog[]> {
  const db = await openVaultDB();
  if (!db) return [];
  try {
    const tx = db.transaction("divination_logs", "readonly");
    const store = tx.objectStore("divination_logs");
    const rows = (
      kindFilter && kindFilter !== "all"
        ? await reqToPromise(store.index("by_kind").getAll(kindFilter))
        : await reqToPromise(store.getAll())
    ) as UnifiedDivinationLog[];

    rows.sort((a, b) => b.sortTs - a.sortTs);
    const q = (searchQuery || "").trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.question.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        (r.note && r.note.toLowerCase().includes(q))
    );
  } catch {
    return [];
  }
}

export async function idbDeleteDivinationLog(id: string): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("divination_logs", "readwrite");
    tx.objectStore("divination_logs").delete(id);
    await txDone(tx);
  } catch {
    // ignore
  }
}

export async function idbGetCachedAnalysis<T>(cacheKey: string): Promise<T | null> {
  const db = await openVaultDB();
  if (!db) return null;
  try {
    const tx = db.transaction("analysis_cache", "readonly");
    const rec = (await reqToPromise(tx.objectStore("analysis_cache").get(cacheKey))) as
      | AnalysisCacheRecord
      | undefined;
    if (!rec) return null;
    if (Date.now() - rec.updatedAt > ANALYSIS_CACHE_TTL_MS) return null;
    return rec.payload as T;
  } catch {
    return null;
  }
}

export async function idbSetCachedAnalysis(
  cacheKey: string,
  profileLabel: string,
  payload: unknown
): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("analysis_cache", "readwrite");
    const store = tx.objectStore("analysis_cache");
    store.put({
      cacheKey,
      profileLabel,
      updatedAt: Date.now(),
      payload,
    } satisfies AnalysisCacheRecord);

    // LRU prune if exceeding cap
    const all = (await reqToPromise(store.getAll())) as AnalysisCacheRecord[];
    if (all.length > ANALYSIS_CACHE_MAX_ITEMS) {
      all.sort((a, b) => a.updatedAt - b.updatedAt);
      const excess = all.slice(0, all.length - ANALYSIS_CACHE_MAX_ITEMS);
      for (const old of excess) {
        store.delete(old.cacheKey);
      }
    }
    await txDone(tx);
  } catch {
    // ignore cache errors
  }
}

export async function idbClearAnalysisCache(): Promise<number> {
  const db = await openVaultDB();
  if (!db) return 0;
  try {
    const tx = db.transaction("analysis_cache", "readwrite");
    const store = tx.objectStore("analysis_cache");
    const count = await reqToPromise(store.count());
    store.clear();
    await txDone(tx);
    return count;
  } catch {
    return 0;
  }
}

export async function idbSetMeta(key: string, value: unknown): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction("meta", "readwrite");
    tx.objectStore("meta").put({ key, value, updatedAt: Date.now() });
    await txDone(tx);
  } catch {
    // ignore
  }
}

export async function idbGetMeta<T>(key: string): Promise<T | null> {
  const db = await openVaultDB();
  if (!db) return null;
  try {
    const tx = db.transaction("meta", "readonly");
    const row = (await reqToPromise(tx.objectStore("meta").get(key))) as
      | { key: string; value: T }
      | undefined;
    return row ? row.value : null;
  } catch {
    return null;
  }
}

export async function idbClearAllStores(): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  try {
    const tx = db.transaction(["kv_mirror", "divination_logs", "analysis_cache", "meta"], "readwrite");
    tx.objectStore("kv_mirror").clear();
    tx.objectStore("divination_logs").clear();
    tx.objectStore("analysis_cache").clear();
    tx.objectStore("meta").clear();
    await txDone(tx);
  } catch {
    // ignore
  }
}

export async function getVaultStorageHealth(): Promise<VaultStorageHealth> {
  const db = await openVaultDB();
  let estimatedUsageMB: string | null = null;
  let estimatedQuotaMB: string | null = null;
  let quotaPercent: number | null = null;

  if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === "number" && typeof est.quota === "number" && est.quota > 0) {
        estimatedUsageMB = (est.usage / (1024 * 1024)).toFixed(2);
        estimatedQuotaMB = (est.quota / (1024 * 1024)).toFixed(0);
        quotaPercent = Math.min(100, Math.max(0.1, Number(((est.usage / est.quota) * 100).toFixed(2))));
      }
    } catch {
      // ignore
    }
  }

  if (!db) {
    return {
      engine: "localstorage-fallback",
      idbAvailable: false,
      kvRecords: 0,
      divinationLogsCount: 0,
      cachedChartsCount: 0,
      estimatedUsageMB,
      estimatedQuotaMB,
      quotaPercent,
      lastExportAt: null,
    };
  }

  try {
    const tx = db.transaction(["kv_mirror", "divination_logs", "analysis_cache", "meta"], "readonly");
    const [kvRecords, divinationLogsCount, cachedChartsCount, lastExportRow] = await Promise.all([
      reqToPromise(tx.objectStore("kv_mirror").count()),
      reqToPromise(tx.objectStore("divination_logs").count()),
      reqToPromise(tx.objectStore("analysis_cache").count()),
      reqToPromise(tx.objectStore("meta").get("lastExportAt")),
    ]);

    return {
      engine: "indexeddb-hybrid",
      idbAvailable: true,
      kvRecords,
      divinationLogsCount,
      cachedChartsCount,
      estimatedUsageMB,
      estimatedQuotaMB,
      quotaPercent,
      lastExportAt: (lastExportRow as { value?: string } | undefined)?.value ?? null,
    };
  } catch {
    return {
      engine: "localstorage-fallback",
      idbAvailable: false,
      kvRecords: 0,
      divinationLogsCount: 0,
      cachedChartsCount: 0,
      estimatedUsageMB,
      estimatedQuotaMB,
      quotaPercent,
      lastExportAt: null,
    };
  }
}

/**
 * Safe client-side localStorage persistence helpers for MingLi Studio.
 * All data stays strictly on the user's own device.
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
  CONSULT_HISTORY: "mingli_consult_history_v1",
} as const;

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

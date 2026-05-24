import type { MemoryBoxAppData } from "../types";

export const STORAGE_KEY = "memorybox_app_data";
export const LEGACY_STORAGE_KEY = "memorybox_state_v2";
export const LEGACY_MEMORY_KEY = "memorybox_items_v1";
export const LEGACY_REVIEW_ACTIONS_KEY = "memorybox_review_actions_v1";
export const LEGACY_SPACES_KEY = "memorybox_spaces_v1";

export function canUseBrowserStorage(): boolean {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function loadRawAppData(): unknown | null {
  if (!canUseBrowserStorage()) {
    return null;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  const legacySaved = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  const raw = saved ?? legacySaved;

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAppData(data: MemoryBoxAppData): void {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearAppData(): void {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
}

export function loadLegacyCollection(key: string): unknown[] | null {
  if (!canUseBrowserStorage()) {
    return null;
  }

  const saved = window.localStorage.getItem(key);

  if (!saved) {
    return null;
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

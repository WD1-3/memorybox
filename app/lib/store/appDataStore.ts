import type { MemoryBoxAppData } from "../types";
import {
  exportAppData as exportSharedAppData,
  getAppData as getSharedAppData,
  importAppData as importSharedAppData,
  resetDemoData as resetSharedDemoData,
  setAppData as setSharedAppData,
} from "../memoryStore";

export function getAppData(): MemoryBoxAppData {
  return getSharedAppData();
}

export function setAppData(data: MemoryBoxAppData): MemoryBoxAppData {
  return setSharedAppData(data);
}

export function resetDemoData(): MemoryBoxAppData {
  return resetSharedDemoData();
}

export function exportAppData(): string {
  return exportSharedAppData();
}

export function importAppData(json: string): MemoryBoxAppData {
  return importSharedAppData(json);
}

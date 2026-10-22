import type { TeamMember, Project, Allocation } from "@/types";
import { INITIAL_DATA_VERSION } from "@/data";

const STORAGE_KEY = "team-capacity-state";
const STORAGE_VERSION = 3;

interface StoredState {
  version: number;
  dataVersion: string;
  members: TeamMember[];
  projects: Project[];
  allocations: Allocation[];
}

export function saveState(
  members: TeamMember[],
  projects: Project[],
  allocations: Allocation[],
): void {
  try {
    const state: StoredState = {
      version: STORAGE_VERSION,
      dataVersion: INITIAL_DATA_VERSION,
      members,
      projects,
      allocations,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded or other storage error - fail silently
  }
}

export function loadState(): StoredState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as StoredState;
    if (parsed.version !== STORAGE_VERSION) return null;
    // A new Float import replaces whatever was cached in the browser.
    if (parsed.dataVersion !== INITIAL_DATA_VERSION) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

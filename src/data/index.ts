import type { TeamMember, Project, Allocation } from "@/types";
import { DEMO_MEMBERS, DEMO_PROJECTS, DEMO_ALLOCATIONS } from "./demoData";

// floatData.ts is generated from a Float export and kept out of git (real names).
// When it is missing (e.g. a fresh clone) the app falls back to demo data.
const floatModules = import.meta.glob<{
  FLOAT_DATA_VERSION: string;
  FLOAT_MEMBERS: TeamMember[];
  FLOAT_PROJECTS: Project[];
  FLOAT_ALLOCATIONS: Allocation[];
}>("./floatData.ts", { eager: true });
const floatData = Object.values(floatModules)[0];

export const INITIAL_DATA_VERSION = floatData?.FLOAT_DATA_VERSION ?? "demo";
export const INITIAL_MEMBERS = floatData?.FLOAT_MEMBERS ?? DEMO_MEMBERS;
export const INITIAL_PROJECTS = floatData?.FLOAT_PROJECTS ?? DEMO_PROJECTS;
export const INITIAL_ALLOCATIONS = floatData?.FLOAT_ALLOCATIONS ?? DEMO_ALLOCATIONS;

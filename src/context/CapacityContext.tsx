import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import type { TeamMember, Project, Allocation, ViewId } from "@/types";
import { INITIAL_MEMBERS, INITIAL_PROJECTS, INITIAL_ALLOCATIONS } from "@/data";
import { saveState, loadState, clearState } from "@/utils/localStorage";

interface CapacityContextValue {
  members: TeamMember[];
  projects: Project[];
  allocations: Allocation[];
  currentView: ViewId;
  selectedMemberId: string | null;

  setCurrentView: (view: ViewId) => void;
  selectMember: (id: string | null) => void;

  addMember: (member: TeamMember) => void;
  updateMember: (member: TeamMember) => void;
  deleteMember: (id: string) => void;

  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;

  addAllocation: (allocation: Allocation) => void;
  updateAllocation: (allocation: Allocation) => void;
  deleteAllocation: (id: string) => void;

  resetToDemo: () => void;
}

const CapacityContext = createContext<CapacityContextValue | null>(null);

function loadInitialState() {
  const stored = loadState();
  if (stored) {
    return {
      members: stored.members,
      projects: stored.projects,
      allocations: stored.allocations,
    };
  }
  return {
    members: INITIAL_MEMBERS,
    projects: INITIAL_PROJECTS,
    allocations: INITIAL_ALLOCATIONS,
  };
}

export function CapacityProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadInitialState, []);
  const [members, setMembers] = useState<TeamMember[]>(initial.members);
  const [projects, setProjects] = useState<Project[]>(initial.projects);
  const [allocations, setAllocations] = useState<Allocation[]>(initial.allocations);
  const [currentView, setCurrentView] = useState<ViewId>("dashboard");
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  useEffect(() => {
    saveState(members, projects, allocations);
  }, [members, projects, allocations]);

  const selectMember = useCallback((id: string | null) => {
    setSelectedMemberId(id);
    if (id) setCurrentView("team");
  }, []);

  const addMember = useCallback((member: TeamMember) => {
    setMembers((prev) => [...prev, member]);
  }, []);

  const updateMember = useCallback((member: TeamMember) => {
    setMembers((prev) => prev.map((m) => (m.id === member.id ? member : m)));
  }, []);

  const deleteMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setAllocations((prev) => prev.filter((a) => a.memberId !== id));
  }, []);

  const addProject = useCallback((project: Project) => {
    setProjects((prev) => [...prev, project]);
  }, []);

  const updateProject = useCallback((project: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setAllocations((prev) => prev.filter((a) => a.projectId !== id));
  }, []);

  const addAllocation = useCallback((allocation: Allocation) => {
    setAllocations((prev) => [...prev, allocation]);
  }, []);

  const updateAllocation = useCallback((allocation: Allocation) => {
    setAllocations((prev) =>
      prev.map((a) => (a.id === allocation.id ? allocation : a)),
    );
  }, []);

  const deleteAllocation = useCallback((id: string) => {
    setAllocations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const resetToDemo = useCallback(() => {
    clearState();
    setMembers(INITIAL_MEMBERS);
    setProjects(INITIAL_PROJECTS);
    setAllocations(INITIAL_ALLOCATIONS);
  }, []);

  const value = useMemo(
    () => ({
      members,
      projects,
      allocations,
      currentView,
      selectedMemberId,
      setCurrentView,
      selectMember,
      addMember,
      updateMember,
      deleteMember,
      addProject,
      updateProject,
      deleteProject,
      addAllocation,
      updateAllocation,
      deleteAllocation,
      resetToDemo,
    }),
    [
      members,
      projects,
      allocations,
      currentView,
      selectedMemberId,
      selectMember,
      addMember,
      updateMember,
      deleteMember,
      addProject,
      updateProject,
      deleteProject,
      addAllocation,
      updateAllocation,
      deleteAllocation,
      resetToDemo,
    ],
  );

  return (
    <CapacityContext value={value}>
      {children}
    </CapacityContext>
  );
}

export function useCapacityContext() {
  const context = useContext(CapacityContext);
  if (!context) {
    throw new Error("useCapacityContext must be used within CapacityProvider");
  }
  return context;
}

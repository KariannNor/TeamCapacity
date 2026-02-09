export const ProjectStatus = {
  Active: "active",
  Planned: "planned",
  Completed: "completed",
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const Department = {
  Development: "development",
  Design: "design",
  Management: "management",
  QA: "qa",
  Data: "data",
} as const;
export type Department = (typeof Department)[keyof typeof Department];

export const CapacityStatus = {
  Normal: "normal",
  Warning: "warning",
  Critical: "critical",
  Underutilized: "underutilized",
} as const;
export type CapacityStatus =
  (typeof CapacityStatus)[keyof typeof CapacityStatus];

export const ViewId = {
  Dashboard: "dashboard",
  Team: "team",
  Projects: "projects",
  Forecast: "forecast",
  Settings: "settings",
} as const;
export type ViewId = (typeof ViewId)[keyof typeof ViewId];

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: Department;
  initials: string;
  maxCapacity: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Allocation {
  id: string;
  memberId: string;
  projectId: string;
  percentage: number;
  startDate: string;
  endDate: string;
}

export interface MemberCapacity {
  member: TeamMember;
  allocations: (Allocation & { project: Project })[];
  totalPercentage: number;
  status: CapacityStatus;
}

export interface CapacityAlert {
  memberId: string;
  memberName: string;
  totalPercentage: number;
  month: string;
}

export interface MonthForecast {
  month: number;
  year: number;
  label: string;
  memberCapacities: MemberCapacity[];
  avgUtilization: number;
  overAllocatedCount: number;
  underUtilizedCount: number;
  alerts: CapacityAlert[];
}

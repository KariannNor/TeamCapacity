import type { TeamMember, Project, Allocation } from "@/types";
import { Department, ProjectStatus } from "@/types";

export const DEMO_MEMBERS: TeamMember[] = [
  {
    id: "m1",
    name: "Erik Hansen",
    role: "Senior Utvikler",
    department: Department.Dynamics,
    initials: "EH",
    maxCapacity: 100,
  },
  {
    id: "m2",
    name: "Maria Johansen",
    role: "Tech Lead",
    department: Department.Dynamics,
    initials: "MJ",
    maxCapacity: 100,
  },
  {
    id: "m3",
    name: "Anders Berg",
    role: "UX Designer",
    department: Department.PowerPlatform,
    initials: "AB",
    maxCapacity: 100,
  },
  {
    id: "m4",
    name: "Sofie Larsen",
    role: "Fullstack Utvikler",
    department: Department.Dynamics,
    initials: "SL",
    maxCapacity: 100,
  },
  {
    id: "m5",
    name: "Jonas Nilsen",
    role: "Prosjektleder",
    department: Department.Dynamics,
    initials: "JN",
    maxCapacity: 100,
  },
  {
    id: "m6",
    name: "Ida Pedersen",
    role: "QA Engineer",
    department: Department.Dynamics,
    initials: "IP",
    maxCapacity: 100,
  },
  {
    id: "m7",
    name: "Kristian Olsen",
    role: "Backend Utvikler",
    department: Department.Dynamics,
    initials: "KO",
    maxCapacity: 100,
  },
  {
    id: "m8",
    name: "Emilie Dahl",
    role: "Data Analyst",
    department: Department.PowerPlatform,
    initials: "ED",
    maxCapacity: 100,
  },
  {
    id: "m9",
    name: "Thomas Moe",
    role: "Frontend Utvikler",
    department: Department.Dynamics,
    initials: "TM",
    maxCapacity: 100,
  },
  {
    id: "m10",
    name: "Nora Vik",
    role: "UI Designer",
    department: Department.PowerPlatform,
    initials: "NV",
    maxCapacity: 100,
  },
];

export const DEMO_PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Nettbank 2.0",
    color: "#3498db",
    status: ProjectStatus.Active,
    startDate: "2026-01-01",
    endDate: "2026-06-30",
    description: "Modernisering av nettbankplattformen",
  },
  {
    id: "p2",
    name: "Mobilapp",
    color: "#2ecc71",
    status: ProjectStatus.Active,
    startDate: "2026-01-15",
    endDate: "2026-05-31",
    description: "Ny mobilapp for kundeportal",
  },
  {
    id: "p3",
    name: "API Gateway",
    color: "#e74c3c",
    status: ProjectStatus.Active,
    startDate: "2025-11-01",
    endDate: "2026-04-30",
    description: "Sentralisert API-gateway for alle tjenester",
  },
  {
    id: "p4",
    name: "Data Platform",
    color: "#9b59b6",
    status: ProjectStatus.Active,
    startDate: "2026-02-01",
    endDate: "2026-07-31",
    description: "Ny dataplattform for analyse og rapportering",
  },
  {
    id: "p5",
    name: "Sikkerhet Audit",
    color: "#f39c12",
    status: ProjectStatus.Planned,
    startDate: "2026-04-01",
    endDate: "2026-06-30",
    description: "Sikkerhetsgjennomgang og compliance-audit",
  },
  {
    id: "p6",
    name: "Design System",
    color: "#1abc9c",
    status: ProjectStatus.Planned,
    startDate: "2026-03-01",
    endDate: "2026-08-31",
    description: "Felles designsystem for alle produkter",
  },
];

export const DEMO_ALLOCATIONS: Allocation[] = [
  // Erik Hansen (m1) - OVERALLOKERT: 60 + 50 = 110%
  { id: "a1", memberId: "m1", projectId: "p1", percentage: 60, startDate: "2026-01-01", endDate: "2026-06-30" },
  { id: "a2", memberId: "m1", projectId: "p3", percentage: 50, startDate: "2026-01-01", endDate: "2026-04-30" },

  // Maria Johansen (m2) - OVERALLOKERT: 40 + 40 + 30 = 110%
  { id: "a3", memberId: "m2", projectId: "p1", percentage: 40, startDate: "2026-01-01", endDate: "2026-06-30" },
  { id: "a4", memberId: "m2", projectId: "p2", percentage: 40, startDate: "2026-01-15", endDate: "2026-05-31" },
  { id: "a5", memberId: "m2", projectId: "p4", percentage: 30, startDate: "2026-02-01", endDate: "2026-07-31" },

  // Anders Berg (m3) - NORMAL: 50 + 30 = 80%
  { id: "a6", memberId: "m3", projectId: "p2", percentage: 50, startDate: "2026-01-15", endDate: "2026-05-31" },
  { id: "a7", memberId: "m3", projectId: "p6", percentage: 30, startDate: "2026-03-01", endDate: "2026-08-31" },

  // Sofie Larsen (m4) - WARNING: 50 + 40 = 90%
  { id: "a8", memberId: "m4", projectId: "p1", percentage: 50, startDate: "2026-01-01", endDate: "2026-06-30" },
  { id: "a9", memberId: "m4", projectId: "p3", percentage: 40, startDate: "2026-01-01", endDate: "2026-04-30" },

  // Jonas Nilsen (m5) - OVERALLOKERT: 40 + 30 + 20 + 30 = 120%
  { id: "a10", memberId: "m5", projectId: "p1", percentage: 40, startDate: "2026-01-01", endDate: "2026-06-30" },
  { id: "a11", memberId: "m5", projectId: "p2", percentage: 30, startDate: "2026-01-15", endDate: "2026-05-31" },
  { id: "a12", memberId: "m5", projectId: "p4", percentage: 20, startDate: "2026-02-01", endDate: "2026-07-31" },
  { id: "a13", memberId: "m5", projectId: "p5", percentage: 30, startDate: "2026-04-01", endDate: "2026-06-30" },

  // Ida Pedersen (m6) - UNDERUTNYTTET: 20%
  { id: "a14", memberId: "m6", projectId: "p3", percentage: 20, startDate: "2026-01-01", endDate: "2026-04-30" },

  // Kristian Olsen (m7) - NORMAL: 70%
  { id: "a15", memberId: "m7", projectId: "p3", percentage: 40, startDate: "2026-01-01", endDate: "2026-04-30" },
  { id: "a16", memberId: "m7", projectId: "p4", percentage: 30, startDate: "2026-02-01", endDate: "2026-07-31" },

  // Emilie Dahl (m8) - NORMAL: 80%
  { id: "a17", memberId: "m8", projectId: "p4", percentage: 60, startDate: "2026-02-01", endDate: "2026-07-31" },
  { id: "a18", memberId: "m8", projectId: "p1", percentage: 20, startDate: "2026-01-01", endDate: "2026-06-30" },

  // Thomas Moe (m9) - UNDERUTNYTTET: 25%
  { id: "a19", memberId: "m9", projectId: "p2", percentage: 25, startDate: "2026-01-15", endDate: "2026-05-31" },

  // Nora Vik (m10) - NORMAL: 60% nå, 90% fra mars (kapasitetsklipp)
  { id: "a20", memberId: "m10", projectId: "p2", percentage: 30, startDate: "2026-01-15", endDate: "2026-05-31" },
  { id: "a21", memberId: "m10", projectId: "p6", percentage: 60, startDate: "2026-03-01", endDate: "2026-08-31" },
];

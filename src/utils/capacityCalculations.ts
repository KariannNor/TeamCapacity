import type {
  TeamMember,
  Project,
  Allocation,
  MemberCapacity,
  MonthForecast,
  CapacityAlert,
  CapacityStatus,
} from "@/types";

function isActiveInPeriod(
  allocation: Allocation,
  periodStart: Date,
  periodEnd: Date,
): boolean {
  const allocStart = new Date(allocation.startDate);
  const allocEnd = new Date(allocation.endDate);
  return allocStart <= periodEnd && allocEnd >= periodStart;
}

export function getCapacityStatus(
  totalPercentage: number,
  maxCapacity: number,
): CapacityStatus {
  const ratio = totalPercentage / maxCapacity;
  if (ratio > 1) return "critical";
  if (ratio > 0.8) return "warning";
  if (ratio < 0.3 && totalPercentage > 0) return "underutilized";
  if (totalPercentage === 0) return "underutilized";
  return "normal";
}

export function calculateMemberCapacities(
  members: TeamMember[],
  projects: Project[],
  allocations: Allocation[],
  periodStart: Date,
  periodEnd: Date,
): MemberCapacity[] {
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return members.map((member) => {
    const memberAllocations = allocations
      .filter(
        (a) =>
          a.memberId === member.id && isActiveInPeriod(a, periodStart, periodEnd),
      )
      .map((a) => ({
        ...a,
        project: projectMap.get(a.projectId)!,
      }))
      .filter((a) => a.project);

    const totalPercentage = memberAllocations.reduce(
      (sum, a) => sum + a.percentage,
      0,
    );

    return {
      member,
      allocations: memberAllocations,
      totalPercentage,
      status: getCapacityStatus(totalPercentage, member.maxCapacity),
    };
  });
}

export function generateForecasts(
  members: TeamMember[],
  projects: Project[],
  allocations: Allocation[],
  monthsAhead: number = 4,
): MonthForecast[] {
  const forecasts: MonthForecast[] = [];
  const now = new Date();

  for (let i = 0; i < monthsAhead; i++) {
    const month = (now.getMonth() + i) % 12;
    const year = now.getFullYear() + Math.floor((now.getMonth() + i) / 12);

    const periodStart = new Date(year, month, 1);
    const periodEnd = new Date(year, month + 1, 0);

    const monthNames = [
      "Januar", "Februar", "Mars", "April", "Mai", "Juni",
      "Juli", "August", "September", "Oktober", "November", "Desember",
    ];
    const label = `${monthNames[month]} ${year}`;

    const memberCapacities = calculateMemberCapacities(
      members, projects, allocations, periodStart, periodEnd,
    );

    const totalUtil = memberCapacities.reduce(
      (sum, mc) => sum + mc.totalPercentage,
      0,
    );
    const avgUtilization = members.length > 0
      ? Math.round(totalUtil / members.length)
      : 0;

    const overAllocatedCount = memberCapacities.filter(
      (mc) => mc.status === "critical",
    ).length;

    const underUtilizedCount = memberCapacities.filter(
      (mc) => mc.status === "underutilized",
    ).length;

    const alerts: CapacityAlert[] = memberCapacities
      .filter((mc) => mc.totalPercentage > mc.member.maxCapacity)
      .map((mc) => ({
        memberId: mc.member.id,
        memberName: mc.member.name,
        totalPercentage: mc.totalPercentage,
        month: label,
      }));

    forecasts.push({
      month,
      year,
      label,
      memberCapacities,
      avgUtilization,
      overAllocatedCount,
      underUtilizedCount,
      alerts,
    });
  }

  return forecasts;
}

export function getStatusColor(status: CapacityStatus): string {
  switch (status) {
    case "critical": return "var(--color-critical)";
    case "warning": return "var(--color-warning)";
    case "underutilized": return "var(--color-underutilized)";
    case "normal": return "var(--color-normal)";
  }
}

export function getStatusLabel(status: CapacityStatus): string {
  switch (status) {
    case "critical": return "Overallokert";
    case "warning": return "Advarsel";
    case "underutilized": return "Underutnyttet";
    case "normal": return "Normal";
  }
}

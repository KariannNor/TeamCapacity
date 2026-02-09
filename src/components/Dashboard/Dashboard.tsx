import { useMemo } from "react";
import { useTranslation } from "@/i18n";
import { useCurrentCapacities } from "@/hooks/useCapacity";
import { useCapacityContext } from "@/context/CapacityContext";
import { StatCard } from "@/components/StatCard/StatCard";
import { CapacityBar } from "@/components/CapacityBar/CapacityBar";
import { AlertBanner } from "@/components/AlertBanner/AlertBanner";
import type { CapacityAlert } from "@/types";
import "./Dashboard.css";

export function Dashboard() {
  const { t } = useTranslation();
  const capacities = useCurrentCapacities();
  const { selectMember } = useCapacityContext();

  const sorted = useMemo(
    () => [...capacities].sort((a, b) => b.totalPercentage - a.totalPercentage),
    [capacities],
  );

  const stats = useMemo(() => {
    const total = capacities.reduce((s, c) => s + c.totalPercentage, 0);
    return {
      teamSize: capacities.length,
      avg: capacities.length > 0 ? Math.round(total / capacities.length) : 0,
      over: capacities.filter((c) => c.status === "critical").length,
      under: capacities.filter((c) => c.status === "underutilized").length,
    };
  }, [capacities]);

  const alerts: CapacityAlert[] = useMemo(
    () => capacities
      .filter((c) => c.totalPercentage > 100)
      .map((c) => ({ memberId: c.member.id, memberName: c.member.name, totalPercentage: c.totalPercentage, month: "" })),
    [capacities],
  );

  return (
    <div className="dashboard">
      <section className="dashboard__stats">
        <StatCard title={t("dashboard.teamSize")} value={stats.teamSize} color="var(--color-primary)" />
        <StatCard title={t("dashboard.avgUtilization")} value={`${stats.avg}%`} color="var(--color-normal)" />
        <StatCard title={t("dashboard.overAllocated")} value={stats.over} color="var(--color-critical)" />
        <StatCard title={t("dashboard.underUtilized")} value={stats.under} color="var(--color-underutilized)" />
      </section>

      {alerts.length > 0 && <AlertBanner alerts={alerts} />}

      <section className="dashboard__capacity">
        <h2 className="dashboard__section-title">{t("dashboard.capacityOverview")}</h2>
        <div className="dashboard__list">
          {sorted.map((c) => (
            <CapacityBar key={c.member.id} capacity={c} onClick={() => selectMember(c.member.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}

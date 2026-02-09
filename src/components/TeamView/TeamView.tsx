import { useState } from "react";
import { useTranslation } from "@/i18n";
import { useCurrentCapacities } from "@/hooks/useCapacity";
import { useCapacityContext } from "@/context/CapacityContext";
import { getStatusColor } from "@/utils/capacityCalculations";
import { Department } from "@/types";
import type { Department as DepartmentType } from "@/types";
import "./TeamView.css";

export function TeamView() {
  const { t } = useTranslation();
  const capacities = useCurrentCapacities();
  const { selectMember } = useCapacityContext();
  const [filter, setFilter] = useState<DepartmentType | "all">("all");

  const filtered = filter === "all"
    ? capacities
    : capacities.filter((c) => c.member.department === filter);

  return (
    <div className="team-view">
      <div className="team-view__filters">
        <button
          className={`team-view__chip ${filter === "all" ? "team-view__chip--active" : ""}`}
          onClick={() => setFilter("all")}
        >{t("team.all")}</button>
        {Object.values(Department).map((d) => (
          <button
            key={d}
            className={`team-view__chip ${filter === d ? "team-view__chip--active" : ""}`}
            onClick={() => setFilter(d)}
          >{t(`dept.${d}`)}</button>
        ))}
      </div>

      <div className="team-view__grid">
        {filtered.map((c) => (
          <div
            key={c.member.id}
            className="team-card"
            onClick={() => selectMember(c.member.id)}
          >
            <div className="team-card__avatar" style={{ background: getStatusColor(c.status) }}>
              {c.member.initials}
            </div>
            <div className="team-card__name">{c.member.name}</div>
            <div className="team-card__role">{c.member.role}</div>
            <div className="team-card__dept">{t(`dept.${c.member.department}`)}</div>
            <div className="team-card__bar-wrap">
              <div className="team-card__bar">
                <div
                  className="team-card__bar-fill"
                  style={{
                    width: `${Math.min(c.totalPercentage, 100)}%`,
                    background: getStatusColor(c.status),
                  }}
                />
              </div>
              <span className="team-card__pct" style={{ color: getStatusColor(c.status) }}>
                {c.totalPercentage}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useMemo } from "react";
import { getStatusColor } from "@/utils/capacityCalculations";
import type { MemberCapacity } from "@/types";
import "./CapacityBar.css";

interface CapacityBarProps {
  capacity: MemberCapacity;
  onClick?: () => void;
}

const BAR_MAX = 120;

export function CapacityBar({ capacity, onClick }: CapacityBarProps) {
  const { member, allocations, totalPercentage, status } = capacity;
  const statusColor = getStatusColor(status);

  const segments = useMemo(() => {
    let cumulative = 0;
    return allocations.map((a) => {
      const left = (cumulative / BAR_MAX) * 100;
      const width = (a.percentage / BAR_MAX) * 100;
      cumulative += a.percentage;
      return { id: a.project.id, name: a.project.name, color: a.project.color, left, width, pct: a.percentage };
    });
  }, [allocations]);

  return (
    <div
      className={`capacity-bar ${onClick ? "capacity-bar--clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter") onClick(); } : undefined}
    >
      <div className="capacity-bar__member">
        <div className="capacity-bar__avatar" style={{ background: statusColor }}>
          {member.initials}
        </div>
        <div className="capacity-bar__info">
          <span className="capacity-bar__name">{member.name}</span>
          <span className="capacity-bar__role">{member.role}</span>
        </div>
      </div>

      <div className="capacity-bar__track-wrap">
        <div className={`capacity-bar__track ${totalPercentage > 100 ? "capacity-bar__track--over" : ""}`}>
          <div className="capacity-bar__marker" style={{ left: `${(100 / BAR_MAX) * 100}%` }} />
          {segments.map((s) => (
            <div
              key={s.id}
              className="capacity-bar__segment"
              style={{ left: `${s.left}%`, width: `${s.width}%`, background: s.color }}
              title={`${s.name}: ${s.pct}%`}
            />
          ))}
        </div>
      </div>

      <div className="capacity-bar__total" style={{ color: statusColor }}>
        <span className="capacity-bar__pct">{totalPercentage}%</span>
      </div>
    </div>
  );
}

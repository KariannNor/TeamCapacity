import { useState } from "react";
import type { CapacityAlert } from "@/types";
import "./AlertBanner.css";

interface AlertBannerProps {
  alerts: CapacityAlert[];
}

export function AlertBanner({ alerts }: AlertBannerProps) {
  const [expanded, setExpanded] = useState(false);

  if (alerts.length === 0) return null;

  const hasCritical = alerts.some((a) => a.totalPercentage >= 120);
  const level = hasCritical ? "critical" : "warning";
  const visible = expanded ? alerts : alerts.slice(0, 3);
  const hasMore = alerts.length > 3;

  return (
    <div className={`alert-banner alert-banner--${level}`} role="alert">
      <div className="alert-banner__header">
        <span className="alert-banner__icon">&#9888;</span>
        <span className="alert-banner__title">
          {alerts.length} overallokerte teammedlemmer
        </span>
      </div>
      <ul className="alert-banner__list">
        {visible.map((a) => (
          <li key={`${a.memberId}-${a.month}`} className="alert-banner__item">
            <span className="alert-banner__name">{a.memberName}</span>
            <span className="alert-banner__pct">{a.totalPercentage}%</span>
          </li>
        ))}
      </ul>
      {hasMore && (
        <button className="alert-banner__toggle" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Vis mindre" : `+${alerts.length - 3} flere`}
        </button>
      )}
    </div>
  );
}

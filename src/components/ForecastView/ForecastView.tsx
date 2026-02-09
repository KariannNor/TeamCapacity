import { useTranslation } from "@/i18n";
import { useForecast } from "@/hooks/useForecast";
import { ForecastChart } from "@/components/ForecastChart/ForecastChart";
import { getStatusColor } from "@/utils/capacityCalculations";
import "./ForecastView.css";

export function ForecastView() {
  const { t } = useTranslation();
  const forecasts = useForecast(4);

  return (
    <div className="forecast-view">
      <ForecastChart forecasts={forecasts} />

      <div className="forecast-view__grid">
        {forecasts.map((f) => (
          <div key={f.label} className="forecast-card">
            <h3 className="forecast-card__title">{f.label}</h3>
            <div className="forecast-card__stats">
              <div className="forecast-card__stat">
                <span className="forecast-card__stat-value">{f.avgUtilization}%</span>
                <span className="forecast-card__stat-label">{t("forecast.avgUtil")}</span>
              </div>
              <div className="forecast-card__stat">
                <span className="forecast-card__stat-value" style={{ color: "var(--color-critical)" }}>{f.overAllocatedCount}</span>
                <span className="forecast-card__stat-label">{t("forecast.overAllocated")}</span>
              </div>
              <div className="forecast-card__stat">
                <span className="forecast-card__stat-value" style={{ color: "var(--color-underutilized)" }}>{f.underUtilizedCount}</span>
                <span className="forecast-card__stat-label">{t("forecast.underUtilized")}</span>
              </div>
            </div>

            <div className="forecast-card__members">
              {f.memberCapacities.map((mc) => (
                <div key={mc.member.id} className="forecast-card__member">
                  <span className="forecast-card__member-name">{mc.member.initials}</span>
                  <div className="forecast-card__member-bar">
                    <div
                      className="forecast-card__member-fill"
                      style={{ width: `${Math.min(mc.totalPercentage, 100)}%`, background: getStatusColor(mc.status) }}
                    />
                  </div>
                  <span className="forecast-card__member-pct" style={{ color: getStatusColor(mc.status) }}>
                    {mc.totalPercentage}%
                  </span>
                </div>
              ))}
            </div>

            {f.alerts.length > 0 && (
              <div className="forecast-card__alerts">
                <h4>{t("forecast.alerts")}</h4>
                {f.alerts.map((a) => (
                  <p key={a.memberId} className="forecast-card__alert">
                    {t("forecast.rebalanceSuggestion", { name: a.memberName, percentage: String(a.totalPercentage) })}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

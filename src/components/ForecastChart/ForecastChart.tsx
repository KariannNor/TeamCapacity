import type { MonthForecast } from "@/types";
import "./ForecastChart.css";

interface ForecastChartProps {
  forecasts: MonthForecast[];
}

function getBarColor(avg: number): string {
  if (avg > 100) return "var(--color-critical)";
  if (avg > 80) return "var(--color-warning)";
  return "var(--color-normal)";
}

export function ForecastChart({ forecasts }: ForecastChartProps) {
  const maxUtil = Math.max(...forecasts.map((f) => f.avgUtilization), 100);

  return (
    <div className="forecast-chart">
      <div className="forecast-chart__bars">
        {forecasts.map((f) => {
          const height = (f.avgUtilization / maxUtil) * 100;
          return (
            <div key={f.label} className="forecast-chart__col">
              <div className="forecast-chart__bar-wrap">
                <div
                  className="forecast-chart__bar"
                  style={{ height: `${height}%`, background: getBarColor(f.avgUtilization) }}
                >
                  <span className="forecast-chart__value">{f.avgUtilization}%</span>
                </div>
              </div>
              <span className="forecast-chart__label">{f.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

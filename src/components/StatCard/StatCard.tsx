import "./StatCard.css";

interface StatCardProps {
  title: string;
  value: string | number;
  color?: string;
  subtitle?: string;
}

export function StatCard({ title, value, color, subtitle }: StatCardProps) {
  return (
    <div className="stat-card" style={color ? { borderLeftColor: color } : undefined}>
      <span className="stat-card__value" style={color ? { color } : undefined}>
        {value}
      </span>
      <span className="stat-card__title">{title}</span>
      {subtitle && <span className="stat-card__subtitle">{subtitle}</span>}
    </div>
  );
}

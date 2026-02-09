import { useTranslation } from "@/i18n";
import { useCapacityContext } from "@/context/CapacityContext";
import { useCurrentCapacities } from "@/hooks/useCapacity";
import { useForecast } from "@/hooks/useForecast";
import { getStatusColor } from "@/utils/capacityCalculations";
import "./MemberDetail.css";

interface MemberDetailProps {
  memberId: string;
}

export function MemberDetail({ memberId }: MemberDetailProps) {
  const { t } = useTranslation();
  const { selectMember } = useCapacityContext();
  const capacities = useCurrentCapacities();
  const forecasts = useForecast(4);

  const capacity = capacities.find((c) => c.member.id === memberId);
  if (!capacity) return null;

  const { member, allocations, totalPercentage, status } = capacity;

  const memberForecasts = forecasts.map((f) => {
    const mc = f.memberCapacities.find((c) => c.member.id === memberId);
    return { label: f.label, totalPercentage: mc?.totalPercentage ?? 0, status: mc?.status ?? "underutilized" as const };
  });

  return (
    <div className="member-detail">
      <button className="member-detail__back" onClick={() => selectMember(null)}>
        &#8592; {t("member.back")}
      </button>

      <div className="member-detail__header">
        <div className="member-detail__avatar" style={{ background: getStatusColor(status) }}>
          {member.initials}
        </div>
        <div className="member-detail__info">
          <h2 className="member-detail__name">{member.name}</h2>
          <p className="member-detail__role">{member.role} - {t(`dept.${member.department}`)}</p>
          <div className="member-detail__capacity" style={{ color: getStatusColor(status) }}>
            {totalPercentage}% {t(`status.${status}`)}
          </div>
        </div>
      </div>

      <section className="member-detail__section">
        <h3>{t("member.currentAllocations")}</h3>
        <div className="member-detail__allocations">
          {allocations.map((a) => (
            <div key={a.id} className="member-detail__alloc">
              <span className="member-detail__alloc-dot" style={{ background: a.project.color }} />
              <div className="member-detail__alloc-info">
                <span className="member-detail__alloc-name">{a.project.name}</span>
                <span className="member-detail__alloc-dates">{a.startDate} - {a.endDate}</span>
              </div>
              <div className="member-detail__alloc-bar-wrap">
                <div className="member-detail__alloc-bar">
                  <div className="member-detail__alloc-fill" style={{ width: `${a.percentage}%`, background: a.project.color }} />
                </div>
                <span className="member-detail__alloc-pct">{a.percentage}%</span>
              </div>
            </div>
          ))}
          {allocations.length === 0 && <p className="member-detail__empty">{t("team.noAllocations")}</p>}
        </div>
      </section>

      <section className="member-detail__section">
        <h3>{t("member.forecast")}</h3>
        <div className="member-detail__forecast">
          {memberForecasts.map((f) => (
            <div key={f.label} className="member-detail__forecast-month">
              <div className="member-detail__forecast-bar-wrap">
                <div
                  className="member-detail__forecast-bar"
                  style={{ height: `${Math.min(f.totalPercentage, 120)}%`, background: getStatusColor(f.status) }}
                />
              </div>
              <span className="member-detail__forecast-pct">{f.totalPercentage}%</span>
              <span className="member-detail__forecast-label">{f.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

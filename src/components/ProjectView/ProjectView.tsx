import { useTranslation } from "@/i18n";
import { useCapacityContext } from "@/context/CapacityContext";
import "./ProjectView.css";

export function ProjectView() {
  const { t } = useTranslation();
  const { projects, allocations, members } = useCapacityContext();

  const memberMap = new Map(members.map((m) => [m.id, m]));

  return (
    <div className="project-view">
      <div className="project-view__grid">
        {projects.map((project) => {
          const projectAllocs = allocations.filter((a) => a.projectId === project.id);
          const totalAlloc = projectAllocs.reduce((s, a) => s + a.percentage, 0);

          return (
            <div key={project.id} className="project-card">
              <div className="project-card__accent" style={{ background: project.color }} />
              <div className="project-card__content">
                <div className="project-card__header">
                  <h3 className="project-card__name">{project.name}</h3>
                  <span className={`project-card__status project-card__status--${project.status}`}>
                    {t(`projectStatus.${project.status}`)}
                  </span>
                </div>
                <p className="project-card__desc">{project.description}</p>
                <p className="project-card__dates">{project.startDate} - {project.endDate}</p>

                <div className="project-card__members">
                  <h4>{t("projects.allocated")}</h4>
                  {projectAllocs.length > 0 ? (
                    <div className="project-card__member-list">
                      {projectAllocs.map((a) => {
                        const member = memberMap.get(a.memberId);
                        return (
                          <div key={a.id} className="project-card__member">
                            <span>{member?.name ?? a.memberId}</span>
                            <span className="project-card__member-pct">{a.percentage}%</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="project-card__empty">{t("projects.noMembers")}</p>
                  )}
                  <div className="project-card__total">
                    {t("projects.totalAllocation")}: <strong>{totalAlloc}%</strong>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

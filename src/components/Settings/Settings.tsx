import { useState } from "react";
import { useCapacityContext } from "@/context/CapacityContext";
import { useTranslation } from "@/i18n";
import { Department } from "@/types";
import type { TeamMember, Project, Allocation } from "@/types";
import "./Settings.css";

type SettingsTab = "members" | "projects" | "allocations";

export function Settings() {
  const {
    members, projects, allocations,
    addMember, updateMember, deleteMember,
    addProject, updateProject, deleteProject,
    addAllocation, updateAllocation, deleteAllocation,
    resetToDemo,
  } = useCapacityContext();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<SettingsTab>("members");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  function handleReset() {
    resetToDemo();
    setShowResetConfirm(false);
  }

  return (
    <div className="settings">
      <div className="settings__tabs">
        {(["members", "projects", "allocations"] as SettingsTab[]).map((tab) => (
          <button
            key={tab}
            className={`settings__tab ${activeTab === tab ? "settings__tab--active" : ""}`}
            onClick={() => { setActiveTab(tab); setEditingId(null); }}
          >
            {t(`settings.${tab}`)}
          </button>
        ))}
      </div>

      <div className="settings__content">
        {activeTab === "members" && (
          <MembersPanel
            members={members}
            editingId={editingId}
            setEditingId={setEditingId}
            onAdd={addMember}
            onUpdate={updateMember}
            onDelete={deleteMember}
          />
        )}
        {activeTab === "projects" && (
          <ProjectsPanel
            projects={projects}
            editingId={editingId}
            setEditingId={setEditingId}
            onAdd={addProject}
            onUpdate={updateProject}
            onDelete={deleteProject}
          />
        )}
        {activeTab === "allocations" && (
          <AllocationsPanel
            allocations={allocations}
            members={members}
            projects={projects}
            editingId={editingId}
            setEditingId={setEditingId}
            onAdd={addAllocation}
            onUpdate={updateAllocation}
            onDelete={deleteAllocation}
          />
        )}
      </div>

      <div className="settings__footer">
        {showResetConfirm ? (
          <div className="settings__reset-confirm">
            <span>{t("settings.resetConfirm")}</span>
            <button className="settings__btn settings__btn--danger" onClick={handleReset}>
              {t("settings.resetData")}
            </button>
            <button className="settings__btn" onClick={() => setShowResetConfirm(false)}>
              {t("settings.cancel")}
            </button>
          </div>
        ) : (
          <button
            className="settings__btn settings__btn--secondary"
            onClick={() => setShowResetConfirm(true)}
          >
            {t("settings.resetData")}
          </button>
        )}
      </div>
    </div>
  );
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// --- Members Panel ---
interface MembersPanelProps {
  members: TeamMember[];
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  onAdd: (m: TeamMember) => void;
  onUpdate: (m: TeamMember) => void;
  onDelete: (id: string) => void;
}

function MembersPanel({ members, editingId, setEditingId, onAdd, onUpdate, onDelete }: MembersPanelProps) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);

  function handleSaveNew(member: TeamMember) {
    onAdd(member);
    setAdding(false);
  }

  return (
    <div className="settings__panel">
      <div className="settings__panel-header">
        <h3>{t("settings.members")}</h3>
        <button className="settings__btn settings__btn--primary" onClick={() => setAdding(true)}>
          {t("settings.addMember")}
        </button>
      </div>
      {adding && (
        <MemberForm
          onSave={handleSaveNew}
          onCancel={() => setAdding(false)}
        />
      )}
      <div className="settings__list">
        {members.map((m) =>
          editingId === m.id ? (
            <MemberForm
              key={m.id}
              initial={m}
              onSave={(updated) => { onUpdate(updated); setEditingId(null); }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={m.id} className="settings__item">
              <div className="settings__item-info">
                <span className="settings__item-avatar">{m.initials}</span>
                <div>
                  <div className="settings__item-name">{m.name}</div>
                  <div className="settings__item-sub">{m.role} - {t(`dept.${m.department}`)}</div>
                </div>
              </div>
              <div className="settings__item-actions">
                <button className="settings__btn settings__btn--sm" onClick={() => setEditingId(m.id)}>
                  {t("settings.edit")}
                </button>
                <button className="settings__btn settings__btn--sm settings__btn--danger" onClick={() => onDelete(m.id)}>
                  {t("settings.delete")}
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

interface MemberFormProps {
  initial?: TeamMember;
  onSave: (m: TeamMember) => void;
  onCancel: () => void;
}

function MemberForm({ initial, onSave, onCancel }: MemberFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [department, setDepartment] = useState<Department>(initial?.department ?? Department.Development);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const initials = name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
    onSave({
      id: initial?.id ?? generateId(),
      name,
      role,
      department,
      initials,
      maxCapacity: initial?.maxCapacity ?? 100,
    });
  }

  return (
    <form className="settings__form" onSubmit={handleSubmit}>
      <input placeholder={t("common.name")} value={name} onChange={(e) => setName(e.target.value)} required />
      <input placeholder={t("common.role")} value={role} onChange={(e) => setRole(e.target.value)} required />
      <select value={department} onChange={(e) => setDepartment(e.target.value as Department)}>
        {Object.values(Department).map((d) => (
          <option key={d} value={d}>{t(`dept.${d}`)}</option>
        ))}
      </select>
      <div className="settings__form-actions">
        <button type="submit" className="settings__btn settings__btn--primary">{t("settings.save")}</button>
        <button type="button" className="settings__btn" onClick={onCancel}>{t("settings.cancel")}</button>
      </div>
    </form>
  );
}

// --- Projects Panel ---
interface ProjectsPanelProps {
  projects: Project[];
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  onAdd: (p: Project) => void;
  onUpdate: (p: Project) => void;
  onDelete: (id: string) => void;
}

function ProjectsPanel({ projects, editingId, setEditingId, onAdd, onUpdate, onDelete }: ProjectsPanelProps) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);

  return (
    <div className="settings__panel">
      <div className="settings__panel-header">
        <h3>{t("settings.projects")}</h3>
        <button className="settings__btn settings__btn--primary" onClick={() => setAdding(true)}>
          {t("settings.addProject")}
        </button>
      </div>
      {adding && (
        <ProjectForm
          onSave={(p) => { onAdd(p); setAdding(false); }}
          onCancel={() => setAdding(false)}
        />
      )}
      <div className="settings__list">
        {projects.map((p) =>
          editingId === p.id ? (
            <ProjectForm
              key={p.id}
              initial={p}
              onSave={(updated) => { onUpdate(updated); setEditingId(null); }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={p.id} className="settings__item">
              <div className="settings__item-info">
                <span className="settings__item-color" style={{ background: p.color }} />
                <div>
                  <div className="settings__item-name">{p.name}</div>
                  <div className="settings__item-sub">{p.startDate} - {p.endDate}</div>
                </div>
              </div>
              <div className="settings__item-actions">
                <button className="settings__btn settings__btn--sm" onClick={() => setEditingId(p.id)}>
                  {t("settings.edit")}
                </button>
                <button className="settings__btn settings__btn--sm settings__btn--danger" onClick={() => onDelete(p.id)}>
                  {t("settings.delete")}
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

interface ProjectFormProps {
  initial?: Project;
  onSave: (p: Project) => void;
  onCancel: () => void;
}

function ProjectForm({ initial, onSave, onCancel }: ProjectFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [color, setColor] = useState(initial?.color ?? "#3498db");
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      id: initial?.id ?? generateId(),
      name,
      description,
      color,
      status: initial?.status ?? "active",
      startDate,
      endDate,
    });
  }

  return (
    <form className="settings__form" onSubmit={handleSubmit}>
      <input placeholder={t("common.name")} value={name} onChange={(e) => setName(e.target.value)} required />
      <input placeholder={t("common.description")} value={description} onChange={(e) => setDescription(e.target.value)} />
      <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
      <input type="date" placeholder={t("common.startDate")} value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
      <input type="date" placeholder={t("common.endDate")} value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
      <div className="settings__form-actions">
        <button type="submit" className="settings__btn settings__btn--primary">{t("settings.save")}</button>
        <button type="button" className="settings__btn" onClick={onCancel}>{t("settings.cancel")}</button>
      </div>
    </form>
  );
}

// --- Allocations Panel ---
interface AllocationsPanelProps {
  allocations: Allocation[];
  members: TeamMember[];
  projects: Project[];
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  onAdd: (a: Allocation) => void;
  onUpdate: (a: Allocation) => void;
  onDelete: (id: string) => void;
}

function AllocationsPanel({
  allocations, members, projects,
  editingId, setEditingId,
  onAdd, onUpdate, onDelete,
}: AllocationsPanelProps) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return (
    <div className="settings__panel">
      <div className="settings__panel-header">
        <h3>{t("settings.allocations")}</h3>
        <button className="settings__btn settings__btn--primary" onClick={() => setAdding(true)}>
          {t("settings.addAllocation")}
        </button>
      </div>
      {adding && (
        <AllocationForm
          members={members}
          projects={projects}
          onSave={(a) => { onAdd(a); setAdding(false); }}
          onCancel={() => setAdding(false)}
        />
      )}
      <div className="settings__list">
        {allocations.map((a) =>
          editingId === a.id ? (
            <AllocationForm
              key={a.id}
              initial={a}
              members={members}
              projects={projects}
              onSave={(updated) => { onUpdate(updated); setEditingId(null); }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={a.id} className="settings__item">
              <div className="settings__item-info">
                <span
                  className="settings__item-color"
                  style={{ background: projectMap.get(a.projectId)?.color ?? "#ccc" }}
                />
                <div>
                  <div className="settings__item-name">
                    {memberMap.get(a.memberId)?.name ?? a.memberId} → {projectMap.get(a.projectId)?.name ?? a.projectId}
                  </div>
                  <div className="settings__item-sub">
                    {a.percentage}% | {a.startDate} - {a.endDate}
                  </div>
                </div>
              </div>
              <div className="settings__item-actions">
                <button className="settings__btn settings__btn--sm" onClick={() => setEditingId(a.id)}>
                  {t("settings.edit")}
                </button>
                <button className="settings__btn settings__btn--sm settings__btn--danger" onClick={() => onDelete(a.id)}>
                  {t("settings.delete")}
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

interface AllocationFormProps {
  initial?: Allocation;
  members: TeamMember[];
  projects: Project[];
  onSave: (a: Allocation) => void;
  onCancel: () => void;
}

function AllocationForm({ initial, members, projects, onSave, onCancel }: AllocationFormProps) {
  const { t } = useTranslation();
  const [memberId, setMemberId] = useState(initial?.memberId ?? members[0]?.id ?? "");
  const [projectId, setProjectId] = useState(initial?.projectId ?? projects[0]?.id ?? "");
  const [percentage, setPercentage] = useState(initial?.percentage ?? 50);
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      id: initial?.id ?? generateId(),
      memberId,
      projectId,
      percentage,
      startDate,
      endDate,
    });
  }

  return (
    <form className="settings__form" onSubmit={handleSubmit}>
      <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
        {members.map((m) => (
          <option key={m.id} value={m.id}>{m.name}</option>
        ))}
      </select>
      <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <input
        type="number"
        min={5}
        max={100}
        value={percentage}
        onChange={(e) => setPercentage(Number(e.target.value))}
        required
      />
      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
      <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
      <div className="settings__form-actions">
        <button type="submit" className="settings__btn settings__btn--primary">{t("settings.save")}</button>
        <button type="button" className="settings__btn" onClick={onCancel}>{t("settings.cancel")}</button>
      </div>
    </form>
  );
}

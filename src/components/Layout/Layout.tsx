import { useCapacityContext } from "@/context/CapacityContext";
import { useTranslation } from "@/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher/LanguageSwitcher";
import type { ViewId } from "@/types";
import "./Layout.css";

const NAV_ITEMS: { id: ViewId; icon: string; labelKey: string }[] = [
  { id: "dashboard", icon: "grid", labelKey: "nav.dashboard" },
  { id: "team", icon: "people", labelKey: "nav.team" },
  { id: "projects", icon: "folder", labelKey: "nav.projects" },
  { id: "forecast", icon: "chart", labelKey: "nav.forecast" },
  { id: "settings", icon: "gear", labelKey: "nav.settings" },
];

const ICONS: Record<string, string> = {
  grid: "\u25A6",
  people: "\u263A",
  folder: "\u2750",
  chart: "\u2191",
  gear: "\u2699",
};

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentView, setCurrentView, selectMember } = useCapacityContext();
  const { t } = useTranslation();

  function handleNavClick(viewId: ViewId) {
    selectMember(null);
    setCurrentView(viewId);
  }

  return (
    <div className="layout">
      <aside className="layout__sidebar">
        <div className="layout__logo">
          <span className="layout__logo-icon">TC</span>
          <span className="layout__logo-text">{t("app.title")}</span>
        </div>
        <nav className="layout__nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`layout__nav-item ${currentView === item.id ? "layout__nav-item--active" : ""}`}
              onClick={() => handleNavClick(item.id)}
            >
              <span className="layout__nav-icon">{ICONS[item.icon]}</span>
              <span className="layout__nav-label">{t(item.labelKey)}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main className="layout__main">
        <header className="layout__header">
          <h1 className="layout__title">{t(`nav.${currentView}`)}</h1>
          <LanguageSwitcher />
        </header>
        <div className="layout__content">
          {children}
        </div>
      </main>
    </div>
  );
}

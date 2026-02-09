import { useCapacityContext } from "@/context/CapacityContext";
import { Layout } from "@/components/Layout/Layout";
import { Dashboard } from "@/components/Dashboard/Dashboard";
import { TeamView } from "@/components/TeamView/TeamView";
import { MemberDetail } from "@/components/MemberDetail/MemberDetail";
import { ProjectView } from "@/components/ProjectView/ProjectView";
import { ForecastView } from "@/components/ForecastView/ForecastView";
import { Settings } from "@/components/Settings/Settings";

export function App() {
  const { currentView, selectedMemberId } = useCapacityContext();

  function renderView() {
    if (currentView === "team" && selectedMemberId) {
      return <MemberDetail memberId={selectedMemberId} />;
    }

    switch (currentView) {
      case "dashboard":
        return <Dashboard />;
      case "team":
        return <TeamView />;
      case "projects":
        return <ProjectView />;
      case "forecast":
        return <ForecastView />;
      case "settings":
        return <Settings />;
    }
  }

  return (
    <Layout>
      {renderView()}
    </Layout>
  );
}

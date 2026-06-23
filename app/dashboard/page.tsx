import { AppShell } from "@/components/layout/AppShell";
import { SetupNotice } from "@/components/SetupNotice";
import { LiveTasks } from "@/components/LiveTasks";
import { ReputationNetwork } from "@/components/ReputationNetwork";
import { OnchainPanel } from "@/components/OnchainPanel";

export default function DashboardPage() {
  return (
    <AppShell eyebrow="BUILDER CONSOLE" title="Dashboard">
      <SetupNotice />
      <OnchainPanel />
      <section className="routePanel routeSpacing">
        <div className="routePanelHeader">
          <div><span className="sectionLabel">LATEST WORK</span><h2>Onchain tasks</h2></div>
        </div>
        <LiveTasks />
      </section>
      <ReputationNetwork />
    </AppShell>
  );
}

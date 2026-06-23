import { AppShell } from "@/components/layout/AppShell";
import { ActionLauncher } from "@/components/ActionLauncher";
import { OnchainPanel } from "@/components/OnchainPanel";

export default function CreateCirclePage() {
  return (
    <AppShell eyebrow="NEW COMMUNITY" title="Create a Circle">
      <section className="routeIntro">
        <h2>Define a trusted collaboration boundary.</h2>
        <p>
          Choose the reward token and how many independent peers must verify a
          contribution. Add enough members before publishing tasks.
        </p>
        <ActionLauncher action="circle">Open Circle form</ActionLauncher>
      </section>
      <OnchainPanel />
    </AppShell>
  );
}

import { AppShell } from "@/components/layout/AppShell";
import { ActionLauncher } from "@/components/ActionLauncher";
import { OnchainPanel } from "@/components/OnchainPanel";

export default async function CreateTaskPage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title="Create a task">
      <section className="routeIntro">
        <h2>Fund work from your wallet or the Circle treasury.</h2>
        <p>
          Rewards are escrowed immediately and released only after the configured
          peer-verification threshold is reached.
        </p>
        <ActionLauncher action="task" circleId={circleId}>Open task form</ActionLauncher>
      </section>
      <OnchainPanel />
    </AppShell>
  );
}

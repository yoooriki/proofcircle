import { AppShell } from "@/components/layout/AppShell";
import { MembersView } from "@/components/MembersView";
import { OnchainPanel } from "@/components/OnchainPanel";

export default async function MembersPage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title="Members">
      <MembersView circleId={BigInt(circleId)} />
      <OnchainPanel />
    </AppShell>
  );
}

import { AppShell } from "@/components/layout/AppShell";
import { TreasuryView } from "@/components/TreasuryView";
import { OnchainPanel } from "@/components/OnchainPanel";

export default async function TreasuryPage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title="Treasury">
      <TreasuryView circleId={BigInt(circleId)} />
      <OnchainPanel />
    </AppShell>
  );
}

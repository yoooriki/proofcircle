import { AppShell } from "@/components/layout/AppShell";
import { CircleDetail } from "@/components/CircleDetail";
import { OnchainPanel } from "@/components/OnchainPanel";

export default async function CirclePage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow="CIRCLE DETAIL" title={`Circle #${circleId}`}>
      <CircleDetail circleId={BigInt(circleId)} />
      <OnchainPanel />
    </AppShell>
  );
}

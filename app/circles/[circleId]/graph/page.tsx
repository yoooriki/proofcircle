import { AppShell } from "@/components/layout/AppShell";
import { GraphView } from "@/components/GraphView";

export default async function CircleGraphPage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title="Collaboration graph">
      <GraphView circleId={BigInt(circleId)} />
    </AppShell>
  );
}

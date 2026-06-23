import { AppShell } from "@/components/layout/AppShell";
import { GraphView } from "@/components/GraphView";

export default function GraphPage() {
  return (
    <AppShell eyebrow="TRUST RELATIONSHIPS" title="Collaboration graph">
      <GraphView />
    </AppShell>
  );
}

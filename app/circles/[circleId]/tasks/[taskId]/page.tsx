import { AppShell } from "@/components/layout/AppShell";
import { TaskDetail } from "@/components/TaskDetail";
import { OnchainPanel } from "@/components/OnchainPanel";

export default async function TaskPage({
  params,
}: {
  params: Promise<{ circleId: string; taskId: string }>;
}) {
  const { circleId, taskId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title={`Task #${taskId}`}>
      <TaskDetail taskId={BigInt(taskId)} />
      <OnchainPanel />
    </AppShell>
  );
}

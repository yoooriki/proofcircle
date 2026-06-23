import { AppShell } from "@/components/layout/AppShell";
import { LeaderboardView } from "@/components/LeaderboardView";

export default async function CircleLeaderboardPage({
  params,
}: {
  params: Promise<{ circleId: string }>;
}) {
  const { circleId } = await params;
  return (
    <AppShell eyebrow={`CIRCLE #${circleId}`} title="Contributor leaderboard">
      <p className="routeHint">
        MVP ranking uses global verified contributors while Circle-level event
        indexing remains on the roadmap.
      </p>
      <LeaderboardView />
    </AppShell>
  );
}

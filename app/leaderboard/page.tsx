import { AppShell } from "@/components/layout/AppShell";
import { LeaderboardView } from "@/components/LeaderboardView";

export default function LeaderboardPage() {
  return (
    <AppShell eyebrow="VERIFIED CONTRIBUTION" title="Leaderboard">
      <LeaderboardView />
    </AppShell>
  );
}

import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SetupNotice } from "@/components/SetupNotice";
import { CircleDirectory } from "@/components/CircleDirectory";

export default function CirclesPage() {
  return (
    <AppShell eyebrow="COMMUNITIES" title="Explore Circles">
      <SetupNotice />
      <div className="pageActions">
        <p>Join trusted groups where contribution becomes portable reputation.</p>
        <Link href="/circles/create"><Plus size={15} /> Create Circle</Link>
      </div>
      <CircleDirectory />
    </AppShell>
  );
}

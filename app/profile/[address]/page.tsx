import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/ProfileView";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  return (
    <AppShell eyebrow="PORTABLE IDENTITY" title="Builder profile">
      <ProfileView requestedAddress={address} />
    </AppShell>
  );
}

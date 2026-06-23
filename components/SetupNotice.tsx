import Link from "next/link";
import { isContractConfigured } from "@/lib/proofCircle";

export function SetupNotice() {
  if (isContractConfigured) return null;

  return (
    <div className="setupNotice">
      <strong>Read-only demo mode</strong>
      <span>
        Deploy the contract and set <code>NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS</code>{" "}
        to enable live transactions.
      </span>
      <Link href="/demo">Open setup guide</Link>
    </div>
  );
}

import { Check, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SetupNotice } from "@/components/SetupNotice";

const steps = [
  "Connect Alice and create an Arbitrum Builder Circle.",
  "Add Bob and Carol as members.",
  "Fund the Circle treasury with a standard test ERC-20.",
  "Create a treasury-backed task.",
  "Switch to Bob and claim the task.",
  "Submit a GitHub, IPFS, or HTTPS proof URL.",
  "Switch to Carol and verify the work.",
  "Inspect reward settlement, REP, profile, leaderboard, and graph.",
];

export default function DemoPage() {
  return (
    <AppShell eyebrow="JUDGE MODE" title="Guided demo">
      <SetupNotice />
      <section className="demoHero">
        <div>
          <span className="sectionLabel">3-MINUTE WALKTHROUGH</span>
          <h2>From unknown wallet to trusted contributor.</h2>
          <p>
            ProofCircle rewards completed work rather than attention. This flow
            demonstrates the complete onchain trust loop.
          </p>
        </div>
        <Terminal size={42} />
      </section>
      <div className="demoSteps">
        {steps.map((step, index) => (
          <article key={step}>
            <b>{String(index + 1).padStart(2, "0")}</b>
            <Check size={16} />
            <span>{step}</span>
          </article>
        ))}
      </div>
      <section className="securityNote">
        Fallback verification: run <code>pnpm test</code>. The contract suite
        executes wallet-funded and treasury-funded contribution lifecycles.
      </section>
    </AppShell>
  );
}

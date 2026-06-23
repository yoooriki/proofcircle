"use client";

import Link from "next/link";
import { Award, ExternalLink, ShieldCheck } from "lucide-react";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { metadataTitle, shortAddress } from "@/lib/format";
import { proofCircleAbi, proofCircleAddress } from "@/lib/proofCircle";

export function ProfileView({ requestedAddress }: { requestedAddress: string }) {
  const account = useAccount();
  const address =
    requestedAddress === "me" ? account.address : requestedAddress;
  const validAddress =
    address && /^0x[a-fA-F0-9]{40}$/.test(address)
      ? (address as `0x${string}`)
      : undefined;
  const reputation = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "reputation",
    args: validAddress ? [validAddress] : undefined,
    query: { enabled: Boolean(validAddress) },
  });
  const count = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "attestationCount",
    args: validAddress ? [validAddress] : undefined,
    query: { enabled: Boolean(validAddress) },
  });
  const indexes = Array.from(
    { length: Math.min(Number(count.data ?? 0n), 20) },
    (_, index) => BigInt(index),
  );
  const attestations = useReadContracts({
    contracts: indexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "attestationAt" as const,
      args: [validAddress!, index] as const,
    })),
    query: { enabled: Boolean(validAddress) && indexes.length > 0 },
  });

  if (!validAddress) {
    return (
      <div className="routeEmpty">
        <strong>{requestedAddress === "me" ? "Connect your wallet" : "Invalid wallet address"}</strong>
        <span>A wallet is required to load its portable contribution profile.</span>
      </div>
    );
  }

  return (
    <>
      <section className="profileHero">
        <div className="profileOrb">{validAddress.slice(2, 4).toUpperCase()}</div>
        <div>
          <span className="sectionLabel">BUILDER PROFILE</span>
          <h2>{shortAddress(validAddress)}</h2>
          <p>Address-bound contribution history on Arbitrum.</p>
        </div>
        <div className="profileScore">
          <strong>{(reputation.data ?? 0n).toString()}</strong>
          <span>REP</span>
        </div>
      </section>
      <section className="statsGrid">
        <article><Award /><span>Attestations</span><strong>{(count.data ?? 0n).toString()}</strong></article>
        <article><ShieldCheck /><span>Reputation model</span><strong>100 REP / proof</strong></article>
      </section>
      <section className="routePanel">
        <div className="routePanelHeader">
          <div><span className="sectionLabel">VERIFIED WORK</span><h2>Contribution attestations</h2></div>
        </div>
        {indexes.length ? (
          <div className="attestationList">
            {attestations.data?.map((result, index) =>
              result.status === "success" ? (
                <Link href={`/circles/${result.result.circleId}/tasks/${result.result.taskId}`} key={index}>
                  <Award size={16} />
                  <div>
                    <strong>{metadataTitle(result.result.metadataURI, `Task #${result.result.taskId}`)}</strong>
                    <span>Circle #{result.result.circleId.toString()} · {new Date(Number(result.result.issuedAt) * 1000).toLocaleDateString()}</span>
                  </div>
                  <ExternalLink size={13} />
                </Link>
              ) : null,
            )}
          </div>
        ) : (
          <div className="routeEmpty compact">No verified contributions yet.</div>
        )}
      </section>
    </>
  );
}

"use client";

import Link from "next/link";
import { Coins, ShieldCheck, Users } from "lucide-react";
import { zeroAddress } from "viem";
import { useReadContract, useReadContracts } from "wagmi";
import { decodeMetadata } from "@/lib/metadata";
import {
  isContractConfigured,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";
import { shortAddress } from "@/lib/format";

export function CircleDirectory() {
  const count = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circleCount",
    query: { enabled: isContractConfigured },
  });
  const ids = Array.from(
    { length: Math.min(Number(count.data ?? 0n), 24) },
    (_, index) => BigInt(index + 1),
  );
  const circles = useReadContracts({
    contracts: ids.map((id) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "circles" as const,
      args: [id] as const,
    })),
    query: { enabled: isContractConfigured && ids.length > 0 },
  });

  if (!isContractConfigured || ids.length === 0) {
    return (
      <div className="routeEmpty">
        <strong>{isContractConfigured ? "No Circles yet" : "Contract not configured"}</strong>
        <span>Create the first Circle to begin the contributor network.</span>
        <Link href="/circles/create">Create Circle</Link>
      </div>
    );
  }

  return (
    <div className="directoryGrid">
      {circles.data?.map((result, index) => {
        if (result.status !== "success") return null;
        const [owner, rewardToken, metadataURI, threshold, memberCount] =
          result.result;
        const metadata = decodeMetadata(metadataURI);
        const id = ids[index];
        return (
          <Link className="directoryCard" href={`/circles/${id}`} key={id.toString()}>
            <div className="directoryIcon">
              {(metadata?.name ?? `C${id}`).slice(0, 2).toUpperCase()}
            </div>
            <span className="sectionLabel">CIRCLE #{id.toString()}</span>
            <h2>{metadata?.name ?? `Circle #${id}`}</h2>
            <p>{metadata?.description ?? "Onchain collaboration community."}</p>
            <div className="directoryFacts">
              <span><Users size={13} /> {memberCount.toString()} members</span>
              <span><ShieldCheck size={13} /> {threshold.toString()} verifiers</span>
              <span><Coins size={13} /> {rewardToken === zeroAddress ? "No token" : "ERC-20"}</span>
            </div>
            <small>Owned by {shortAddress(owner)}</small>
          </Link>
        );
      })}
    </div>
  );
}

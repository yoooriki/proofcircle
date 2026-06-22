"use client";

import { CircleDot, Coins, ShieldCheck, Users } from "lucide-react";
import { zeroAddress } from "viem";
import { useReadContract, useReadContracts } from "wagmi";
import { decodeMetadata } from "@/lib/metadata";
import {
  isContractConfigured,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function LiveCircles() {
  const circleCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circleCount",
    query: { enabled: isContractConfigured },
  });
  const circleIds = Array.from(
    { length: Math.min(Number(circleCount.data ?? 0n), 4) },
    (_, index) => (circleCount.data ?? 0n) - BigInt(index),
  );
  const circles = useReadContracts({
    contracts: circleIds.map((circleId) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "circles" as const,
      args: [circleId] as const,
    })),
    query: { enabled: isContractConfigured && circleIds.length > 0 },
  });

  if (!isContractConfigured || circleIds.length === 0) {
    return (
      <div className="emptyCircle">
        <CircleDot size={24} />
        <strong>{isContractConfigured ? "No Circles yet" : "Circles go live after deployment"}</strong>
        <span>Create a community and invite its first collaborators.</span>
      </div>
    );
  }

  return (
    <div className="circleList">
      {circles.data?.map((result, index) => {
        if (result.status !== "success") return null;
        const [owner, rewardToken, metadataURI, threshold, memberCount] =
          result.result;
        const metadata = decodeMetadata(metadataURI);
        const circleId = circleIds[index];

        return (
          <article key={circleId.toString()}>
            <div className="circleAvatar">
              {(metadata?.name ?? `C${circleId}`).slice(0, 2).toUpperCase()}
            </div>
            <div className="circleIdentity">
              <strong>{metadata?.name ?? `Circle #${circleId}`}</strong>
              <span>by {shortAddress(owner)}</span>
            </div>
            <div className="circleFacts">
              <span title="Members"><Users size={11} /> {memberCount.toString()}</span>
              <span title="Verification threshold"><ShieldCheck size={11} /> {threshold.toString()}</span>
              <span title="Reward token">
                <Coins size={11} /> {rewardToken === zeroAddress ? "Open" : "ERC-20"}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

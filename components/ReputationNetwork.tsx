"use client";

import { Network, Trophy } from "lucide-react";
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

export function ReputationNetwork() {
  const contributorCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "contributorCount",
    query: { enabled: isContractConfigured },
  });
  const contributorIndexes = Array.from(
    { length: Math.min(Number(contributorCount.data ?? 0n), 6) },
    (_, index) => (contributorCount.data ?? 0n) - 1n - BigInt(index),
  );
  const contributorAddresses = useReadContracts({
    contracts: contributorIndexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "contributorAt" as const,
      args: [index] as const,
    })),
    query: {
      enabled: isContractConfigured && contributorIndexes.length > 0,
    },
  });
  const addresses = (contributorAddresses.data ?? [])
    .filter((result) => result.status === "success")
    .map((result) => result.result);
  const reputations = useReadContracts({
    contracts: addresses.map((contributor) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "reputation" as const,
      args: [contributor] as const,
    })),
    query: { enabled: isContractConfigured && addresses.length > 0 },
  });
  const ranking = addresses
    .map((address, index) => ({
      address,
      score:
        reputations.data?.[index]?.status === "success"
          ? reputations.data[index].result
          : 0n,
    }))
    .sort((a, b) => Number(b.score - a.score));

  const circleCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circleCount",
    query: { enabled: isContractConfigured },
  });
  const latestCircleId = circleCount.data ?? 0n;
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [latestCircleId],
    query: { enabled: isContractConfigured && latestCircleId > 0n },
  });
  const memberCount = circle.data?.[4] ?? 0n;
  const memberIndexes = Array.from(
    { length: Math.min(Number(memberCount), 6) },
    (_, index) => BigInt(index),
  );
  const members = useReadContracts({
    contracts: memberIndexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "memberAt" as const,
      args: [latestCircleId, index] as const,
    })),
    query: {
      enabled:
        isContractConfigured && latestCircleId > 0n && memberIndexes.length > 0,
    },
  });
  const circleMetadata = decodeMetadata(circle.data?.[2] ?? "");

  return (
    <section className="reputationNetwork">
      <div className="networkPanel">
        <div className="networkHeading">
          <Trophy size={17} />
          <div><span className="sectionLabel">PORTABLE REPUTATION</span><h2>Contributor leaderboard</h2></div>
        </div>
        {ranking.length ? (
          <div className="leaderboard">
            {ranking.map((contributor, index) => (
              <article key={contributor.address}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div className="leaderAvatar">
                  {contributor.address.slice(2, 4).toUpperCase()}
                </div>
                <span>{shortAddress(contributor.address)}</span>
                <strong>{contributor.score.toString()} REP</strong>
              </article>
            ))}
          </div>
        ) : (
          <p className="networkEmpty">The first verified contributor will appear here.</p>
        )}
      </div>

      <div className="networkPanel relationshipPanel">
        <div className="networkHeading">
          <Network size={17} />
          <div><span className="sectionLabel">TRUST GRAPH</span><h2>Latest Circle network</h2></div>
        </div>
        {latestCircleId > 0n ? (
          <div className="relationshipGraph">
            <div className="networkCore">
              <strong>{circleMetadata?.name ?? `Circle #${latestCircleId}`}</strong>
              <span>{memberCount.toString()} members</span>
            </div>
            <div className="memberNodes">
              {members.data?.map((result, index) =>
                result.status === "success" ? (
                  <div className="memberNode" key={result.result}>
                    <i />
                    <b>{result.result.slice(2, 4).toUpperCase()}</b>
                    <span>{index === 0 ? "Owner" : shortAddress(result.result)}</span>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        ) : (
          <p className="networkEmpty">Create a Circle to form the first trust graph.</p>
        )}
      </div>
    </section>
  );
}

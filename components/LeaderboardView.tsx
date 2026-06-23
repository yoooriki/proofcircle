"use client";

import Link from "next/link";
import { Award, Trophy } from "lucide-react";
import { useReadContract, useReadContracts } from "wagmi";
import { shortAddress } from "@/lib/format";
import { proofCircleAbi, proofCircleAddress } from "@/lib/proofCircle";

export function LeaderboardView() {
  const count = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "contributorCount",
  });
  const indexes = Array.from(
    { length: Math.min(Number(count.data ?? 0n), 50) },
    (_, index) => BigInt(index),
  );
  const contributors = useReadContracts({
    contracts: indexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "contributorAt" as const,
      args: [index] as const,
    })),
    query: { enabled: indexes.length > 0 },
  });
  const addresses = (contributors.data ?? [])
    .filter((item) => item.status === "success")
    .map((item) => item.result);
  const scores = useReadContracts({
    contracts: addresses.flatMap((address) => [
      {
        address: proofCircleAddress,
        abi: proofCircleAbi,
        functionName: "reputation" as const,
        args: [address] as const,
      },
      {
        address: proofCircleAddress,
        abi: proofCircleAbi,
        functionName: "attestationCount" as const,
        args: [address] as const,
      },
    ]),
    query: { enabled: addresses.length > 0 },
  });
  const rows = addresses
    .map((address, index) => ({
      address,
      reputation:
        scores.data?.[index * 2]?.status === "success"
          ? (scores.data[index * 2].result ?? 0n)
          : 0n,
      proofs:
        scores.data?.[index * 2 + 1]?.status === "success"
          ? (scores.data[index * 2 + 1].result ?? 0n)
          : 0n,
    }))
    .sort((a, b) => Number(b.reputation - a.reputation));

  if (!rows.length) {
    return <div className="routeEmpty">The first verified contributor will lead this board.</div>;
  }

  return (
    <div className="leaderboardTable">
      <div className="leaderboardHeader">
        <span>Rank</span><span>Contributor</span><span>Proofs</span><span>Reputation</span>
      </div>
      {rows.map((row, index) => (
        <Link href={`/profile/${row.address}`} key={row.address}>
          <b>{index === 0 ? <Trophy size={16} /> : `#${index + 1}`}</b>
          <div className="tableIdentity">
            <i>{row.address.slice(2, 4).toUpperCase()}</i>
            <span>{shortAddress(row.address)}</span>
          </div>
          <span><Award size={13} /> {row.proofs.toString()}</span>
          <strong>{row.reputation.toString()} REP</strong>
        </Link>
      ))}
    </div>
  );
}

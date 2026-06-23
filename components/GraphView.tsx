"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { decodeMetadata } from "@/lib/metadata";
import { shortAddress } from "@/lib/format";
import { proofCircleAbi, proofCircleAddress } from "@/lib/proofCircle";

export function GraphView({ circleId }: { circleId?: bigint }) {
  const circleCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circleCount",
  });
  const selectedId = circleId ?? circleCount.data ?? 0n;
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [selectedId],
    query: { enabled: selectedId > 0n },
  });
  const memberCount = circle.data?.[4] ?? 0n;
  const indexes = Array.from(
    { length: Math.min(Number(memberCount), 12) },
    (_, index) => BigInt(index),
  );
  const members = useReadContracts({
    contracts: indexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "memberAt" as const,
      args: [selectedId, index] as const,
    })),
    query: { enabled: selectedId > 0n && indexes.length > 0 },
  });
  const metadata = decodeMetadata(circle.data?.[2] ?? "");

  if (selectedId === 0n) return <div className="routeEmpty">Create a Circle to form a graph.</div>;

  return (
    <div className="fullGraph">
      <div className="graphCore">
        <strong>{metadata?.name ?? `Circle #${selectedId}`}</strong>
        <span>{memberCount.toString()} members</span>
      </div>
      <div className="graphOrbit" />
      {members.data?.map((result, index) =>
        result.status === "success" ? (
          <LinkNode
            address={result.result}
            index={index}
            key={result.result}
            owner={index === 0}
            total={indexes.length}
          />
        ) : null,
      )}
    </div>
  );
}

function LinkNode({
  address,
  index,
  owner,
  total,
}: {
  address: string;
  index: number;
  owner: boolean;
  total: number;
}) {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
  const x = 50 + Math.cos(angle) * 39;
  const y = 50 + Math.sin(angle) * 39;
  return (
    <a
      className="graphMember"
      href={`/profile/${address}`}
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <b>{address.slice(2, 4).toUpperCase()}</b>
      <span>{owner ? "Owner" : shortAddress(address)}</span>
    </a>
  );
}
